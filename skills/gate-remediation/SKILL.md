---
name: gate-remediation
description: "Use when a scheduled or operator-initiated workflow should detect SonarQube gate failures and/or Fortify Medium+ findings, target one or more local repositories through REPO_PATHS, REPO_NAMES + ROOT_DIR, or ROOT_DIR discovery, remediate safe repo-local issues to PRs, and keep following merged remediation PRs until the default branch itself is green."
metadata:
  author: Orbit contributors
  version: "0.2.0"
---

# Gate Remediation

Use this skill for scheduled or operator-initiated remediation under the installed `quality` and/or `security_scan` routes. Accept direct targets through `REPO_PATHS`, `REPO_NAMES + ROOT_DIR`, or full discovery under `ROOT_DIR`. In `repair` mode, prioritize safe repo-local SonarQube gate repair, treat Fortify as advisory or opportunistic unless the fix is clearly local, and keep following a merged remediation PR until the default branch itself is green for the merged revision.

Trigger-only routing guard: if the prompt already asks to find SonarQube gate failures and/or Fortify findings and remediate them to PRs, treat `gate-remediation` as selected. If the prompt names SonarQube and Fortify together, treat the route set as `quality` plus `security_scan`. If it names only SonarQube, treat the route as `quality`. If it names only Fortify, treat the route as `security_scan`. Do not turn the turn into a host-platform audit, skill-installation audit, or host-entry troubleshooting. If the user forbids shell, do not run shell commands even for local inspection. Do not invoke `list_mcp_resources`, `list_mcp_resource_templates`, `list_apps`, `get_app_state`, `computer-use`, `browser`, or similar host discovery. Ask only for missing remediation inputs such as `MODE`, `REPO_PATHS`, `REPO_NAMES`, or `ROOT_DIR`.

For trigger-only validation, do not reread installed skill files or references through shell just to confirm those inputs. Use this input table directly.

Host execution guard: when this run already started from a host-side trigger such as `codex exec` or another agent host, that current session is already the required host route. Do not start nested host runs, do not run host-entry help or audit commands, and do not wrap inventory or repair in another `codex exec`. Use the current session to resolve providers, execute inventory or repair, and write the resulting report.

Common trigger wording includes requests to regularly discover gate failures, scan multiple repositories, or automatically fix findings into PRs. Missing `ROOT_DIR` at trigger time is normal unless `REPO_PATHS` already provides the explicit target set; ask for the missing targeting input instead of treating the scenario as ambiguous. `MODE` always means remediation mode `shadow` or `repair`; do not reinterpret words like "定时" or "regularly" as a request for schedule cadence. Scheduling belongs to the host automation layer, not this trigger-only input contract.

## Capability Dependencies

Required:
- `repo`

Optional:
- `ci`

One of:
- `security_scan`
- `quality`

`repo-understanding` is a source-first local helper used during diagnosis and patching. Do not treat it as a sibling packaged CLI that requires `config get` preflight.

## Required Inputs

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `MODE` | Yes | One of `shadow` or `repair` | `repair` |
| `REPO_PATHS` | Conditional | Comma-separated absolute local repository paths; highest-priority targeting input | `/path/to/workspace/sample-org/sample-portal,/path/to/workspace/sample-org/sample-admin-web` |
| `REPO_NAMES` | Conditional | Comma-separated repository names resolved only under `ROOT_DIR` | `sample-portal,sample-admin-web` |
| `ROOT_DIR` | Conditional | Discovery root for `REPO_NAMES` or full-inventory mode; optional containment check for `REPO_PATHS` | `/path/to/workspace/sample-org` |
| `DEFAULT_BRANCH_CANDIDATES` | No | Override `config.json` default branch candidates | `master,main,develop` |
| `MAX_CONCURRENT_REPOS` | No | Override `config.json` concurrency limit | `2` |
| `MAX_ITERATIONS_PER_REPO` | No | Override `config.json` per-repository iteration cap | `3` |
| `MAX_RUNTIME_PER_REPO_MIN` | No | Override `config.json` per-repository runtime cap | `120` |

Normally provide one targeting route:

- `REPO_PATHS`
- `REPO_NAMES` plus `ROOT_DIR`
- `ROOT_DIR`

`REPO_PATHS` may also be paired with `ROOT_DIR` only as an optional containment check.

