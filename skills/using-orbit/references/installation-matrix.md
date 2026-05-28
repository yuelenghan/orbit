# Installation Matrix

## Always install

- `using-orbit`

## Scenario skills

Install only the scenario skills needed for the current environment:

- `code-review`
- `sprint-kickoff`
- `delivery-metrics`
- `security-fix-guide`
- `knowledge-capture`
- `pentest`
- `gate-remediation`

## Provider skills by capability domain

| Capability Domain | Skills |
| --- | --- |
| `repo` | `bitbucket` |
| `tracker` | `jira` |
| `docs` | `confluence` |
| `ci` | `jenkins` |
| `security_scan` | `fortify` |
| `quality` | `sonarqube` |

## Local helper skills

- `pentest` → `api-pentest`, `network-pentest`, `cloud-pentest`

These are local helper skills routed by `pentest`, not external provider skills.

## Installation rule

Copy only the required `skills/<name>` directories into the host's skill directory.
Do not introduce a bundle layer.
Do not require a `dist/` install tree.
