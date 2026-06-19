# Common workflows

## Single-repo backward-compatible delivery

Use when the Jira item still maps conservatively to exactly one repository.

Expected outputs:

- the existing `single-repo` contract stays intact
- one branch and one PR for the item
- `CROSS_REPO_CHANGE` still stops the run when the work clearly spans multiple repositories

## Multi-repo Story delivery

Use when one Story or defect-style issue can be decomposed conservatively into multiple repository-local work units.

Expected outputs:

- tracked issues processed before fresh tracker inventory
- tracked issues refreshed from the tracker before any rerun continues
- `DELIVERY_MODE=multi-repo` only when the conservative repository set stays within `MAX_REPOS_PER_ITEM`
- one issue-root state plus one repo-child state per required repository
- one branch and one PR at most per repository child
- reviewer enhancements carried into every new PR when available
- `SUBAGENT_MODE=auto` may batch ready repository children up to `MAX_ACTIVE_REPO_WORKERS`; `SUBAGENT_MODE=off` runs the same queue sequentially
- one ready repository must not be blocked from PR because another repository is blocked
- `WAIT_USER_REVIEW`, `PARTIAL_USER_REVIEW`, blocked, or next-action summaries under `~/.config/change-implementation/reports/`

## Dependency-ordered multi-repo execution

Use when one repository child must wait until another child has already reached `WAIT_USER_REVIEW`.

Expected outputs:

- parent-owned `dependsOn` ordering
- only ready repo children enter execution
- with `SUBAGENT_MODE=auto`, worker batching respects dependency edges and `MAX_ACTIVE_REPO_WORKERS`
- with `SUBAGENT_MODE=off`, the same dependency-ordered queue runs sequentially

## Partial-ready issue outcome

Use when some repositories are ready for review and some still need manual help.

Expected outputs:

- `PARTIAL_USER_REVIEW` means some PRs are ready and some repositories still need manual help
- ready PRs stay open and reusable
- blocked repository children keep their own next actions under `issues/<issue-key>/repos/<repo-key>/state.json`

## Existing PR reuse

If a repo-local branch and its open PR already exist, reuse them for the rerun instead of creating a second branch or PR.
