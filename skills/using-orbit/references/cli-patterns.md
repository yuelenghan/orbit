# CLI Patterns & Known Limitations

## CLI Runtime

All CLI commands below show bare names (e.g., `jira`, `bitbucket`, `confluence`, `fortify`, `jenkins`, `sonarqube`). At runtime, replace each bare name with the path discovered during preflight — see `safety-rules.md` → CLI Discovery.

Pentest requests are routed through local helper skills rather than shared CLI provider discovery, so no shared CLI path substitution is needed for those flows.

When composing shell snippets around CLI output, avoid `status` as a shell variable name. In zsh, `$status` is a read-only special parameter, so assignments such as `status=$(...)` fail with `read-only variable: status`. Prefer names such as `exit_code`, `gate_status`, or another purpose-specific variable instead.

## Jira Skill

**Known limitation:** Does NOT support the `--expand` parameter. Cycle Time must be estimated using the `created` and `resolutiondate` fields from `jira issue get`:

```
Cycle Time (days) = resolutiondate - created
```

Note: this is a Lead Time approximation, not true Cycle Time. It includes time the issue spent in the backlog before development started. True Cycle Time (from in-progress to done) cannot be computed without changelog data, which the Jira Skill does not support. When presenting this metric, note it as "estimated Cycle Time (Lead Time)".

Common commands:
```
jira agile sprint get --id <SPRINT_ID>
jira agile sprint issues --id <SPRINT_ID>
jira issue get --key <ISSUE_KEY>
jira issue search --jql "<JQL>" --max-results <N> --start-at <N>
jira issue create --project <KEY> --type <Type> --summary "<text>" --description "<text>" --fields-json '<JSON>'
jira issue update --key <ISSUE_KEY> --summary "<text>" --description "<text>" --fields-json '<JSON>'
jira issue delete --key <ISSUE_KEY>
jira issue assign --key <ISSUE_KEY> --user <USER>
jira issue transition list --key <ISSUE_KEY>
jira issue transition apply --key <ISSUE_KEY> --transition <ID_OR_NAME>
jira issue comment list --key <ISSUE_KEY>
jira issue comment add --key <ISSUE_KEY> --text "<text>"
jira issue comment update --key <ISSUE_KEY> --id <COMMENT_ID> --text "<text>"
jira issue comment delete --key <ISSUE_KEY> --id <COMMENT_ID>
```

`jira issue update` accepts any combination of optional fields: `--summary`, `--description`, `--project`, `--type`, `--fields-json`, `--fields-file`. At least one field must be provided.

`jira issue search --start-at` enables pagination when result count exceeds `--max-results`.

## Bitbucket Skill

**Date filtering:** `bitbucket pr list` supports `--after <YYYY-MM-DD>` and `--before <YYYY-MM-DD>`. For MERGED/DECLINED PRs, the CLI filters by `closedDate`; for other states, by `updatedDate`. Use these to scope results to a Sprint date range instead of filtering client-side.

**Project-level aggregation:** `bitbucket pr list --project <KEY>` without `--repo` aggregates PRs across all repositories in the project.

**Known limitation:** `bitbucket commit list` returns ALL commits with no `--limit` or `--max-results` parameter. The underlying API paginates automatically and the CLI fetches all pages. Skills that use this command must truncate results at the AI level (e.g., process only the first 50 entries).

**Line-level PR comments** require anchor metadata. Before posting a review comment, get anchors:
```
bitbucket pr file-diff --project <PROJ> --repo <REPO> --id <PR_ID> --path <FILE_PATH>
```
This returns `fromHash`, `toHash`, `diffType` — pass all three to `bitbucket pr review-comment`.

