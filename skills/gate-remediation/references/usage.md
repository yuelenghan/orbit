# Usage guidance

## Scope guard

- Search for repositories only inside the resolved target scope: direct `REPO_PATHS`, resolved `REPO_NAMES + ROOT_DIR`, or discovery under `ROOT_DIR`.
- Never guess a repository outside the resolved target scope.
- If SonarQube and Fortify evidence resolve to different repositories, do not merge them into one candidate blindly. Keep the SonarQube-mapped repository eligible for Sonar-first repair when its mapping is conservative, and record the mismatched Fortify side as advisory follow-up or a separate candidate.
- Do not treat absence from the failing SonarQube inventory as missing Sonar metadata. Fortify-only candidates still require a direct SonarQube latest-analysis read.

## Input resolution

- Prefer `REPO_PATHS` when it is present.
- Otherwise use `REPO_NAMES + ROOT_DIR`.
- Otherwise use `ROOT_DIR`.
- If multiple targeting inputs are present, validate lower-priority scope constraints against the winning input and stop on conflicts.
- In targeted modes, do not discover or continue repositories outside the explicit target set.

## Dependency preflight and config persistence

- Run `config get` only for the sibling CLIs needed by the active phase.
- If config is missing and the user provides the values, run the matching `config set`, rerun `config get`, and continue.
- Keep credentials in the sibling packaged CLIs; do not duplicate them under `~/.config/gate-remediation/`.
- `bitbucket` and `sonarqube` are baseline-required for the normal repair path.
- `jenkins` becomes required when the run needs remote verification or post-merge follow-up.
- Missing `fortify` config should degrade Fortify inventory or follow-up instead of blocking a safe Sonar-first remediation path by itself.

## Modes

- `shadow`: inventory, mapping, verification-path discovery, and reporting only
- `repair`: inventory plus Sonar-first remediation for repositories that are safely repairable in-repo; Fortify contributes advisory or opportunistic repo-local fixes without becoming a hard gate by default

The shared write confirmation protocol from `../../using-orbit/references/safety-rules.md` still applies by default. `shadow` mode does not allow automatic writes. In `repair` mode, only the writes listed below may bypass the shared confirmation protocol. All other shared safety rules still apply.

## Local state root

Persist local state under:

```text
~/.config/gate-remediation/
```

Recommended layout:

```text
~/.config/gate-remediation/
  config.json
  projects-index.json
  candidates.json
  runs/
    <run-id>.json
  reports/
    <timestamp>-summary.md
  repos/
    <repo-key>/
      state.json
      events.jsonl
  worktrees/
    <repo-key>/
```

- `runs/<run-id>.json` records the current run's inventory snapshot and scheduling outcomes.
- `config.json` stores routine defaults such as `defaultBranchCandidates`, `maxConcurrentRepos`, `maxIterationsPerRepo`, `maxRuntimePerRepoMin`, plus optional `pause` and `blacklist`.
- `repos/<repo-key>/state.json` records the latest tracked state, merge metadata, missing-dependency blockers, and next actions.
- `repos/<repo-key>/events.jsonl` appends state transitions and operator-visible follow-up facts.

## Optional operator controls

In addition to routine defaults, `config.json` may define optional operator controls for:

- `pause`: a list of repository keys to skip for the current run
- `blacklist`: a list of repository keys to exclude from automatic repair

Use the repository key exactly as it appears in `projects-index.json`.

## Allowed writes in `repair`

- local code edits
- local test edits
- local build or scanner configuration edits
- create or reuse `codex/auto-gate-remediation`
- write claim metadata on the remediation branch tip
- create remediation-branch commits
- create or update one remediation PR, carrying Bitbucket default reviewers when `repo required-reviewers` returns them for the remediation source and target refs
- manually trigger the existing default-branch Jenkins job when the documented wait window expires and the job is triggerable
- write local state files under `~/.config/gate-remediation/`

## Disallowed writes in `repair`

- merge PRs
- write Jira or Confluence content
- change SonarQube server-side gate or profile state
- suppress or waive Fortify findings

## Repair decision rules

- Prioritize SonarQube gate repair over Fortify clearance when the SonarQube path is repo-local and verifiable.
- Treat cross-repository or shared-contract Fortify findings as advisory by default. Report them clearly, but do not let them block a safe SonarQube remediation PR.
- If the default branch baseline is red, attempt one small repo-local baseline-enabling repair before classifying the repository as blocked or `NON_REPO_FIXABLE`.
- Only treat Fortify as newly blocking when the required change is clearly repo-local, inseparable from the SonarQube repair, and still cannot be verified safely in the current repository.
- When Fortify is repo-local and cheap to fix inside the same patch set, it may be remediated opportunistically, but it must not delay or cancel SonarQube remediation progress.

