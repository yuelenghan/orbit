# Installation Matrix

## Always install

- `using-orbit`

## Scenario skills

Install only the scenario skills needed for the current environment:

- `code-review`
- `sprint-kickoff`
- `change-implementation`
- `delivery-metrics`
- `security-fix-guide`
- `knowledge-capture`
- `pentest`
- `gate-remediation`

## Current provider skills by capability domain

| Capability Domain | Skills |
| --- | --- |
| `repo` | `bitbucket`, `github`, `gitlab` |
| `tracker` | `jira`, `github-issue` |
| `docs` | `confluence`, `obsidian` |
| `ci` | `jenkins`, `github-workflow` |
| `security_scan` | `fortify` |
| `quality` | `sonarqube` |

These are the provider skills currently shipped in this repository, not an exhaustive final set.
Additional provider skills may be added under any capability domain as sibling skills without changing scenario-level capability names.

## Multi-provider installation note

- Provider skills install as sibling skills under the same capability domain.
- A capability domain may have one or more provider skills available at the same time.
- Keep additional providers alongside existing providers in this matrix instead of introducing a bundle layer or a separate shared runtime.
- The current `repo` capability is one example: `bitbucket`, `github`, and `gitlab` install as sibling provider skills.

## Local helper skills

- `pentest` → `api-pentest`, `network-pentest`, `cloud-pentest`

These are local helper skills routed by `pentest`, not external provider skills.

## Installation rule

Copy only the required `skills/<name>` directories into the host's skill directory.
Do not introduce a bundle layer.
Do not require a `dist/` install tree.
