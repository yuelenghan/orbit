Packaged Confluence Data Center skill runtime.
Launcher behavior:
- Reuse a compatible system Node runtime when available.
- Otherwise use a bundled runtime when present or bootstrap a target-specific runtime from the configured mirror.
- Override the default mirror with `CONFLUENCE_RUNTIME_BASE_URL` when needed.
