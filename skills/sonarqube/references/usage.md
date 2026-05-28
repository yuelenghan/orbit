# usage

## Choose the packaged launcher

Run commands only through `${SONARQUBE_SKILL_DIR}/bin/sonarqube`.
Do not bypass the packaged launcher with `node dist/cli.js`, `curl`, `python`, ad hoc `fetch`, or raw SonarQube `/api/...` requests.
Do not override `HOME` or `CODEX_HOME`, and do not read another user's `~/.config/sonarqube*` files, unless the user explicitly asks to switch environments.
The packaged launcher prefers a compatible system Node runtime first. If one is not available, it will fall back to a bundled runtime from older packages when present, otherwise it bootstraps the required Node runtime into the local cache on first run.
The default bootstrap mirror is `https://mirrors.aliyun.com/nodejs-release`, and the packaged bootstrap targets are `darwin-arm64`, `linux-arm64`, `linux-x64`, and `win32-x64`.

## Project references

Users usually give the visible SonarQube project `name`, not the internal project `key`.
Pass that name directly to `--project` or `--projects`; the packaged CLI resolves the key automatically for `analysis`, `quality-gate`, `project get`, and `issue search`.
For branch- or pull-request-scoped quality gate reads, keep the visible project name on `--project` and add exactly one of `--branch` or `--pull-request`.
For branch- or pull-request-scoped issue reads, keep exactly one visible project name on `--projects` and add exactly one of `--branch` or `--pull-request`.
The same rule applies to project-scoped hotspot reads such as `sonarqube hotspot search --project sample-service ...`.
The same name-first behavior now applies to project governance groups such as `project-branch`, `project-link`, `project-pull-request`, `project-tag`, `webhook`, `permission`, `new-code`, and project-scoped `setting` commands.
If one issue query spans multiple projects, keep it as one `sonarqube issue search --projects project-a,project-b ...` command instead of running one search per project and merging the output yourself.
Only ask the user for a project key when the CLI reports that the name is ambiguous or that the current token cannot resolve project names.

## Other visible SonarQube objects

When users refer to quality profiles, treat the visible profile `name` as the default input and pass it to `--profile`; the packaged CLI resolves the underlying profile key when an API needs one.
When a project link or webhook deletion/update needs an internal id, pass the visible `name` to `--link` or `--webhook`; the packaged CLI resolves the id first.
For permission templates and ALM settings, prefer the visible template or setting name/key shown in SonarQube and only ask for an internal id when the CLI reports ambiguity.

## Configure before the first API call

If a concrete read or write command returns `CONFIG_ERROR`, configure SonarQube first:

- `sonarqube config set --base-url <URL> --token <TOKEN>`
- or set `SONARQUBE_BASE_URL` and `SONARQUBE_TOKEN`
- use `sonarqube runtime doctor` to verify the runtime and config state

If the user has already provided a base URL and token in the conversation, run the packaged `config set` command yourself and continue the original task instead of asking the user to configure it manually.
Do not echo pasted tokens back in user-visible text; advise rotation after use.
After configuration, stay inside the current packaged-skill environment instead of jumping to a different `HOME` or external config file.
`sonarqube runtime doctor` now reports the resolved runtime mode, runtime path, cache directory, mirror URL, and config readability.

## Base URL behavior

`--base-url` may include a reverse-proxy path prefix such as `/sonar`.
All packaged CLI requests must preserve that prefix when calling `/api/...` endpoints.

## Read priorities

Prefer `analysis result` for scan summaries and `issue get` for one issue's full detail.
Use `quality-gate list` and `quality-gate show` when the user asks about gate definitions rather than one project's current status.
For a branch or pull request gate status, use `quality-gate get --project <projectNameOrKey>` with exactly one of `--branch <branch>` or `--pull-request <key>`.
For branch or pull-request issue details, use `issue search --projects <projectNameOrKey>` with exactly one of `--branch <branch>` or `--pull-request <key>` instead of guessing from the main-project issue list.
Use `metric search` / `metric types` for the metric catalog, `rule search` / `rule get` for rule metadata, and `hotspot search` / `hotspot get` for security hotspot reads.
Use `project`, `project-branch`, `project-link`, `project-pull-request`, and `project-tag` for governance workflows instead of raw `/api/projects*` calls.
Use `quality-profile`, `new-code`, and `setting` for quality configuration workflows.
Use `user`, `group`, `permission`, `system`, `webhook`, `alm-integration`, and `alm-setting` for management and integration workflows.
Prefer `references/commands.md` and `examples/common-workflows.md` before falling back to CLI help.
When exact syntax is still unclear, use `sonarqube <group> --help` or `sonarqube <group> <action> --help` before guessing flags.
When composing shell snippets around SonarQube output, avoid `status` as a shell variable name. In zsh, `$status` is a read-only special parameter, so assignments such as `status=$(...)` fail with `read-only variable: status`. Prefer names such as `gate_status`, `quality_gate_status`, or `exit_code` instead.
Do not treat `report/*/sonarqube/*` files as live source of truth for a current user request unless the user explicitly asks for a historical comparison.
