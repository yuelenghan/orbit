# Jenkins CLI command reference

Use the packaged launcher through `${JENKINS_SKILL_DIR}` so commands work from the current shell directory:

- macOS/Linux: `${JENKINS_SKILL_DIR}/bin/jenkins <command> [options]`
- Windows: `${JENKINS_SKILL_DIR}\bin\jenkins.cmd <command> [options]`

`${JENKINS_SKILL_DIR}` is a documentation placeholder. Resolve it to a real launcher path before executing commands when the host has not already substituted it.

## Core diagnostics

- `version` — print runtime and build version information.
- `doctor` — run local environment and configuration diagnostics.

## Help discovery

- `jenkins <group> --help` — show help for a command group.
- `jenkins <group> <action> --help` — show help for a specific action.
- `jenkins <group> -h` and `jenkins <group> <action> -h` — short forms of the same help output.

## Configuration

- `config set --base-url <URL> --user <USER> --token <TOKEN>` — store Jenkins base URL, user, and API token locally at `~/.config/jenkins-cli/config.json`.
- `config get` — read stored config metadata and the resolved config path.
- `config clear` — remove stored config from the resolved config path.

## Job operations

- `job list [--folder <path>]` — list jobs at the root or under a folder path.
- `job get --job <path>` — read one job summary.
- `job build --job <path>` — trigger a non-parameterized job.
- `job build-with-params --job <path> (--params-json <JSON> | --params-file <path>)` — trigger a parameterized job from a JSON object.
- `job create --job <path> [--config-xml-file <path>]` — create a freestyle job. The leaf segment of `--job` becomes the new job name; parent segments select the parent folder. When `--config-xml-file` is omitted, a minimal default freestyle config.xml is used.
- `job create-folder --folder <path> [--config-xml-file <path>]` — create a folder. The leaf segment of `--folder` becomes the new folder name. When `--config-xml-file` is omitted, a minimal CloudBees Folder config.xml is used.
- `job create-multi-branch --job <path> (--config-xml-file <path> | --repo-url <url> [--credentials-id <id>])` — create a multi-branch pipeline. With `--repo-url`, generates a Workflow multi-branch project that scans every branch for `Jenkinsfile`.
- `job copy --from <path> --to <path>` — copy an existing job. `--from` and `--to` must share the same parent folder; only the leaf name may differ.
- `job get-config --job <path>` — read the raw `config.xml` of a job. Returns the full XML text, useful for inspection or as a template before `job copy` or `job reconfig`.
- `job reconfig --job <path> --config-xml-file <path>` — replace a job's `config.xml` with the contents of the given file. A common workflow is `job get-config` → edit locally → `job reconfig`.
- `job delete --job <path>` — delete a job permanently.

## Build operations

- `build get --job <path> --number <number-or-alias>` — read one build summary.
  - `--number` accepts numeric build IDs or aliases: `lastBuild`, `lastCompletedBuild`, `lastStableBuild`, `lastSuccessfulBuild`.
  - Returned fields: `result` (SUCCESS/FAILURE/UNSTABLE/ABORTED/null), `building` (boolean), `duration` (ms), `timestamp` (epoch ms), `number`, `displayName`, `fullDisplayName`, `id`, `queueId`, `url`, `artifacts` (array, may be empty), `description`, `keepLog`.
  - When `building` is `true`, `result` may be `null` — the build is still running. Poll until `building` becomes `false` for a final result.
  - Multi-branch pipeline builds use `--job <folder>/<repo>/<branch>` path format.
- `build console --job <path> --number <number-or-alias> [--tail <lines>]` — read build console text.
  - Use `--tail <N>` to read only the last N lines. Omit for full console output.

## Queue operations

- `queue list` — list queue items.
- `queue get --id <ID>` — read one queue item.
- `queue cancel --id <ID>` — cancel one queue item.

## System operations

- `system info` — read controller summary information.
