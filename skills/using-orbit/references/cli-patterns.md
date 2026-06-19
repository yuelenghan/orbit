# CLI Patterns & Known Limitations

## CLI Runtime

All CLI commands below show bare names (e.g., `jira`, `bitbucket`, `github`, `gitlab`, `github-issue`, `github-workflow`, `confluence`, `obsidian`, `fortify`, `jenkins`, `sonarqube`). At runtime, replace each bare name with the path discovered during preflight — see `safety-rules.md` → CLI Discovery.

Pentest requests are routed through local helper skills rather than shared CLI provider discovery, so no shared CLI path substitution is needed for those flows.

When composing shell snippets around CLI output, avoid `status` as a shell variable name. In zsh, `$status` is a read-only special parameter, so assignments such as `status=$(...)` fail with `read-only variable: status`. Prefer names such as `exit_code`, `gate_status`, or another purpose-specific variable instead.

## GitHub Skill

**Known limitation:** These commands are only valid when the packaged sibling `github` skill is installed and the GitHub launcher has been resolved during preflight. Use `github config get` to verify existing state and `github config set --base-url <URL> --token <TOKEN>` to store credentials before any GitHub repo or PR workflow.

**Normalized input rule:** shared scenario contracts must use the normalized repo input names from `common-input-contract.md` when a GitHub workflow passes repo identity through a scenario. Do not reintroduce provider-specific names as primary scenario fields.

**Scope note:** This section describes the packaged `github` sibling skill, not a host-level CLI guaranteed by the environment.

Common commands:
```
github config get
github config set --base-url <URL> --token <TOKEN>
github repo list --namespace <OWNER_OR_ORG>
github repo get --namespace <OWNER_OR_ORG> --repo <REPO>
github repo search --query <TEXT>
github repo content --namespace <OWNER_OR_ORG> --repo <REPO> --path <PATH> --at <REF>
github repo default-branch-get --namespace <OWNER_OR_ORG> --repo <REPO>
github branch list --namespace <OWNER_OR_ORG> --repo <REPO>
github branch create --namespace <OWNER_OR_ORG> --repo <REPO> --name <NAME> --start-point <SHA_OR_REF>
github pr list --namespace <OWNER_OR_ORG> --repo <REPO> [--state <open|closed|all>] [--head <REF>] [--base <REF>]
github pr get --namespace <OWNER_OR_ORG> --repo <REPO> --number <PR_NUMBER>
github pr changes --namespace <OWNER_OR_ORG> --repo <REPO> --number <PR_NUMBER>
github pr diff --namespace <OWNER_OR_ORG> --repo <REPO> --number <PR_NUMBER>
github pr activities --namespace <OWNER_OR_ORG> --repo <REPO> --number <PR_NUMBER>
github pr create --namespace <OWNER_OR_ORG> --repo <REPO> --title <TEXT> --head <REF> --base <REF> [--description <TEXT>]
github pr update --namespace <OWNER_OR_ORG> --repo <REPO> --number <PR_NUMBER> [--title <TEXT>] [--description <TEXT>] [--base <REF>]
github pr comment --namespace <OWNER_OR_ORG> --repo <REPO> --number <PR_NUMBER> --text <TEXT>
github pr review-comment --namespace <OWNER_OR_ORG> --repo <REPO> --number <PR_NUMBER> --commit-id <SHA> --path <FILE> --line <N> --side RIGHT --text <TEXT>
github pr approve --namespace <OWNER_OR_ORG> --repo <REPO> --number <PR_NUMBER> [--body <TEXT>]
github pr requested-reviewers --namespace <OWNER_OR_ORG> --repo <REPO> --number <PR_NUMBER>
github commit list --namespace <OWNER_OR_ORG> --repo <REPO>
github commit get --namespace <OWNER_OR_ORG> --repo <REPO> --sha <COMMIT_SHA>
github commit changes --namespace <OWNER_OR_ORG> --repo <REPO> --sha <COMMIT_SHA>
github commit pull-requests --namespace <OWNER_OR_ORG> --repo <REPO> --sha <COMMIT_SHA>
```

Use the GitHub command surface exactly as implemented by `skills/github/references/commands.md`. Do not invent extra GitHub-only parameters such as `--name`, `--ref`, `--source`, `--after`, or `MERGED` state aliases unless the packaged `github` skill adds them later.

If a workflow needs filtering that the current GitHub command surface does not expose directly, read the closest supported dataset and filter it in the workflow logic instead of inventing new CLI flags.

If a workflow needs linked work items and the selected GitHub provider has no native issue-link command, fall back to the shared provider linking strategy instead of calling a non-existent `github issue links` command.

For inline review comments, use the GitHub provider's implemented `pr review-comment --commit-id --path --line --side RIGHT --text` shape. Do not reuse Bitbucket-only anchor fields such as `--line-type`, `--from-hash`, `--to-hash`, or `--diff-type`.

GitHub `pr activities` may return a conservative activity view built from issue timeline and review endpoints; treat it as the provider-native activity surface for v1.

