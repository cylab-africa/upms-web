# Upanzi Program Management System (UPMS) — Frontend

Web interface for running social protection programs: create programs, assign coordinators, manage beneficiaries and subsidies, and verify beneficiary identity against a national digital ID system ([MOSIP](https://www.mosip.io/)).

Built with Next.js, React, Redux Toolkit and Material UI.

## How the pieces fit together

This repository is **only the web interface**. It does not store data or handle logins itself, so it needs the UPMS backend to be running before anything works.

```
Browser ──► UPMS Frontend (this repo, :3005) ──► UPMS API Gateway (:3000) ──► Authentication, Programs and Email services
                  │
                  └──► Digital ID middleware (:3001) ──► MOSIP
                       (embedded for identity verification)
```

| Component | What it does | Repository |
| --- | --- | --- |
| **Frontend** | The web app (this repo) | [upms-frontend](https://github.com/cylab-africa/upms-frontend) |
| **API Gateway** | Single backend entry point the frontend talks to | [upms-api-gateway](https://github.com/cylab-africa/upms-api-gateway) |
| **Authentication / Programs services** | Users, roles, programs and beneficiaries; run behind the gateway | [upms-authentication](https://github.com/cylab-africa/upms-authentication), [upms-programs](https://github.com/cylab-africa/upms-programs) |
| **Digital ID middleware** | Embedded in the app to verify a beneficiary's identity with MOSIP | Needed only for identity verification |

To see the full UI you need the API Gateway and its services running. Follow the [API Gateway README](https://github.com/cylab-africa/upms-api-gateway#readme) to set them up.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- Git
- The [API Gateway](https://github.com/cylab-africa/upms-api-gateway) running (by default on `http://localhost:3000`)

### Run locally

```bash
git clone https://github.com/cylab-africa/upms-frontend.git
cd upms-frontend

npm install --legacy-peer-deps

cp .env.example .env.local     # on Windows: copy .env.example .env.local

npm run dev
```

Open <http://localhost:3005> and sign in with an account created on the backend.

If the page loads but sign-in or data fails, check that the API Gateway is running and that `NEXT_PUBLIC_MAIN_API` in `.env.local` points to it.

### Configuration

Set these in `.env.local`. The defaults in `.env.example` work if you run the backend locally with its default ports.

| Variable | Description | Default in `.env.example` |
| --- | --- | --- |
| `NEXT_PUBLIC_MAIN_API` | URL of the API Gateway | `http://localhost:3000` |
| `NEXT_PUBLIC_MIDDLEWARE_URL` | URL of the Digital ID middleware (identity verification only) | `http://localhost:3001/` |
| `NEXT_PUBLIC_MOSIP_CALLBACK_URL` | URL the middleware calls back with the verification result | `http://localhost:3000/programs/mosip/callback` |

If you only want to explore screens that don't verify identity, you can leave the two MOSIP-related values at their defaults.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server on port 3005 |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Deploying with Docker

```bash
docker build -t upms-frontend .

docker run -p 3005:3000 \
  -e NEXT_PUBLIC_MAIN_API=https://api.example.com \
  -e NEXT_PUBLIC_MIDDLEWARE_URL=https://middleware.example.com/ \
  -e NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://api.example.com/programs/mosip/callback \
  upms-frontend
```

The same image works in any environment. The three variables above are read when the container starts, so there is nothing to rebuild when the URLs change.

The `.github/` folder holds the CI/CD workflows and Kubernetes values used for Upanzi's own deployment. They reference private infrastructure, so treat them as examples and adapt them for your own setup.

## User roles

| Role | Can do |
| --- | --- |
| **Admin** | Manage everything: users, programs, integrators, reports, audit logs |
| **Program Admin** | Manage programs, coordinators and integrators |
| **Coordinator** | Run the programs assigned to them and verify beneficiaries |
| **Viewer** | Read-only access to programs and reports |

Each role has its own area of the app (`pages/admin`, `pages/program_admin`, `pages/coordinator`, `pages/viewer`).

## Project structure

```
components/   Reusable UI components
config/       Reads runtime configuration (API URLs)
context/      React context providers
docs/         Architecture diagrams, user flows and QA documents
lib/          Redux store and API calls (lib/features/*)
pages/        Routes, one folder per user role
proxy.js      Redirects unauthenticated visitors to the login page
public/       Static assets
styles/       Global styles and theme
utils/        Small helper functions
```

More detail is in [docs/](docs/): [system architecture](docs/system-architecure/design.md), [role-based user flow](docs/role-based-user-flow/design.md) and [program management flow](docs/program-mgt-flow/design.md).

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started and our [Code of Conduct](CODE_OF_CONDUCT.md) before participating. Please report security issues privately as described in [SECURITY.md](SECURITY.md), not as public issues.

## License

Copyright (c) 2022-2026 Upanzi Network

This project is open source under the [MIT License](LICENSE).

The MIT License covers the source code in this repository. The Upanzi name, logos, and other branding in `public/img/` are not licensed for reuse under it. Replace them if you deploy your own fork under a different identity.
