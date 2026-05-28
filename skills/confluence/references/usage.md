# Usage guidance

## Choose the packaged launcher

Run commands only through the packaged launcher from the installed skill directory, using `<skill-dir>/bin/confluence` as the generic launcher form.
The packaged launcher first reuses a compatible system Node runtime when available.
If no compatible system Node runtime is available, the launcher uses a bundled runtime when present or bootstraps a target-specific runtime from the configured mirror.
Treat `assets/runtime-bootstrap.env` as the source of truth for supported targets, checksum verification, and the default runtime mirror override.

## Config bootstrap on missing settings

When the packaged CLI returns `CONFIG_ERROR`, recover by bootstrapping configuration in the skill flow.

- Run packaged `config get` via `<skill-dir>/bin/confluence` first.
- If the initial failure is `stored config was not found`, skip `config get` and collect config directly.
- If `config get` succeeds and includes `baseUrl`, reuse the stored `baseUrl`.
- If the user already provided both `baseUrl` and PAT, skip extra config probing and save immediately.
- Always map the user-provided PAT to the CLI `--token` option, never `--pat`.
- Always use the documented CLI option spelling `--base-url`, never guessed variants such as `--baseUrl`.
- Ask only for missing values.
- Do not ask the user to run `config set` manually.
- Run packaged `config set` via `<skill-dir>/bin/confluence`.
- Do not run `config set --help` or other help probes before saving recovered config.
- Retry the original command once.
- If retry still fails for a non-config reason, return the real failure.

## Help-based recovery

- If the packaged CLI fails with `VALIDATION_ERROR` because the command group, action, or option spelling is uncertain, recover with packaged CLI help before guessing.
- First try `<skill-dir>/bin/confluence <group> --help` to confirm the action family.
- Then try `<skill-dir>/bin/confluence <group> <action> --help` to confirm the exact usage and option spelling.
- Use help probes to correct uncertainty, not to rediscover the whole CLI from scratch.
- Keep the existing config bootstrap rule: do not probe `config set --help` before saving recovered config.
- After a help-guided correction, retry the intended packaged CLI command once.
- If the retry still fails, return the real CLI failure instead of guessing another variant.

## Read vs write behavior

- Read operations should return stable JSON envelopes.
- Successful CLI reads return a JSON envelope shaped like `{"ok":true,"data":...}`.
- Parse the JSON envelope first and read from `payload["data"]`.

## Search pages query contract

- `search pages` accepts only `--cql` for the query input.
- Never use undocumented query flags such as `--query` or `--keyword` with `search pages`.
- Convert natural-language page search requests into CQL before the first `search pages` call.
- Prefer a valid `search pages --cql <CQL>` command over a guess-and-retry flow for search requests.
- Use help-based recovery only when the action family or option spelling is still uncertain after applying this contract.

## Search pagination behavior

- `search content` returns the current page or current batch by default.
- When `--type` is omitted, `search content` runs mixed page+blogpost search.
- Use `search content --all` only when the user explicitly wants every matching content item.
- Only call search results “all content” when the CLI response includes `fetchedAll: true`.
- For `search content --limit` / `--start`, describe the output as the current page or current batch.

## Space content pagination behavior

- Use `space content list --key <KEY>` for the current page or current batch of space content.
- Optional `--type` accepts only `page` or `blogpost`.
- Use `space content list --all` only when the user explicitly wants the full result set.
- For `space content list --limit` / `--start`, describe the output as the current page or current batch unless `fetchedAll: true` is present.
- `space labels list`, `space properties list`, `space categories list`, and `space permissions list` follow the same current-page vs. full-result-set rule.
- Use `space watch get|add|watch|remove|unwatch --key <KEY>` for watch state changes instead of calling watch endpoints directly.
- Treat `space color-scheme set --light/--dark` values as JSON objects.
- Treat `space create`, `space update`, `space delete`, `space archive`, and `space status` as write/governance operations and surface their structured results directly.

