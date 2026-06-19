---
name: confluence
description: Use when the user needs Confluence Data Center page, space, attachment, comment, metadata, search, configuration, create, update, or read operations.
argument-hint: [request]
allowed-tools: Bash
metadata:
  author: Orbit contributors
  version: "1.1.50"
---

# Confluence Skill

Use this skill to operate **Confluence Data Center** through the packaged local CLI runtime.

Treat the user-facing term PAT as the packaged CLI `--token` value when you need to save auth config.

## Runtime and execution

Use `<skill-dir>` below to mean the installed skill directory root.

Always run the packaged launcher from the installed skill directory so it works from the user's current working directory:

- macOS/Linux: `<skill-dir>/bin/confluence`
- Windows: `<skill-dir>\bin\confluence.cmd`

The packaged launcher first reuses a compatible system Node runtime when available.
If no compatible system Node runtime is available, the launcher uses a bundled runtime when present or bootstraps a target-specific runtime from the configured mirror.

Do not call `node dist/cli.js` directly.
Do not call Confluence REST API directly from the skill layer.

## Scope and boundaries

- Confluence Data Center only (not Cloud).
- CLI-mediated operations only.
- PAT authentication only.
- Content body format is Confluence `storage`.
- Use `page labels` and `page properties` for page metadata.
- Use `attachment` and `comment` command groups for page-linked collaboration objects.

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
- `confluence config get`

## Config check

Run `confluence config get` when configuration state is unknown or before the first provider-scoped task in a new session.

## Supporting files

- Read `references/commands.md` for command families and packaged launcher forms.
- Read `references/usage.md` for execution policy, read/write behavior, update/version rules, and help-based recovery.
- Read `examples/common-workflows.md` for end-to-end examples.

When the command family or option spelling is uncertain, use packaged CLI help before guessing:

- `<skill-dir>/bin/confluence <group> --help`
- `<skill-dir>/bin/confluence <group> <action> --help`

Use help probes to correct uncertainty, not to rediscover the whole CLI from scratch. If a help-guided retry still fails, return the real CLI failure.

Keep the config bootstrap exception: do not run `config set --help` before saving recovered config.

## Provider-specific caveats

When a packaged CLI command fails with `CONFIG_ERROR`, collect only the missing values and recover configuration in the skill flow.

1. Run packaged `config get` first to check existing values.
2. If the initial failure is `stored config was not found`, skip `config get` and collect config directly.
3. If the user already provided both `baseUrl` and PAT, skip extra config probing and save immediately.
4. Ask only for values still missing.
5. Run the packaged `config set` command yourself through `<skill-dir>/bin/confluence`.
6. Always map the user-provided PAT to the CLI `--token` option, never `--pat`.
7. Always use the documented CLI option spelling `--base-url`, never guessed variants such as `--baseUrl`.
8. Do not run `config set --help` or other help probes before saving recovered config.
9. Never echo the PAT back in chat output.
10. Retry the original command once.
11. If retry still fails, return the real failure.

## Search behavior

- `search pages` accepts only `--cql` for the query input.
- Never guess undocumented query flags such as `--query` or `--keyword` for `search pages`.
- When the user asks for a natural-language page search, translate that request into CQL first, then run `search pages --cql <CQL>`.
- `search pages` returns the current page or current batch by default.
- Use `search pages --all` only when the user explicitly wants every matching page.
- Only describe search results as “all pages” when the CLI response includes `fetchedAll: true`.
- For `search pages --limit` / `--start`, describe the output as the current page or current batch.
- Use packaged CLI help only when the action family or option spelling is still uncertain after applying this contract.
