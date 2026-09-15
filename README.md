# Upanzi Program Management System (UPMS)

> A frontend application for managing social protection programs, built with Next.js, Redux Toolkit, and Material-UI.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Current Status](#current-status)
- [Getting Started](#getting-started)
- [Deployment Instructions](#deployment-instructions)
- [Configuration & Environment Variables](#configuration--environment-variables)
- [Dependencies & External Integrations](#dependencies--external-integrations)
- [Known Limitations & Operational Considerations](#known-limitations--operational-considerations)
- [Project Architecture](#project-architecture)
- [Key Features](#key-features)
- [API Integration](#api-integration)
- [User Workflows](#user-workflows)
- [Contributing](#contributing)
- [Additional Resources](#additional-resources)

---

## Project Overview

The **Upanzi Program Management System (UPMS)** is a robust frontend application designed to streamline the organization and management of social protection programs. It consumes the API gateway from the Backend API and provides a comprehensive interface for program administrators, coordinators, and integrators.

> **This is a multi-repo project.** This repository is the frontend only — it has no built-in mock data or demo API, so most screens (login, program lists, beneficiary management) will not work until you also run the backend. See [Related Repositories](#related-repositories) below.

### Related Repositories

| Repository        | Purpose                                        |
| ------------------ | ----------------------------------------------- |
| `upms-api-gateway` | Backend API — required to run this app locally |

Clone and follow that repository's own README to get it running (typically on `http://localhost:3000`) *before* starting this frontend — see [Getting Started](#getting-started).

### What This Service Does

- **Program Lifecycle Management**: Create, approve, reject, and manage programs with multi-step workflows
- **Team Assignment**: Assign and manage coordinators and integrators for each program
- **Beneficiary Management**: Handle beneficiary profiles, subsidies, and authentication
- **Role-Based Access Control**: Support for Admin, Program Admin, Viewer, Coordinator, and Integrator roles
- **Data Import**: Bulk import of beneficiaries and products via CSV files

---

## Current Status

| Aspect            | Status                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------- |
| **Project Phase** | Production                                                                               |
| **Version**       | 0.0.1                                                                                    |
| **Live URL**      | [https://example.com](https://example.com/)                                      |
| **Backend API**   | [https://example.com](https://example.com)                               |
| **Docker Image**  | [`cylabinterop/ceb-frontend:latest`](https://hub.docker.com/r/cylabinterop/ceb-frontend) |
| **CI/CD**         | GitHub Actions → DockerHub                                                               |

---

## Getting Started

### Prerequisites

- **Node.js**: version 16.0 or higher
- **npm** or **yarn**: package manager
- **Git**: for cloning the repository
- **The backend running locally** — clone [`upms-api-gateway`](#related-repositories) and follow its README first. Without it, the app will start but login and all data-driven pages will fail.

### Installation

1. **Clone the repository**

    ```bash
    git clone <repository-url>
    cd ceb-frontend
    ```

2. **Install dependencies**

    ```bash
    npm install --legacy-peer-deps
    # or
    yarn install
    ```

3. **Set up environment variables**

    Copy the example file:

    ```bash
    cp .env.example .env.local
    ```

    By default, `NEXT_PUBLIC_MAIN_API` points at `http://localhost:3000`, matching the backend's default port. Adjust it (and the other variables) only if your backend runs elsewhere. See [Configuration & Environment Variables](#configuration--environment-variables) for descriptions of each variable.

4. **Run the development server**

    Make sure the backend (`upms-api-gateway`) is already running, then:

    ```bash
    npm run dev
    # or
    yarn dev
    ```

5. **Access the application**

    Open [http://localhost:3005](http://localhost:3005) in your browser. You should land on a working login page. If pages load but data requests fail, double-check the backend is running and `NEXT_PUBLIC_MAIN_API` in `.env.local` points at it.

### Available Scripts

| Script            | Description                           |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Start development server on port 3005 |
| `npm run build`   | Create production build               |
| `npm run start`   | Start production server               |
| `npm run lint`    | Run ESLint for code quality           |
| `npm run analyze` | Analyze bundle size                   |

---

## Deployment Instructions

### Docker Deployment

`NEXT_PUBLIC_*` variables are injected at **container startup**, not baked into the image at build time. This means the same image can be built once and deployed to any environment (dev, uat, prod) just by changing the env vars passed to `docker run`.

1. **Build the Docker image**

    ```bash
    docker build -t ceb-frontend:latest .
    ```

2. **Run the container**, passing your environment values as regular container env vars:

    ```bash
    docker run -p 3005:3000 \
      -e NEXT_PUBLIC_MAIN_API=https://your-api-domain.example.com \
      -e NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://your-api-domain.example.com/programs/mosip/callback \
      -e NEXT_PUBLIC_MIDDLEWARE_URL=https://your-middleware-domain.example.com/ \
      ceb-frontend:latest
    ```

    On startup, `docker-entrypoint.sh` writes these values into `public/env.js` as `window.__ENV`, which the app reads at runtime (see `config/default.js`).

3. **Access the application** at [http://localhost:3005](http://localhost:3005)

#### Dockerfile Summary

- **Base Image**: `node:20-alpine`
- **Working Directory**: `/usr/src/app`
- **Exposed Port**: `3000`
- **Build Command**: `npm run build`
- **Entrypoint**: `docker-entrypoint.sh` (writes runtime env vars to `public/env.js` before starting)
- **Start Command**: `npm start`

### CI/CD Pipeline (GitHub Actions)

The project uses GitHub Actions for continuous integration and deployment. The included workflows (`.github/workflows/prod.yml`, `.github/workflows/uat.yml`) build and push a Docker image on push to their configured branches — adapt the trigger branch and image tags for your own setup.

- **Trigger**: Push to the configured branch
- **Actions**:
    1. Build Docker image (no app secrets needed at build time)
    2. Push to DockerHub

Because `NEXT_PUBLIC_*` values are supplied at container runtime rather than build time, CI does not need them as secrets — only registry credentials:

**Required GitHub Secrets:**

| Secret                | Description                |
| ---------------------- | --------------------------- |
| `DOCKERHUB_USERNAME` | DockerHub account username |
| `DOCKERHUB_PASSWORD` | DockerHub account password |
| `IMAGE_NAME`          | Target Docker image name   |

Set `NEXT_PUBLIC_MAIN_API`, `NEXT_PUBLIC_MOSIP_CALLBACK_URL`, and `NEXT_PUBLIC_MIDDLEWARE_URL` wherever the container actually runs (e.g. as Kubernetes Secret/ConfigMap values — see below), not as build-time CI secrets.

### Kubernetes Deployment

This repo does not deploy itself — CI only builds and pushes the Docker image (see above). The cluster side (Rancher) is managed manually today: there is no automated `helm upgrade`/`kubectl apply`/GitOps step wired up from this repository.

`.github/kubernetes/values-prod.yaml` and `.github/kubernetes/values-uat.yaml` are **Helm values files**, not standalone manifests — they're meant to be passed to whatever Helm chart backs the Rancher workload (not included in this repo) as a reference for the values Rancher should have configured. They are **not applied automatically**; if you change them, you must also apply the equivalent change manually in Rancher (or via `helm upgrade -f .github/kubernetes/values-prod.yaml <release> <chart>` if you have direct cluster/Helm access), or the two will drift out of sync, as happened with `NEXT_PUBLIC_MAIN_API`.

Key values set per environment:
- `ingress.hosts[0].host` / `ingress.tls.secretName` — domain and TLS cert
- `service.port` — container port exposed by the Service
- `pod.replicas` — replica count
- `container.env` — runtime env vars (see [Configuration & Environment Variables](#configuration--environment-variables) for the names the app actually reads — they must match exactly, e.g. `NEXT_PUBLIC_MAIN_API`, not `NEXT_PUBLIC_API_URL`)
- `container.resources` — CPU/memory requests and limits

**Prerequisites for Kubernetes:**

- Active Kubernetes cluster (managed via Rancher) with NGINX Ingress Controller
- TLS certificate secret in your namespace
- Access to the Rancher UI or `helm`/`kubectl` configured for your cluster

---

## Configuration & Environment Variables

### Environment Variables

| Variable                         | Description            | Required | Default       |
| -------------------------------- | ---------------------- | -------- | ------------- |
| `NEXT_PUBLIC_MAIN_API`           | Backend API base URL   | Yes      | -             |
| `NEXT_PUBLIC_MOSIP_CALLBACK_URL` | MOSIP callback URL     | Yes      | -             |
| `NEXT_PUBLIC_MIDDLEWARE_URL`     | Middleware service URL | Yes      | -             |
| `NODE_ENV`                       | Environment mode       | No       | `development` |
| `PORT`                           | Application port       | No       | `3000`        |

### Production Environment

```env
NEXT_PUBLIC_MAIN_API=https://your-api-domain.example.com
NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://your-api-domain.example.com/programs/mosip/callback
NEXT_PUBLIC_MIDDLEWARE_URL=https://your-middleware-domain.example.com/
NODE_ENV=production
```

### Local Development Environment

```env
NEXT_PUBLIC_MAIN_API=http://localhost:3000
NEXT_PUBLIC_MOSIP_CALLBACK_URL=http://localhost:3000/programs/mosip/callback
NEXT_PUBLIC_MIDDLEWARE_URL=http://localhost:3001/
```

> **Note**: The table above describes `.env.local` for `npm run dev`, where Next.js inlines `NEXT_PUBLIC_*` at build time as usual. In Docker, these same variables are instead injected at **container startup** — see [Docker Deployment](#docker-deployment).

---

## Dependencies & External Integrations

### Core Technologies

| Package       | Version  | Purpose                  |
| ------------- | -------- | ------------------------ |
| Next.js       | ^16.0.10 | React framework with SSR |
| React         | ^19.2.1  | UI library               |
| Redux Toolkit | ^2.5.0   | State management         |
| Material-UI   | ^6.1.8   | Component library        |
| Axios         | ^1.6.8   | HTTP client              |
| Day.js        | ^1.11.10 | Date manipulation        |

### External Services

| Service         | Purpose                      | Documentation                                           |
| --------------- | ---------------------------- | ------------------------------------------------------- |
| **Backend API** | Core data and business logic | See your deployed backend's `/api-docs/` endpoint |
| **MOSIP**       | Identity verification        | [MOSIP Integration](https://docs.mosip.io)              |
| **Middleware**  | Integration middleware       | Internal service                                        |

### Key Dependencies

**Frontend:**

- `@mui/material`, `@mui/icons-material`, `@mui/lab` - UI components
- `@mui/x-data-grid`, `@mui/x-charts`, `@mui/x-date-pickers` - Advanced MUI components
- `react-redux`, `redux-persist` - State management
- `jwt-decode` - JWT token handling
- `recharts` - Charting library
- `sonner` - Toast notifications

**Development:**

- `eslint`, `eslint-config-next` - Code linting
- `@next/bundle-analyzer` - Bundle analysis

---

## Known Limitations & Operational Considerations

### Known Limitations

1. **Single Replica Deployment**: Default Kubernetes deployment runs 1 replica; scale as needed for high availability
2. **Browser Compatibility**: Optimized for modern browsers (Chrome, Firefox, Edge, Safari)
3. **File Upload Size**: CSV file uploads are subject to server-side limits
4. **Session Management**: JWT tokens must be refreshed periodically

### Operational Considerations

1. **Health Checks**: No built-in health check endpoint; consider adding `/api/health` for monitoring
2. **Logging**: Uses console logging; integrate with centralized logging in production
3. **Secrets Management**: Environment variables contain sensitive data; use Kubernetes secrets or vault in production
4. **Rate Limiting**: Backend API rate limits may apply; implement client-side retry logic
5. **Cache Invalidation**: Redux persist may cache stale data; clear cache on version updates

### Resource Requirements

- **Minimum RAM**: 300Mi per instance
- **Recommended RAM**: 500Mi per instance
- **CPU**: 100m per instance
- **Disk**: Minimal (stateless application)

---

## Project Architecture

### Technology Stack

- **Framework**: Next.js 16+ with pages router
- **State Management**: Redux Toolkit with RTK Query
- **UI Library**: Material-UI (MUI) v6
- **Styling**: Sass, Emotion (CSS-in-JS)
- **HTTP Client**: Axios

### Directory Structure

```
ceb-frontend/
├── components/           # Reusable UI components
│   ├── Program/          # Program management components
│   ├── DataTable/        # Data table components
│   └── Layout/           # Application layout components
├── pages/                # Next.js pages (routing)
├── lib/                  # Utilities and Redux store
│   └── features/         # Redux slices
│       ├── program/      # Program CRUD operations
│       ├── user/         # User management
│       └── integrators/  # Integrator assignments
├── config/               # Configuration files
├── context/              # React context providers
├── styles/               # Global styles (Sass)
├── utils/                # Utility functions
├── public/               # Static assets
└── docs/                 # Documentation
```

---

## Key Features

### Program Management

- Multi-step program creation with team assignments and file uploads
- Program status control (approve, reject, pending)
- Team assignment for coordinators and integrators

### Beneficiary Management

- Detailed beneficiary profiles with UIN/VID
- Subsidy configuration with percentage discounts
- Manual authentication support

### User & Role Management

- Role-based access control (Admin, Program Admin, Viewer, Coordinator, Integrator)
- User status management (activate/deactivate)
- Dynamic team management

---

## API Integration

The application integrates with the backend API for:

### Program Operations

- `GET /programs` - Fetch all programs with filtering
- `POST /programs` - Create new programs with file uploads
- `PATCH /programs/:id/coordinators` - Manage program coordinators
- `PATCH /programs/:id/integrators` - Manage program integrators
- `PATCH /programs/:id/status` - Update program status

### User & Beneficiary Operations

- `GET /users` - Fetch users by role
- `GET /programs/:id/beneficiaries` - Fetch program beneficiaries
- `PATCH /programs/:id/beneficiary-subsidy` - Update beneficiary subsidies
- `PATCH /programs/:id/citizen/:uin` - Authenticate beneficiaries

### Data Management

- `POST /programs (FormData)` - Upload CSV files for bulk import
- `PATCH /programs/:id/files` - Upload missing program files

---

## User Workflows

### Creating a Program

1. Navigate to Programs page
2. Click "Add Program" button
3. Complete 3-step form:
    - **Step 1**: Basic information (name, description, dates)
    - **Step 2**: Team selection (coordinators and integrators)
    - **Step 3**: File uploads (products and beneficiaries CSV)
4. System validates and creates the program

### Managing Beneficiaries

1. Open program details from the data table
2. View beneficiary list with subsidy information
3. Click beneficiary row for detailed view
4. Edit personal information (UIN/VID) inline
5. Add/modify/remove product subsidies
6. Save changes with real-time validation

### Team Management

1. Access program details modal
2. Navigate to Coordinators/Integrators tabs
3. Use floating action button to add team members
4. Select from filtered dropdown (excludes already assigned)
5. Remove team members with confirmation dialog

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for how to report bugs, request features, and submit pull requests. This project follows a [Code of Conduct](CODE_OF_CONDUCT.md), and security issues should be reported per [SECURITY.md](SECURITY.md) rather than as public issues.

---

## Additional Resources

- **API Documentation**: See your deployed backend's `/api-docs/` endpoint
- **Material-UI Docs**: [https://mui.com/](https://mui.com/)
- **Redux Toolkit Docs**: [https://redux-toolkit.js.org/](https://redux-toolkit.js.org/)

---

## License

Copyright 2024 CyLab Africa

Licensed under the [Apache License, Version 2.0](LICENSE). You may obtain a copy of the License at http://www.apache.org/licenses/LICENSE-2.0.

Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the [LICENSE](LICENSE) file for the specific language governing permissions and limitations under the License.
