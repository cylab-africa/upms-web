<div align="center">

# Upanzi Program Management System

**The web interface for running social protection programs with verified digital identity.**

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

<br />

<img src="public/img/dashboard.png" alt="UPMS dashboard showing program status, verification status and a breakdown of users" width="880" />

</div>

## About

UPMS helps governments and partner organizations deliver subsidies and benefits. A program defines who is eligible and what they receive. When a beneficiary comes to collect, a coordinator confirms who they are.

This repository is the **frontend**. It needs the UPMS backend to run.

**In practice:** Carnegie Mellon University Africa's Bridge Program, a free six-week graduate preparation course, used UPMS as its single source of truth for who was entitled to transportation and refreshments. 276 students were added from one CSV file, and anyone not on the program couldn't claim its services.

## Features

- **Programs:** create them in three steps, then approve or reject them.
- **Products and beneficiaries:** set each product's default discount, import beneficiaries from CSV or Excel, and view their subsidies. See example [beneficiary](public/sample-files/beneficiaries-sample.png) and [product](public/sample-files/products.png) files.
- **Identity verification:** face match, biometrics through [MOSIP](https://www.mosip.io/), or manual review.
- **Integrators:** register external systems and manage their API keys.
- **Audit logs:** see who did what.

## Roles

| Role | What they can do in the app |
| --- | --- |
| **Admin** | Everything a Program Admin can, plus manage users and citizens and view all audit logs. |
| **Program Admin** | Create, edit, approve and reject programs; manage their products, coordinators, integrators and beneficiaries. |
| **Coordinator** | Add, import and verify beneficiaries. Can't change a program's setup or remove beneficiaries. |
| **Viewer** | Read-only access to programs, people, integrators and audit logs. |

## How it fits together

```mermaid
flowchart LR
    FE[Frontend] --> GW[API Gateway] --> S[Backend services]
    FE -.-> MW[Digital ID middleware] --> M[(MOSIP)]
    MW -.-> GW
```

The frontend sends its data requests to the [API Gateway](https://github.com/cylab-africa/upms-api-gateway), which uses the [authentication](https://github.com/cylab-africa/upms-authentication) and [programs](https://github.com/cylab-africa/upms-programs) services behind it. The Digital ID middleware is only needed for MOSIP verification.

## Quick start

You need [Node.js](https://nodejs.org/) 20.9 or later, Git, and a running [API Gateway](https://github.com/cylab-africa/upms-api-gateway). Its README explains how to set up the backend.

```bash
git clone https://github.com/cylab-africa/upms-web.git
cd upms-web
npm install --legacy-peer-deps
cp .env.example .env.local     # Windows: copy .env.example .env.local
npm run dev
```

Open <http://localhost:3005> and sign in with an account created on the backend.

The defaults in `.env.example` expect the gateway at `http://localhost:3000`. If the page loads but sign-in fails, check `NEXT_PUBLIC_MAIN_API` in `.env.local`.

## Documentation

- [Deployment](docs/deployment.md): configuration, Docker and troubleshooting
- [Development](docs/development.md): how the code works and how to change it
- [Contributing](CONTRIBUTING.md): how to report issues and open pull requests

Built with Next.js (pages router), React, Redux Toolkit, Material UI and Sass.

## License

[MIT](LICENSE). Copyright (c) 2022-2026 Upanzi Network.

The license covers the source code. The Upanzi name, logos and other branding in `public/img/` are not licensed for reuse. Replace them if you deploy your own fork under a different identity.