If multiple targeting inputs are present, resolve them in this order: `REPO_PATHS`, then `REPO_NAMES + ROOT_DIR`, then `ROOT_DIR`. Validate lower-priority scope constraints against the winning input and stop on conflicts.

Ask for any missing required inputs in one plain-text message. Do not guess repositories outside the resolved target scope.

Trigger-only validation mode: if the user explicitly says this is only a skill trigger test, follow `../using-orbit/references/safety-rules.md` and ask only for the missing inputs from the table above. Do not ask for host platform, skill name, trigger entry, report language, generic success criteria, or schedule cadence.

## Before You Start

Read:

- `../using-orbit/references/safety-rules.md`
- `references/usage.md`
- `references/commands.md`

Follow the packaged launchers for all external-system access. Do not call raw REST APIs.

The shared write confirmation protocol in `../using-orbit/references/safety-rules.md` still applies by default. `shadow` mode remains read/report only. In `repair` mode, only the writes listed under **Allowed Automatic Writes** may bypass the shared confirmation protocol. All other shared safety rules still apply.

## Config Guidance

- Follow the capability-based preflight protocol in `../using-orbit/references/safety-rules.md`.
- Resolve `repo` first.
- Resolve the active route set from the installed provider set before reading any remote results.
- If both `quality` and `security_scan` routes are installed and this run did not already select one, ask whether to run `quality`, `security_scan`, or both.
- Run packaged `config get` checks for the sibling CLIs needed by the active phase.
- If config is missing and the user provides the values, run the matching `config set` yourself, rerun `config get`, then continue.
- Do not ask the user to edit config files manually when the packaged CLI already supports `config set`.
- `bitbucket` and `sonarqube` are baseline-required for the normal repair path.
- `jenkins` becomes required when remote verification or post-merge follow-up is in scope and a `ci` provider is installed or selected.
- Missing `fortify` config should degrade Fortify inventory or follow-up rather than block a safe Sonar-first remediation path by itself.

## Repository Targeting

- When `REPO_PATHS` is present, validate those repositories directly and skip recursive `ROOT_DIR` discovery.
- When `REPO_NAMES` is present, resolve names only under `ROOT_DIR` and skip unrelated repositories.
- When only `ROOT_DIR` is present, keep the current full-inventory discovery behavior.
- In targeted modes, continue only tracked repositories inside the explicit target set.
- Treat zero-hit or multi-hit `REPO_NAMES` resolution as `MAPPING_AMBIGUOUS`.

## Local Defaults

Persist routine defaults in `~/.config/gate-remediation/config.json`.

Recommended defaults:

- `defaultBranchCandidates=["master","main","develop"]`
- `maxConcurrentRepos=2`
- `maxIterationsPerRepo=3`
- `maxRuntimePerRepoMin=120`

## Local Persistence

Persist local state under:

```text
~/.config/gate-remediation/
```

Use that root for candidate lists, per-repository state, reports, and isolated worktrees.

## Hourly Run Order

1. Load tracked repository state from `~/.config/gate-remediation/repos/`.
2. Resolve the active target set from `REPO_PATHS`, `REPO_NAMES + ROOT_DIR`, or `ROOT_DIR`.
3. Process already-tracked repositories first, but in targeted modes continue only repositories inside the explicit target set.
4. Refresh SonarQube and Fortify inventory for the active target set.
5. Discover repositories only when the active targeting mode still requires discovery under `ROOT_DIR`.
6. Enqueue only new `AUTO_FIXABLE` repositories that are inside the active target set and are not already being tracked.

## Workflow

### Repository states

- `DISCOVERED`
- `NEEDS_REPAIR`
- `PATCHING`
- `LOCAL_VERIFYING`
- `PR_OPEN`
- `WAIT_USER_MERGE`
- `WAIT_MASTER_BUILD`
- `WAIT_MASTER_SONAR`
- `MASTER_REGRESSED`
- `DONE`
- `BLOCKED`
- `EXHAUSTED`

`WAIT_MASTER_BUILD`, `WAIT_MASTER_SONAR`, and `MASTER_REGRESSED` are legacy workflow labels that always refer to the configured default-branch follow-up path, not a literal branch named `master`.

### Phase 1: Inventory

