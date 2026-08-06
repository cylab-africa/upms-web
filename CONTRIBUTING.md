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

1. Fork the repository and create a branch from `main`
2. Follow the existing code structure and patterns
3. Use Material-UI components consistently
4. Implement proper error handling and loading states
5. Test all functionality before submitting
6. Open a PR with a clear description of what changed and why

## Code conventions

- Components live in `components/`, pages in `pages/`
- State management via Redux Toolkit slices in `lib/features/`
- Use Axios instances from `lib/` for API calls, not raw `fetch`

## Environment setup

Follow the [Getting Started](README.md#getting-started) guide in the README, using `.env.example` as your template. Never commit `.env.local` or any file containing real credentials.

## Docker / runtime configuration

`NEXT_PUBLIC_*` environment variables are injected at **container startup** by `docker-entrypoint.sh`, not baked in at build time — see the Dockerfile and `config/default.js` for how this works. If you're changing how configuration is loaded, keep this runtime-injection behavior intact so a single built image can run across environments.
