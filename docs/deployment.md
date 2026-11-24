# Deployment

How to configure and run the UPMS frontend outside your laptop.

- [Before you deploy](#before-you-deploy)
- [Configuration](#configuration)
- [Run with Docker](#run-with-docker)
- [Run without Docker](#run-without-docker)
- [Behind a domain and HTTPS](#behind-a-domain-and-https)
- [CI/CD in this repository](#cicd-in-this-repository)
- [Troubleshooting](#troubleshooting)

## Before you deploy

The frontend is stateless. It stores nothing on the server, so you can run as many copies as you like behind a load balancer. It does need:

1. **A running [API Gateway](https://github.com/cylab-africa/upms-api-gateway)** (and the services behind it) reachable **from your users' browsers**. The frontend's API calls are made by the browser, not by the server.
2. **The Digital ID middleware**, only if you use MOSIP identity verification.
3. **HTTPS** for anything beyond local testing. The session cookie is marked `secure` when the page is served over HTTPS.

## Configuration

The frontend reads three settings. All are URLs.

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_MAIN_API` | Yes | Base URL of the API Gateway, with no trailing slash. | `https://api.example.com` |
| `NEXT_PUBLIC_MIDDLEWARE_URL` | For MOSIP verification | Base URL of the Digital ID middleware. Keep the trailing slash: the app appends the beneficiary's ID to it. | `https://middleware.example.com/` |
| `NEXT_PUBLIC_MOSIP_CALLBACK_URL` | For MOSIP verification | Gateway endpoint the middleware calls with the verification result. | `https://api.example.com/programs/mosip/callback` |

How you set them depends on how you run the app:

| Run mode | Where to set them |
| --- | --- |
| `npm run dev` | `.env.local` (copy from `.env.example`) |
| `npm run build` + `npm start` | Environment variables **at build time**. Next.js inlines them into the bundle. |
| Docker | `-e` flags or your orchestrator's environment settings, **at container start**. See below. |

> **Browsers must be able to reach every URL above.** `localhost` only works if the browser runs on the same machine as the service.

## Run with Docker

The image reads its configuration when the container starts, so you build it once and reuse it for every environment.

```bash
docker build -t upms-frontend .

docker run -p 3005:3000 \
  -e NEXT_PUBLIC_MAIN_API=https://api.example.com \
  -e NEXT_PUBLIC_MIDDLEWARE_URL=https://middleware.example.com/ \
  -e NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://api.example.com/programs/mosip/callback \
  upms-frontend
```

Then open <http://localhost:3005>.

**What to know**

- The app listens on port **3000 inside the container**. `-p 3005:3000` publishes it on host port 3005.
- On startup, `docker-entrypoint.sh` writes the variables into `public/env.js`, and the app reads them from there. If `NEXT_PUBLIC_MAIN_API` is missing, the container logs a warning and API calls from the browser will fail.
- The base image is `node:20-alpine`. Dependencies install with `npm ci --legacy-peer-deps`.

**Docker Compose**

```yaml
services:
  frontend:
    build: .
    ports:
      - "3005:3000"
    environment:
      NEXT_PUBLIC_MAIN_API: https://api.example.com
      NEXT_PUBLIC_MIDDLEWARE_URL: https://middleware.example.com/
      NEXT_PUBLIC_MOSIP_CALLBACK_URL: https://api.example.com/programs/mosip/callback
```

## Run without Docker

You need Node.js 20 or later.

```bash
npm ci --legacy-peer-deps

# Set the three variables for the build (they are inlined into the bundle)
export NEXT_PUBLIC_MAIN_API=https://api.example.com
export NEXT_PUBLIC_MIDDLEWARE_URL=https://middleware.example.com/
export NEXT_PUBLIC_MOSIP_CALLBACK_URL=https://api.example.com/programs/mosip/callback

npm run build
npm start          # serves on port 3000; set PORT to change it
```

Because the values are inlined at build time here, changing a URL means rebuilding.

## Behind a domain and HTTPS

Put a reverse proxy or ingress in front of the app to handle TLS and your domain name, and forward traffic to port 3000. Any standard setup works (nginx, Caddy, a cloud load balancer, a Kubernetes ingress).

Make sure that:

- The **API Gateway allows your frontend's origin** (CORS). If the browser shows CORS errors, the fix belongs on the gateway.
- All three URLs use `https://` when the frontend itself is served over HTTPS. Browsers block an HTTPS page from calling plain `http://` APIs ("mixed content").
- The middleware is allowed to be embedded in an iframe on your frontend's domain.

## CI/CD in this repository

The workflows in [`.github/workflows/`](../.github/workflows/) and the Kubernetes values in [`.github/kubernetes/`](../.github/kubernetes/) are what Upanzi uses for its own deployment. **They depend on private infrastructure** (a shared pipeline in a private repository and private secrets), so they will not run as-is in a fork. Use them as a reference, and delete or replace them for your own setup.

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `prod.yml` | Push to `main` or a tag | Builds the Docker image and pushes it to Docker Hub as `main` and `main-<version>`. |
| `uat.yml` | Push to `uat` | Same, tagged `uat` and `uat-<version>`. |
| `deploy-k8.yaml` | Pull request to `main` or `uat`; pushes | Calls Upanzi's shared build, test and deploy pipeline. |
| `vapt.yml` | Push or PR to `main`, weekly | Security scans (CodeQL, Semgrep, Trivy, dependency audit). |

Docker Hub publishing needs the repository secrets `DOCKERHUB_USERNAME`, `DOCKERHUB_PASSWORD` and `IMAGE_NAME`. The app's own URLs are **not** CI secrets, because they are supplied when the container runs.

Release flow: changes go through a pull request into `uat`, are tested there, and are then promoted to `main`.

## Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| Login or every data request fails | The API Gateway isn't running, or `NEXT_PUBLIC_MAIN_API` is wrong. Open the browser's network tab and check where requests go. |
| Browser console shows CORS errors | The gateway doesn't allow your frontend's origin. Fix it in the gateway configuration. |
| "Mixed content" errors on a deployed site | The page is HTTPS but an API URL is `http://`. Use HTTPS for all three URLs. |
| Container log: `NEXT_PUBLIC_MAIN_API is not set` | You didn't pass `-e NEXT_PUBLIC_MAIN_API=...` to `docker run`. |
| Changed an env var but nothing changed | Docker: restart the container. Without Docker: rebuild, since values are inlined at build time. |
| MOSIP verification dialog is blank | `NEXT_PUBLIC_MIDDLEWARE_URL` is wrong or unreachable from the browser, or the middleware blocks iframe embedding. |
| `npm install` fails with a peer-dependency error | Use `npm install --legacy-peer-deps`, as the Dockerfile does. |
| Redirected to the login page on every page | The session cookie isn't being set. Check that you're not blocking cookies, and that the site is served consistently over HTTP or HTTPS. |
