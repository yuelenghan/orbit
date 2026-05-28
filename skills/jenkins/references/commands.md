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

## Build operations

- `build get --job <path> --number <number-or-alias>` — read one build summary.
- `build console --job <path> --number <number-or-alias> [--tail <lines>]` — read build console text.

## Queue operations

- `queue list` — list queue items.
- `queue get --id <ID>` — read one queue item.
- `queue cancel --id <ID>` — cancel one queue item.

## System operations

- `system info` — read controller summary information.
