# Operator Playbook

## Pause one issue

- find the issue key in `~/.config/change-implementation/issues/`
- add that issue key to the pause list in `~/.config/change-implementation/config.json`
- rerun the automation

## Blacklist one issue

- find the issue key in `~/.config/change-implementation/issues/`
- add that issue key to the blacklist in `~/.config/change-implementation/config.json`
- rerun the automation

## Continue after `CONTEXT_INCOMPLETE`

- read the latest summary in `~/.config/change-implementation/reports/` and the matching `issues/<issue-key>/state.json`
- fill the missing Jira AC, defect reproduction, or Confluence design context called out in `next actions`
- rerun the automation; do not ask it to guess requirements

## Continue after `MAPPING_AMBIGUOUS`

- review the repository hints recorded in `issues/<issue-key>/state.json`
- add a repo override in `~/.config/change-implementation/config.json` when the target repository set is known
- rerun only after the mapping is conservative

## Continue after `CROSS_REPO_CHANGE`

- read the latest summary in `~/.config/change-implementation/reports/` and the matching `issues/<issue-key>/state.json`
- if the work is safe for bounded multi-repo execution, rerun with `DELIVERY_MODE=multi-repo`
- if the repository set is still ambiguous or too large, split the work further or take it over manually

## Continue after `PARTIAL_USER_REVIEW`

- review the issue-root summary first, then look at the specific `issues/<issue-key>/repos/<repo-key>/state.json` entries that are still blocked
- keep using the same repo-local branch and PR for reruns when a repository child already has one
- do not reopen or replace ready repository PRs just because another repository child is still blocked
- keep dependency semantics unchanged: blocked repository children wait on declared `dependsOn` edges; `SUBAGENT_MODE=auto` may resume only ready children up to `MAX_ACTIVE_REPO_WORKERS`, while `SUBAGENT_MODE=off` resumes sequentially
- if repository count or scheduling changed, confirm the run still honors `MAX_REPOS_PER_ITEM` before rerun

## Continue one blocked repository child

- read the blocked repository child's `state.json` and `next actions`
- change only the inputs or config called out for that repository child
- rerun from the same issue state, repo-local worktree, and PR when they already exist

## Continue after `LOCAL_VERIFY_UNKNOWN`

- provide or confirm the canonical local verification command for the mapped repository
- record it in `~/.config/change-implementation/config.json`
- rerun the automation from the same issue state and repo-local worktree

## Continue after `REMOTE_VERIFY_UNKNOWN`

- provide or enable a Jenkins path that can be tied conservatively to the current branch or PR head
- record it in `~/.config/change-implementation/config.json`
- keep using the same branch and PR after rerun

## Continue after `EXHAUSTED`

- read the latest summary in `~/.config/change-implementation/reports/` and the matching issue-root or repo-child `state.json`
- decide whether to narrow scope, add missing context, or raise `MAX_ITERATIONS_PER_ITEM` or `MAX_RUNTIME_PER_ITEM_MIN`
- rerun only after one of those changes is made; keep using the same branch and PR when the repository mapping is unchanged

## Review repo-local `WAIT_USER_REVIEW`

- if a repository child is in `WAIT_USER_REVIEW`, review the existing PR and merge or request changes manually; when the selected repo provider supports reviewer enhancements, confirm they were applied before merging
- do not expect the automation to auto-merge; merge to the default branch remains forbidden in `v1`

## Notification surface

- notification is the automation run output plus the files under `~/.config/change-implementation/reports/`
- there is no separate push notification mechanism in `v1`
