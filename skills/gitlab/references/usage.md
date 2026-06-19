# GitLab usage

- Prefer the packaged launcher under `bin/`.
- CLI output always uses JSON success/error envelopes.
- `config` commands are local-only and safe before API access.
- Runtime diagnostics (`version`, `doctor`) must not require network access.
- Merge requests are the GitLab implementation of the shared `repo.pr.*` capability surface.
