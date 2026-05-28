# Usage guidance

## Choose the packaged launcher

Run commands only through the packaged launcher via `${JENKINS_SKILL_DIR}`:

- macOS/Linux: `${JENKINS_SKILL_DIR}/bin/jenkins`
- Windows: `${JENKINS_SKILL_DIR}\bin\jenkins.cmd`

`${JENKINS_SKILL_DIR}` is a documentation placeholder, not a guaranteed shell environment variable.
If the host has not resolved that placeholder, do not execute `${JENKINS_SKILL_DIR}/bin/jenkins` or `${JENKINS_SKILL_DIR}\bin\jenkins.cmd` literally.
Resolve the launcher to a real path once before the first CLI call and reuse it as `BIN`.
Check the current workspace install first, such as `.claude/skills/jenkins/bin/jenkins` or `.Codex/skills/jenkins/bin/jenkins`, then fall back to the host-provided installed skill directory when available.
Do not bypass launchers with `node dist/cli.js`.

## Environment and platform scope

- This skill targets Jenkins controller APIs.
- The launcher first reuses a compatible system Node runtime when available (currently Node `>= 20`), and only downloads the required runtime into the local cache when the machine does not already have one.
- Supported bootstrap targets: `darwin-arm64`, `linux-arm64`, `linux-x64`, `win32-x64`.
- Use `JENKINS_RUNTIME_BASE_URL` to override the default runtime mirror when a different mirror source is required.
- v1 auth uses `config set --base-url <URL> --user <USER> --token <TOKEN>`.
- Treat `--job` and `--folder` as slash-separated Jenkins paths such as `folder-a/service-build`.
- Do not call Jenkins REST endpoints directly from skill content.

## Read vs write behavior

- Read operations should return stable, structured output whenever possible.
- Successful CLI reads return a JSON envelope shaped like `{"ok":true,"data":...}`.
- When a follow-up script needs the result set, parse the JSON envelope first and read from `payload["data"]` rather than treating stdout as a bare object or array.
- For a concrete read task, start with the shortest command path that can answer it.
- For root job inventory, run `job list` directly.
- Do not run `version`, `doctor`, or `--help` first unless the user asked for diagnostics or the launcher itself is failing.
- When exact CLI flags are unclear, use the packaged launcher with `<group> --help` or `<group> <action> --help` instead of guessing syntax.
- Write operations must be explicit and auditable.
- When write operations fail, return clear reasons and preserve actionable context for retry.
- Jenkins queue follow-up should use `queue get` until an `executable` field appears, then switch to `build get` or `build console`.
- `job build-with-params` accepts JSON object input only in v1. File parameters and other specialized Jenkins parameter types are out of scope for this version.

## Configuration flow

1. Resolve `BIN` once for the session, then run `BIN config get` before any `job`, `build`, `queue`, or `system` command.
2. Treat `{"ok":false,"error":{"code":"CONFIG_ERROR",...}}`, `stored config was not found`, or any unusable config metadata as "not configured yet".
3. When config is missing, stop and configure first:
   - `BIN config set --base-url <URL> --user <USER> --token <API_TOKEN>`
4. Jenkins persists that config at `~/.config/jenkins-cli/config.json`, matching Bitbucket's `~/.config/bitbucket-cli/config.json` layout.
5. After `config set`, rerun `BIN config get` and verify it succeeds before retrying the original Jenkins business command.
6. When the initial config state is unknown, do not run `config get` in parallel with `job list`, `job get`, `job build`, `build get`, `queue list`, or `system info`.
7. After config is verified, run the shortest business command that answers the user request.
8. Before write operations, confirm the target job or queue item with the user.

Example for job inventory on a fresh install:

1. `BIN config get`
2. If missing: `BIN config set --base-url <URL> --user <USER> --token <API_TOKEN>`
3. `BIN config get`
4. `BIN job list`