## Lock rules

- use the remote branch `codex/auto-gate-remediation` as the shared coordination branch
- inspect the tip claim metadata before starting work
- if the owner is another active automation, skip the repository
- if the branch looks stale, mark `STALE_LOCK` and skip in `v1`

## Tracked repository priority

- Process tracked repositories before scanning fresh inventory.
- Prioritize repositories in `WAIT_MASTER_BUILD`, `WAIT_MASTER_SONAR`, or `MASTER_REGRESSED` ahead of brand-new candidates.
- Do not open a second active remediation PR while one tracked automation PR for the same repository is still open.

## Post-merge follow-up

- When a remediation PR becomes `MERGED`, switch the repository into default-branch follow-up instead of closing it as done.
- Persist the merge time and the merged revision from the tracked PR in per-repository state as `expectedDefaultRevision`.
- Reuse or identify the existing default-branch Jenkins path that normally delivers the repository's default-branch SonarQube analysis, then wait for that Jenkins path and the fresh default-branch SonarQube analysis before deciding the repository outcome.
- If the fresh default-branch gate is still red, classify the repository as `MASTER_REGRESSED`. Reopen another repair cycle only when no active remediation PR already exists and the same `expectedDefaultRevision + failureFingerprint` is still new. Once a reopen attempt for that pair starts and is recorded in per-repository state or events, treat it as already handled and suppress duplicate reopen.

## Verification freshness

- PR-scoped green does not imply default-branch green.
- Treat SonarQube as fresh for the merged revision only after `analysisDate > mergedAt`.
- When SonarQube exposes a revision, compare it with the merged revision recorded as `expectedDefaultRevision` and keep waiting when SonarQube still points at older data.
- Before merge, use `REMOTE_VERIFY_UNKNOWN` only when the remediation branch / PR cannot be tied conservatively to a Jenkins / SonarQube verification path for the current patch cycle.
- After merge, use `REMOTE_VERIFY_UNKNOWN` only when the default-branch Jenkins / SonarQube path cannot be tied conservatively to the merged revision identified by `mergedAt` and `expectedDefaultRevision`.

## Verification-path discovery

- After repository mapping, query the mapped SonarQube project directly with `sonarqube analysis status --project <projectNameOrKey>` or `sonarqube analysis result --project <projectNameOrKey>`.
- Apply that direct SonarQube read to every mapped candidate, including repositories that entered only from Fortify inventory and repositories whose SonarQube gate already reports `OK`.
- Persist the latest SonarQube `qualityGateStatus`, `analysisDate`, `revision`, and `detectedCI` in candidate state when available.
- When a remediation branch or PR exists and Jenkins uploaded a matching SonarQube analysis, run `sonarqube quality-gate get --project <projectNameOrKey>` with exactly one of `--branch <branch>` or `--pull-request <id>` before deciding the remote outcome.
- Persist the scoped branch or PR quality-gate result when that command succeeds, even if the project-level latest analysis still points at older default-branch data.
- When the scoped branch or PR gate is red, read the scoped SonarQube issues with `sonarqube issue search --projects <projectNameOrKey>` plus the same `--branch` or `--pull-request` selector before inferring which blockers remain.
- Treat `sonarqube project export-findings` as an optional elevated full-export path only. If it fails with `403 Insufficient privileges`, keep the scoped gate verdict but do not substitute main-project issue search as if it were scoped truth.
- Before merge, classify `REMOTE_VERIFY_UNKNOWN` only when the remediation branch / PR still cannot be tied conservatively to a Jenkins / SonarQube verification path for the current patch cycle.
- When a new remediation PR is needed, call `bitbucket repo required-reviewers` for the exact remediation source and target refs, then pass the resulting reviewers into `bitbucket pr create --reviewers` instead of dropping Bitbucket default reviewer policy on the floor.
- After the tracked remediation PR becomes `MERGED`, persist `mergedAt` and `expectedDefaultRevision` from the tracked PR merge result, then keep the repository in `WAIT_MASTER_BUILD` until the existing default-branch Jenkins path is observed.
- Reuse the existing default-branch Jenkins path when it is the same path that normally publishes the repository's default-branch SonarQube analysis; if multiple candidates exist and none can be tied conservatively to the merged revision, stop as `REMOTE_VERIFY_UNKNOWN` instead of guessing.
- After a default-branch Jenkins completion, keep the repository in `WAIT_MASTER_SONAR` while SonarQube still shows `analysisDate <= mergedAt` or a `revision` older than `expectedDefaultRevision`.
- Decide `DONE` only when the default-branch gate is green with fresh analysis for the merged revision.
- Decide `MASTER_REGRESSED` only when the default-branch gate is red with fresh analysis for the merged revision. Reopen another repair cycle only when no active remediation PR already exists and the same `expectedDefaultRevision + failureFingerprint` is still new. Once a reopen attempt for that pair starts and is recorded in per-repository state or events, treat it as already handled and suppress duplicate reopen.
- After merge, classify `REMOTE_VERIFY_UNKNOWN` only when the default-branch Jenkins / SonarQube path cannot be tied conservatively to `mergedAt` and `expectedDefaultRevision`.

