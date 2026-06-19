# Usage guidance

## Scope guard

- Search for repositories only inside the resolved target scope: direct `REPO_PATHS`, resolved `REPO_NAMES + ROOT_DIR`, or discovery under `ROOT_DIR`.
- Never guess a repository outside the resolved target scope.
- If evidence from multiple selected providers resolves to different repositories, do not merge it into one candidate blindly. Keep each conservatively mapped side separate until repo-local diagnosis proves one shared issue cluster.
- Do not treat absence from one provider inventory as missing metadata for another provider. Fortify-seeded candidates require a direct SonarQube latest-analysis read only when `selectedProviders` still includes `sonarqube`; otherwise treat SonarQube as optional follow-up context, not a completion gate.

## Input resolution

- Prefer `REPO_PATHS` when it is present.
- Otherwise use `REPO_NAMES + ROOT_DIR`.
- Otherwise use `ROOT_DIR`.
- If multiple targeting inputs are present, validate lower-priority scope constraints against the winning input and stop on conflicts.
- In targeted modes, do not discover or continue repositories outside the explicit target set.

## Provider selection

- Treat REPAIR_PROVIDERS as the repair-scope selector, not just an inventory preference.
- When `REPAIR_PROVIDERS` is omitted, resolve provider scope exactly like `REPAIR_PROVIDERS=auto`.
- Fresh automation templates should still prefer explicit `REPAIR_PROVIDERS=auto` for clarity, but omission now follows the same installed-provider rules.
- Do not read or bootstrap provider selection from `repairProvidersDefault` in `~/.config/gate-remediation/config.json`; ignore that legacy field if it is still present.
- Omitted provider input or `REPAIR_PROVIDERS=auto` in an interactive run selects the only installed provider automatically, or asks the user to choose one provider from the discovered installed-provider list for the current run, or the menu label `all`, when multiple providers are installed.
- Do not use memories, prior reports, or old session transcripts to infer the installed-provider set for this step. The provider-choice question must come from current live local discovery in the active run.
- When that interactive provider-choice question is required, skip any generic memory lookup or repo-history quick pass that the host would normally run for repo tasks. Do not read `MEMORY.md` or any other memory file before the question is asked and answered.
- When that interactive provider-choice question is required, treat it as an input-only stage that outranks repo inspection, old-run recovery, and provider-specific preflight.
- Before that interactive provider-choice question is asked and answered, only read the current installed sibling-skill tree, the direct user inputs already present in the conversation, and minimal current workspace metadata needed to enumerate installed providers.
- Before that interactive provider-choice question is asked and answered, do not read `report/`, `~/.config/gate-remediation/reports/`, `~/.config/gate-remediation/runs/`, `~/.config/gate-remediation/clusters/`, prior `state.json` files, `~/.codex/memories/`, `~/.codex/sessions/`, archived sessions, rollout summaries, or target repository source trees.
- Before that interactive provider-choice question is asked and answered, do not resume an old run, validate repositories, inspect Git state, read prior findings, or call provider CLI or selected provider CLIs.
- Build that first interactive provider-choice prompt from the discovered installed-provider set for the current run. Phrase it naturally for the current conversation language instead of reusing one fixed sentence template, inline the discovered option labels in the question itself, and require the user to answer with exactly one provider name or `all`. Do not hardcode provider names into the question text, do not hardcode provider counts such as "two providers", and do not require the user to answer with a literal `REPAIR_PROVIDERS=...` assignment in that first question.
- When multiple installed providers require that interactive choice, the very first user-visible assistant message after discovery must be that provider-choice question itself. Do not send a preamble, a progress note, an acknowledgement, or a "let me check first" message before the question, and do not narrate discovery/tool-use steps to the user. If the host normally emits progress commentary before reading local skill files or metadata, suppress that commentary for this step.
- In that interactive menu, `all` resolves internally to every provider in the discovered installed-provider set for the current run; it is not a literal accepted `REPAIR_PROVIDERS` value, and the user must not be asked to restate `all` as a comma-separated assignment before continuation.
- After the user answers `all`, normalize `selectedProviders` to the full discovered installed-provider set for that run and continue without reopening provider selection.
- In a Chinese interactive run, do not pin the first question to one canned wording. Generate the wording from the actual discovered installed-provider set for that run, keep the concrete provider labels and `all` visible in the question, and still require exactly one provider name or `all`.
- Omitted provider input or `REPAIR_PROVIDERS=auto` in an automation run selects only providers that are both installed and configured.
- If omitted provider input or `REPAIR_PROVIDERS=auto` finds no supported provider skill installed, stop and tell the user to install at least one provider skill.
- Explicit provider lists are hard scope. Do not silently drop a selected provider because another selected provider is misconfigured.
- If an explicitly selected provider is not installed, stop and tell the user which provider skill must be installed.
- Keep installed and configured as separate facts. Installed means the skill exists; configured means config get succeeds.
- Persist the resolved set as selectedProviders and evaluate completion against that set only.

