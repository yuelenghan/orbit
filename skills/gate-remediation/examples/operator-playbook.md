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

## Continue while repair workers are active

- if the summary says the automation is still repairing, do not create a second manual remediation branch
- let the worker or inline fallback keep using `codex/auto-gate-remediation`
- read the latest summary in `~/.config/gate-remediation/reports/` and the matching `repos/<repo-key>/state.json` if you need the current repository-specific facts

## Continue after inline fallback

- if worker dispatch fell back inline, rerun from the same tracked repository state
- do not reset branch or PR state just because execution mode changed
- treat inline fallback as an implementation detail unless the summary calls out a real blocker

## Follow post-merge verification

- if the repository is in `WAIT_MASTER_BUILD` or `WAIT_MASTER_SONAR`, let the hourly automation keep following the existing default-branch Jenkins and SonarQube path for the selected SonarQube follow-up
- if the repository is in `WAIT_CLUSTER`, let the parent flow keep tracking the remaining selected-provider refresh or other cluster-level follow-up
- read the latest summary in `~/.config/gate-remediation/reports/`, the matching `state.json` under `~/.config/gate-remediation/repos/`, and the cluster record when you need cluster-level status

## Review `WAIT_USER_MERGE` after worker repair

- if a green PR was produced by a worker or inline fallback path, merge it normally when it is acceptable
- after merge, the parent flow will keep following the selected-provider refresh path automatically on the next run, including the default-branch Jenkins and SonarQube subpath when `selectedProviders` includes `sonarqube`
- do not open a fresh remediation branch after merge unless the automation later reports `MASTER_REGRESSED` for the SonarQube default-branch path or reopens the cluster with new follow-up guidance

## Continue after a stopped run

- read the persisted `next actions` in `~/.config/gate-remediation/reports/` and the matching `repos/<repo-key>/state.json`
- act on the listed `next actions` before rerunning; do not rerun blindly
- if cluster-level follow-up remains in another repository or selected provider, keep the existing remediation PR moving but treat the issue as unresolved until the whole cluster clears
- if the stop is `LOCAL_VERIFY_UNKNOWN`, add or confirm the canonical local verification command
- if the stop is `REMOTE_VERIFY_UNKNOWN`, provide or enable the selected-provider verification or Jenkins / SonarQube path that binds conservatively to the remediation branch, PR, or recorded post-merge evidence target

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

- if the run stops for missing config on the selected repo provider, a selected scan provider, or Jenkins in a phase that needs remote verification or SonarQube default-branch follow-up, provide the missing URL, token, or username directly to the agent
- let the agent run the matching packaged `config set` command and verify with `config get`
- rerun the same targeted automation after the config is persisted
- if missing config belongs only to an installed provider outside `selectedProviders`, the run may continue with degraded coverage for that provider; restore its config before you want it back in scope

## Resolve targeted-input conflicts

- if `REPO_PATHS` conflicts with `ROOT_DIR`, fix the path list or the root so every targeted repository stays inside the intended scope
- if `REPO_NAMES` resolves to zero or multiple repositories, correct the names or narrow `ROOT_DIR` before rerunning
- do not widen a targeted automation to full inventory just to get past a bad target list

## Fix missing selected-provider config

- if the run stops in `WAIT_USER_CONFIG`, check which provider is in `selectedProviders`
- provide the missing URL, token, or username for that provider directly to the agent
- let the agent run the packaged `config set`, verify with `config get`, then rerun the same scope
- do not assume an explicitly selected provider was dropped just because another provider is already configured

## Continue a multi-repository issue cluster

- if one issue cluster spans multiple repositories, let the automation create or update one PR per repository as needed
- do not mark the issue handled after reviewing only the first repository's PR
- read the latest summary and the matching `clusters/<cluster-id>.json` record if you need cluster-level status

## Wait for provider refresh

- if the summary says `WAIT_PROVIDER_REFRESH`, do not start a second manual patch cycle only because the selected provider has not refreshed yet
- let the automation keep polling for fresh SonarQube or Fortify evidence tied to the current repair attempt
- rerun only after the summary says more configuration, scope, or code changes are needed

## Resolve `BLOCKED_DEPENDENT_SCOPE`

- if the summary says `BLOCKED_DEPENDENT_SCOPE`, identify whether the missing repository must be added through `ROOT_DIR` or through a wider targeted scope
- confirm the dependent repository conservatively before rerunning; do not guess or widen blindly
- if the needed repository is intentionally out of scope, treat the issue as unresolved rather than claiming partial success
