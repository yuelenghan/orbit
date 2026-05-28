# Operator Playbook

## Pause one repository

- find the repository key in `~/.config/gate-remediation/projects-index.json`
- add that repository key to the pause list in `~/.config/gate-remediation/config.json`
- rerun the automation

## Blacklist one repository

- find the repository key in `~/.config/gate-remediation/projects-index.json`
- add that repository key to the blacklist in `~/.config/gate-remediation/config.json`
- rerun the automation

## Wait for human merge

- if the repository is in `WAIT_USER_MERGE`, review the remediation PR and merge it manually when it is acceptable
- do not expect the automation to auto-merge; merge-to-default-branch remains forbidden

## Follow post-merge verification

- if the repository is in `WAIT_MASTER_BUILD` or `WAIT_MASTER_SONAR`, let the hourly automation keep following the existing default-branch Jenkins and SonarQube path
- read the latest summary in `~/.config/gate-remediation/reports/` and the matching `state.json` under `~/.config/gate-remediation/repos/`

## Continue after a stopped run

- read the persisted `next actions` in `~/.config/gate-remediation/reports/` and the matching `repos/<repo-key>/state.json`
- act on the listed `next actions` before rerunning; do not rerun blindly
- if only cross-repository Fortify work remains, keep the SonarQube remediation PR moving and treat the dependent repository or shared contract as a separate follow-up
- if the stop is `LOCAL_VERIFY_UNKNOWN`, add or confirm the canonical local verification command
- if the stop is `REMOTE_VERIFY_UNKNOWN`, provide or enable a Jenkins / SonarQube path that binds conservatively to the remediation branch, PR, or post-merge default branch

## Handle MASTER_REGRESSED

- if the repository is in `MASTER_REGRESSED`, let the next hourly run reopen only when no active remediation PR exists and the same `expectedDefaultRevision + failureFingerprint` pair is still new
- if that pair is already handled, do not wait for another automatic reopen; review the persisted state and take over manually if needed

## Review a stale lock

- inspect the open remediation PR and branch claim
- if another active owner still holds the lock, leave it alone; if the lock is stale, clear it manually and then rerun

## Take over a remediation PR manually

- pause automation for that repository and start from the tracked worktree under `~/.config/gate-remediation/worktrees/<repo-key>/`
- read the matching `repos/<repo-key>/state.json` first so manual takeover stays aligned with the persisted branch state and next actions
- continue the fix manually, and do not let automation retake the repository until the manual work is finished

## Notification surface

- `v1` notification is the automation run output plus the files under `~/.config/gate-remediation/reports/`
- there is no separate push notification mechanism in `v1`

## Fix missing sibling CLI config

- if the run stops for missing Bitbucket or SonarQube config, or missing Jenkins config in a phase that needs remote verification or post-merge follow-up, provide the missing URL, token, or username directly to the agent
- let the agent run the matching packaged `config set` command and verify with `config get`
- rerun the same targeted automation after the config is persisted
- if only Fortify config is missing, let the automation continue the Sonar-first repair path and treat Fortify as degraded for that run; provide Fortify config later when you want Fortify inventory or follow-up restored

## Resolve targeted-input conflicts

- if `REPO_PATHS` conflicts with `ROOT_DIR`, fix the path list or the root so every targeted repository stays inside the intended scope
- if `REPO_NAMES` resolves to zero or multiple repositories, correct the names or narrow `ROOT_DIR` before rerunning
- do not widen a targeted automation to full inventory just to get past a bad target list
