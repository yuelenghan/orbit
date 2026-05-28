# Common workflows

## Shadow mode inventory

Use when you want discovery, mapping, and reports only.

Expected outputs:
- inventory and report-only results
- no remediation PR and no repair writes
- an inventory summary or report under `~/.config/gate-remediation/reports/`

## Hourly repair and post-merge follow-up

Use when one recurring automation should both repair to PR and keep tracking merged remediation PRs until the default branch turns green.

Expected outputs:
- tracked repositories processed before fresh inventory
- one open remediation PR at most per repository
- default reviewers carried into new PRs
- merged remediation PRs followed into WAIT_MASTER_BUILD and WAIT_MASTER_SONAR
- a repair summary plus a post-merge summary under `~/.config/gate-remediation/reports/`
- a concise operator-facing run result that leads with state, required user action, and next automation step instead of raw execution details

## Targeted single-repository repair

Use when you want a recurring automation to stay on one repository without scanning siblings.

Expected outputs:
- only the targeted repository is discovered or resumed
- tracked repositories outside that target stay untouched
- the final report is one concise operator handoff for that repository

## Targeted multi-repository repair

Use when you want one automation to follow a small explicit repository set.

Expected outputs:
- only repositories listed in `REPO_PATHS` or resolved from `REPO_NAMES` are processed
- no unrelated repositories are discovered or resumed
- operator output expands only repositories that need user action or are blocked

## Default-branch regression reopen

Use when a remediation PR was green, got merged, and the fresh default-branch SonarQube result is still red.

Expected outputs:
- classify the repository as `MASTER_REGRESSED`
- do not open a second active remediation PR if one is already open
- reopen another repair cycle only when the failure fingerprint is new for that default-branch revision

## Foreign active lock

If `codex/auto-gate-remediation` already exists and the tip claim belongs to another active owner, skip the repository for this run; if the branch looks stale, mark `STALE_LOCK` for operator review and still skip in `v1`.
