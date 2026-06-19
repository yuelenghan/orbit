# Usage guidance

## Scope guard

- Search for repositories only under the user-provided `ROOT_DIR`.
- Never guess a repository outside `ROOT_DIR`.
- Use one repository per tracker work item in `v1`.
- Keep `repo-understanding` mandatory inside every repo-local implementation path, not as an optional afterthought.

## Code-first discovery

Before asking the user about technical choices that could be answered by reading the repository (framework conventions, existing annotations, data source keys, dependency versions), search the codebase first. Only ask the user when the answer genuinely cannot be inferred from code or configuration. Examples:

- Before asking which datasource annotation to use, grep for existing `@DS` or `@DataSource` usage in the repository.
- Before asking for a data source key name, check the project's `application.yml` / `bootstrap.yml` / Nacos config for configured datasource names.
- Before asking about caching strategy, check whether Redis, Caffeine, or another cache framework is already a dependency.

## Build and test retry strategy

When a build or test command fails due to external factors (network timeout downloading dependencies, remote service unreachable, Docker daemon down), do not blindly retry the same command more than once. Instead:

1. Read the error output to confirm the failure is external, not a code or configuration issue.
2. If it is external, record the blocker and continue with other work that can be verified independently.
3. If no other verification is possible, report the external blocker to the user with the error evidence and suggest they retry when the environment recovers.

Do not treat an external-infrastructure failure as a code failure in verification reporting.

## Test preservation

Do not delete or disable existing test methods that you did not create. If an existing test conflicts with new logic:

- Update the assertion or test setup to match the new behavior.
- If the existing test validates a behavior that is intentionally changing, update it with a clear comment explaining why.
- Never remove a test just because it fails after your changes without understanding what it was verifying.

## Input selection

- Use exactly one work-item selection route via the configured `TRACKER_QUERY`.
- When the prompt already names a direct tracker key and asks to fix or implement code, self-test, and raise a PR, treat `MODE=implement` as implied and ask only for the remaining boundary input such as `ROOT_DIR`.
- Do not start that first missing-input stop with `skill-test`, sandbox, or upstream-repository commentary.

## Modes

- `shadow`: read tracker and optional docs-provider context, discover repositories, decide delivery mode, infer verification paths, and report only
- `implement`: inventory plus repository-local implementation, local verification, PR delivery, and optional CI follow-up

The shared write confirmation protocol from `../../using-orbit/references/safety-rules.md` still applies by default. `shadow` mode does not allow automatic writes. In `implement` mode, only the writes listed in the top-level skill may bypass the shared confirmation protocol. All other shared safety rules still apply.

## Delivery modes

- `DELIVERY_MODE=single-repo` keeps the existing one-repository-per-item contract.
- `DELIVERY_MODE=multi-repo` is allowed only when the repository set is conservative, bounded, and each repository can own one repo-local verification path plus one PR path.
- Treat ambiguous or oversized repository sets as `CROSS_REPO_CHANGE` even in `multi-repo` mode.
- `SUBAGENT_MODE=auto` means the parent issue orchestrator may dispatch repo workers in batches up to `MAX_ACTIVE_REPO_WORKERS`.
- `SUBAGENT_MODE=off` means the parent still uses the same repo-child state model, but runs repository work sequentially.

## Local state root

Persist local state under:

```text
~/.config/change-implementation/
```

Recommended layout:

```text
~/.config/change-implementation/
  config.json
  repos-index.json
  runs/
    <run-id>.json
  reports/
    <timestamp>-summary.md
  issues/
    <issue-key>/
      state.json
      events.jsonl
      context.md
      repos/
        <repo-key>/
          state.json
          events.jsonl
  worktrees/
    <issue-key>/
      <repo-key>/
```

## Optional operator controls

`config.json` may define optional operator controls for:

