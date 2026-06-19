# Jira CLI command references

Use the packaged launcher through `${JIRA_SKILL_DIR}` so commands work from the current shell directory:

- macOS/Linux: `${JIRA_SKILL_DIR}/bin/jira <command> [options]`
- Windows: `${JIRA_SKILL_DIR}\bin\jira.cmd <command> [options]`

`${JIRA_SKILL_DIR}` is a documentation placeholder. Resolve it to a real launcher path before executing commands when the host has not already substituted it.

## Core command groups

- `jira config` — local configuration
- `jira issue` — issue CRUD, search, transitions, comments, remote links
- `jira agile` — sprint and board operations
- `jira meta` — metadata, version management, and admin operations
- `jira platform` — platform-level operations
- `jira version` — print CLI runtime version (not version management)
- `jira doctor` — runtime health diagnostics

All command outputs are JSON envelopes.

## Issue operations

### Issue reads

- `jira issue get --key <ISSUE_KEY>` — read one issue
- `jira issue search --jql <JQL> [--start-at <N>] [--max-results <N>]` — search issues with JQL
- `jira issue comment list --key <ISSUE_KEY>` — list comments on an issue
- `jira issue subtasks --key <ISSUE_KEY>` — list subtasks of an issue
- `jira issue remote-link list --key <ISSUE_KEY>` — list remote links on an issue

### Issue writes

- `jira issue create [--project <KEY>] [--type <TYPE>] [--summary <TEXT>] [--description <TEXT>] [--fields-json <JSON>] [--fields-file <FILE>]` — create an issue. Use `--fields-json` for custom fields, labels, priority, etc.
- `jira issue update --key <ISSUE_KEY> [--summary <TEXT>] [--description <TEXT>] [--project <KEY>] [--type <TYPE>] [--fields-json <JSON>] [--fields-file <FILE>]` — update an issue. Use `--fields-json` for fixVersions, labels, and other fields.
- `jira issue edit --key <ISSUE_KEY> ...` — compatibility alias for `update`
- `jira issue delete --key <ISSUE_KEY>` — delete an issue
- `jira issue comment add --key <ISSUE_KEY> --text <TEXT>` — add a comment (note: flag is `--text`, not `--body`)
- `jira issue comment update --key <ISSUE_KEY> --comment-id <ID> --text <TEXT>` — update a comment
- `jira issue comment delete --key <ISSUE_KEY> --comment-id <ID>` — delete a comment
- `jira issue remote-link add --key <ISSUE_KEY> --url <URL> --title <TITLE>` — add a remote link
- `jira issue remote-link update --key <ISSUE_KEY> --link-id <ID> --url <URL> --title <TITLE>` — update a remote link
- `jira issue remote-link delete --key <ISSUE_KEY> --link-id <ID>` — delete a remote link
- `jira issue assign --key <ISSUE_KEY> --user <NAME>` — assign an issue

### Issue transitions

- `jira issue transition list --key <ISSUE_KEY>` — list available transitions for an issue
- `jira issue transition apply --key <ISSUE_KEY> --transition <ID_OR_NAME> [--resolution <ID_OR_NAME>]` — apply a transition. Use `--resolution` when the target workflow state requires it.

## Version management (under `jira meta`)

**Important**: `jira version` is the CLI version info command, not a version management group. Version management commands live under `jira meta`.

### Version reads

- `jira meta project-versions --project <KEY>` — list all versions for a project
- `jira meta version-get --id <VERSION_ID>` — read one version by ID
- `jira meta version-issue-counts --id <VERSION_ID>` — get issue counts for a version
- `jira meta version-unresolved-count --id <VERSION_ID>` — get unresolved issue count

### Version writes

- `jira meta version-create --project <KEY> --name <NAME> [--description <TEXT>]` — create a version
- `jira meta version-update --id <VERSION_ID> [--name <NAME>] [--description <TEXT>]` — update a version. **Note**: only `--name` and `--description` are exposed as flags. Fields such as `released` and `releaseDate` cannot be set through this command — use the Jira UI (`<JIRA_BASE_URL>/plugins/servlet/project-config/<KEY>/versions`) to mark a version as released.
- `jira meta version-delete --id <VERSION_ID>` — delete a version
- `jira meta version-merge --id <VERSION_ID> --move-issues-to <TARGET_VERSION_ID>` — merge a version into another
- `jira meta version-move --id <VERSION_ID> ...` — move a version position

### Version remote links

- `jira meta version-remote-links --id <VERSION_ID>` — list remote links for a version
- `jira meta version-remote-link-create --id <VERSION_ID> --url <URL> --title <TITLE>` — create a remote link on a version
- `jira meta version-remote-link-delete --id <VERSION_ID> --link-id <ID>` — delete a remote link from a version

## Agile operations

- `jira agile board list` — list boards
- `jira agile board get --id <BOARD_ID>` — read one board
- `jira agile sprint get --id <SPRINT_ID>` — read sprint details
- `jira agile sprint list --board-id <BOARD_ID>` — list sprints for a board
- `jira agile sprint create --board-id <BOARD_ID> --name <NAME>` — create a sprint
- `jira agile sprint update --id <SPRINT_ID> --state <STATE>` — change sprint state
- `jira agile sprint issues --id <SPRINT_ID>` — list issues in a sprint

## Configuration

- `jira config set --base-url <URL> --user <USER> --token <TOKEN>` — store Jira credentials locally at `~/.config/jira-cli/config.json`
- `jira config get` — read stored config metadata
- `jira config clear` — remove stored config

## Help discovery

- `jira <group> --help` — show help for a command group
- `jira <group> <action> --help` — show help for a specific action
- `jira meta <action> --help` — show help for a meta action (important for discovering version management and other meta commands)
