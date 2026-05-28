# Common workflows

## Search all content in a space

1. Run `search content --cql "space=ENG"`.
2. Parse `payload["data"]["results"]`.
3. Treat the result as the current page unless the response explicitly says otherwise.
4. Select the content ID you need.

## List space content by key

1. Run `space content list --key <SPACE_KEY> --type page --limit 25 --start 0`.
2. Treat the result as the current page or current batch unless `fetchedAll: true` is present.
3. Use `--all` only when the user explicitly asks for the full space content set.

## Create or update a space

1. Run `space create --key <SPACE_KEY> --name <SPACE_NAME>` to create a space.
2. Run `space update --key <SPACE_KEY> --name <SPACE_NAME> --description <TEXT> --description-format storage` to change metadata.
3. Treat these as governance writes and use the returned structured `key`, `name`, `type`, and `status` fields directly.

## Inspect and update space governance metadata

1. Run `space labels list --key <SPACE_KEY> --all --limit 200` for labels.
2. Run `space properties list --key <SPACE_KEY> --all --limit 200` for properties.
3. Run `space categories list --key <SPACE_KEY> --all --limit 200` for categories.
4. Run `space permissions list --key <SPACE_KEY> --all --limit 200` for permission entries.

## Watch a space

1. Run `space watch get --key <SPACE_KEY>` to inspect current watch state.
2. Run `space watch add --key <SPACE_KEY>` to watch.
3. Run `space watch remove --key <SPACE_KEY>` to unwatch.

## Inspect identity and permissions

1. Run `user current` to inspect the current authenticated user.
2. Run `user groups --username <USERNAME>` to inspect that user's group membership.
3. Run `group list --limit 25 --start 0` or `group members --name <GROUP_NAME> --all --limit 200` for group exploration.
4. Run `permission check user --username <USERNAME> --all --limit 200` or `permission check group --group-name <GROUP_NAME> --all --limit 200` for permission visibility.

## Convert content body representations

1. Run `content convert sync --from storage --to view --value <BODY>` for immediate conversion.
2. Run `content convert async --from storage --to styled_view --value <BODY>` when conversion can be asynchronous.
3. Poll with `content convert status --id <TASK_ID>` until the conversion is complete.

## Work with templates, blueprints, and drafts

1. Run `content templates list --type page --limit 25 --start 0` to inspect available templates.
2. Run `content blueprints list --all --limit 200` to inspect blueprints.
3. Run `content blueprints instantiate --draft-id <DRAFT_ID> --title <TITLE> --space <SPACE_KEY>` to publish a blueprint draft.
4. Run `content draft get|update|publish|discard` or `content shared-draft get|update|publish|discard` for draft lifecycle operations.

## Recover from unknown command or option errors

1. If the packaged CLI returns `VALIDATION_ERROR` because the command family is uncertain, run `<skill-dir>/bin/confluence <group> --help`.
2. If the group is correct but the action shape or option spelling is uncertain, run `<skill-dir>/bin/confluence <group> <action> --help`.
3. Rewrite the command using the documented action and option names from help.
4. Retry the intended command once.
5. Do not use this pattern for `config set` during config bootstrap; keep the existing no-help rule there.
6. If the retry still fails, return the real CLI error instead of guessing another variant.

Example:

```bash
<skill-dir>/bin/confluence page --help
<skill-dir>/bin/confluence page get --help
```

Use the resulting help text to confirm valid action names and option spellings before retrying the original page command.

## Inspect attachment versions and replace attachment data

1. Run `attachment versions list --page-id <PAGE_ID> --attachment-id <ATTACHMENT_ID> --all --limit 200` to inspect attachment history.
2. Run `attachment versions get --page-id <PAGE_ID> --attachment-id <ATTACHMENT_ID> --version <N>` for one version.
3. Run `attachment update-data --page-id <PAGE_ID> --attachment-id <ATTACHMENT_ID> --file <PATH>` or `attachment replace ...` to replace binary data.

## Inspect attachment versions and replace attachment data

