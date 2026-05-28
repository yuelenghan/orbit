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
- add a repo override in `~/.config/change-implementation/config.json` when the target repository is known
- rerun only after the mapping is unambiguous

## Continue after `CROSS_REPO_CHANGE`

- read the latest summary in `~/.config/change-implementation/reports/` and the matching `issues/<issue-key>/state.json`
- split the work into repo-local items or move it to a manual multi-repository path
- rerun only after one repository under `ROOT_DIR` can own the remaining work safely

## Continue after `LOCAL_VERIFY_UNKNOWN`

- provide or confirm the canonical local verification command for the mapped repository
- record it in `~/.config/change-implementation/config.json`
- rerun the automation from the same issue state and worktree

## Continue after `REMOTE_VERIFY_UNKNOWN`

- provide or enable a Jenkins path that can be tied conservatively to the current branch or PR head
- record it in `~/.config/change-implementation/config.json`
- keep using the same branch and PR after rerun

## Continue after `EXHAUSTED`

- read the latest summary in `~/.config/change-implementation/reports/` and the matching `issues/<issue-key>/state.json`
- decide whether to narrow scope, add the missing context, or raise `MAX_ITERATIONS_PER_ITEM` / `MAX_RUNTIME_PER_ITEM_MIN`
- rerun only after one of those changes is made; keep using the same branch and PR when the repository mapping is unchanged

## Review `WAIT_USER_REVIEW`

- if the issue is in `WAIT_USER_REVIEW`, review the existing PR and merge or request changes manually
- do not expect the automation to auto-merge; merge to the default branch remains forbidden in `v1`

## Notification surface

- `v1` notification is the automation run output plus the files under `~/.config/change-implementation/reports/`
- there is no separate push notification mechanism in `v1`
