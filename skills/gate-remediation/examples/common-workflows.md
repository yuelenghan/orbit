# Common workflows

## Shadow mode inventory

Use when you want discovery, mapping, and reports only.

Expected outputs:
- inventory and report-only results
- no remediation PR and no repair writes
- an inventory summary or report under `~/.config/gate-remediation/reports/`

## Hourly repair and post-merge follow-up

Use when one recurring automation should both repair to PR and keep tracking merged remediation PRs until the selected providers are fresh and clear for the current repair attempt.

Expected outputs:
- tracked repositories processed before fresh inventory
- one open remediation PR at most per repository
- selected repo-provider reviewer enhancements carried into new PRs when available
- merged remediation PRs followed into the correct parent-owned post-merge path for the selected providers, including `WAIT_MASTER_BUILD` and `WAIT_MASTER_SONAR` only when `selectedProviders` includes `sonarqube`
- a repair summary plus a post-merge summary under `~/.config/gate-remediation/reports/`
- a concise operator-facing run result that leads with state, required user action, and next automation step instead of raw execution details

## Repair mode with worker batches

Use when `MODE=repair`, `SUBAGENT_MODE=auto`, and multiple repositories are `AUTO_FIXABLE`.

Expected outputs:
- repo-local repair can be isolated per repository without changing lock or PR reuse rules
- worker batches never exceed `MAX_CONCURRENT_REPOS`
- parent-owned inventory and final reporting stay centralized

## Repair mode inline fallback

Use when repair-worker dispatch is unavailable or disabled.

Expected outputs:
- the same tracked branch, PR, and verification semantics still apply
- loss of worker capacity does not block a safe repair path by itself
- the operator summary does not treat inline fallback as a blocker

## Parent-owned post-merge follow-up

Use when a remediation PR was merged and the automation is now waiting for fresh selected-provider evidence tied to that repair attempt.

Expected outputs:
- `WAIT_MASTER_BUILD` and `WAIT_MASTER_SONAR` remain tracked states owned by the parent flow, not by repo workers, and only for the SonarQube default-branch subpath
- merged remediation PRs keep following the same selected-provider refresh path, with `WAIT_CLUSTER` used when repo-local work is done but another repository or selected provider still needs follow-up
- operator output stays concise unless manual action is required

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

## Automatic provider selection

Use when `REPAIR_PROVIDERS` is omitted or set to `auto`.

Expected outputs:
- one installed provider is selected automatically when it is the only installed option
- multiple installed providers require a user choice in interactive runs of one discovered provider or `all`
- the installed-provider set for that question comes from the active run's current local discovery, not from memory, prior reports, or old transcripts
- before that question is asked and answered, any generic memory lookup or repo-history quick pass that the host would normally run for repo tasks is skipped; `MEMORY.md` and other memory files stay unread for this stage
- that interactive provider-choice step is input-only and outranks repo inspection, old-run recovery, and provider-specific preflight
- before that question is asked and answered, only the current installed sibling-skill tree, the direct user inputs already present in the conversation, and minimal current workspace metadata needed to enumerate installed providers may be read
- before that question is asked and answered, do not read `report/`, `~/.config/gate-remediation/reports/`, `~/.config/gate-remediation/runs/`, `~/.config/gate-remediation/clusters/`, prior `state.json` files, `~/.codex/memories/`, `~/.codex/sessions/`, archived sessions, rollout summaries, or target repository source trees
- before that question is asked and answered, do not resume an old run, validate repositories, inspect Git state, read prior findings, or call provider CLI or selected provider CLIs
- that first interactive provider-choice prompt is generated from the current discovered provider options, keeps those options inline, and asks for one provider name or `all`, rather than a hardcoded provider list, a fixed provider count, or one canned sentence
- when that interactive choice is needed, the first user-visible assistant message is the provider-choice question itself, without a preamble, acknowledgement, progress note, or discovery narration ahead of it, even if the host usually emits progress commentary before work
- even in Chinese, the first question wording should be generated fresh from the discovered provider set for that run instead of copying one fixed template sentence
- omitted=`auto` interactive run example:
  - discovered providers: `sonarqube`, `fortify`
  - first user-visible assistant message: `Which provider should I use: sonarqube, fortify, or all?`
  - if the user answers `all`, continue with `selectedProviders=["sonarqube","fortify"]`
- omitted=`auto` automation run example:
  - discovered providers: `sonarqube`, `fortify`
  - installed and configured subset: `selectedProviders=["sonarqube"]`
  - expected behavior: do not ask the user, and proceed directly with the installed+configured subset for the run
- choosing `all` resolves internally to the full discovered installed-provider set without asking the user to restate it as `REPAIR_PROVIDERS=...`
- after the user chooses `all`, the workflow continues with `selectedProviders` equal to the full discovered installed-provider set for that run
- automation selects only providers that are both installed and configured
- first user-visible assistant message and `selectedProviders` are derived from the current run's discovery, with no stale provider list carried in from previous runs

## Explicit dual-provider repair

Use when both `sonarqube` and `fortify` must be cleared for the same issue.

Expected outputs:
- `selectedProviders=["sonarqube","fortify"]`
- both providers must clear before the issue cluster is `DONE`
- an explicit provider config failure blocks repair instead of silently degrading scope

## Cross-repository issue cluster

Use when one issue clearly requires changes in more than one repository.

Expected outputs:
- one issue cluster may create more than one repo work item
- each repository still repairs through its own tracked branch and PR
- the parent flow keeps the cluster open until every required repository is complete

## Wait for provider refresh

Use when the code-side change is already merged or ready, but fresh selected-provider evidence is still missing.

Expected outputs:
- the cluster enters `WAIT_PROVIDER_REFRESH`
- no second patch cycle is started only because Fortify or SonarQube is still refreshing
- the operator summary says the run is waiting on provider evidence, not on new edits

## Dependent repository outside allowed scope

Use when the issue cluster clearly needs another repository that is unresolved or outside the allowed boundary.

Expected outputs:
- the cluster stops as `BLOCKED_DEPENDENT_SCOPE`
- the summary names the missing dependent repository or boundary
- the run does not pretend the first repository alone fixed the issue

## Foreign active lock

If `codex/auto-gate-remediation` already exists and the tip claim belongs to another active owner, skip the repository for this run; if the branch looks stale, mark `STALE_LOCK` for operator review and still skip in `v1`.
