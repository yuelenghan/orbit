# Usage notes

Resolve `BIN` to the packaged launcher path for this session instead of calling `node dist/cli.js` directly.

Runtime behavior:
- The launcher first reuses a compatible system Node runtime when available (currently Node `>= 20`), and only downloads the required runtime into the local cache when the machine does not already have one.
- Supported bootstrap targets: `darwin-arm64`, `darwin-x64`, `linux-arm64`, `linux-x64`, `win32-x64`.
- Use `JIRA_RUNTIME_BASE_URL` to override the default runtime mirror when a different mirror source is required.

Execution policy:
1. Check configuration first:
   - `BIN config get`
2. If config is missing, set it:
   - `BIN config set --base-url <url> --token <PAT>`
3. Run business commands through `BIN` and consume structured JSON.
4. Before write operations, confirm the target resource with the user.
5. For sprint state changes, resolve the sprint first with `BIN agile sprint get --id <SPRINT_ID>`, then run `BIN agile sprint update --id <SPRINT_ID> --state <STATE>`.
6. When `BIN agile sprint update` changes sprint state, the CLI preserves the current sprint name and dates automatically; do not try to call Jira REST APIs directly to work around missing fields.
7. For issue transitions, start with `BIN issue transition list --key <ISSUE_KEY>` so you can see the transition field requirements. When `resolution` is required, read choices with `BIN meta resolutions` and run `BIN issue transition apply --key <ISSUE_KEY> --transition <ID_OR_NAME> --resolution <ID_OR_NAME>`.
