# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please **do not** open
a public GitHub issue.

Instead, report it privately using [GitHub's private vulnerability reporting](../../security/advisories/new)
for this repository. If that is not available, email the maintainers at
[upanzi@andrew.cmu.edu](mailto:upanzi@andrew.cmu.edu).

Please include:

- A description of the vulnerability and its potential impact
- Steps to reproduce (proof-of-concept code or requests are helpful)
- The affected version/commit

We will acknowledge your report as soon as possible and keep you updated as we
investigate and fix the issue. Please give us a reasonable amount of time to
address the issue before any public disclosure.

## Scope

This policy covers the UPMS frontend application in this repository, including:

- Application code (authentication, authorization, data handling)
- Docker/deployment configuration
- Third-party dependencies (please also consider reporting upstream if the
  vulnerability originates in a dependency)

## Supported Versions

This project does not yet maintain multiple release lines. Only the latest release on `main`
is supported. Security fixes are developed on a branch, tested on `uat`, and then promoted to `main`.


