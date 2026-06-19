# Security Policy

## Reporting a vulnerability

If you discover a security issue in Orbit, **do not open a public GitHub issue**. Report it privately instead so we can assess and address it before public disclosure.

Preferred channels, in order:

1. Use GitHub's **Report a vulnerability** flow on the repository's **Security → Advisories** tab. This keeps the report private to maintainers.
2. If you cannot use GitHub Security Advisories, email the maintainers with the details of the issue.

Please include:

- the affected skill or file
- reproduction steps
- the observed impact
- any environment or host details necessary to explain the issue

We will acknowledge receipt as soon as we can and work with you on a fix and coordinated disclosure.

## What not to include

Do not include real secrets, credentials, tokens, private infrastructure URLs, internal hostnames, or personal data in any report. Redact them before sending.

## Scope

Orbit is a repository of reusable skills and supporting documentation for AI-agent-driven engineering workflows.

Security reports are most useful when they identify:

- unsafe skill behavior or risky defaults
- misleading guidance that could cause data exposure or destructive actions
- credential or token handling issues
- packaging, launcher, or runtime issues that could create security risk

## Public discussion

Non-sensitive bug reports, feature requests, and usage questions can use regular GitHub issues. Reserve the private channels above for vulnerabilities and sensitive security issues.