GitHub `pr list` currently supports `open|closed|all`. If a workflow needs merged-only behavior, read `closed` PRs and filter `merged_at` from the returned payload rather than inventing a `MERGED` state flag.

GitHub `repo list` supports organization namespaces directly and falls back to user namespaces when the org route is not available.

GitHub `repo content` decodes UTF-8 file contents from GitHub's base64 content payload.

GitHub `branch create` resolves a non-SHA start point to a commit SHA before creating `refs/heads/<name>`.

GitHub `commit pull-requests` maps to the provider-native association endpoint for commit-to-PR lookup, not to a generic issue-link route.

Keep these GitHub examples aligned with the packaged skill implementation before updating shared scenario docs.

If you change the GitHub command surface later, update both `skills/github/references/commands.md` and this shared `cli-patterns.md` section together.

GitHub review and repo commands are capability implementations, not scenario-specific contracts.

Use normalized scenario inputs first, then map them to this command surface after provider resolution.

GitHub commands should continue returning JSON envelopes shaped like `{\"ok\":true,\"data\":...}` for successful reads.

GitHub `version` and `doctor` should remain runnable without network access.

GitHub `config clear` is local-only and safe before API access.

Do not bypass the packaged `github` skill with raw `curl` or host-global CLIs in shared workflow docs.

When in doubt, prefer the packaged GitHub command surface over guessed GitHub CLI syntax.

Treat GitHub reviewer discovery as an optional enhancement, not a baseline repo contract requirement.

Use `--repo` consistently for repository name parameters in GitHub examples.

Use `--number` consistently for pull request identifiers and `--sha` for commit identifiers in GitHub examples.

Use `--at` consistently for repository content ref selection in GitHub examples.

Use `--namespace` consistently for owner or organization identifiers in GitHub examples.

Do not mix Bitbucket casing conventions like `OPEN` or `MERGED` into GitHub examples.

GitHub examples in shared docs should remain executable against the packaged `skills/github` implementation.

If GitHub lacks a Bitbucket-specific enhancement, document the degraded path rather than inventing a parity command.

GitHub documentation in shared references should always defer to `skills/github/**` as the source of truth.

GitHub command examples should prefer the smallest implemented action set that answers the workflow need.

GitHub route selection still follows the same Required / Optional / One of provider-resolution rules as other repo providers.

Keep GitHub examples provider-agnostic at the scenario level and provider-specific only at the command-example level.

GitHub commands here are examples for shared workflow docs, not a promise of host-global availability.

GitHub provider behavior should remain consistent across GitHub.com and GHES when configured via `--base-url` and `--token`.

GitHub scenario support depends on the packaged sibling skill being installed, configured, and selected for the `repo` capability.
## GitLab Skill

Use the packaged `gitlab` launcher through sibling-skill discovery when GitLab is the selected `repo` provider.

Common commands:
```
gitlab config get
gitlab config set --base-url <URL> --token <TOKEN>
gitlab repo list --namespace <GROUP_OR_USER>
gitlab repo get --namespace <GROUP_OR_USER> --repo <REPO>
gitlab repo search --query <TEXT>
gitlab repo content --namespace <GROUP_OR_USER> --repo <REPO> --path <PATH> [--at <REF>]
gitlab repo default-branch-get --namespace <GROUP_OR_USER> --repo <REPO>
gitlab branch list --namespace <GROUP_OR_USER> --repo <REPO>
gitlab branch create --namespace <GROUP_OR_USER> --repo <REPO> --name <NAME> --start-point <SHA_OR_REF>
gitlab pr list --namespace <GROUP_OR_USER> --repo <REPO> [--state <opened|closed|merged|all>]
gitlab pr get --namespace <GROUP_OR_USER> --repo <REPO> --number <MR_IID>
gitlab pr changes --namespace <GROUP_OR_USER> --repo <REPO> --number <MR_IID>
gitlab pr diff --namespace <GROUP_OR_USER> --repo <REPO> --number <MR_IID>
gitlab pr activities --namespace <GROUP_OR_USER> --repo <REPO> --number <MR_IID>
gitlab pr create --namespace <GROUP_OR_USER> --repo <REPO> --title <TEXT> --head <REF> --base <REF> [--description <TEXT>]
gitlab pr update --namespace <GROUP_OR_USER> --repo <REPO> --number <MR_IID> [--title <TEXT>] [--description <TEXT>] [--base <REF>]
gitlab pr comment --namespace <GROUP_OR_USER> --repo <REPO> --number <MR_IID> --text <TEXT>
gitlab pr review-comment --namespace <GROUP_OR_USER> --repo <REPO> --number <MR_IID> --path <FILE> --line <N> --text <TEXT>
gitlab pr approve --namespace <GROUP_OR_USER> --repo <REPO> --number <MR_IID>
gitlab commit list --namespace <GROUP_OR_USER> --repo <REPO>
gitlab commit get --namespace <GROUP_OR_USER> --repo <REPO> --sha <COMMIT_SHA>
gitlab commit changes --namespace <GROUP_OR_USER> --repo <REPO> --sha <COMMIT_SHA>
gitlab commit pull-requests --namespace <GROUP_OR_USER> --repo <REPO> --sha <COMMIT_SHA>
```

