# GitHub Workflow usage

- Prefer the packaged launcher under `bin/`.
- CLI output always uses JSON success/error envelopes.
- `config` commands are local-only and safe before API access.
- Workflow metadata and workflow runs are the provider-native backing for the shared `ci.*` contract.
