---
name: jenkins
description: Use when the user needs Jenkins job, build, queue, controller-summary, configuration, or other local jenkins CLI operations.
argument-hint: [request]
allowed-tools: Bash
metadata:
  author: Orbit contributors
  version: "1.0.1"
---

# Jenkins Skill

Use this skill to operate **Jenkins controllers** through the packaged launcher and local CLI runtime.

## Runtime and execution

Always run the packaged launcher through `${JENKINS_SKILL_DIR}` so it works from the user's current working directory:

- macOS/Linux: `${JENKINS_SKILL_DIR}/bin/jenkins`
- Windows: `${JENKINS_SKILL_DIR}\bin\jenkins.cmd`

`${JENKINS_SKILL_DIR}` is a documentation placeholder, not a guaranteed shell environment variable.
Do not execute `${JENKINS_SKILL_DIR}/bin/jenkins` or `${JENKINS_SKILL_DIR}\bin\jenkins.cmd` literally when the host has not resolved that placeholder.
Resolve `BIN` to a real launcher path once before the first CLI call.
When the host leaves the placeholder unresolved, check the current workspace install first, such as `.claude/skills/jenkins/bin/jenkins` or `.Codex/skills/jenkins/bin/jenkins`, then fall back to the host-provided installed skill directory when available.
Do not call `node dist/cli.js` directly.
Do not start with `version`, `doctor`, or `--help` when the user already asked for a concrete Jenkins read or write task, unless the launcher itself is failing.
When exact command syntax is unclear, use the packaged launcher with `<group> --help` or `<group> <action> --help` before guessing flags.
The launcher first reuses a compatible system Node runtime when available (currently Node `>= 20`), and only downloads the required runtime into the local cache when the machine does not already have one.

## Configuration-first execution

Before any `job`, `build`, `queue`, or `system` command, run `BIN config get` sequentially.
If that call returns `ok: false`, `CONFIG_ERROR`, or `stored config was not found`, stop the workflow and guide the user through configuration before attempting any Jenkins business command.
Use `BIN config set --base-url <URL> --user <USER> --token <API_TOKEN>` for first-time setup.
Persisted config lives at `~/.config/jenkins-cli/config.json`, following the same pattern as Bitbucket's `~/.config/bitbucket-cli/config.json`.
After `config set`, rerun `BIN config get`, confirm it succeeds, and only then rerun the original Jenkins read or write command.
When config state is unknown, do not run `config get` in parallel with `job`, `build`, `queue`, or `system` commands.

## Scope and boundaries

- Jenkins controller API only.
- CLI-mediated operations only.
- Do **not** call Jenkins REST endpoints directly from the skill layer.
- v1 authentication is username plus API token stored through `config set`.
- Treat `--job` and `--folder` as slash-separated Jenkins paths such as `folder-a/service-build`.

## Output and error handling expectations

- Prefer stable, structured CLI output that downstream agents can parse reliably.
- Distinguish read actions and write actions explicitly.
- For write failures, return explicit and actionable failure details; do not swallow errors.
- Never print or repeat the stored API token.

## Quick reference — common operations

Use these directly without reading supporting files. `BIN` = the resolved launcher path for this session, not the literal `${JENKINS_SKILL_DIR}` placeholder token.

| Task | Command |
|------|---------|
| Read config status | `BIN config get` |
| Store config | `BIN config set --base-url <URL> --user <USER> --token <TOKEN>` |
| List root jobs | `BIN job list` |
| List jobs in a folder | `BIN job list --folder <path>` |
| Read one job | `BIN job get --job <path>` |
| Trigger a job | `BIN job build --job <path>` |
| Trigger a parameterized job | `BIN job build-with-params --job <path> --params-json '<JSON>'` |
| Read one build | `BIN build get --job <path> --number <N>` |
| Read build console | `BIN build console --job <path> --number <N> [--tail <lines>]` |
| List queue items | `BIN queue list` |
| Read one queue item | `BIN queue get --id <ID>` |
| Cancel one queue item | `BIN queue cancel --id <ID>` |
| Read controller summary | `BIN system info` |

Notes on build triggering:
- `job build` is for non-parameterized jobs.
- `job build-with-params` accepts exactly one of `--params-json` or `--params-file`.
- Trigger responses return the Jenkins queue location when Jenkins exposes it. Use `queue get` to follow the item until an executable number appears.
- After a queue item gets an executable build number, switch to `build get` or `build console`.

## Capability Domain

Domain:
- `ci`

Provides:
- `ci.job.get`
- `ci.build.get`
- `ci.build.console`
- `ci.queue.get`

Config check:
- `jenkins config get`

## Supporting files

- Read `references/commands.md` for command families and packaged launcher forms.
- Read `references/usage.md` for execution policy and read/write behavior.
- Read `examples/common-workflows.md` for end-to-end examples.