Common commands:
```
bitbucket repo list --project <KEY>
bitbucket repo required-reviewers --project <PROJ> --repo <REPO> --source-ref <REF> --target-ref <REF>
bitbucket pr list --project <PROJ> [--repo <REPO>] --state <OPEN|MERGED|DECLINED|ALL> --target <REF> --source <REF> --order <NEWEST|OLDEST> --after <YYYY-MM-DD> --before <YYYY-MM-DD>
bitbucket pr get --project <PROJ> --repo <REPO> --id <PR_ID>
bitbucket pr create --project <PROJ> --repo <REPO> --title "<text>" --from <REF> --to <REF> --description "<text>" --reviewers "<u1,u2,...>"
bitbucket pr update --project <PROJ> --repo <REPO> --id <PR_ID> --title "<text>" --description "<text>" --to <REF>
bitbucket pr changes --project <PROJ> --repo <REPO> --id <PR_ID>
bitbucket pr diff --project <PROJ> --repo <REPO> --id <PR_ID>
bitbucket pr file-diff --project <PROJ> --repo <REPO> --id <PR_ID> --path <FILE>
bitbucket pr activities --project <PROJ> --repo <REPO> --id <PR_ID>
bitbucket pr comment --project <PROJ> --repo <REPO> --id <PR_ID> --text "<text>" --path <FILE>
bitbucket pr review-comment --project <PROJ> --repo <REPO> --id <PR_ID> --path <FILE> --line <N> --side new --line-type <ADDED|REMOVED|CONTEXT> --from-hash <HASH> --to-hash <HASH> --diff-type <TYPE> --text "<text>"
bitbucket pr merge --project <PROJ> --repo <REPO> --id <PR_ID> --version <N>
bitbucket pr decline --project <PROJ> --repo <REPO> --id <PR_ID> --version <N>
bitbucket pr reopen --project <PROJ> --repo <REPO> --id <PR_ID> --version <N>
bitbucket pr approve --project <PROJ> --repo <REPO> --id <PR_ID>
bitbucket pr unapprove --project <PROJ> --repo <REPO> --id <PR_ID>
bitbucket pr reply-comment --project <PROJ> --repo <REPO> --id <PR_ID> --comment-id <COMMENT_ID> --text "<text>"
bitbucket pr resolve-thread --project <PROJ> --repo <REPO> --id <PR_ID> --comment-id <COMMENT_ID>
bitbucket pr unresolve-thread --project <PROJ> --repo <REPO> --id <PR_ID> --comment-id <COMMENT_ID>
bitbucket jira pr-issues --project <PROJ> --repo <REPO> --id <PR_ID>
bitbucket repo content --project <PROJ> --repo <REPO> --path "<path>" --at <REF>
bitbucket repo file-upsert --project <PROJ> --repo <REPO> --branch <REF> --path <PATH> --content <TEXT> --message <TEXT>
bitbucket commit list --project <PROJ> --repo <REPO>
bitbucket commit get --project <PROJ> --repo <REPO> --id <COMMIT_ID>
bitbucket commit changes --project <PROJ> --repo <REPO> --id <COMMIT_ID>
bitbucket commit diff --project <PROJ> --repo <REPO> --id <COMMIT_ID> --path <FILE>
bitbucket commit pull-requests --project <PROJ> --repo <REPO> --id <COMMIT_ID>
bitbucket compare changes --project <PROJ> --repo <REPO> --from <REF> --to <REF>
bitbucket compare commits --project <PROJ> --repo <REPO> --from <REF> --to <REF>
bitbucket compare diff --project <PROJ> --repo <REPO> --from <REF> --to <REF> --path <FILE>
bitbucket branch list --project <PROJ> --repo <REPO>
bitbucket branch create --project <PROJ> --repo <REPO> --name <NAME> --start-point <REF>
bitbucket branch delete --project <PROJ> --repo <REPO> --name <NAME>
bitbucket branch default-get --project <PROJ> --repo <REPO>
bitbucket jira issue-commits --issue-key <KEY>
```

`bitbucket pr list` optional params: `--repo` (omit to aggregate across all repos in project), `--state` (default OPEN), `--target`, `--source`, `--draft <true|false>`, `--query`, `--order`, `--after <YYYY-MM-DD>`, `--before <YYYY-MM-DD>`. All are optional. Date filter uses `closedDate` for MERGED/DECLINED, `updatedDate` otherwise.