## Operator guidance on stop

- Every `STOPPED` result must include `why it stopped`, `what the user must change to continue`, and `whether rerun is useful now`.
- Prefer 1-3 concrete next actions over generic advice.
- User-visible stop guidance should be concise Chinese by default.
- When only cross-repository or shared-contract Fortify work remains, do not stop before PR creation or update. Record it as follow-up guidance instead.
- When the blocker is cross-repository, name the dependent repository or contract explicitly.
- When the blocker is a red local baseline, name the failing command and the first failing file or error.
- When the blocker is a red local baseline that looks repo-local, say whether a baseline-enabling repair was attempted first and why it still could not proceed.
- When the blocker is `LOCAL_VERIFY_UNKNOWN`, tell the user to provide or standardize the canonical local verification command.
- When the blocker is `REMOTE_VERIFY_UNKNOWN`, tell the user to provide or enable a Jenkins / SonarQube verification path that binds conservatively to the active phase target: the remediation branch / PR before merge, or the merged default-branch revision after merge.
- When the blocker is `MAPPING_AMBIGUOUS`, tell the user what identifier mapping must be confirmed or overridden.
- When the blocker is `EXHAUSTED`, tell the user whether to retry, widen runtime caps, or take over the remediation branch manually.
- Persist those next actions in the local report and the per-repository state file so later runs and operators can pick up from the same point.

## Operator-facing final report

- Treat the final terminal answer as the operator's decision panel, not as an execution diary.
- Use this priority order: current state -> user action now -> key facts -> automation next step.
- In a single-repository run, keep the user-facing result to at most four short Chinese lines or bullets for that repository:
  - `<repo>: <state>`
  - `现在要做：...` or `现在不用做：...`
  - `关键事实：...`
  - `下一步：...`
- In a multi-repository run, start with one Chinese overview line such as `本轮结论：2 个待你处理，5 个自动继续跟踪，1 个阻塞` and then expand only repositories that need user action or are blocked.
- If a repository is simply waiting for merge, build, or fresh SonarQube indexing, say that directly. Do not replay how the run reached that state.
- Mention Fortify only when it creates an independent actionable follow-up. Skip advisory-only counts in normal success summaries.
- Keep preflight success, local state file paths, reviewer fallback internals, and exact verification command lists out of the final answer unless they explain the current stop reason or required user action.

Examples:

```text
sample-portal: WAIT_USER_MERGE
现在要做：评审并合并 PR #218
关键事实：PR #218 已创建；Jenkins PR-218 #1 SUCCESS；Sonar PR gate OK
下一步：合并后自动继续跟踪 master，只有 master 新鲜转绿才会报 DONE
```

```text
sample-foo: REMOTE_VERIFY_UNKNOWN
现在要做：提供或启用这条 PR 对应的 Jenkins / SonarQube 验证链路
关键事实：当前 PR 已有补丁，但无法把远端构建和 Sonar 结果保守绑定到本次修复
下一步：补齐链路后再重跑；现在立刻重跑没有收益
```

## Stop conditions

- CLI config missing or invalid
- repository mapping for the SonarQube remediation target is ambiguous
- local verification cannot be inferred
- remote verification cannot be tied conservatively to the active phase target: the remediation branch / PR before merge, or the merged default-branch revision after merge
- a repo-local baseline-enabling repair was attempted or ruled unsafe, and the baseline is still red
- the same failure class repeats without net progress
- iteration count or runtime exceeds the configured cap
- cross-repository Fortify findings alone are not a stop condition when SonarQube remediation can safely proceed
