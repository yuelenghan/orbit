# Common workflows

## List all repositories for a project

Run `repo list --project <KEY>` directly to list all accessible repositories in that project.

Do not start with `repo --help` when the user already asked for the repository list.

## Trigger a Jenkins build for a branch

If the user asks in natural language to trigger a repository branch build, run `build trigger --repo <slug> --branch <name>` directly.

Example: `触发 user-center 的 dev 分支构建` -> `build trigger --repo user-center --branch dev`

Do not start with `repo search` just to discover the project key. Only add `--project <KEY>` when `build trigger` reports multiple projects with the same slug.

For protected branches (main/master/prod/production), add `--confirm-production true`.

## List all open pull requests for a project

Run `pr list --project <KEY> --state OPEN --draft false` to list all open non-draft PRs across the project.

Do not start with `version`, `doctor`, or `--help` unless the user asked for diagnostics or the launcher itself is failing.

## List recently merged pull requests for a project

Run `pr list --project <KEY> --state MERGED --after YYYY-MM-DD` to list PRs merged since a given date.

## List pull requests across all states for a project

Run `pr list --project <KEY> --state ALL` to list all PRs across the project.

## Verify runtime health when diagnostics are needed

1. Resolve `BIN` to the actual launcher path for this session.
2. Run `BIN version`.
3. Run `BIN doctor`.

## Create a branch for a change

1. Inspect repository and source branch context with read commands.
2. Run `branch create` with explicit source and target branch names.
3. Confirm creation with a follow-up `branch list` query.

## Prepare a PR source branch with a marker file

1. Run `branch create --project <KEY> --repo <slug> --name <branch> --start-point master`.
2. Run `repo file-upsert` on the new branch with `--project <KEY> --repo <slug> --branch <branch> --path e2e-test-marker.txt --content <text> --message <text>`.
3. Confirm the marker with `repo content --project <KEY> --repo <slug> --path e2e-test-marker.txt --at <branch>`.
4. Continue with `pr create` only after the marker file is readable from that branch.

## Create and complete a pull request

1. If the repository uses Bitbucket default reviewers, compute them first with `repo required-reviewers --project <KEY> --repo <slug> --source-ref <source-ref> --target-ref <target-ref>`.
2. Create PR with `pr create` using explicit source/target branches and title, and pass the resolved reviewer list with `--reviewers <u1,u2,...>` when available.
3. Review PR state with `pr get` or repository-scoped `pr list`.
4. If a submitted review is clean, record it with `pr approve`; otherwise follow the scope-aware routing workflow below for findings.
5. Merge with `pr merge` when checks and approvals are satisfied.

## Review findings with scope-aware routing

1. read diff context with `pr diff` and/or `pr file-diff`.
2. perform review analysis to determine whether any submission-worthy findings exist.
3. if no submission-worthy findings exist, run `pr approve` and stop when the task is to submit the review result.
4. if no submission-worthy findings exist and the task is read-only, return the clean result and stop.
5. otherwise classify each finding as `inline`, `file`, or `pr` using the priority `inline > file > pr`.
6. for inline findings, parse `payload["data"].anchor` from the `pr file-diff` result.
7. only keep findings as `inline` when the chosen line is a `+` added line in that patch.
8. reclassify the finding to `file` when the code only appears in context or removed lines.
9. submit inline findings first with `pr review-comment` using the anchor metadata from `pr file-diff`.
10. submit whole-file findings with `pr comment --path <FILE>` only when they are not line-specific.
11. submit PR-wide or cross-file findings with `pr comment` only when they are not file-bounded.

## Failure handling for write operations

- If any write command fails, capture and return the CLI error details.
- Do not hide partial failures.
- Re-run only after correcting the reported cause (permissions, conflicts, validation, or connectivity).
