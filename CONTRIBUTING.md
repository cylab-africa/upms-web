# Contributing to UPMS

Thanks for helping out. By taking part, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Report a bug or suggest a feature

Check the existing issues first, then open a new one using the bug or feature template.

**Security problems:** don't open a public issue. Follow [SECURITY.md](SECURITY.md).

## Open a pull request

1. Fork the repository and create a branch from `uat`.
2. Make your change. The [development guide](docs/development.md) explains how the code is organized.
3. Run `npm run lint` and `npm run build`, and test your change in the browser for each role it affects.
4. Open a pull request **into `uat`**. GitHub selects `main` by default, so change the base branch.

Maintainers test changes on `uat` and then promote them to `main`.

Never commit `.env.local` or any file with real credentials or personal data.