## Permission and identity behavior

- Use `user current` for the current authenticated user.
- Use `user groups` to inspect group membership for a specific user.
- Use `group list` and `group members` for paged identity exploration.
- Use `permission check user` and `permission check group` for paged permission visibility; treat them as read-only reporting commands.

## Content workflow behavior

- Use `content convert sync` or `content convert async` for body conversion work; poll async jobs with `content convert status`.
- Use `content templates list|get` and `content blueprints list|instantiate` for template and blueprint workflows.
- Use `content draft` and `content shared-draft` subcommands for draft lifecycle work rather than ad-hoc content updates.

## System and integration behavior

- Use `system server-info`, `system metrics`, and `system cluster` for read-only system diagnostics.
- Use `admin longtask wait` when a long-running admin action returns a task identifier and you need to wait for completion.
- Use `admin audit search` for structured audit visibility.
- Use `webhook list|get|create|update|delete` for integration lifecycle management; treat webhook URLs and secret-like configuration fields as sensitive.

## Attachment advanced behavior

- Use `attachment versions list|get` for attachment version inspection.
- Use `attachment update-data` or `attachment replace` when updating an existing attachment file instead of deleting and re-uploading.

## Comment advanced behavior

- Use `comment get` for one comment detail.
- Use `comment reply --parent-id <ID>` to create a threaded reply.
- Use `comment descendants` for descendant comment traversal.

## Page and blogpost restrictions write behavior

- `page restrictions` and `blogpost restrictions` now support `set`, `add-user`, `remove-user`, `add-group`, and `remove-group` in addition to read-only inspection.
- Keep `--operation` explicit (`read` or `update`) and pass only one user/group selector when using add/remove helpers.
- Treat restrictions writes as high-signal content-governance operations and surface the returned structured membership state directly.

## Page and blogpost watch behavior

- Use `page watch status|add|remove` and `blogpost watch status|add|remove` to inspect or change watch state.
- Treat watch mutations as user-preference writes, not content writes.

## Page hierarchy and metadata

- Use `page create --parent-id <ID>` to create a child page.
- Use `page move --id <ID> --parent-id <PARENT_ID> --version <N>` to move a page under a new parent.
- For `page move --version`, pass the current known page version from the latest read, not the next version number.
- The CLI validates that known current version before moving and submits the next version number to Confluence.
- Use `page ancestors` to inspect the full ancestor chain.
- Use `page children` and `page descendants` for the current page or current batch by default.
- Use `page children --all` and `page descendants --all` only when the user explicitly wants the full hierarchy result set.
- For `page children --limit` / `--start` and `page descendants --limit` / `--start`, describe the output as the current page or current batch unless `fetchedAll: true` is present.
- Use `page labels` and `page properties` instead of calling REST endpoints directly.
- For `page get --expand`, only use supported fields: `space`, `version`, `body.storage`, `ancestors`, `children.page`, `descendants.page`, `metadata.labels`.
- `page labels list` returns the current page or current batch by default.
- Use `page labels list --all` only when the user explicitly wants the full label set.
- For `page labels list --limit` / `--start`, describe the output as the current page or current batch unless `fetchedAll: true` is present.
- `page properties list` returns the current page or current batch by default.
- Use `page properties list --all` only when the user explicitly wants the full property set.
- For `page properties list --limit` / `--start`, describe the output as the current page or current batch unless `fetchedAll: true` is present.

## Attachments

- Use `attachment list --page-id <ID>` for the current page of attachments.
- Use `attachment list --page-id <ID> --all` only when the user explicitly wants the full attachment set.
- For `attachment list --limit` / `--start`, describe the output as the current page or current batch unless `fetchedAll: true` is present.
- Use `attachment get --page-id <ID> --attachment-id <ATTACHMENT_ID>` for single attachment details.
- Treat attachment fields such as `download`, `mediaType`, `fileSize`, `comment`, `version`, and `url` as structured CLI output.
- Use `attachment upload --page-id <ID> --file <PATH> [--comment <TEXT>]` for uploads.
- Attachment uploads rely on the CLI's multipart handling; do not reimplement multipart logic in the skill.

