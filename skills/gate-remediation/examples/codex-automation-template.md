# Codex Automation Templates

Use one of these templates in a recurring Codex automation.

## Single repository

```text
Use the `gate-remediation` skill.
Inputs:
- MODE=repair
- REPO_PATHS=/path/to/workspace/sample-org/sample-portal
```

## Multiple repositories

```text
Use the `gate-remediation` skill.
Inputs:
- MODE=repair
- REPO_PATHS=/path/to/workspace/sample-org/sample-portal,/path/to/workspace/sample-org/sample-admin-web
```

## Repository names under one root

```text
Use the `gate-remediation` skill.
Inputs:
- MODE=repair
- ROOT_DIR=/path/to/workspace/sample-org
- REPO_NAMES=sample-portal,sample-admin-web
```

## Full inventory under one root

```text
Use the `gate-remediation` skill.
Inputs:
- MODE=repair
- ROOT_DIR=/path/to/workspace/sample-org

Run only the provider route set installed and selected for this environment: `quality`, `security_scan`, or both when this run is configured for concurrent follow-up.
Do not require both routes when only one route is available.

Tasks:
1. Load tracked repository state under ~/.config/gate-remediation/ and process tracked repositories first.
2. Follow repositories in WAIT_USER_MERGE, WAIT_MASTER_BUILD, WAIT_MASTER_SONAR, and MASTER_REGRESSED before scanning fresh inventory.
3. Inventory SonarQube projects with failing gates when the `quality` route is selected.
4. Inventory Fortify applications or versions with Medium or higher findings when the `security_scan` route is selected.
5. Discover repositories only when the active targeting mode still requires ROOT_DIR.
6. Map projects to repositories conservatively.
7. Carry forward the latest SonarQube qualityGateStatus, analysisDate, revision, and detectedCI for every mapped candidate.
8. When evidence is too broad, cross-cutting, or a previous patch cycle did not converge, use repo-understanding to narrow likely edit targets; if it does not improve focus, fall back to the normal remediation flow.
9. Reuse codex/auto-gate-remediation and the existing remediation PR when present.
10. Carry Bitbucket default reviewers into every new remediation PR.
11. Keep cross-repository Fortify findings as advisory follow-up unless they are clearly cheap and repo-local.
12. After a remediation PR is merged, switch to merged-revision default-branch Jenkins and SonarQube follow-up instead of reporting success immediately.
13. Only report DONE when the merged default branch is fresh and green in SonarQube for that merged revision.
14. If the merged default branch is still red, classify MASTER_REGRESSED and reopen another repair cycle only when no active remediation PR already exists and the `expectedDefaultRevision + failureFingerprint` pair is still new; suppress duplicate reopen after that pair has already been handled.
15. Return inventory, repair, post-merge, exception, and next-action summaries in concise Chinese.
```

Routine defaults such as branch candidates and runtime caps come from `~/.config/gate-remediation/config.json` unless a run explicitly overrides them.