1. Run `attachment versions list --page-id <PAGE_ID> --attachment-id <ATTACHMENT_ID> --all --limit 200` to inspect attachment history.
2. Run `attachment versions get --page-id <PAGE_ID> --attachment-id <ATTACHMENT_ID> --version <N>` for one version.
3. Run `attachment update-data --page-id <PAGE_ID> --attachment-id <ATTACHMENT_ID> --file <PATH>` or `attachment replace ...` to replace binary data.

## Reply to a comment and inspect descendants

1. Run `comment get --id <COMMENT_ID>` for one comment detail.
2. Run `comment reply --parent-id <COMMENT_ID> --body <STORAGE_BODY>` to create a threaded reply.
3. Run `comment descendants --id <COMMENT_ID> --all --limit 200` to inspect the descendant thread.

## Read and modify page restrictions

1. Run `page restrictions list --id <PAGE_ID>` or `page restrictions get --id <PAGE_ID> --operation read` to inspect restrictions.
2. Run `page restrictions set --id <PAGE_ID> --operation read --users <JSON_ARRAY> --groups <JSON_ARRAY>` or the targeted `add-user/remove-user/add-group/remove-group` commands to update restrictions.
3. Use the returned structured result to confirm the final user/group membership.

## Read and modify blogpost restrictions

1. Run `blogpost restrictions list --id <BLOGPOST_ID>` or `blogpost restrictions get --id <BLOGPOST_ID> --operation read` to inspect restrictions.
2. Run `blogpost restrictions set --id <BLOGPOST_ID> --operation read ...` or the targeted add/remove helpers to update restrictions.

## Watch a page or blogpost

1. Run `page watch status --id <PAGE_ID>` or `blogpost watch status --id <BLOGPOST_ID>`.
2. Run `page watch add|remove --id <PAGE_ID>` or `blogpost watch add|remove --id <BLOGPOST_ID>` as needed.

## Inspect system and integration state

1. Run `system server-info`, `system metrics`, or `system cluster` for read-only diagnostics.
2. Run `admin longtask list|get|wait` for long-running admin jobs.
3. Run `admin audit search --limit 25 --start 0` for structured audit visibility.
4. Run `webhook list|get|create|update|delete` for webhook lifecycle management.

## Fetch all content that matches a CQL query

1. Run `search content --cql "space = SAMPLE" --all --limit 200`.
2. Confirm the response includes `fetchedAll: true`.
3. Use `payload["data"]["results"]` as the full matching result set only after that.
4. Use `search content --limit` / `--start` when you want only the current page or current batch.

## Search blogposts only in a space

1. Run `search content --cql "space = SAMPLE" --type blogpost --limit 25 --start 0`.
2. Treat the result as the current page or current batch unless `fetchedAll: true` is present.
3. Use `--all` only when the user explicitly asks for the full blogpost result set.

## Translate natural-language page search to CQL

1. Identify the page-search intent and extract the user’s keywords or space constraint.
2. Translate that intent into CQL before the first CLI call.
3. Run `search pages --cql "text ~ \"标准软件\"" --limit 25 --start 0` for a query such as “标准软件有哪些”.
4. Run `search pages --cql "title ~ \"标准软件\"" --limit 25 --start 0` when the user specifically asks for title matching.
5. Refine the CQL expression when results are too broad or too narrow instead of guessing undocumented query flags.

## Read a page body

1. Run `page get --id <PAGE_ID>`.
2. Read `payload["data"]["body"]["storage"]["value"]`.
3. Use `payload["data"]["version"]` if you plan to update the page.

## Read a page with explicit expand mapping

1. Run `page get --id <PAGE_ID> --expand space,version,body.storage,ancestors,children.page,descendants.page,metadata.labels`.
2. Use only these supported expand fields when building `--expand`.
3. Treat expanded children/descendants/labels as paged data unless `fetchedAll: true` is explicitly present.

## Create a child page

1. Run `page create --space <SPACE_KEY> --title <TITLE> --body <STORAGE_BODY> --parent-id <PARENT_ID>`.
2. Read the returned page `id`, `version`, and `url`.

## Move a page to a new parent

1. Run `page get --id <PAGE_ID>`.
2. Capture the latest current `version`.
3. Run `page move --id <PAGE_ID> --parent-id <PARENT_ID> --version <CURRENT_VERSION>`.
4. Let the CLI validate that current version and submit the next version number to Confluence.