## Comments

- Use `comment list --page-id <ID>` for the current page of discussion.
- Use `comment list --page-id <ID> --all` only when the user explicitly wants every comment on the page.
- For `comment list --limit` / `--start`, describe the output as the current page or current batch unless `fetchedAll: true` is present.
- Use `comment list --page-id <ID> --depth all` when the user explicitly wants full depth expansion.
- Treat `id`, `type`, `status`, `title`, `body.storage`, `version`, `created`, `author`, and `url` as structured comment output fields.
- Use `comment update --id <ID> --body <STORAGE_BODY> --version <N>` with the latest known version.

## Page history and versions

- Use `page history --id <ID>` for created/updated summary and contributor information.
- Use `page versions list --id <ID>` for the current page or current batch of version history.
- Use `page versions list --all` only when the user explicitly wants the full version history.
- For `page versions list --limit` / `--start`, describe the output as the current page or current batch unless `fetchedAll: true` is present.
- Use `page versions get --id <ID> --version <N>` for one historical page version.

## Page restrictions

- Use `page restrictions list --id <ID>` to inspect all read/update restriction operations for a page.
- Use `page restrictions get --id <ID> --operation read|update` to inspect one restriction operation.
- Treat page restrictions as read-only CLI output; do not infer write support from these commands.

## Identity lookup

- Use `user get --account-id <ID>` for precise user lookup by account ID.
- Use `user get --username <NAME>` for precise user lookup by username.
- Use `group get --name <NAME>` for precise group lookup by name.
- Treat restrictions as read-only identity visibility, not write-capable permission management.

## Blogposts

- Use `blogpost get --id <ID>` to read one blogpost.
- For `blogpost get --expand`, only use supported fields: `space`, `version`, `body.storage`, `metadata.labels`.
- `blogpost labels list` returns the current page or current batch by default.
- Use `blogpost labels list --all` only when the user explicitly wants the full label set.
- For `blogpost labels list --limit` / `--start`, describe the output as the current page or current batch unless `fetchedAll: true` is present.
- `blogpost properties list` returns the current page or current batch by default.
- Use `blogpost properties list --all` only when the user explicitly wants the full property set.
- For `blogpost properties list --limit` / `--start`, describe the output as the current page or current batch unless `fetchedAll: true` is present.
- Use `blogpost history --id <ID>` for created/updated summary and contributor information.
- Use `blogpost versions list --id <ID>` for the current page or current batch of version history.
- Use `blogpost versions list --all` only when the user explicitly wants the full version history.
- For `blogpost versions list --limit` / `--start`, describe the output as the current page or current batch unless `fetchedAll: true` is present.
- Use `blogpost versions get --id <ID> --version <N>` for one historical blogpost version.
- Use `blogpost restrictions list --id <ID>` to inspect all read/update restriction operations for a blogpost.
- Use `blogpost restrictions get --id <ID> --operation read|update` to inspect one restriction operation.
- Treat blogpost restrictions as read-only CLI output; do not infer write support from these commands.

## Page update behavior

- `page update` requires an explicit `--version`.
- For `page update --version`, pass the next version number (`current version + 1`), not the current version.
- Do not overwrite remote content using stale local assumptions.
- If the CLI returns `CONFLICT_ERROR`, re-read the page before retrying.

## Blogpost update behavior

- `blogpost update` requires an explicit `--version`.
- For `blogpost update --version`, pass the next version number (`current version + 1`), not the current version.
- If the CLI returns `CONFLICT_ERROR`, re-read the blogpost before retrying.

## Content body format

- Read and write page bodies using Confluence `storage` format.
- Do not assume Markdown support.
