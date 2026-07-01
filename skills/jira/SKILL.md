---
name: jira
description: "Use when the user needs Jira Data Center issue, sprint, search, transition, or configuration operations. Make sure to use this skill whenever the user mentions Jira, Issue, Story, Bug, Sprint, 需求, 缺陷, 迭代, or any Jira operation. Trigger phrases: '查看 Story', 'PROJ-123', '更新状态', '搜索 Issue', 'Sprint 42', 'JQL', '创建 Issue', 'transition', 'assign', 'comment on Jira'."
argument-hint: [request]
allowed-tools: Bash
metadata:
  author: Orbit contributors
  version: "1.0.5"
---

# Jira Skill

Use this skill to operate **Jira Data Center 10.3.7** through the packaged launcher and local CLI runtime.

## Runtime and execution

Always run the packaged launcher through `${JIRA_SKILL_DIR}` so it works from the user's current working directory:

- macOS/Linux: `${JIRA_SKILL_DIR}/bin/jira`
- Windows: `${JIRA_SKILL_DIR}\bin\jira.cmd`

`${JIRA_SKILL_DIR}` is a documentation placeholder, not a guaranteed shell environment variable.
Do not execute `${JIRA_SKILL_DIR}/bin/jira` or `${JIRA_SKILL_DIR}\bin\jira.cmd` literally when the host has not resolved that placeholder.
Resolve `BIN` to a real launcher path once before the first CLI call.
Do not call `node dist/cli.js` directly.
Do not start with `version`, `doctor`, or `--help` when the user already asked for a concrete Jira read or write task, unless the launcher itself is failing.
When exact command syntax is unclear, use the packaged launcher with `<group> --help` or `<group> <action> --help` before guessing flags.
The launcher first reuses a compatible system Node runtime when available (currently Node `>= 20`), and only downloads the required runtime into the local cache when the machine does not already have one.
Supported bootstrap targets: `darwin-arm64`, `darwin-x64`, `linux-arm64`, `linux-x64`, `win32-x64`.

Rules:
- Use only local jira CLI commands.
- Do not call Jira REST APIs directly.
- When configuration state is unknown, or a business command fails with a configuration error, run `jira config get` before retrying.
- If config is missing, ask user for base URL and PAT, then run `jira config set --base-url <url> --token <PAT>`.
- For issue transitions, inspect `jira issue transition list --key <ISSUE_KEY>` first; when the transition requires a resolution field (common for defect/bug resolve flows), also read `jira meta resolutions` and include `--resolution <ID_OR_NAME>` in `jira issue transition apply`.
- Treat CLI JSON output as the contract.
- Never print or repeat PAT values.

## Capability Domain

Domain:
- `tracker`

Provides:
- `tracker.config.get`
- `tracker.config.set`
- `tracker.issue.get`
- `tracker.issue.search`
- `tracker.issue.create`
- `tracker.issue.update`
- `tracker.issue.assign`
- `tracker.sprint.get`
- `tracker.sprint.issues`
- provider-specific workflow helpers

Config check:
- `jira config get`

## Config check

Run `jira config get` when configuration state is unknown or before the first provider-scoped task in a new session.

## Supporting files

- Read `references/commands.md` for command families and packaged launcher forms.
- Read `references/usage.md` for execution policy and read/write behavior.
- Read `examples/common-workflows.md` for end-to-end examples.