- `pause`: a list of issue keys to skip for the current run
- `blacklist`: a list of issue keys to exclude from automation
- `repo_overrides`: explicit issue-key or repo-key mapping hints
- `dependency_overrides`: optional repo-child `dependsOn` edges for multi-repo items
- `local_verify_overrides`: per-repository local verification commands
- `ci_job_overrides`: per-repository CI job paths
- `remote_verify_required`: per-repository `true|false` override

Use the selected tracker work-item identifier exactly as it appears in the tracker.
Use the repository key exactly as it appears in the repository index.

For local directories, keep that exact work-item identifier in `issues/<issue-key>/`.
For repo children, keep the exact repository key in `issues/<issue-key>/repos/<repo-key>/` and `worktrees/<issue-key>/<repo-key>/`.
Use lower-case only for Git branch names:

- `codex/<issue-key-lower>` in `single-repo`
- `codex/<issue-key-lower>-<repo-slug>` in `multi-repo`

## Resume rules

- Before continuing a tracked work item, re-read the selected tracker's item details and comments for that work-item identifier.
- Do not continue blindly on stale tracked state; re-scope the item against the refreshed tracker facts first.
- When refreshed tracker context, repository decomposition, dependency edges, or verification hints changed, rerun `repo-understanding refresh`, `search`, and `explain` for the affected repo child before patching.
- Store one repo child under `issues/<issue-key>/repos/<repo-key>/state.json`.
- Worker unavailability downgrades to sequential execution; it is not by itself a stop reason.
- When loading tracked issue state, treat legacy root state `CONTEXT_GATHERING` as an alias of `REQUIREMENT_GROUNDING` until the next successful persistence rewrites it.
- Refresh `issues/<issue-key>/context.md` before continuing, and keep reruns tied to the current grounded requirement summary rather than stale local memory.
- Refresh the grounding inputs before continuing: parent issue detail, parent comments, stable subtask discovery, selected child-item comments, and any explicit current-run design reference already tied to the issue.

## Requirement grounding rules