`bitbucket pr update` accepts any combination of `--title`, `--description`, `--to` (target branch). At least one must be provided. Does NOT require `--version`.

When a workflow should preserve Bitbucket default reviewers, compute them first with `bitbucket repo required-reviewers ...` for the exact source and target refs, then pass the resulting user names to `bitbucket pr create --reviewers`.

`bitbucket pr comment --path` is optional — when provided, anchors the comment to a specific file.

`bitbucket pr activities` returns the activity timeline of a PR (comments, reviews, merges, rescopes). Used by `delivery-metrics` to calculate first review wait time and review round count.

`bitbucket pr reply-comment` replies to an existing PR comment. Requires `--comment-id` (the parent comment ID) and `--text`.

`bitbucket pr resolve-thread` / `unresolve-thread` marks a comment thread as resolved or unresolved. Requires `--comment-id` (the root comment ID of the thread).

`bitbucket repo file-upsert` creates or updates a UTF-8 text file on a branch. Requires `--branch`, `--path`, `--content`, and `--message` (commit message).

## Confluence Skill

**Page update version requirement:** `page update` requires `--version` (positive integer) for optimistic concurrency control. Before updating, fetch the current version via `page get --expand version`, then pass `current version + 1` to `--version`.

Common commands:
```
confluence search content --cql "<CQL>" --type page --limit <N>
confluence page get --id <PAGE_ID> --expand body.storage
confluence page get --id <PAGE_ID> --expand version
confluence page create --space <SPACE> --title "<title>" --parent-id <ID> --body "<HTML>"
confluence page update --id <PAGE_ID> --title "<title>" --body "<HTML>" --version <N>
confluence page delete --id <PAGE_ID>
confluence page children --id <PAGE_ID>
confluence page descendants --id <PAGE_ID>
confluence page labels list --id <PAGE_ID>
confluence page labels add --id <PAGE_ID> --name "<label>"
confluence page labels remove --id <PAGE_ID> --name "<label>"
confluence comment list --page-id <PAGE_ID>
confluence comment create --page-id <PAGE_ID> --body "<HTML>"
confluence comment reply --parent-id <COMMENT_ID> --body "<HTML>"
confluence comment update --id <COMMENT_ID> --body "<HTML>" --version <N>
confluence comment delete --id <COMMENT_ID>
```

`confluence page children/descendants` support `--all`, `--limit`, `--start` for pagination.

`confluence comment update` requires `--version` (same optimistic concurrency as `page update`).

## Fortify Skill

Use the packaged `fortify` launcher through sibling-skill discovery. For `security-fix-guide`, prefer the structured issue query:

```
fortify query issues --application-name <APP> --version <VERSION> [--severity <CSV>] [--limit <N>] --output json
```

Omit `--severity` when the user did not provide a filter; the launcher can fall back to all severities when the stored default filter would otherwise produce no results.

`fortify config get` returns stored metadata such as `sscUrl` and `hasToken`. Missing or invalid config surfaces `CONFIG_MISSING` or `CONFIG_INVALID`. If the user already pasted `SSC_URL` and `SSC_TOKEN`, persist them with `fortify config set --ssc-url <URL> --ssc-token <TOKEN>` before retrying the query. Do not ask the user to edit config files manually.

Use `fortify ssc -- ...` or `fortify fcli -- ...` only when the structured query cannot express the read you need. Do not use `--allow-write` or `--allow-dangerous` for Scene 3 fetches.

Common commands:
```
fortify config get
fortify config set --ssc-url <URL> --ssc-token <TOKEN>
fortify query issues --application-name <APP> --version <VERSION> --output json
fortify query issues --application-name <APP> --version <VERSION> --severity <CSV> --limit <N> --output json
fortify ssc -- issue list --av "<APP>:<VERSION>" -o json
```

## SonarQube Skill

Use the packaged `sonarqube` launcher through sibling-skill discovery. Prefer the visible project name over the internal key unless the CLI reports ambiguity.