## Copy a page tree to another space

```bash
# Copy page 12345 (with all children) to space TARGET under parent 67890
confluence page copy --id 12345 --space TARGET --parent-id 67890

# Copy without attachments or permissions
confluence page copy --id 12345 --space TARGET --no-copy-attachments --no-copy-permissions

# Wait for copy to complete
confluence admin longtask wait --id <taskId-from-copy-output>
```

## Manage trashed pages

```bash
# List trashed pages in a space
confluence page trash list --space DEV

# Restore a trashed page
confluence page trash restore --id 12345
```

## Manage space permissions

```bash
# Grant read access to a user
confluence space permissions add --key DEV --operation read --target space --username jdoe

# Grant write access to a group
confluence space permissions add --key DEV --operation write --target page --group-name developers

# List permissions to find IDs
confluence space permissions list --key DEV

# Remove a specific permission
confluence space permissions remove --key DEV --permission-id 101
```

## Manage group membership

```bash
# Add a user to a group
confluence group add-member --name developers --username jdoe

# Remove a user from a group
confluence group remove-member --name developers --username jdoe

# Verify membership
confluence group members --name developers
```

## Search across all entity types

```bash
# Search for anything containing "architecture"
confluence search all --cql 'text ~ "architecture"'

# Search across all types with pagination
confluence search all --cql 'type = page and space = DEV' --limit 10
```

## Reorder pages

```bash
# Move page before a sibling
confluence page reorder --id 12345 --position before --target-id 12346

# Move page after a sibling
confluence page reorder --id 12345 --position after --target-id 12346

# Append page as last child of a parent
confluence page reorder --id 12345 --position append --target-id 67890
```

## Fetch all child pages

1. Run `page children --id <PAGE_ID> --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full child-page set.

## Fetch all descendant pages

1. Run `page descendants --id <PAGE_ID> --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full descendant set.

## Add page metadata

1. Run `page labels add --id <PAGE_ID> --name <LABEL>`.
2. Run `page properties set --id <PAGE_ID> --key <KEY> --value <JSON_OR_STRING>`.

## Fetch all page labels

1. Run `page labels list --id <PAGE_ID> --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full label set.

## Fetch all page properties

1. Run `page properties list --id <PAGE_ID> --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full property set.

## Upload an attachment

1. Run `attachment upload --page-id <PAGE_ID> --file <PATH> [--comment <TEXT>]`.
2. Read the returned attachment IDs before any follow-up delete action.

## Download an attachment

```bash
# Download attachment to current directory
confluence attachment download --page-id 12345 --attachment-id 67890 --output-dir .

# Download to a specific directory
confluence attachment download --page-id 12345 --attachment-id 67890 --output-dir ./downloads
```

## Fetch all attachments for a page

1. Run `attachment list --page-id <PAGE_ID> --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full attachment set.

## Read one attachment detail

1. Run `attachment get --page-id <PAGE_ID> --attachment-id <ATTACHMENT_ID>`.
2. Read structured fields such as `download`, `mediaType`, `fileSize`, `comment`, `version`, and `url`.

## Add a comment

1. Run `comment create --page-id <PAGE_ID> --body <STORAGE_BODY>`.
2. Re-read with `comment list --page-id <PAGE_ID>` before issuing an update.

## Fetch all comments for a page

1. Run `comment list --page-id <PAGE_ID> --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full comment set.

## Fetch all comments with full depth

1. Run `comment list --page-id <PAGE_ID> --depth all --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full depth-expanded comment set.

## Read page history

1. Run `page history --id <PAGE_ID>`.
2. Use the returned `created`, `lastUpdated`, and `contributors` fields as structured history output.

## Fetch all page versions

1. Run `page versions list --id <PAGE_ID> --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full version history.

## Read one page version

1. Run `page versions get --id <PAGE_ID> --version <N>`.
2. Read the returned `body.storage`, `version`, `by`, `when`, and `message` fields as structured version output.

## Read page restrictions

1. Run `page restrictions list --id <PAGE_ID>`.
2. Use the returned `operations` entries to inspect `read` and `update` restrictions without inferring write support.

