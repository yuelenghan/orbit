# Confluence CLI command reference

Use the packaged launcher from the installed skill directory so commands work from the current shell directory:

- macOS/Linux: `<skill-dir>/bin/confluence <command> [options]`
- Windows: `<skill-dir>\bin\confluence.cmd <command> [options]`

Supported command groups:

- `config set|get|clear`
- `space list|get|create|update|delete|archive|status`
- `space content list --key <KEY> [--type page|blogpost] [--limit <N>] [--start <N>] [--all]`
- `space labels list --key <KEY> [--limit <N>] [--start <N>] [--all]`
- `space properties list|get|set|delete --key <KEY> [--property-key <KEY>] [--value <JSON_OR_STRING>] [--limit <N>] [--start <N>] [--all]`
- `space categories list|add|remove --key <KEY> [--name <NAME>] [--limit <N>] [--start <N>] [--all]`
- `space permissions list|add|remove --key <KEY> [--operation-key <KEY>] [--target-type <TYPE>] [--subject-type user|group] [--subject-value <VALUE>] [--limit <N>] [--start <N>] [--all]`
- `space theme get --key <KEY>`
- `space color-scheme get|set --key <KEY> [--light <JSON>] [--dark <JSON>]`
- `space watch get|add|watch|remove|unwatch --key <KEY>`
- `search content --cql <CQL> [--type page|blogpost] [--limit <N>] [--start <N>] [--all]`
- `search pages --cql <CQL> [--limit <N>] [--start <N>] [--all]`
- `search all --cql <CQL> [--limit <N>] [--start <N>] [--all]`
- `user current`
- `user get --account-id <ID> |--username <NAME>`
- `user groups --account-id <ID> |--username <NAME>`
- `group get --name <NAME>`
- `group list [--limit <N>] [--start <N>] [--all]`
- `group members --name <NAME> [--limit <N>] [--start <N>] [--all]`
- `group add-member --name <NAME> --username <USERNAME>`
- `group remove-member --name <NAME> --username <USERNAME>`
- `permission check user --account-id <ID>|--username <NAME>|--user-key <KEY> [--limit <N>] [--start <N>] [--all]`
- `permission check group --group-name <NAME>|--group-id <ID> [--limit <N>] [--start <N>] [--all]`
- `page get [--expand <CSV>] |create|update|move|copy|delete|trash|children|descendants|ancestors|history|watch|reorder`
- `page versions list --id <ID> [--limit <N>] [--start <N>] [--all]`
- `page versions get --id <ID> --version <N>`
- `page labels list|add|remove [--prefix <PREFIX>] [--limit <N>] [--start <N>] [--all]`
- `page properties list|get|set|delete [--limit <N>] [--start <N>] [--all]`
- `page restrictions list|get|set|add-user|remove-user|add-group|remove-group --id <ID> [--operation read|update]`
- `blogpost get [--expand <CSV>] |create|update|delete|history|watch`
- `blogpost versions list --id <ID> [--limit <N>] [--start <N>] [--all]`
- `blogpost versions get --id <ID> --version <N>`
- `blogpost labels list|add|remove [--prefix <PREFIX>] [--limit <N>] [--start <N>] [--all]`
- `blogpost properties list|get|set|delete [--limit <N>] [--start <N>] [--all]`
- `blogpost restrictions list|get|set|add-user|remove-user|add-group|remove-group --id <ID> [--operation read|update]`
- `attachment list|get|upload|update-data|replace|delete [--limit <N>] [--start <N>] [--all]`
- `attachment versions list|get --page-id <ID> --attachment-id <ID> [--version <N>] [--limit <N>] [--start <N>] [--all]`
- `attachment download --page-id <id> --attachment-id <id> --output-dir <dir>`
- `comment list|get|create|reply|update|descendants|delete [--depth all] [--limit <N>] [--start <N>] [--all]`
- `content convert sync|async|status`
- `content templates list|get`
- `content blueprints list|instantiate`
- `content draft get|update|publish|discard`
- `content shared-draft get|update|publish|discard`
- `system server-info|metrics|cluster`
- `admin access-mode get`
- `admin longtask list|get|wait`
- `admin audit search`
- `webhook list|get|create|update|delete`
- `version`
- `doctor`

### Page Copy

```
confluence page copy --id <id> --space <targetSpaceKey> [--parent-id <parentId>] [--title <newTitle>]
    [--no-copy-attachments] [--no-copy-permissions] [--no-copy-properties] [--no-copy-labels]
```

Copies a page (including child pages) to a target space. Returns a long task ID — use `confluence admin longtask wait --id <taskId>` to wait for completion.

By default, attachments, permissions, properties, and labels are all copied. Use `--no-copy-*` flags to exclude specific items.

### Page Trash

```
confluence page trash list --space <key> [--limit <n> --start <n> --all]
confluence page trash restore --id <id>
```

List pages in the trash for a space, or restore a trashed page to its original location.

### Attachment Download

```
confluence attachment download --page-id <id> --attachment-id <id> --output-dir <dir>
```

Downloads an attachment to a local directory. The output directory must already exist. The file is saved with its original filename.

### Space Permissions Add

```
confluence space permissions add --key <spaceKey> --operation <op> --target <target>
    (--username <name> | --group-name <name>)
```

Adds a permission to a space for a user or group. Operation examples: read, write, administer. Target: space, page, blogpost, comment, attachment.

### Space Permissions Remove

```
confluence space permissions remove --key <spaceKey> --permission-id <id>
```

Removes a permission from a space by ID. Use `space permissions list` to find permission IDs.

### Group Add Member

```
confluence group add-member --name <groupName> --username <username>
```

Adds a user to a group.

### Group Remove Member

```
confluence group remove-member --name <groupName> --username <username>
```

Removes a user from a group.

### Search All

```
confluence search all --cql <cql> [--limit <n> --start <n> --all]
```

Searches across all entity types (content, spaces, users) using CQL. Returns mixed results with `entityType` field.

### Page Reorder

```
confluence page reorder --id <id> --position <before|after|append> --target-id <targetId>
```

Reorders a page among its siblings. `before`/`after` positions the page relative to the target sibling. `append` moves the page as the last child of the target.