## Issue clusters and dependent-repo expansion

- Normalize provider outputs into finding records before repair decisions are made.
- Group findings into one issue cluster only when the match is conservative: same repo and code path, same shared contract boundary, same stable fingerprint, or the same root cause proved by repo-local diagnosis.
- If a cluster clearly needs additional repositories, create one repo_work_item per required repository.
- REPO_PATHS without ROOT_DIR is exact-set scope and must not widen.
- REPO_PATHS + ROOT_DIR or REPO_NAMES + ROOT_DIR may widen only inside that root when the issue cluster conservatively requires another repository.
- If a required dependent repository is unresolved or outside the allowed boundary, stop as BLOCKED_DEPENDENT_SCOPE.

## Dependency preflight and config persistence

- Discover sibling provider skills before any provider `config get` checks; installed and configured stay separate.
- For an explicit provider list, verify each requested provider skill is installed before running `config get` for those requested providers.
- For `REPAIR_PROVIDERS=auto`, discover installed supported provider skills first. In interactive runs, resolve the user's choice from that installed set before provider `config get` for the chosen providers. In automation runs, run `config get` for those installed supported provider skills first, then resolve `selectedProviders` from the installed-plus-configured subset.
- If config is missing and the user provides the values, run the matching `config set`, rerun `config get`, and continue.
- Keep credentials in the sibling packaged CLIs; do not duplicate them under `~/.config/gate-remediation/`.
- one selected `repo` provider and one selected `quality` provider are baseline-required for the normal repair path.
- `jenkins` or `github-workflow` becomes required when the run needs remote verification or SonarQube default-branch post-merge follow-up.
- After provider-scope resolution, `sonarqube` is required when `selectedProviders` includes `sonarqube`.
- After provider-scope resolution, `fortify` is required when `selectedProviders` includes `fortify`.
- If a selected provider is installed but not configured, stop as `WAIT_USER_CONFIG`.
- Missing config for the current `security_scan` provider should degrade that inventory or follow-up route instead of blocking a safe quality-first remediation path by itself.
- If an installed provider is outside `selectedProviders`, missing config may be recorded as degraded coverage for the run but must not block the run.

## Modes

- `shadow`: inventory, mapping, verification-path discovery, internal local-state persistence, and reporting; no repo or remote writes
- `repair`: inventory plus selected-provider remediation for repositories that are safely repairable in-repo; out-of-scope provider findings may still surface as follow-up or opportunistic repo-local context
- `SUBAGENT_MODE=auto`: allow bounded repo-scoped repair workers for `AUTO_FIXABLE` repositories during `repair`
- `SUBAGENT_MODE=off`: keep the same repair logic inline in the parent flow

The shared write confirmation protocol from `../../using-orbit/references/safety-rules.md` still applies by default. `shadow` mode does not allow repo or remote automatic writes, but internal local-state persistence under `~/.config/gate-remediation/` remains allowed in both modes, including routine `config.json` updates for non-provider defaults and normal run-state persistence. In `repair` mode, only the additional writes listed below may bypass the shared confirmation protocol. All other shared safety rules still apply.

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
  clusters/
    <cluster-id>.json
  reports/
    <timestamp>-summary.md
  repos/
    <repo-key>/
      state.json
      events.jsonl
  worktrees/
    <repo-key>/