## Read one page restriction operation

1. Run `page restrictions get --id <PAGE_ID> --operation read` or `--operation update`.
2. Read the returned `users` and `groups` as structured read-only restriction output.

## Read one user by account ID

1. Run `user get --account-id <ACCOUNT_ID>`.
2. Read the returned `accountId`, `username`, `userKey`, and `displayName` as structured identity output.

## Read one user by username

1. Run `user get --username <USERNAME>`.
2. Read the returned `accountId`, `username`, `userKey`, and `displayName` as structured identity output.

## Read one group by name

1. Run `group get --name <GROUP_NAME>`.
2. Read the returned `id` and `name` as structured group output.

## Cross-check restriction identities with lookup commands

1. Run `page restrictions get --id <PAGE_ID> --operation read` or `blogpost restrictions get --id <BLOGPOST_ID> --operation read`.
2. Read the returned `users` and `groups` as structured identity references.
3. Run `user get` or `group get` with exact identifiers when you need standalone identity detail.

## Read a blogpost

1. Run `blogpost get --id <BLOGPOST_ID>`.
2. Read `payload["data"]["body"]["storage"]["value"]` and `payload["data"]["version"]`.

## Create a blogpost

1. Run `blogpost create --space <SPACE_KEY> --title <TITLE> --body <STORAGE_BODY>`.
2. Read the returned blogpost `id`, `version`, and `url`.

## Update a blogpost safely

1. Run `blogpost get --id <BLOGPOST_ID>`.
2. Capture the latest current `version` and current `space.key`.
3. Run `blogpost update --id <BLOGPOST_ID> --space <SPACE_KEY> --title <TITLE> --body <STORAGE_BODY> --version <NEXT_VERSION>`.
4. `NEXT_VERSION` must be the current version plus 1.

## Read blogpost history

1. Run `blogpost history --id <BLOGPOST_ID>`.
2. Use the returned `created`, `lastUpdated`, and `contributors` fields as structured history output.

## Fetch all blogpost versions

1. Run `blogpost versions list --id <BLOGPOST_ID> --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full version history.

## Read one blogpost version

1. Run `blogpost versions get --id <BLOGPOST_ID> --version <N>`.
2. Read the returned `body.storage`, `version`, `by`, `when`, and `message` fields as structured version output.

## Fetch all blogpost labels

1. Run `blogpost labels list --id <BLOGPOST_ID> --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full label set.

## Fetch all blogpost properties

1. Run `blogpost properties list --id <BLOGPOST_ID> --all --limit 200`.
2. Confirm the response includes `fetchedAll: true` before describing the result as the full property set.

## Read blogpost restrictions

1. Run `blogpost restrictions list --id <BLOGPOST_ID>`.
2. Use the returned `operations` entries to inspect `read` and `update` restrictions without inferring write support.

## Read one blogpost restriction operation

1. Run `blogpost restrictions get --id <BLOGPOST_ID> --operation read` or `--operation update`.
2. Read the returned `users` and `groups` as structured read-only restriction output.

## Update a page safely

1. Run `page get --id <PAGE_ID>`.
2. Capture the latest current `version` and current `space.key`.
3. Run `page update --id <PAGE_ID> --space <SPACE_KEY> --title <TITLE> --body <STORAGE_BODY> --version <NEXT_VERSION>`.
4. `NEXT_VERSION` must be the current version plus 1.

## Bootstrap config and retry the original command

1. When a packaged command returns `CONFIG_ERROR`, run packaged `config get` first.
2. If the initial failure is `stored config was not found`, skip `config get` and collect config directly.
3. If `config get` succeeds, reuse the stored `baseUrl`.
4. If the user already provided both `baseUrl` and PAT, skip extra probing and run `config set` immediately.
5. Always pass the PAT to CLI as `--token`, never `--pat`.
6. Always pass the base URL to CLI as `--base-url`, never `--baseUrl`.
7. Ask only for missing values.
8. Do not run `config set --help` before saving recovered config.
9. Run packaged `config set` through `<skill-dir>/bin/confluence`.
10. Retry the original command once.
