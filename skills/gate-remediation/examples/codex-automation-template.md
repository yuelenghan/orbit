# Codex Automation Templates

Use one of these templates in a recurring Codex automation.

## Single repository, automatic provider scope

```text
Use the `gate-remediation` skill.
Inputs:
- MODE=repair
- REPO_PATHS=/path/to/workspace/sample-org/sample-portal
- REPAIR_PROVIDERS=auto
- SUBAGENT_MODE=auto
```

## Single repository, explicit SonarQube-only repair

```text
Use the `gate-remediation` skill.
Inputs:
- MODE=repair
- REPO_PATHS=/path/to/workspace/sample-org/sample-portal
- REPAIR_PROVIDERS=sonarqube
- SUBAGENT_MODE=auto
```

## Root-bounded dual-provider repair with dependent-repo expansion

```text
Use the `gate-remediation` skill.
Inputs:
- MODE=repair
- REPO_PATHS=/path/to/workspace/sample-org/sample-portal
- ROOT_DIR=/path/to/workspace/sample-org
- REPAIR_PROVIDERS=sonarqube,fortify
- SUBAGENT_MODE=auto
```

## Full inventory under one root

```text
Use the `gate-remediation` skill.
Inputs:
- MODE=repair
- ROOT_DIR=/path/to/workspace/sample-org
- REPAIR_PROVIDERS=auto
- SUBAGENT_MODE=auto
```

Run only the provider route set installed and selected for this environment: `quality`, `security_scan`, or both when this run is configured for concurrent follow-up.
Do not require both routes when only one route is available.

Tasks:
1. Load tracked repository state under ~/.config/gate-remediation/ and process tracked repositories first.
2. Follow repositories in WAIT_USER_MERGE, WAIT_MASTER_BUILD, WAIT_MASTER_SONAR, MASTER_REGRESSED, and WAIT_CLUSTER before scanning fresh inventory.
3. Inventory selected-provider findings only for the providers resolved into `selectedProviders`.
4. Discover repositories only when the active targeting mode still requires ROOT_DIR.
5. Map findings to repositories conservatively and cluster them into issue-level repair scope.
6. Carry forward fresh provider evidence such as SonarQube qualityGateStatus, analysisDate, revision, and detectedCI when available.
7. When evidence is too broad, cross-cutting, or a previous patch cycle did not converge, use repo-understanding to narrow likely edit targets; if it does not improve focus, fall back to the normal remediation flow.
8. Reuse codex/auto-gate-remediation and the existing remediation PR when present.
9. Carry selected repo-provider reviewer enhancements into every new remediation PR when available.
10. Keep out-of-scope provider findings as advisory follow-up unless they are clearly cheap and repo-local.
11. After a remediation PR is merged, switch to parent-owned selected-provider refresh instead of reporting success immediately.
12. Only report DONE when every selected provider is fresh and clear for the current repair attempt.
13. If fresh selected-provider evidence still shows the issue unresolved, reopen another repair cycle only when no active remediation PR already exists and the relevant post-merge evidence target plus failure fingerprint is still new.
14. Return inventory, repair, post-merge, exception, and next-action summaries in concise Chinese.
```

Routine defaults such as branch candidates, runtime caps, and `subagentMode` come from `~/.config/gate-remediation/config.json` unless a run explicitly overrides them.
Omitting `REPAIR_PROVIDERS` behaves the same as `REPAIR_PROVIDERS=auto`, but automation templates should still spell out `REPAIR_PROVIDERS=auto` explicitly.
Automation first discovers installed providers, then narrows `selectedProviders` to the installed and configured subset.
`REPAIR_PROVIDERS=auto` in automation selects only providers that are both installed and configured.
`REPO_PATHS` without `ROOT_DIR` is exact-set scope; add `ROOT_DIR` when dependent-repository expansion should be allowed inside that root.
