# Provider Linking Strategy

Use this order when a workflow needs to connect pull requests, issues, commits, or design context across systems:

1. Explicit user-provided linkage
2. Native provider linkage in the selected provider
3. Issue-key extraction from branch names, pull request titles, pull request bodies, and commit messages
4. Degraded mode with explicit missing-context reporting

## Rules

- Linking failure is not automatically a scenario failure unless that context is explicitly required by the scenario.
- Provider-native linkage is an enhancement, not a baseline assumption.
- Scenario output must clearly state when linking fell back or remained unresolved.