Inventory may start from the installed `quality` provider, the installed `security_scan` provider, or both.
When this run explicitly selects both routes, execute both routes in the same inventory and repair loop.
Do not require both routes when only one route is available in the current environment.

Inventory guardrails for this skill:

- For SonarQube, prefer the non-admin read path first: `project search`, then `analysis status` / `analysis result`, then `issue search` for the mapped project. Do not start normal inventory with `project admin-search`; many environments allow the normal search/read path but deny admin project reads.
- If a privileged SonarQube read returns `403` or `404`, fall back to the documented lower-privilege path instead of stopping the whole run.
- For Fortify portfolio inventory, use `fortify query projects --severity medium,high,critical --output json` as the first cross-project read. Do not add unsupported flags such as `--limit` to `query projects`.
- After Fortify inventory identifies an application candidate, switch to `fortify query issues --application-name <name> --version latest --severity medium,high,critical --output json` for the targeted findings read.

1. If the `quality` route is selected, read projects with failing quality gates.
2. If the `security_scan` route is selected, read applications or versions with `Medium` or higher findings.
3. Discover repositories only when the active targeting mode still requires `ROOT_DIR` resolution or full-inventory discovery.
4. Build the latest repository index.
5. Map SonarQube and Fortify identifiers to repositories conservatively.
6. Read the mapped SonarQube project's latest analysis even for Fortify-only candidates or candidates whose current project gate is already `OK`.
7. Carry forward `qualityGateStatus`, `analysisDate`, `revision`, and `detectedCI` into candidate state.
8. Classify each candidate into `AUTO_FIXABLE`, `MAPPING_AMBIGUOUS`, `LOCAL_VERIFY_UNKNOWN`, `REMOTE_VERIFY_UNKNOWN`, `NON_REPO_FIXABLE`, or `EXHAUSTED`.
9. Treat cross-repository or shared-contract Fortify findings as advisory by default.

Guardrails:
- Use `REMOTE_VERIFY_UNKNOWN` only after both direct latest-analysis and scoped branch or PR verification still cannot provide a conservative result.
- Use `NON_REPO_FIXABLE` only after ruling out repo-local Sonar remediation and one small baseline-enabling repair.
- Use `AUTO_FIXABLE` when a safe repo-local Sonar remediation path exists, including one small repo-local baseline-enabling repair and cases where remaining Fortify work is only advisory cross-repository follow-up.
- When a scoped branch or PR gate is red, localize the remaining blockers with the scoped SonarQube issue list before giving up.

### Phase 2: Repair To PR

1. Fetch the remote state for `codex/auto-gate-remediation`.
2. If the branch exists and belongs to another active owner, skip the repository.
3. Reuse the existing remediation branch and PR when they already exist.
4. When the original evidence is too broad, cross-cutting, or failed to converge on the first pass, refresh or reuse the `repo-understanding` cache and use its local search or explain helpers to narrow likely edit targets before the next patch cycle. If it does not improve focus, fall back to the normal remediation flow without blocking on it.
5. Diagnose repo-local failures by root cause.
6. Attempt one small repo-local baseline-enabling repair first when the default branch baseline is red but still fixable in-repo.
7. Apply a small patch set for SonarQube blockers and any cheap, clearly repo-local Fortify findings.
8. Run local verification before every push.
9. Before creating a new remediation PR, compute Bitbucket default reviewers with `bitbucket repo required-reviewers` and pass them into `bitbucket pr create --reviewers`.
10. Push the remediation branch and create or update one PR.
11. Follow PR-scoped SonarQube and, when a `ci` provider is installed and a conservative Jenkins path is known, PR-scoped Jenkins until the repository either converges, remains patchable, or stops.
12. If the scoped gate is still red, read the matching scoped SonarQube issue list before choosing the next patch or stop reason.

### Phase 3: Post-merge Follow-up