- Before repo decomposition or patching, write one grounded requirement summary to `issues/<issue-key>/context.md`.
- Use these section names in `context.md`: `Source Inventory`, `Normalized Objective`, `In-Scope Behaviors`, `Out-of-Scope Behaviors`, `Testable Acceptance Behaviors`, `Constraints`, `Repository Hints`, `Assumptions`, `Open Questions`, `Conflicts`, and `Verification Oracles`.
- `Normalized Objective`, `Testable Acceptance Behaviors`, and any section needed to capture current-run blockers or constraints are mandatory. The other sections may stay short when the issue is simple, but do not rename them or replace them with ad hoc headings.
- In `Source Inventory`, assign stable ids such as `SRC1 tracker-desc`, `SRC2 tracker-comment:<id>`, `SRC3 tracker-subtask:<key>`, `SRC4 tracker-subtask-comment:<key>#<id>`, `SRC5 tracker-remote-link:<id>`, or `SRC6 docs-page:<id>`.
- Every normalized behavior, constraint, assumption, open question, conflict, and verification oracle must cite one or more source ids inline.
- For small single-repository fixes with one clear primary source set and no grounded conflicts, a lightweight grounding review is allowed: run the completeness / consistency / testability checks inline in the parent flow instead of dispatching separate grounding reviewers. If any material issue appears, fall back to the full shared cross-review path before repo decomposition.
- Treat the tracker description and explicit AC as the primary requirement source.
- Prefer tracker comments as the first supplementary clarification source. Jira example: `jira issue comment list --key <ISSUE_KEY>`.
- Use the selected tracker's subtask discovery path as the stable subtask source, then read selected requirement-bearing subtasks with both issue detail and comment readback. Jira example: `jira issue subtasks --key <ISSUE_KEY>`.
- For non-subtask child context, only use issue keys explicitly cited in current-run tracker description, tracker comments, or operator input; read both issue detail and comment readback before carrying their requirement text forward.
- Use the docs provider only to supplement or clarify tracker context, not to replace a missing tracker issue body entirely. Confluence and Obsidian are both valid docs-provider read helpers.
- Accept docs-provider or PRD context only when the current run already exposes a concrete page id, page URL, or tracker remote link to that page. Do not treat free-text issue-key page search as an authoritative requirement source.
- **Design document discovery is mandatory**: Before completing grounding, actively scan the tracker description, all comments, and selected subtask content for design document URLs (Confluence, Figma, Google Docs, Lucidchart, Miro, and any other explicitly cited design or PRD URLs). Also read tracker remote links (Jira example: `jira issue remote-link list --key <ISSUE_KEY>`).
- **Design documents are primary sources**: When a design document URL is found, reading it is mandatory. Treat a design document with detailed functional specifications as a primary requirement source alongside tracker AC, not as optional supplementary context.
- **Unreadable design docs stop the run**: If a design document cannot be read (access denied, paywall, internal-only), stop as `CONTEXT_INCOMPLETE` and tell the user exactly which URL must be made accessible or pasted.
- **Design understanding must be verified**: After reading a design document, verify that you can determine what to build. If the design doc combined with tracker context provides enough to proceed, continue — record minor assumptions in `context.md`. Only ask the user when the design intent is genuinely indeterminable and choosing wrong would waste real development effort.
- **Design-tracker conflicts stop the run**: If a design document disagrees with the tracker description or AC on user-visible behavior, stop as `CONTEXT_CONFLICTED` with both source ids cited.
- repo-understanding, current code, existing tests, and prior implementation may narrow implementation and verification surfaces, but they must not invent new business requirements.
- Persist grounding metadata in `issues/<issue-key>/state.json`, including `groundingRevision`, `groundingStatus`, `sourceInventory`, `missingPieces`, and `conflictIds`.
- If a planned user-visible behavior cannot be tied to the grounded summary, stop as `CONTEXT_INCOMPLETE` instead of guessing.
- If a blocking constraint, open question, or verification oracle remains unresolved after grounding, stop as `CONTEXT_INCOMPLETE`.
- If grounded sources disagree on externally visible behavior, scope, constraints, or verification oracles, stop as `CONTEXT_CONFLICTED`.
- If repo-local code, repo-understanding, or existing tests disagree with the grounded summary on user-visible behavior, scope, constraints, or verification oracles, stop as `CONTEXT_CONFLICTED` instead of letting code reality silently override requirements.

## Item classification rules

- Use `AUTO_IMPLEMENTABLE` only when the item can be executed safely under the active delivery mode.
- Use `MAPPING_AMBIGUOUS` when multiple repositories match or no repository set under `ROOT_DIR` matches strongly enough.
- Use `CONTEXT_INCOMPLETE` when Story or defect context is too weak to define a safe code change, when a user-visible behavior still lacks grounded source support, or when a blocking constraint, open question, or verification oracle remains unresolved.
- Use `CONTEXT_CONFLICTED` when grounded tracker, selected child-item, repo-local, or explicit docs/PRD sources disagree on the intended behavior, scope, constraints, or verification oracle.
- Use `LOCAL_VERIFY_UNKNOWN` when the local verification command is still unknown after checking overrides, repo markers, and previously persisted successful commands.
- Use `REMOTE_VERIFY_UNKNOWN` only after PR creation when remote verification is required and the CI verification path still cannot be tied conservatively to the current branch or PR head.
- Use `CROSS_REPO_CHANGE` when `single-repo` cannot own the work, or when `multi-repo` still cannot produce a conservative bounded repository set.

## Multi-repo eligibility rules

- Enter `multi-repo` execution only when the repository set stays within `MAX_REPOS_PER_ITEM`.
- Each repository child must have one clear responsibility slice and one conservative local verification path.
- If the repository set exceeds the configured cap, depends on unbounded shared contracts, or still cannot be mapped conservatively, stop as `CROSS_REPO_CHANGE`.
- One ready repository child must not be blocked from PR just because another repository child is still blocked.

## Dependency ordering rules

