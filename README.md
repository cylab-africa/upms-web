<div align="center">

# Upanzi Program Management System

**The web interface for running social protection programs with verified digital identity.**

Create programs, manage beneficiaries and subsidies, and confirm that benefits reach the right person.

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[Quick start](#quick-start) · [Architecture](docs/architecture.md) · [Deployment](docs/deployment.md) · [Contributing](CONTRIBUTING.md)

<br />

<img src="docs/images/dashboard.png" alt="UPMS dashboard showing program status, verification status and a breakdown of users" width="880" />

</div>

<br />

## About

UPMS helps governments and partner organisations deliver subsidies and benefits accurately and transparently. A program defines who is eligible and what they receive. When a beneficiary comes to collect, a coordinator confirms who they are, using a face match, a biometric check against the national digital ID system ([MOSIP](https://www.mosip.io/)), or a manual review. Activity is tracked in an audit log.

This repository is the **frontend**, the web app people use. It needs the UPMS backend to run. [See how the pieces fit together](#how-it-fits-together).

## In practice: the CMU-Africa Bridge Program

Carnegie Mellon University Africa's Bridge Program is a free, six-week graduate preparation course that provides transportation and refreshments to its students. The challenge was making sure those services reached enrolled students, and only them.

UPMS was the program's **single source of truth** for who belongs:

1. **Enrol.** The list of 276 participants was uploaded from a CSV, and each student became a beneficiary of the program.
2. **Verify.** Before receiving a service, a student proved who they were with fingerprint or face recognition. When those didn't work, staff verified them manually.
3. **Serve.** A student who is in UPMS as a beneficiary of the program can claim services. A student who isn't can't.

Coordinators and administrators could see who had been verified, and every action was recorded in the audit log.

## Features

| | |
| --- | --- |
| **Programs** | Create programs in a guided three-step flow, assign coordinators and integrators, and move them through approval to closure. |
| **Beneficiaries and subsidies** | Import beneficiaries and products from CSV, set per-product subsidies, and edit records in place. |
| **Identity verification** | Confirm a beneficiary by face match, MOSIP biometrics or manual review, with a dashboard of verified and pending counts. |
| **Roles and access** | Separate experiences for admins, program admins, coordinators and viewers. |
| **Reports and audit logs** | Program reports with date filters, plus an audit log of who did what. |
| **Integrators** | Register external systems and manage their API keys. |

## How it fits together

The frontend talks to one backend, the **API Gateway**, which coordinates the services behind it. For MOSIP identity checks it also embeds the **Digital ID middleware**.

```mermaid
flowchart LR
    U(["Admins · Program admins<br/>Coordinators · Viewers"]) --> FE["<b>UPMS Frontend</b><br/>this repository"]
    FE -- "REST + JWT" --> GW["<b>API Gateway</b>"]
    GW --> S["Authentication · Programs<br/>Email services"]
    FE -. "iframe" .-> MW["<b>Digital ID middleware</b>"]
    MW --> M[("MOSIP")]
    MW -- "result" --> GW
```

| Component | Repository |
| --- | --- |
| **Frontend** (this repo) | [upms-frontend](https://github.com/cylab-africa/upms-frontend) |
| **API Gateway** (required) | [upms-api-gateway](https://github.com/cylab-africa/upms-api-gateway) |
| **Authentication and Programs services** (run behind the gateway) | [upms-authentication](https://github.com/cylab-africa/upms-authentication), [upms-programs](https://github.com/cylab-africa/upms-programs) |
| **Digital ID middleware** (only for MOSIP verification) | Not required to explore the rest of the app |

For the full picture, including sign-in, token refresh and verification flows, read [docs/architecture.md](docs/architecture.md).

## Quick start

**You will need**

- [Node.js](https://nodejs.org/) 20 or later and Git
- The [API Gateway](https://github.com/cylab-africa/upms-api-gateway) running, by default on `http://localhost:3000`. Its README explains how to set up the gateway and the services behind it.

**Run the frontend**

```bash
git clone https://github.com/cylab-africa/upms-frontend.git
cd upms-frontend

npm install --legacy-peer-deps

cp .env.example .env.local     # Windows: copy .env.example .env.local

npm run dev
```

Open **<http://localhost:3005>** and sign in with an account created on the backend.

> **Page loads, but sign-in or data fails?** The backend isn't reachable. Check that the API Gateway is running and that `NEXT_PUBLIC_MAIN_API` in `.env.local` points to it.

## Configuration

The frontend needs three URLs. The defaults in `.env.example` work if you run the backend locally with its default ports.

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_MAIN_API` | API Gateway URL | `http://localhost:3000` |
| `NEXT_PUBLIC_MIDDLEWARE_URL` | Digital ID middleware URL (MOSIP verification only) | `http://localhost:3001/` |
| `NEXT_PUBLIC_MOSIP_CALLBACK_URL` | Where the middleware sends the verification result | `http://localhost:3000/programs/mosip/callback` |

More on how and where to set these in [docs/deployment.md](docs/deployment.md#configuration).

## Run with Docker

```bash
docker build -t upms-frontend .

docker run -p 3005:3000 \
  -e NEXT_PUBLIC_MAIN_API=https://api.example.com \
  -e NEXT_PUBLIC_MIDDLEWARE_URL=https://middleware.example.com/ \
  -e NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://api.example.com/programs/mosip/callback \
  upms-frontend
```

The URLs are read when the container starts, so one image works in every environment. See the [deployment guide](docs/deployment.md) for Docker Compose, HTTPS and troubleshooting.

## User roles

| Role | What they do |
| --- | --- |
| **Admin** | Manages everything: users, programs, integrators, reports and audit logs. |
| **Program Admin** | Manages programs, coordinators and integrators. |
| **Coordinator** | Works with beneficiaries in assigned programs and verifies them. |
| **Viewer** | Read-only access to programs, people and audit logs. |

The full list of what each role can do is in [docs/user-roles.md](docs/user-roles.md).

## Tech stack

[Next.js](https://nextjs.org/) 16 (pages router) · [React](https://react.dev/) 19 · [Redux Toolkit](https://redux-toolkit.js.org/) with RTK Query · [Material UI](https://mui.com/) 6 · Sass

## Project structure

```
components/   Reusable UI, grouped by feature
config/       Reads runtime configuration (API URLs)
docs/         Architecture, deployment and development guides
lib/          Redux store and API calls (lib/features/*)
pages/        Routes, one folder per user role
proxy.js      Sends signed-out visitors to the login page
public/       Static assets
styles/       Global styles and theme
```

Details in the [development guide](docs/development.md#project-layout).

## Documentation

| Guide | Description |
| --- | --- |
| [Architecture](docs/architecture.md) | System context, frontend design, sign-in, verification flow |
| [User roles](docs/user-roles.md) | What each role can see and do |
| [Program lifecycle](docs/program-lifecycle.md) | Program status, creating programs, beneficiaries and verification |
| [Deployment](docs/deployment.md) | Configuration, Docker, HTTPS, CI/CD, troubleshooting |
| [Development](docs/development.md) | Local setup, conventions, adding endpoints and pages |

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) first. To report a security issue, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

Released under the [MIT License](LICENSE). Copyright (c) 2022-2026 Upanzi Network.

The license covers the source code. The Upanzi name, logos and other branding in `public/img/` are not licensed for reuse. Replace them if you deploy your own fork under a different identity.