1. When the tracked remediation PR becomes `MERGED`, switch from PR-scoped follow-up to default-branch follow-up.
2. Record `mergedAt` and the merged revision from the tracked PR metadata. Fetch `origin/<default-branch>` only to confirm when the default branch has reached that same merged revision; do not rebind follow-up to newer unrelated head commits.
3. If a `ci` provider is installed and the existing default-branch Jenkins path is known, wait for that existing path.
4. If the existing path does not auto-start within the wait window and the job is triggerable, trigger that existing job manually.
5. Poll SonarQube until the default-branch analysis is fresh for the merged revision.
6. Mark the repository `DONE` only when the fresh default-branch gate is green.
7. Mark the repository `MASTER_REGRESSED` when the fresh default-branch gate is still red, and reopen another repair cycle on the next run only when no active remediation PR already exists and the same `expectedDefaultRevision + failureFingerprint` pair is still new. Once a reopen attempt for that pair is recorded in per-repository state, treat it as already handled and suppress duplicate reopen.

If no `ci` provider is installed, or no conservative default-branch Jenkins path is known, continue default-branch SonarQube follow-up but report that default-branch CI follow-up was skipped or remains unknown.

### Phase 4: Stop Reporting

1. State the stop classification and the concrete blocker facts.
2. Explain why that blocker prevents a safe remediation continuation in the current run.
3. Give the user a short `next actions` list.
4. Say whether rerun is useful immediately or only after the listed actions are completed.
5. Persist that operator guidance in the local report and per-repository state.
6. Make the user-visible stop guidance concise Chinese by default.
7. If a SonarQube remediation PR was still safe to produce, report any remaining cross-repository Fortify work as follow-up guidance instead of a hard stop reason.

## Allowed Automatic Writes

In `repair` mode only, these writes may bypass the shared confirmation protocol:

- local code edits
- local test edits
- local build or scanner configuration edits
- remediation branch creation or reuse
- commits on `codex/auto-gate-remediation`
- PR create and PR update
- manual trigger of the existing default-branch Jenkins job when the documented wait window expires and the job is triggerable

## Forbidden Automatic Writes

- merge to the default branch
- Jira writes
- Confluence writes
- SonarQube server-side gate or profile changes
- Fortify suppression or waiver actions
- review comments or approvals that impersonate a human reviewer

## Completion

A repository is done only when:
- the remediation change was merged into the correct default branch
- if a `ci` provider is installed and a conservative default-branch Jenkins path exists, that path completed after the merge
- the default-branch SonarQube result is fresh for the merged revision
- the default-branch SonarQube gate is green
- any remaining Fortify `Medium+` findings are either fixed in-repo or explicitly recorded as cross-repository or shared-contract follow-up

An open green remediation PR is `WAIT_USER_MERGE`, not `DONE`.

When a repository is not `DONE`, the final output must still tell the user how to resume in concise Chinese whenever the run is single-repository or the repository needs user action or manual takeover, including non-terminal tracked states such as `WAIT_USER_MERGE` and `MASTER_REGRESSED`, plus stop classifications such as `BLOCKED`, `EXHAUSTED`, `MAPPING_AMBIGUOUS`, `LOCAL_VERIFY_UNKNOWN`, `REMOTE_VERIFY_UNKNOWN`, and `NON_REPO_FIXABLE`.

In multi-repository runs, repositories that are still auto-continuing without user action, such as `WAIT_MASTER_BUILD` or `WAIT_MASTER_SONAR`, may be collapsed into counts in the terminal report as long as their follow-up guidance remains persisted under `~/.config/gate-remediation/`.

## Final Run Report

The terminal final answer is an operator handoff, not a replay log.

Report priority:

1. current repository state
2. whether the user must do anything now
3. 1-3 key facts that justify the current state
4. what the automation will do next

Report rules:

- In a single-repository run, use at most four short Chinese lines or bullets for that repository in this order:
  - `<repo>: <state>`
  - `现在要做：...` or `现在不用做：...`
  - `关键事实：...`
  - `下一步：...`
- In a multi-repository run, start with one Chinese dashboard line that gives counts for `need user action`, `automation continues`, and `blocked`, then list only repositories that need user action or are blocked. Collapse normal tracked repositories into counts unless the user explicitly asked for full inventory.
- Mention Fortify follow-up only when it creates a separate actionable follow-up. Do not repeat advisory Fortify counts in every green-PR or wait-for-merge case.
- Mention the concrete blocker reason only when the run stopped or the repository needs manual takeover.
- Do not include preflight-passed boilerplate, local state file paths, reviewer-fallback internals, exact local verification command lists, or root-cause file paths unless they change the current operator decision.
- Persist full detail under `~/.config/gate-remediation/`; keep the terminal final answer short.
