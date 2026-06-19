---
name: obsidian
description: Use when the user needs local vault note search, read, create, update, or label operations through the packaged launcher and local CLI runtime.
argument-hint: [request]
allowed-tools: Bash
metadata:
  author: Orbit contributors
  version: "0.1.0"
---

# Obsidian Skill

Use this skill to operate a local Obsidian vault through the packaged launcher and local CLI runtime.

Within Orbit's shared provider framework, this skill is one implementation of the `docs` capability.

## Runtime and execution

Always run the packaged launcher through `${OBSIDIAN_SKILL_DIR}` so it works from the user's current working directory:

- macOS/Linux: `${OBSIDIAN_SKILL_DIR}/bin/obsidian`
- Windows: `${OBSIDIAN_SKILL_DIR}\bin\obsidian.cmd`

`${OBSIDIAN_SKILL_DIR}` is a documentation placeholder, not a guaranteed shell environment variable.
Resolve `BIN` to a real launcher path once before the first CLI call.
Do not call `node app/dist/cli.js` directly.

## Scope and boundaries

- Local vault operations only.
- CLI-mediated operations only.
- No remote REST dependencies.
- Labels map to YAML frontmatter tags so scenarios can keep using the shared `docs.content.label.add` contract.

## Capability Domain

Domain:
- `docs`

Provides:
- `docs.config.get`
- `docs.config.set`
- `docs.content.search`
- `docs.content.get`
- `docs.content.create`
- `docs.content.update`
- `docs.content.label.add`
- provider-specific workflow helpers

Config check:
- `obsidian config get`

## Config check

Run `obsidian config get` when configuration state is unknown or before the first provider-scoped task in a new session.

## Supporting files

- Read `references/commands.md` for the packaged command surface.
- Read `references/usage.md` for execution policy and local-vault behavior.