For `security-fix-guide`, read the latest scan summary first:

```
sonarqube analysis result --project <projectNameOrKey>
```

For project, branch, or pull-request gate status, use:

```
sonarqube quality-gate get --project <projectNameOrKey> [--branch <branch> | --pull-request <key>]
```

Then fetch the issue list used for triage:

```
sonarqube issue search --projects <projectNamesOrKeys> [--statuses <statuses>] [--severities <levels>] [--types <types>] [--resolved <true|false>]
```

If the user needs branch- or pull-request-scoped issues, keep exactly one project in `--projects` and add the scope directly:

```
sonarqube issue search --projects <projectNameOrKey> [--branch <branch> | --pull-request <key>] [--statuses <statuses>] [--severities <levels>] [--types <types>] [--resolved <true|false>]
```

Use `sonarqube project export-findings --project <projectNameOrKey> [--branch <branch>] [--pull-request <key>]` only when the user explicitly needs a full findings export, including hotspots. SonarQube documents that endpoint as requiring `Administer System`; if it returns `403 Insufficient privileges`, do not infer scoped blockers from the main-project issue list.

`sonarqube config get` returns stored metadata such as `baseUrl` and `hasToken`. Missing config surfaces `CONFIG_ERROR`. If the user already pasted a base URL and token, run `sonarqube config set --base-url <URL> --token <TOKEN>` yourself and continue. Do not use raw `/api/...` requests, `curl`, or ad hoc scripts as a substitute for the packaged CLI.

Common commands:
```
sonarqube config get
sonarqube config set --base-url <URL> --token <TOKEN>
sonarqube analysis result --project <projectNameOrKey>
sonarqube issue search --projects <projectNamesOrKeys> --resolved false
sonarqube issue search --projects <projectNameOrKey> --branch <branch> --resolved false
sonarqube issue search --projects <projectNameOrKey> --pull-request <key> --resolved false
sonarqube issue search --projects <projectNamesOrKeys> --statuses <statuses> --severities <levels> --types <types> --resolved false
sonarqube hotspot search --project <projectNameOrKey> --status TO_REVIEW
sonarqube project export-findings --project <projectNameOrKey> --branch <branch>
```

## Jenkins Skill

Use the packaged `jenkins` launcher through sibling-skill discovery when Jenkins is part of the workflow or when a direct packaged-skill task needs a shared command reference.

Before any `job`, `build`, `queue`, or `system` command, run `jenkins config get` sequentially. If it returns `{"ok":false,...}`, `CONFIG_ERROR`, or `stored config was not found`, configure first and rerun `config get` before the business command:

```
jenkins config set --base-url <URL> --user <USER> --token <TOKEN>
```

Treat `--job` and `--folder` as slash-separated Jenkins paths such as `folder-a/service-build`.

After a trigger returns a queue id or queue location, follow it with `queue get --id <ID>` until an `executable` build number appears, then switch to `build get` or `build console`.

`job build-with-params` accepts exactly one of `--params-json` or `--params-file`.

Common commands:
```
jenkins config get
jenkins config set --base-url <URL> --user <USER> --token <TOKEN>
jenkins job list [--folder <path>]
jenkins job get --job <path>
jenkins job build --job <path>
jenkins job build-with-params --job <path> (--params-json <JSON> | --params-file <path>)
jenkins build get --job <path> --number <number-or-alias>
jenkins build console --job <path> --number <number-or-alias> [--tail <lines>]
jenkins queue list
jenkins queue get --id <ID>
jenkins queue cancel --id <ID>
jenkins system info
```

## Pentest Routing

- `pentest` routes to local helper skills rather than a shared provider CLI.
- Do not assume shared scan-state, report-download, or script-path conventions for pentest flows.

`scan` accepts multiple targets in a single command. Only HTTPS URLs and HTTPS `.git` repos are supported (no SSH, no `file://`, no local paths).

`status` / `report` / `cancel` default to the most recent scan when no explicit scan id is provided.
