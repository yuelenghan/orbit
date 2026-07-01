---
name: sonarqube
description: Use when the user needs SonarQube scan result, project, quality profile, setting, user, permission, webhook, or ALM integration operations through the local sonarqube CLI.
argument-hint: [request]
allowed-tools: Bash
metadata:
  author: Orbit contributors
  version: "1.0.5"
---

# SonarQube Skill

## Runtime and execution

Use `${SONARQUBE_SKILL_DIR}/bin/sonarqube` to execute local commands.
`${SONARQUBE_SKILL_DIR}` is a documentation placeholder, not a guaranteed shell environment variable.
Do not execute `${SONARQUBE_SKILL_DIR}/bin/sonarqube` literally when the host has not resolved that placeholder. Resolve `BIN` to a real launcher path once before the first CLI call.
The packaged launcher prefers a compatible system Node runtime first. If the current machine does not have one, it will reuse a bundled runtime from older packages when present, otherwise it will download the configured Node runtime into the local cache on first run.
The default bootstrap mirror is `https://nodejs.org/dist`, and the packaged bootstrap metadata covers `darwin-arm64`, `darwin-x64`, `linux-arm64`, `linux-x64`, and `win32-x64`.

## Scope and boundaries

Treat the user-visible project `name` as the default input. Pass project names directly to `--project` or `--projects`; the CLI will resolve the real SonarQube key automatically. Only ask for a project key if the CLI reports an ambiguous name match or insufficient permission to resolve the name.
Treat visible quality profile names, project link names, and webhook names the same way: prefer `--profile`, `--link`, and `--webhook` with the name the user sees in SonarQube, and let the packaged CLI resolve any internal key or id first.
When the user asks for one issue search across multiple projects, keep it as one CLI call by passing a single comma-separated `--projects` value such as `sample-service,sample-hub`. Do not split the request into multiple per-project searches unless the combined call fails.
If a business command returns `CONFIG_ERROR` and the user has already provided a SonarQube base URL and token in the conversation, run `${SONARQUBE_SKILL_DIR}/bin/sonarqube config set --base-url <URL> --token <TOKEN>` yourself, continue the original task, and do not ask the user to run the config command manually.
If a token has already been pasted into the conversation, do not echo it back in user-visible text and remind the user to rotate it after use.
Use only the current packaged-skill environment. Do not override `HOME`, `CODEX_HOME`, or read another config directory to reach a different SonarQube instance unless the user explicitly asks to switch environments.
Do not call SonarQube REST APIs directly with `curl`, `node`, `python`, custom `fetch`, or raw `/api/...` requests. If a business command still fails after configuration, use `sonarqube runtime doctor` or another packaged CLI command before any deeper debugging.
Do not use historical `report/*/sonarqube/*` artifacts as a substitute for the current CLI result unless the user explicitly asks for historical comparison.

Keep project-specific scan, branch, and issue-query caveats in `references/usage.md` instead of expanding this skill into a command catalog.

## Capability Domain

Domain:
- `quality`

Provides:
- `quality.config.get`
- `quality.config.set`
- `quality.project.search`
- `quality.analysis.status`
- `quality.analysis.result`
- `quality.quality-gate.get`
- `quality.issue.search`
- `quality.project.export-findings`
- provider-specific workflow helpers

Config check:
- `sonarqube config get`

## Config check

Run `sonarqube config get` when configuration state is unknown or before the first provider-scoped task in a new session.

## Supporting files

- `references/commands.md`
- `references/usage.md`
- `examples/common-workflows.md`
