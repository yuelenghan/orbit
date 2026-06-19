---
name: github-workflow
description: Use when the user needs GitHub Actions workflow, run, log, queue, or configuration operations through the packaged launcher and local CLI runtime.
argument-hint: [request]
allowed-tools: Bash
metadata:
  author: Orbit contributors
  version: "0.1.0"
---

# GitHub Workflow Skill

Use this skill to operate GitHub Actions workflows and workflow runs through the packaged launcher and local CLI runtime.

Within Orbit's shared provider framework, this skill is one implementation of the `ci` capability.

## Runtime and execution

Always run the packaged launcher through `${GITHUB_WORKFLOW_SKILL_DIR}` so it works from the user's current working directory:

- macOS/Linux: `${GITHUB_WORKFLOW_SKILL_DIR}/bin/github-workflow`
- Windows: `${GITHUB_WORKFLOW_SKILL_DIR}\bin\github-workflow.cmd`

`${GITHUB_WORKFLOW_SKILL_DIR}` is a documentation placeholder, not a guaranteed shell environment variable.
Resolve `BIN` to a real launcher path once before the first CLI call.
Do not call `node app/dist/cli.js` directly.

## Scope and boundaries

- GitHub Actions workflows and workflow runs only.
- CLI-mediated operations only.
- Do not call GitHub REST endpoints directly from skill content.
- Workflow runs map to the shared `ci.job.*`, `ci.build.*`, and `ci.queue.*` contract.

## Capability Domain

Domain:
- `ci`

Provides:
- `ci.config.get`
- `ci.config.set`
- `ci.job.get`
- `ci.job.trigger`
- `ci.build.get`
- `ci.build.console`
- `ci.queue.get`
- provider-specific workflow helpers

Config check:
- `github-workflow config get`

## Config check

Run `github-workflow config get` when configuration state is unknown or before the first provider-scoped task in a new session.

## Supporting files

- Read `references/commands.md` for the packaged command surface.
- Read `references/usage.md` for execution policy and read/write behavior.