- Use no dependency edge by default.
- Add `dependsOn=[]` when a repository child may start immediately.
- Add `dependsOn=["repo-a"]` only when one repository truly must wait for another repo child to reach `WAIT_USER_REVIEW`.
- Without dependency edges, workers may run in parallel up to `MAX_ACTIVE_REPO_WORKERS`.
- Only the parent issue orchestrator may own dependency ordering and ready-set scheduling.

## Context sufficiency rules

- Treat Story context without testable AC as `CONTEXT_INCOMPLETE` unless optional docs-provider readback closes the gap.
- Treat defect context without clear expected-versus-actual behavior or reproduction hints as `CONTEXT_INCOMPLETE`.
- Prefer tracker comments as the first supplementary context source for defects.
- Jira can use `jira issue comment list` for explicit comment reads.
- GitHub Issue should use `github-issue issue get` as the baseline tracker read path; if a separate comment-read helper is still unavailable, continue in degraded mode with the issue body plus provider-native fields already returned there instead of inventing unsupported commands.
- Use the docs provider only to supplement Story context, not to replace a missing tracker work-item body entirely.
- Confluence and Obsidian are both valid docs-provider read helpers; Obsidian lookups should stay issue-key exact first, then broaden only when the exact search is empty.
- If the grounded summary still contains unresolved behavior conflicts, unresolved blocking constraints, unresolved open questions, or unresolved verification oracles, stop before repo-local patching.

## Branch and PR reuse rules

- Reuse one branch and one open PR per repository child.
- In `single-repo`, keep reusing `codex/<issue-key-lower>` and `worktrees/<issue-key>/<repo-key>/`.
- In `multi-repo`, reuse `codex/<issue-key-lower>-<repo-slug>` and `worktrees/<issue-key>/<repo-key>/`.
- Before reusing an existing repo-local branch, fetch origin and verify that branch already contains the latest remote target base, normally `origin/<default-branch>`.
- If the reused branch does not contain the latest remote target base, rebase it or recreate it before more repo-local analysis or patching continues.
- After rebasing or recreating onto a newer base, rerun the full `repo-understanding refresh/search/explain` sequence and rerun the conservative local verification path before continuing.
- Do not open a second active PR for the same issue and repository child.
- Bitbucket may enhance PR creation with `bitbucket repo required-reviewers` before `bitbucket pr create`.
- GitHub may inspect current reviewer state with `github pr requested-reviewers` when an open PR already exists, but PR creation must not depend on guessed reviewers.
- GitLab has no reviewer-enhancement path in the current packaged surface, so continue with plain `gitlab pr create` / `gitlab pr update` and record the degraded reviewer behavior.
- Before creating a new PR, apply repo-provider reviewer enhancements only when the selected provider supports them for the exact source and target refs.
- If the selected provider has no reviewer-enhancement capability, continue with PR creation and record that the run used degraded reviewer behavior.

## Reverse verification rules

Reverse verification ensures implementation matches critical design documents by inferring design from code and comparing with original constraints. See `reverse-verification.md` for the full subagent dispatch, comparison, auto-fix, and escalation contract.
Run it only for repository children whose grounded requirement summary includes critical design-document constraints that still must be checked strictly. For a small fix without that kind of design constraint, record reverse verification as not applicable and continue to the AC verification gate.

### Critical design types

| Type | Constraint examples | Inference method |
|------|---------------------|------------------|
| Flowchart | Step sequence, branch conditions, loop logic | Extract execution paths from code |
| API spec | Endpoints, request/response structure, status codes | Extract API handlers and contracts |
| Data model | Fields, types, constraints, relationships | Extract data structures and validations |
| State machine | States, transitions, initial/final states | Extract state variables and transitions |
| UI interaction flow | Page flow, interaction states, error handling | Extract UI components and event handlers |
| Pipeline config | Steps, dependencies, environment variables | Extract CI/CD configuration |

### Subagent dispatch strategy

To minimize context pollution, reverse verification uses dedicated subagents:

| Subagent | Responsibility | Input | Output |
|----------|----------------|-------|--------|
| `design-constraint-extractor` | Extract structured constraints from design documents | Design document URL/content | `DesignConstraints[]` JSON |
| `reverse-design-inferrer` | Infer actual design from implemented code | Code path + change scope | `InferredDesign[]` JSON |
| `cross-comparator` | Compare original vs inferred design through multiple lenses and merge the resulting deviation reports | Constraints + Inferred + lens | `DeviationReport` JSON per comparator, then merged summary |
| `auto-fixer` | Automatically fix merged deviations | Merged deviation report + code path | `FixResult` JSON |
| `fix-verifier` | Adversarially verify each auto-fix iteration for regressions or unresolved deviations | FixResult + original constraints + changed files | `FixVerification` JSON |

Main context retains only summaries (constraint count, merged deviation count, fix summary). Detailed reports are persisted to `issues/<issue-key>/repos/<repo-key>/verification-report.md`.

### Auto-fix loop

- When merged `CONFIRMED` or `UNIQUE` deviations exist, dispatch `auto-fixer` subagent to attempt correction
- After each fix, re-run reverse verification (loop back to `reverse-design-inferrer` + `cross-comparator`)
- After each auto-fix iteration, dispatch `fix-verifier` subagent to verify the fix resolved the target deviation and did not introduce regressions
- Track deviation count across iterations
- If deviation count decreases, reset no-progress counter
- If deviation count stays same or increases for `MAX_NO_PROGRESS_ROUNDS` consecutive iterations, escalate to human
- Default `MAX_NO_PROGRESS_ROUNDS` is `3`

### Rollback on regression

- If a fix increases deviation count, rollback changes (`git checkout -- .`)
- Mark that fix strategy as failed
- Try alternative strategy in next iteration

### Completion criteria

- Reverse verification passes when deviation count reaches 0
- Proceed to AC Verification Gate after passing
- If escalation occurs, do NOT proceed to PR creation

### Escalation handling

When escalating to human, provide:
- Concise deviation summary (not full report)
- Number of remaining deviations
- Last attempted fix strategy
- Suggested next actions

## Verification rules

- Local verification is required before PR create or update.
- Infer the local verification command from operator overrides first, repository markers second, and previously persisted successful commands third.
- If no conservative local verification path is known for a repository child, stop that repository child as `LOCAL_VERIFY_UNKNOWN`.
- Use the default repo-understanding path (`refresh`, then `search`, then `explain`) before the first patch cycle. A lightweight cache-reuse path is allowed only for a small single-repository fix whose current base still matches the cached repo-understanding context; in that case start from `search`, then `explain`, and still run `diff-impact` before PR finalization.
- Remote verification is optional but first-class when a CI verification path is already known.
- Infer the CI verification path from operator overrides first and previously persisted successful paths second.
- Jenkins and GitHub Workflow are both valid `ci` providers for this step.
- When GitHub Workflow is selected, tie the verification path to an existing workflow file or workflow ID plus run identifier, then read status through `github-workflow build get` and logs through `github-workflow build console` instead of inventing provider-native fields outside the shared `ci.*` contract.
- When remote verification is configured as optional for a repository, that repository child may reach `WAIT_USER_REVIEW` after local verification and PR creation without CI follow-up.
- If the CI verification path is known but the build is red for a repo-local reason, loop that repository child back into patching instead of stopping immediately.
- If remote verification is required and the CI verification path is unknown after PR creation, stop that repository child as `REMOTE_VERIFY_UNKNOWN` with next actions instead of guessing.

### PR creation user notification

- Before creating a PR, confirm all planned functionality for the repository child is complete and inform the user with a clear completion message. Default Chinese form: `当前功能已经全部完成，正在创建 PR...`
- If no PR will be created for any reason, explicitly tell the user the reason. State the concrete blocker or stop classification and what the user must change to continue. Do not silently skip PR creation.

### AC verification gate