Treat GitLab merge requests as the provider-native implementation of the shared `repo.pr.*` contract.

## GitHub Issue Skill

Use the packaged `github-issue` launcher through sibling-skill discovery when GitHub Issues is the selected `tracker` provider.

Common commands:
```
github-issue config get
github-issue config set --base-url <URL> --token <TOKEN>
github-issue issue get --namespace <OWNER_OR_ORG> --repo <REPO> --number <ISSUE_NUMBER>
github-issue issue search --namespace <OWNER_OR_ORG> --repo <REPO> --query <TEXT>
github-issue issue create --namespace <OWNER_OR_ORG> --repo <REPO> --title <TEXT> [--description <TEXT>] [--labels <CSV>] [--project <TRACKER_PROJECT>]
github-issue issue update --namespace <OWNER_OR_ORG> --repo <REPO> --number <ISSUE_NUMBER> [--title <TEXT>] [--description <TEXT>] [--state <open|closed>]
github-issue issue assign --namespace <OWNER_OR_ORG> --repo <REPO> --number <ISSUE_NUMBER> --user <LOGIN>
github-issue sprint get --namespace <OWNER_OR_ORG> --repo <REPO> --id <MILESTONE_ID>
github-issue sprint issues --namespace <OWNER_OR_ORG> --repo <REPO> --id <MILESTONE_ID>
```

Treat GitHub milestones as the provider-native backing for the shared `tracker.sprint.*` contract.

## GitHub Workflow Skill

Use the packaged `github-workflow` launcher through sibling-skill discovery when GitHub Actions is the selected `ci` provider.

Common commands:
```
github-workflow config get
github-workflow config set --base-url <URL> --token <TOKEN>
github-workflow job get --namespace <OWNER_OR_ORG> --repo <REPO> --workflow <WORKFLOW_ID_OR_FILE>
github-workflow job build --namespace <OWNER_OR_ORG> --repo <REPO> --workflow <WORKFLOW_ID_OR_FILE> [--ref <BRANCH_OR_TAG>]
github-workflow build get --namespace <OWNER_OR_ORG> --repo <REPO> --number <RUN_ID>
github-workflow build console --namespace <OWNER_OR_ORG> --repo <REPO> --number <RUN_ID>
github-workflow queue get --namespace <OWNER_OR_ORG> --repo <REPO> --number <RUN_ID>
```

Treat workflow definitions and workflow runs as the provider-native implementation of the shared `ci.*` contract.

## Obsidian Skill

Use the packaged `obsidian` launcher through sibling-skill discovery when Obsidian is the selected `docs` provider.

Common commands:
```
obsidian config get
obsidian config set --vault-path <PATH>
obsidian content search --query <TEXT>
obsidian content get --path <PATH>
obsidian content create --space <SPACE> --title <TITLE> --body <TEXT> [--parent-ref <PATH_SEGMENT>]
obsidian content update --path <PATH> --body <TEXT>
obsidian content label-add --path <PATH> --label <LABEL>
```

Treat YAML frontmatter tags as the provider-native implementation of the shared `docs.content.label.add` contract.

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

## Quality Gate Provider Selection

Scenario skills that gate on SonarQube and/or Fortify (`deployment-verification`, `release-orchestration`, `gate-remediation`) use a shared `QUALITY_GATE_PROVIDERS` input with the same semantics:

- `none` — skip the quality-gate step entirely.
- `auto` (default when omitted) — discover installed+configured providers silently. Use only providers that are both installed and configured. If none are installed, skip the step and note that no providers are available.
- explicit value (`sonarqube`, `fortify`, or both) — use only the listed providers.

Preflight `config get` for SonarQube and/or Fortify only when the resolved provider set includes them. Follow `safety-rules.md` preflight rules.

For each active provider, per repo:

**SonarQube** — read the gate for the project/branch scope:

```
sonarqube quality-gate get --project {{SONAR_PROJECT_KEY}} --branch {{BRANCH}}
```

Derive `SONAR_PROJECT_KEY` from the repo slug; ask the user when it cannot be conservatively inferred (SonarQube project keys do not always match repo names).

**Fortify** — query the latest scan for the application:

```
bash <fortify-launcher> query issues --application-name {{FORTIFY_APP_NAME}} --version "latest" --output json
```

Derive `FORTIFY_APP_NAME` from the repo slug; ask the user when it cannot be conservatively inferred (Fortify application names do not always match repo names). If the query returns issues with severity `critical` or `high`, mark the Fortify gate as FAILED.

Aggregate results per repo and surface an overall PASS/FAIL.

## Pentest Routing

- `pentest` routes to local helper skills rather than a shared provider CLI.
- Do not assume shared scan-state, report-download, or script-path conventions for pentest flows.

`scan` accepts multiple targets in a single command. Only HTTPS URLs and HTTPS `.git` repos are supported (no SSH, no `file://`, no local paths).

`status` / `report` / `cancel` default to the most recent scan when no explicit scan id is provided.