```

- config.json stores routine defaults such as defaultBranchCandidates, maxConcurrentRepos, maxIterationsPerRepo, maxRuntimePerRepoMin, and subagentMode, plus optional pause and blacklist. If an older local config still contains `repairProvidersDefault`, treat it as a legacy inert field; omitted `REPAIR_PROVIDERS` now follows the same rules as `auto`. That local config persistence is allowed in both `shadow` and `repair`.
- runs/<run-id>.json records installedProviders, providerConfigStatus, selectedProviders, selectionMode, issueClusterIds, and out-of-scope installed providers for that run.
- clusters/<cluster-id>.json records selectedProviders, findingIds, providerStates, requiredRepoKeys, repoWorkItems, seedTargetScope, allowedExpansionScope, status, blockers, and completionCriteria.
- repos/<repo-key>/state.json records selectedProviders, activeClusters, clusterWorkItems, merge metadata, and next actions in addition to the existing repo-local repair fields.

## Optional operator controls

In addition to routine defaults, `config.json` may define optional operator controls for:

- `pause`: a list of repository keys to skip for the current run
- `blacklist`: a list of repository keys to exclude from automatic repair

Use the repository key exactly as it appears in `projects-index.json`.

## Allowed local-state persistence in any mode

- write `config.json`, run state, reports, and other internal files under `~/.config/gate-remediation/`
- ignore or remove a legacy `repairProvidersDefault` field if it remains in an older local config file

## Allowed writes in `repair`

- local code edits
- local test edits
- local build or scanner configuration edits
- create or reuse `codex/auto-gate-remediation`
- write claim metadata on the remediation branch tip
- create remediation-branch commits
- create or update one remediation PR, carrying repo-provider reviewer enhancements when available for the remediation source and target refs
- manually trigger the existing default-branch Jenkins job or GitHub Actions workflow when the SonarQube default-branch follow-up path is in use, the documented wait window expires, and the path is triggerable

## Disallowed writes in `repair`

- merge PRs
- write tracker or docs content
- change SonarQube server-side gate or profile state
- suppress or waive Fortify findings

## Repair decision rules

- Evaluate completion and blocking against selectedProviders, not a fixed default provider.
- If selectedProviders=["sonarqube","fortify"], both providers must clear before the issue cluster is DONE.
- If only one provider is selected, findings from the other provider may be surfaced as follow-up but must not block completion.
- Local patch success is not enough; wait for fresh provider evidence before leaving WAIT_PROVIDER_REFRESH.
- Use BLOCKED_DEPENDENT_SCOPE when the issue clearly spans another repository that is unresolved or outside the allowed boundary.
- Use WAIT_USER_CONFIG when an explicitly selected provider is installed but not configured, or when automation auto or omitted provider input finds installed providers but none with successful config get.
- Use BLOCKED when an explicitly selected provider is not installed, or when `REPAIR_PROVIDERS=auto` or omitted provider input finds no supported provider skill installed at all.

## Lock rules

- use the remote branch `codex/auto-gate-remediation` as the shared coordination branch
- inspect the tip claim metadata before starting work
- if the owner is another active automation, skip the repository
- if the branch looks stale, mark `STALE_LOCK` and skip in `v1`

## Tracked repository priority

- Process tracked repositories before scanning fresh inventory.
- Prioritize repositories in `WAIT_CLUSTER` ahead of brand-new candidates when repo-local work is finished but cluster-level follow-up remains.
- Prioritize `WAIT_MASTER_BUILD`, `WAIT_MASTER_SONAR`, or `MASTER_REGRESSED` only for the SonarQube default-branch follow-up path.
- Do not open a second active remediation PR while one tracked automation PR for the same repository is still open.

## Worker scheduling rules

- Only repositories in `AUTO_FIXABLE` may enter worker dispatch.
- Repositories already in `WAIT_USER_MERGE`, `WAIT_CLUSTER`, or `DONE` stay parent-managed.
- Repositories already in `WAIT_MASTER_BUILD`, `WAIT_MASTER_SONAR`, or `MASTER_REGRESSED` also stay parent-managed when the SonarQube default-branch follow-up path is active.
- Use `MAX_CONCURRENT_REPOS` as the worker batch ceiling.
- Persist parent state after each worker result instead of waiting for the whole batch to finish.
- Worker completion never decides `DONE`; when repo-local work is finished but selected-provider refresh or other cluster-level follow-up remains, keep the repository in `WAIT_CLUSTER` and let the parent continue. If the parent later reopens that cluster to `NEEDS_REPAIR`, it clears `WAIT_CLUSTER` and reactivates the required repo work items for the next cycle.

## Worker fallback rules

- Worker dispatch is a throughput optimization, not a new precondition for repair.
- If worker dispatch is unavailable, degrade to inline repair with the same tracked branch, worktree, PR, and verification semantics.
- Lack of worker capacity is not by itself a stop reason.
- `repo-understanding` stays assistive and non-blocking inside the repo-local repair path.

## Post-merge follow-up

- When a remediation PR becomes `MERGED`, switch the repository into parent-owned post-merge follow-up instead of closing it as done.
- Persist the merge time and the merged revision from the tracked PR in per-repository state as `expectedDefaultRevision`.
- When `selectedProviders` includes `sonarqube`, reuse or identify the existing default-branch Jenkins path or GitHub Workflow path that normally delivers the repository's default-branch SonarQube analysis, then route the repository through `WAIT_MASTER_BUILD` and `WAIT_MASTER_SONAR` only for that SonarQube default-branch follow-up subpath.
- When `sonarqube` is outside `selectedProviders`, do not route the repository through `WAIT_MASTER_BUILD` or `WAIT_MASTER_SONAR`; keep it in `WAIT_CLUSTER` while the parent tracks selected-provider refresh or other cluster-level follow-up instead. `WAIT_CLUSTER` remains a parent-managed waiting state until the cluster clears or reopens.
- In `selectedProviders=["sonarqube","fortify"]` or any other multi-provider run, once SonarQube is fresh and clear, if another selected provider still needs refresh or is still pending, move the repository from the SonarQube wait states into `WAIT_CLUSTER` while the parent keeps the cluster in `WAIT_PROVIDER_REFRESH`.
- Only after fresh follow-up evidence for that other selected provider arrives and still shows the recorded post-merge evidence target unresolved should the parent reopen the cluster from `WAIT_CLUSTER` and reactivate the required repo work items.
- If `selectedProviders` includes `sonarqube` and fresh default-branch SonarQube follow-up evidence for `expectedDefaultRevision` still shows the issue unresolved, classify the repository as `MASTER_REGRESSED`. Reopen another repair cycle only when no active remediation PR already exists and the same `expectedDefaultRevision + failureFingerprint` is still new. Once a reopen attempt for that pair starts and is recorded in per-repository state or events, treat it as already handled and suppress duplicate reopen.
- When `sonarqube` is outside `selectedProviders` and fresh selected-provider follow-up evidence for the recorded post-merge evidence target still shows the cluster unresolved, let the parent reopen the cluster on the same recorded post-merge evidence target plus `failureFingerprint` guard, clear `WAIT_CLUSTER`, and reactivate the required repo work items instead of inventing a Sonar/master-specific repo state.

## Parent-owned post-merge rules

- Post-merge default-branch follow-up and non-Sonar selected-provider refresh or other cluster-level follow-up always stay in the parent flow, not in repo workers.
- The parent owns `WAIT_USER_MERGE`, the SonarQube-specific `WAIT_MASTER_BUILD`, `WAIT_MASTER_SONAR`, and `MASTER_REGRESSED` states only for the SonarQube default-branch subpath when `selectedProviders` includes `sonarqube`, `WAIT_CLUSTER` for non-Sonar selected-provider refresh or other cluster-level follow-up, and `DONE`.
- `WAIT_CLUSTER` is a parent-managed per-repository wait recorded after repo-local work is finished; while it is active, the matching repo work item is inactive until the parent clears that wait and reactivates the work item.
- After merge, the parent may reopen another repair cycle only when no active remediation PR already exists for the same fresh failure fingerprint. It does that only after fresh selected-provider evidence reopens the cluster; when it reopens a non-Sonar selected-provider path from `WAIT_CLUSTER`, it clears that waiting state and re-enqueues or reactivates the required repo work items under the cluster.

## Verification freshness

- PR-scoped green does not imply post-merge provider completion, and when `selectedProviders` includes `sonarqube` it still does not imply default-branch green.
- When `selectedProviders` includes `sonarqube`, treat SonarQube as fresh for the merged revision only after `analysisDate > mergedAt`.
- When `selectedProviders` includes `sonarqube` and SonarQube exposes a revision, compare it with the merged revision recorded as `expectedDefaultRevision` and keep waiting when SonarQube still points at older data.
- Before merge, use `REMOTE_VERIFY_UNKNOWN` only when the active selected-provider verification path cannot be tied conservatively to the remediation branch / PR for the current patch cycle.
- After merge, use `REMOTE_VERIFY_UNKNOWN` only when the default-branch verification or selected-provider refresh path cannot be tied conservatively to the recorded post-merge evidence target for this repair attempt, such as the merged revision identified by `mergedAt` and `expectedDefaultRevision` or another provider-specific patched target.

## Verification-path discovery

- When `selectedProviders` includes `sonarqube`, or when conservative cross-provider diagnosis for the same issue cluster still needs SonarQube context, query the mapped SonarQube project directly with `sonarqube analysis status --project <projectNameOrKey>` or `sonarqube analysis result --project <projectNameOrKey>`.
- Apply that direct SonarQube read to Fortify-seeded candidates only when `sonarqube` remains in `selectedProviders` or when conservative cross-provider diagnosis for the same issue cluster still needs SonarQube context.
- Persist the latest SonarQube `qualityGateStatus`, `analysisDate`, `revision`, and `detectedCI` in candidate state when available.
- When a remediation branch or PR exists and Jenkins uploaded a matching SonarQube analysis, run `sonarqube quality-gate get --project <projectNameOrKey>` with exactly one of `--branch <branch>` or `--pull-request <id>` before deciding the remote outcome.
- Persist the scoped branch or PR quality-gate result when that command succeeds, even if the project-level latest analysis still points at older default-branch data.
- When the scoped branch or PR gate is red, read the scoped SonarQube issues with `sonarqube issue search --projects <projectNameOrKey>` plus the same `--branch` or `--pull-request` selector before inferring which blockers remain.
- Treat `sonarqube project export-findings` as an optional elevated full-export path only. If it fails with `403 Insufficient privileges`, keep the scoped gate verdict but do not substitute main-project issue search as if it were scoped truth.
- Before merge, classify `REMOTE_VERIFY_UNKNOWN` only when the active selected-provider verification path still cannot be tied conservatively to the remediation branch / PR for the current patch cycle.
- When a new remediation PR is needed, carry selected repo-provider reviewer enhancements when available; for Bitbucket, call `bitbucket repo required-reviewers` for the exact remediation source and target refs, then pass the resulting reviewers into `bitbucket pr create --reviewers` instead of dropping Bitbucket default reviewer policy on the floor.
- After the tracked remediation PR becomes `MERGED`, persist `mergedAt` and `expectedDefaultRevision` from the tracked PR merge result. When `selectedProviders` includes `sonarqube`, then keep the repository in `WAIT_MASTER_BUILD` until the existing default-branch Jenkins path or GitHub Workflow path is observed. When `sonarqube` is outside `selectedProviders`, keep the repository in `WAIT_CLUSTER` while the parent tracks selected-provider refresh or other cluster-level follow-up instead of forcing `WAIT_MASTER_BUILD`.
- When `selectedProviders` includes `sonarqube`, reuse the existing default-branch Jenkins path when it is the same path that normally publishes the repository's default-branch SonarQube analysis; if multiple candidates exist and none can be tied conservatively to the merged revision, stop as `REMOTE_VERIFY_UNKNOWN` instead of guessing.
- When `selectedProviders` includes `sonarqube`, keep the repository in `WAIT_MASTER_SONAR` after a default-branch Jenkins completion only while the SonarQube default-branch side is still stale or red.
- Once the SonarQube default-branch side is fresh and clear, if another selected provider still needs refresh or is still pending, move the repository into `WAIT_CLUSTER` and let the parent keep the cluster in `WAIT_PROVIDER_REFRESH` while that non-Sonar selected-provider path continues there.
- Only when fresh evidence for that other selected provider arrives and still shows the recorded post-merge evidence target unresolved should the parent reopen the cluster from `WAIT_CLUSTER` using the same recorded post-merge evidence target plus `failureFingerprint` guard.
- Decide `DONE` only when every selected provider has fresh clear evidence for the recorded post-merge evidence target for this repair attempt, such as the merged revision or another provider-specific patched target.
- Decide `MASTER_REGRESSED` only for the SonarQube default-branch path when fresh default-branch SonarQube follow-up evidence still shows the issue unresolved for `expectedDefaultRevision`. When SonarQube is already fresh and clear but another selected provider later returns fresh evidence that still shows the recorded post-merge evidence target unresolved, keep or move the repository in `WAIT_CLUSTER` until the parent reopens the cluster using the same recorded post-merge evidence target plus `failureFingerprint` guard, clears `WAIT_CLUSTER`, and reactivates the required repo work items.
- After merge, classify `REMOTE_VERIFY_UNKNOWN` only when the default-branch verification or selected-provider refresh path cannot be tied conservatively to that recorded post-merge evidence target.

## Operator guidance on stop

- Every `STOPPED` result must include `why it stopped`, `what the user must change to continue`, and `whether rerun is useful now`.
- Prefer 1-3 concrete next actions over generic advice.
- User-visible stop guidance should be concise Chinese by default.
- When only out-of-scope provider findings remain, do not stop before PR creation or update. Record them as follow-up guidance instead.
- When the remaining work still belongs to `selectedProviders` but needs another repository or boundary decision, stop as `BLOCKED_DEPENDENT_SCOPE` and name that repository or boundary explicitly.
- When the blocker is a red local baseline, name the failing command and the first failing file or error.
- When the blocker is a red local baseline that looks repo-local, say whether a baseline-enabling repair was attempted first and why it still could not proceed.
- When the blocker is `LOCAL_VERIFY_UNKNOWN`, tell the user to provide or standardize the canonical local verification command.
- When the blocker is `REMOTE_VERIFY_UNKNOWN`, tell the user to provide or enable the verification path that binds conservatively to the active phase target: the remediation branch / PR before merge, or the recorded post-merge evidence target after merge. Name the selected provider or Jenkins / SonarQube path explicitly when known.
- When the blocker is `MAPPING_AMBIGUOUS`, tell the user what identifier mapping must be confirmed or overridden.
- When the blocker is `EXHAUSTED`, tell the user whether to retry, widen runtime caps, or take over the remediation branch manually.
- Persist those next actions in the local report and the per-repository state file so later runs and operators can pick up from the same point.
- When the blocker is a selected provider that came from an explicit provider list, name that provider skill explicitly and tell the user to install it before rerun.
- When the run used omitted provider input or `REPAIR_PROVIDERS=auto`, and no supported provider skill is installed, tell the user to install at least one supported provider skill before rerun.
- When the blocker is WAIT_USER_CONFIG, name the missing provider config explicitly and tell the user which packaged config set must be completed first.
- When the blocker is WAIT_PROVIDER_REFRESH, tell the user the code-side change is already in place and the run is waiting on fresh provider evidence, not another patch cycle.
- When the blocker is BLOCKED_DEPENDENT_SCOPE, name the dependent repository or boundary that must be confirmed or brought into scope before rerun.

## Operator-facing final report

- Treat the final terminal answer as the operator's decision panel, not as an execution diary.
- Use this priority order: current state -> user action now -> key facts -> automation next step.
- In a single-repository run, keep the user-facing result to at most four short Chinese lines or bullets for that repository:
  - `<repo>: <state>`
  - `现在要做：...` or `现在不用做：...`
  - `关键事实：...`
  - `下一步：...`
- In a multi-repository run, start with one Chinese overview line such as `本轮结论：2 个待你处理，5 个自动继续跟踪，1 个阻塞` and then expand only repositories that need user action or are blocked.
- If a repository is simply waiting for merge, build, or fresh selected-provider indexing or refresh, say that directly. Do not replay how the run reached that state.
- Mention out-of-scope provider findings only when they create an independent actionable follow-up. For selected-provider blockers or refresh waits, name the blocking provider explicitly.
- Keep preflight success, local state file paths, reviewer fallback internals, and exact verification command lists out of the final answer unless they explain the current stop reason or required user action.

Examples:

```text
sample-portal: WAIT_USER_MERGE
现在要做：评审并合并 PR #218
关键事实：PR #218 已创建；当前补丁链路的远端校验已通过；合并后还会继续等待所选 provider 的新鲜结果
下一步：合并后自动继续跟踪，只有所选 provider 对本次修复给出新鲜清晰结果才会报 DONE
```

```text
sample-foo: REMOTE_VERIFY_UNKNOWN
现在要做：提供或启用这次修复对应的远端验证或 provider 刷新链路
关键事实：当前 PR 已有补丁，但无法把远端构建结果或 provider 刷新结果保守绑定到本次修复
下一步：补齐链路后再重跑；现在立刻重跑没有收益
```

## Stop conditions

- CLI config missing or invalid
- omitted provider input or `REPAIR_PROVIDERS=auto` found no supported provider skill installed
- an explicitly selected provider skill is not installed
- repository mapping for a selected-provider remediation target is ambiguous
- local verification cannot be inferred
- remote verification or selected-provider refresh cannot be tied conservatively to the active phase target: the remediation branch / PR before merge, or the recorded post-merge evidence target after merge
- a repo-local baseline-enabling repair was attempted or ruled unsafe, and the baseline is still red
- the same failure class repeats without net progress
- iteration count or runtime exceeds the configured cap
- out-of-scope provider findings alone are not a stop condition when the selected-provider remediation path can safely proceed
