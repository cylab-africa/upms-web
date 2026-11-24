# Architecture

This document explains how the UPMS frontend is built and how it connects to the rest of the system. The diagrams use [Mermaid](https://mermaid.js.org/), which GitHub renders automatically.

- [System context](#system-context)
- [Inside the frontend](#inside-the-frontend)
- [Sign-in and sessions](#sign-in-and-sessions)
- [Verifying a beneficiary](#verifying-a-beneficiary)
- [Runtime configuration](#runtime-configuration)
- [Route protection](#route-protection)

## System context

The frontend is a web app that talks to a single backend, the **API Gateway**. The gateway handles authentication, programs and beneficiaries, and email by calling the services behind it. For identity verification, the frontend also embeds the **Digital ID middleware**, which talks to MOSIP.

```mermaid
flowchart LR
    subgraph Users
        A[Admin]
        PA[Program Admin]
        C[Coordinator]
        V[Viewer]
    end

    subgraph Browser
        FE["UPMS Frontend<br/>Next.js · React · Redux Toolkit"]
    end

    GW["API Gateway<br/>single REST entry point"]

    subgraph backend["Backend services"]
        AUTH[Authentication service]
        PROG[Programs service]
        MAIL[Email service]
    end

    MW["Digital ID middleware<br/>(embedded in an iframe)"]
    MOSIP[("MOSIP<br/>national digital ID")]
    INT[Integrators<br/>external systems]

    A & PA & C & V --> FE
    FE -- "REST + JWT" --> GW
    FE -. "iframe" .-> MW
    MW --> MOSIP
    MW -- "verification result (callback)" --> GW
    GW --> AUTH & PROG & MAIL
    INT -- "API key" --> GW
```

| Part | Responsibility |
| --- | --- |
| **Frontend** (this repo) | All screens. Holds no business data of its own, and keeps only the signed-in user's session in the browser. |
| **API Gateway** | Validates tokens, enforces role-based access, and routes requests to the right service. See [upms-api-gateway](https://github.com/cylab-africa/upms-api-gateway). |
| **Digital ID middleware** | Runs the identity check against MOSIP and reports the result back to the gateway. |
| **Integrators** | External systems (for example a point-of-sale app) that call the gateway directly with an API key. They don't use this frontend, but admins manage them here. |

## Inside the frontend

Pages are grouped by user role. Every page reads and writes data through **RTK Query** endpoints, which all go through one shared base query that attaches the access token and recovers from expired sessions.

```mermaid
flowchart TB
    subgraph pages["pages/ — one folder per role"]
        direction LR
        P1[admin]
        P2[program_admin]
        P3[coordinator]
        P4[viewer]
    end

    COMP["components/<br/>forms, tables, modals, charts (MUI)"]

    subgraph lib["lib/ — data layer"]
        direction TB
        FEAT["features/*Api.js<br/>one RTK Query slice per area<br/>programs · citizens · users · reports · audit-logs · face auth · mosip"]
        BASE["api/baseQuery.js<br/>adds auth-token header<br/>refreshes tokens on 401/403"]
        STORE["store.js<br/>Redux store<br/>auth state persisted to localStorage"]
        AM["AuthenticationManager.js<br/>tokens in localStorage + cookies"]
    end

    CFG["config/default.js<br/>API and middleware URLs"]
    GW[(API Gateway)]

    pages --> COMP
    pages --> FEAT
    COMP --> FEAT
    FEAT --> BASE
    BASE --> GW
    BASE --- STORE
    BASE --- AM
    CFG --> BASE
```

**Why this shape**

- **One shared base query.** Token handling lives in a single place, so no page deals with expired sessions on its own.
- **One slice per feature area.** Each file in `lib/features/` adds its endpoints to the shared API with `injectEndpoints`. Adding an endpoint never touches other features. See the [development guide](development.md#adding-an-api-endpoint).
- **Role folders.** A role's pages live together, which keeps each role's navigation and permissions easy to reason about. Shared UI lives in `components/`.

## Sign-in and sessions

Access tokens are short-lived. When one expires, the app silently exchanges the refresh token for a new pair and retries the failed request. The user only sees the login page again if the refresh fails.

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend
    participant GW as API Gateway

    U->>FE: Enter email and password
    FE->>GW: POST /users/login
    GW-->>FE: access token, refresh token, user and role
    FE->>FE: Save tokens (localStorage + cookies)<br/>and role (Redux)
    FE-->>U: Redirect to the role's home page

    Note over FE,GW: Later, any request
    FE->>GW: GET /programs (header: auth-token)
    GW-->>FE: 401 or 403, token expired

    FE->>GW: POST /users/refresh-token
    alt refresh succeeds
        GW-->>FE: new token pair
        FE->>FE: Store new tokens
        FE->>GW: Retry the original request
        GW-->>FE: 200 with data
    else refresh fails
        GW-->>FE: error
        FE->>FE: Clear session
        FE-->>U: Notice, then redirect to login
    end
```

Details worth knowing:

- Concurrent requests share one refresh. While a refresh is in progress, other failing requests wait instead of starting their own.
- The login response includes the user's role, which decides where they land: `/admin`, `/program_admin`, `/coordinator` or `/viewer`. (The backend calls the program admin role `event_admin`.)
- Tokens are stored in `localStorage` (used for API calls) and in cookies (read by the route guard below).

## Verifying a beneficiary

Admins, program admins and coordinators can confirm that the person in front of them is a registered beneficiary in three ways. The result is recorded against the beneficiary for that program, and the dashboard counts it as *verified* or *pending*.

```mermaid
flowchart TD
    START([User opens a beneficiary in a program]) --> CHOOSE{Verification method}

    CHOOSE -->|Face match| FACE[Capture a photo with the webcam]
    FACE --> FACEAPI["POST /programs/:id/verify-face"]
    FACEAPI --> RESULT

    CHOOSE -->|Biometric via MOSIP| MWOPEN[Open the Digital ID middleware in an iframe]
    MWOPEN --> MOSIPCHK[Middleware checks the person against MOSIP]
    MOSIPCHK --> CALLBACK[Middleware sends the result to the callback URL on the gateway]
    CALLBACK --> RESULT

    CHOOSE -->|Manual| MANUAL["POST /programs/:id/citizen/:uin"]
    MANUAL --> RESULT

    RESULT([Beneficiary marked verified in the program])
```

The MOSIP method needs the Digital ID middleware running and `NEXT_PUBLIC_MIDDLEWARE_URL` and `NEXT_PUBLIC_MOSIP_CALLBACK_URL` set. See [Configuration](deployment.md#configuration). The other methods only need the API Gateway.

## Runtime configuration

The three `NEXT_PUBLIC_*` URLs are **not** baked into the Docker image. They are written when the container starts, so the same image runs in every environment.

```mermaid
sequenceDiagram
    participant D as docker run -e NEXT_PUBLIC_...
    participant E as docker-entrypoint.sh
    participant J as public/env.js
    participant B as Browser
    participant C as config/default.js

    D->>E: Container starts with env vars
    E->>J: Write window.__ENV = { ... }
    B->>J: Load env.js before the app
    B->>C: App asks for the API URL
    C-->>B: window.__ENV value if set,<br/>otherwise the build-time value
```

In local development (`npm run dev`) there is no container, so `config/default.js` falls back to the values from `.env.local`.

> If you change how configuration is loaded, keep the runtime behaviour. Next.js only inlines `process.env.NEXT_PUBLIC_*` when it is written as a literal, so `config/default.js` accesses each variable by name.

## Route protection

`proxy.js` runs on every page request before the page loads.

```mermaid
flowchart TD
    REQ[Page request] --> PUBLIC{"Public path?<br/>/, /login, assets"}
    PUBLIC -->|Yes| ALLOW[Serve the page]
    PUBLIC -->|No| COOKIE{Token cookie present?}
    COOKIE -->|No| LOGIN[Redirect to /]
    COOKIE -->|Yes| ROLE{"Path starts with a known role?<br/>admin · program_admin · coordinator · viewer"}
    ROLE -->|Yes| ALLOW
    ROLE -->|No| LOGIN
```

This guard only decides whether to show a page. It checks that a token cookie exists and that the URL belongs to a role area. It does **not** verify the token or check that the user belongs to that role.

Each page then compares the signed-in user's role (from the Redux store) with the area it belongs to, and redirects on a mismatch. That is also a client-side check, meant for a clean user experience rather than security. **Real authorization is enforced by the API Gateway on every request**, so a user who edits their cookies, URL or local state can see a page's shell but gets no data. See [User roles](user-roles.md) for what each role can do.