- Before PR creation, the AC Verification Gate is mandatory for every repository child.
- List every AC item from the grounded requirement summary's `Testable Acceptance Behaviors` section.
- For each AC item, confirm one of: (i) the implemented code directly satisfies it, (ii) a new or existing test covers it, or (iii) manual verification steps are documented in the PR description with clear pass/fail criteria.
- If any AC item cannot be verified as satisfied, do NOT proceed to PR creation. Stop and report which AC items are unmet and what the user must provide or change.
- Record the per-AC-item verification status and evidence in the repo-child state and in the PR description so reviewers can see AC coverage.
- AC verification failure is a blocking stop condition — treat it the same as a local verification failure.

## Operator guidance on partial-ready outcomes

- Every stopped result must include `why it stopped`, `what the user must change to continue`, and `whether rerun is useful now`.
- Prefer 1-3 concrete next actions over generic advice.
- User-visible stop guidance should be concise Chinese by default.
- If a repository child already has a PR, tell the user to continue from the same branch and PR rather than starting from a new branch.
- When the blocker is stale base or base-refresh conflict, tell the user whether the automation branch must be rebased onto the latest remote target base, recreated from it, or taken over manually because the existing branch contains foreign changes.
- `PARTIAL_USER_REVIEW` means some PRs are ready and some repositories still need manual help.
- Review the issue-root summary first, then look at the specific `issues/<issue-key>/repos/<repo-key>/state.json` entries that are still blocked.
- Do not reopen or replace ready repository-child PRs just because another repository child is still blocked.
- When the stop is `LOCAL_VERIFY_UNKNOWN`, tell the user to provide or confirm the canonical local verification command for the mapped repository.
- When the stop is `REMOTE_VERIFY_UNKNOWN`, tell the user to provide or enable a CI verification path that can be tied conservatively to the current branch or PR head.
- When the stop is `MAPPING_AMBIGUOUS`, tell the user what repository hint or override must be confirmed.
- When the stop is `CONTEXT_INCOMPLETE`, tell the user whether tracker AC, tracker comments, subtask comments, explicit child-issue context, explicit PRD page context, a design document URL that cannot be read, a design document whose functional intent could not be understood, unmapped AC items, a blocking constraint, an open question, or a verification oracle is the missing piece.
- When the stop is `CONTEXT_CONFLICTED`, tell the user exactly which grounded source ids disagree and which source needs to be corrected or confirmed before rerun.
- When the stop is `CROSS_REPO_CHANGE`, tell the user whether the work must be split into repo-local items, moved to `DELIVERY_MODE=multi-repo`, or taken over manually.
- When the stop is `EXHAUSTED`, tell the user whether to narrow scope, add missing context, or raise the iteration or runtime cap before rerun.
- When the stop is reverse verification escalation, tell the user: (i) which design constraints have deviations, (ii) what the auto-fix loop attempted, (iii) why it could not proceed, and (iv) whether manual code change or design document clarification is needed.

## Stop conditions

- CLI config missing or invalid for a required packaged skill
- repository mapping is ambiguous
- Story or defect context is incomplete
- a design document URL was discovered but the content cannot be read (access denied, paywall, internal-only)
- a design document was read but its functional intent is genuinely ambiguous and the user has not clarified it
- one or more tracker AC items cannot be mapped to a concrete implementation change or cannot be verified as satisfied (AC Verification Gate failed)
- Story, defect, or verification context is conflicting across grounded or repo-local sources
- a design document disagrees with the tracker description or AC on user-visible behavior (conflicting primary sources)
- local verification cannot be inferred conservatively for one or more required repo children
- remote verification cannot be tied conservatively after PR creation
- the latest remote target base cannot be applied conservatively to the existing repo-local branch or worktree
- repo-local diagnosis shows the current repository cannot own the change and the required remap or bounded multi-repo split is still unresolved
- the work clearly spans multiple repositories and still cannot be bounded safely under the configured delivery mode
- reverse verification detects deviations that cannot be auto-fixed after `MAX_NO_PROGRESS_ROUNDS` consecutive iterations without progress
- reverse verification auto-fix loop exhausts available fix strategies without reducing deviation count
- the same failure class repeats without net progress
- iteration count or runtime exceeds the configured cap
