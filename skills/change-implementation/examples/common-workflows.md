# Common workflows

## Shadow mode queue triage

Use when you want Jira inventory, context review, repository mapping, and reports only.

Expected outputs:

- candidate work-item list
- repository mapping and context sufficiency results
- no code changes and no PR writes
- one inventory summary or report under `~/.config/change-implementation/reports/`

## Scheduled implementation to PR

Use when one recurring automation should pull Jira work items, implement repository-local changes, and deliver them to PR.

Expected outputs:

- tracked issues processed before fresh Jira inventory
- tracked issues refreshed from Jira before any rerun continues
- one open PR at most per issue and repository
- default reviewers carried into every new PR
- `WAIT_USER_REVIEW`, blocked, or next-action summaries under `~/.config/change-implementation/reports/`

## Story with thin Jira context

Use when the Story body is present but its AC is still too weak to patch safely.

Expected outputs:

- optional Confluence readback by issue key
- `CONTEXT_INCOMPLETE` when Jira plus Confluence still do not provide testable conditions
- no code writes until context is strong enough

## Defect with missing reproduction

Use when the issue is defect-like but comments still do not provide expected-versus-actual behavior or reproduction hints.

Expected outputs:

- Jira comments treated as the first supplementary context source
- `CONTEXT_INCOMPLETE` when the defect still cannot be reproduced or bounded safely
- no code writes until failure context is strong enough

## Existing PR reuse

If branch `codex/<issue-key-lower>` and its open PR already exist, reuse them for the rerun instead of creating a second branch or PR.
