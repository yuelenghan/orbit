# Provider Resolution

## Runtime configuration

The installed sibling skill set is the runtime configuration.

## Resolution rules

### Required

- 0 providers: stop and tell the user which skill to install
- 1 provider: use it
- multiple providers: do not guess; ask the user to select one

### Optional

- 0 providers: continue in degraded mode and report skipped work
- 1 provider: use it
- multiple providers: ask only if the scenario actually needs that capability in the current run

### One of

- if the user explicitly chose a documented non-provider fallback route such as `report_mode`, use that route even when provider skills are installed
- if the user named the source or explicitly selected a documented route set, use the matching route or route set
- if the scenario explicitly allows concurrent routes and this run selected more than one valid route, use the selected route set without asking again
- if exactly one route is available, use it
- if multiple routes are available, ask which route to use
- if the scenario explicitly allows concurrent routes, that question may offer a route set such as `quality`, `security_scan`, or both
- if no provider route exists but a documented fallback route exists, use the fallback
- otherwise stop

## Normalized input rule

When a shared scenario contract passes repo, tracker, or docs context through a provider workflow, use the normalized input names from `common-input-contract.md`.
Do not reintroduce provider-specific names as primary scenario fields for those shared capability inputs.

## GitHub provider

- GitHub is a repo provider route, so its use follows the same Required / Optional / One of rules above.
- When GitHub is selected, keep GitHub-specific fallback routes and provider-native link resolution separate from the general provider-selection rules.
- When a scenario asks for GitHub input only, do not substitute Bitbucket route names or fields.
- Apply the normalized input rule above to GitHub flows as well.
