# Contributing to UPMS

Thanks for your interest in contributing to the Upanzi Program Management System (UPMS) frontend! This document covers the practical details of getting a change merged.

By participating in this project, you agree to abide by the [Code of Conduct](CODE_OF_CONDUCT.md).

## Reporting bugs or requesting features

Open an issue on GitHub and include:

- **For bugs**: steps to reproduce, expected vs. actual behavior, and relevant environment details (browser, Node version, etc.)
- **For features**: a clear use-case description and, if possible, the workflow it unblocks

Check existing issues first to avoid duplicates.

## Reporting security vulnerabilities

Do **not** open a public issue for security vulnerabilities. See [SECURITY.md](SECURITY.md) for the disclosure process.

## Submitting a pull request

1. Fork the repository and create a branch from `uat`
2. Follow the existing code structure and patterns (see the [development guide](docs/development.md))
3. Use Material-UI components consistently
4. Implement proper error handling and loading states
5. Run `npm run lint` and `npm run build`, and test your change in the browser
6. Open a PR **targeting `uat`**, using the PR template to describe what changed and why

Changes are tested on `uat` and then promoted to `main` by the maintainers.

## Code conventions

- Components live in `components/`, pages in `pages/`
- State management via Redux Toolkit slices in `lib/features/`
- Add API calls as RTK Query endpoints in `lib/features/`, not as raw `fetch` calls in components (see [Adding an API endpoint](docs/development.md#adding-an-api-endpoint))

## Environment setup

Follow the [Quick start](README.md#quick-start) guide in the README, using `.env.example` as your template. Never commit `.env.local` or any file containing real credentials.

## Docker / runtime configuration

`NEXT_PUBLIC_*` environment variables are injected at **container startup** by `docker-entrypoint.sh`, not baked in at build time — see the Dockerfile and `config/default.js` for how this works. If you're changing how configuration is loaded, keep this runtime-injection behavior intact so a single built image can run across environments.
