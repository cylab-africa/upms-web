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
- [Design & UI/UX](#design--uiux)
- [Contributing](#contributing)
- [Additional Resources](#additional-resources)

---

## Project Overview

The **Upanzi Program Management System (UPMS)** is a robust frontend application designed to streamline the organization and management of social protection programs. It consumes the API gateway from the Backend API and provides a comprehensive interface for program administrators, coordinators, and integrators.

### What This Service Does

- **Program Lifecycle Management**: Create, approve, reject, and manage programs with multi-step workflows
- **Team Assignment**: Assign and manage coordinators and integrators for each program
- **Beneficiary Management**: Handle beneficiary profiles, subsidies, and authentication
- **Role-Based Access Control**: Support for Admin, Program Admin, Viewer, Coordinator, and Integrator roles
- **Notifications**: Google Chat integration for demo request notifications
- **Data Import**: Bulk import of beneficiaries and products via CSV files

---

## Current Status

| Aspect            | Status                                                                            |
| ----------------- | --------------------------------------------------------------------------------- |
| **Project Phase** | Production                                                                        |
| **Version**       | 1.0.12                                                                             |
| **Live URL**      | [https://example.com](https://example.com/) |
| **Backend API**   | [https://example.com](https://example.com)                        |
| **Docker Image**  | [`cylabinterop/ceb-frontend:latest`](https://hub.docker.com/r/cylabinterop/ceb-frontend) |
| **CI/CD**         | GitHub Actions → DockerHub                                                              |

---

## Getting Started

### Prerequisites

- **Node.js**: version 16.0 or higher
- **npm** or **yarn**: package manager
- **Git**: for cloning the repository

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

    Copy the example file and fill in your values:

    ```bash
    cp .env.example .env.local
    ```

    See [Configuration & Environment Variables](#configuration--environment-variables) for descriptions of each variable.

4. **Run the development server**

    ```bash
    npm run dev
    # or
    yarn dev
    ```

5. **Access the application**

    Open [http://localhost:3005](http://localhost:3005) in your browser.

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

1. **Build the Docker image**

    Pass your environment values as build arguments (`NEXT_PUBLIC_*` variables are inlined into the client bundle at build time):

    ```bash
    docker build \
      --build-arg NEXT_PUBLIC_MAIN_API=https://your-api-domain.example.com \
      --build-arg NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://your-api-domain.example.com/programs/mosip/callback \
      --build-arg NEXT_PUBLIC_MIDDLEWARE_URL=https://your-middleware-domain.example.com/ \
      --build-arg GOOGLE_CHAT_WEBHOOK_URL=<your-webhook-url> \
      -t ceb-frontend:latest .
    ```

2. **Run the container**

    ```bash
    docker run -p 3005:3000 ceb-frontend:latest
    ```

3. **Access the application** at [http://localhost:3005](http://localhost:3005)

#### Dockerfile Summary

- **Base Image**: `node:20-alpine`
- **Working Directory**: `/usr/src/app`
- **Exposed Port**: `3000`
- **Build Command**: `npm run build`
- **Start Command**: `npm start`

### CI/CD Pipeline (GitHub Actions)

The project uses GitHub Actions for continuous integration and deployment:

- **Trigger**: Push to `bridge-main` branch
- **Actions**:
    1. Build Docker image
    2. Push to DockerHub with tags:
        - `cylabinterop/ceb-frontend:staging`
        - `cylabinterop/ceb-frontend:staging-<version>`

**Required GitHub Secrets:**

- `DOCKERHUB_USERNAME`
- `DOCKERHUB_PASSWORD`
- `IMAGE_NAME`

### Kubernetes Deployment

The application includes a reference Kubernetes manifest (`kubernetes-deployment.yaml`).

> **Note**: The manifest contains deployment-specific values (namespace, ingress hostname, TLS secret name, image name). Update these for your own cluster before applying.

1. **Edit the manifest** — update the following fields to match your environment:
    - `namespace` → your target namespace
    - `host` in the Ingress rules → your domain
    - `secretName` in the TLS block → your TLS certificate secret
    - `image` in the Deployment → your Docker image reference

2. **Apply the manifest**

    ```bash
    kubectl apply -f kubernetes-deployment.yaml
    ```

3. **Resources created**:
    - **Service**: ClusterIP on port 3000
    - **Deployment**: 1 replica (scale as needed)
    - **Ingress**: NGINX with TLS
    - **ServiceAccount** and **Secret** for env vars

4. **Resource Limits**:
    - CPU: 100m
    - Memory: 300Mi request, 500Mi limit

**Prerequisites for Kubernetes:**

- Active Kubernetes cluster with NGINX Ingress Controller
- TLS certificate secret in your namespace
- `kubectl` configured for your cluster

---

## Configuration & Environment Variables

### Environment Variables

| Variable                         | Description                                              | Required | Default       |
| -------------------------------- | -------------------------------------------------------- | -------- | ------------- |
| `NEXT_PUBLIC_MAIN_API`           | Backend API base URL                                     | Yes      | -             |
| `NEXT_PUBLIC_MOSIP_CALLBACK_URL` | MOSIP callback URL                                       | Yes      | -             |
| `NEXT_PUBLIC_MIDDLEWARE_URL`     | Middleware service URL                                   | Yes      | -             |
| `GOOGLE_CHAT_WEBHOOK_URL`        | Google Chat webhook for notifications (server-side only) | No       | -             |
| `NODE_ENV`                       | Environment mode                                         | No       | `development` |
| `PORT`                           | Application port                                         | No       | `3000`        |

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
| **Backend API** | Core data and business logic | [API Docs](https://example.com/api-docs/) |
| **MOSIP**       | Identity verification        | [MOSIP Integration](https://docs.mosip.io)              |
| **Google Chat** | Demo request notifications   | [Google Chat Setup](docs/GOOGLE-CHAT-NOTIFICATIONS.md)  |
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

### Notifications & Integrations

- Google Chat integration for demo request notifications
- Real-time alerts with formatted cards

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

## Design & UI/UX

### Wireframes

- Created using [Figma](https://www.figma.com/)
- [View Wireframes](https://example.com/prototype)

### Design System

- **Material-UI Components**: Consistent design language
- **Responsive Design**: Mobile-first approach
- **Color Scheme**: Primary blue theme with semantic colors
- **Typography**: Material Design typography scales

---

## Contributing

Contributions are welcome! Here's how to get started:

1. **Report bugs or request features** — open an issue on GitHub and include steps to reproduce (for bugs) or a clear use-case description (for features).

2. **Submit a pull request**:
    - Fork the repository and create a branch from `main`
    - Follow the existing code structure and patterns
    - Use Material-UI components consistently
    - Implement proper error handling and loading states
    - Test all functionality before submitting
    - Open a PR with a clear description of what changed and why

3. **Code conventions**:
    - Components live in `components/`, pages in `pages/`
    - State management via Redux Toolkit slices in `lib/features/`
    - Use Axios instances from `lib/` for API calls, not raw `fetch`

4. **Environment setup** — follow the [Getting Started](#getting-started) guide; use `.env.example` as your template.

---

## Additional Resources

- **Backend API**: [https://example.com](https://example.com)
- **API Documentation**: [https://example.com/api-docs/](https://example.com/api-docs/)
- **Google Chat Setup**: [docs/GOOGLE-CHAT-NOTIFICATIONS.md](docs/GOOGLE-CHAT-NOTIFICATIONS.md)
- **Material-UI Docs**: [https://mui.com/](https://mui.com/)
- **Redux Toolkit Docs**: [https://redux-toolkit.js.org/](https://redux-toolkit.js.org/)

---

![System Architecture](./docs/system-architecure/image.png)

---

## License

This project is released under the [Unlicense](LICENSE) — it is free and unencumbered software released into the public domain. You may copy, modify, publish, use, or distribute it for any purpose without restriction.
