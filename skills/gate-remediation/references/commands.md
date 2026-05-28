# Commands

Packaged-skill commands below use packaged launchers. Resolve each packaged launcher path once and reuse it.
Run only the provider routes selected for the current remediation run: `quality`, `security_scan`, or both.
Run the `repo-understanding` helper commands from the `orbit` repository root, or replace `skills/repo-understanding/...` with the real installed skill root before use.

## Dependency config preflight and persistence

Start with the dependencies required by the active phase:

- `bitbucket` and `sonarqube` are baseline-required for the normal repair path.
- Add `jenkins` only when the run needs remote verification or post-merge follow-up.
- Check `fortify` only when Fortify inventory or follow-up is in scope. Missing Fortify config degrades that portion of the run instead of blocking a safe Sonar-first repair path by itself.

```bash
bitbucket config get
sonarqube config get

bitbucket config set --base-url "$BITBUCKET_BASE_URL" --token "$BITBUCKET_TOKEN"
sonarqube config set --base-url "$SONARQUBE_BASE_URL" --token "$SONARQUBE_TOKEN"
```

Add Jenkins only when the current phase requires remote verification or post-merge tracking:

```bash
jenkins config get
jenkins config set --base-url "$JENKINS_BASE_URL" --user "$JENKINS_USER" --token "$JENKINS_TOKEN"
```

Fortify is optional for a safe Sonar-first repair path. Configure it when you want Fortify inventory or follow-up restored:

```bash
bash "${FORTIFY_SKILL_DIR}/bin/fortify" config get
bash "${FORTIFY_SKILL_DIR}/bin/fortify" config set --ssc-url "$FORTIFY_SSC_URL" --ssc-token "$FORTIFY_SSC_TOKEN"
```

When a currently required config is missing and the user provides the values in the conversation, run the matching `config set` immediately, rerun `config get`, and only then continue the remediation flow. If only Fortify config is missing, continue the Sonar-first remediation path and record Fortify as degraded for that run.

## SonarQube inventory and follow-up

Prefer the normal read path. Do not start normal inventory with `project admin-search`; some accounts can read project search and analysis data but cannot use admin project endpoints.

```bash
sonarqube project search --page-size 100
sonarqube analysis status --project sample-service
sonarqube analysis result --project sample-service
sonarqube quality-gate get --project sample-service --branch codex/auto-gate-remediation
sonarqube quality-gate get --project sample-service --pull-request 216
sonarqube issue search --projects sample-service --resolved false
sonarqube issue search --projects sample-service --branch codex/auto-gate-remediation --resolved false
sonarqube issue search --projects sample-service --pull-request 216 --resolved false
```

For Fortify-only candidates, run `analysis status` or `analysis result` after repository mapping even when the project is absent from the failing-gate inventory.
When a remediation branch or PR exists, treat the scoped `quality-gate get` command as the preferred remote gate verdict instead of relying only on the project-level latest analysis.
When that scoped gate is red, use the matching scoped `issue search` command to localize remaining SonarQube blockers before falling back to operator guidance.

## Fortify inventory

Read application inventory before per-application version inventory.
`query projects` does not support `--limit`; consume the returned project list as-is, then narrow with targeted `query issues`.

```bash
bash "${FORTIFY_SKILL_DIR}/bin/fortify" query projects --severity "medium,high,critical" --output json
bash "${FORTIFY_SKILL_DIR}/bin/fortify" fcli -- ssc app list -o json
bash "${FORTIFY_SKILL_DIR}/bin/fortify" fcli -- ssc appversion list -q 'application.name=="sample-service"' --include active,inactive -o json
bash "${FORTIFY_SKILL_DIR}/bin/fortify" query issues --application-name "sample-service" --version "latest" --severity "medium,high,critical" --output json
```

Re-run the targeted security-scan query after each push that should reduce findings:

```bash
bash "${FORTIFY_SKILL_DIR}/bin/fortify" query issues --application-name "sample-service" --version "latest" --severity "medium,high,critical" --output json
```

## Bitbucket remediation branch and PR

```bash
bitbucket branch list --project SAMPLE --repo sample-service
bitbucket pr get --project SAMPLE --repo sample-service --id 123
bitbucket pr list --project SAMPLE --repo sample-service --state OPEN --source codex/auto-gate-remediation
bitbucket pr list --project SAMPLE --repo sample-service --state MERGED --source codex/auto-gate-remediation --after <merged-after-date>
bitbucket repo required-reviewers --project SAMPLE --repo sample-service --source-ref refs/heads/codex/auto-gate-remediation --target-ref refs/heads/<default-branch>
bitbucket pr create --project SAMPLE --repo sample-service --title "[Auto Remediation] Fix SonarQube gate and repo-local safe issues" --from refs/heads/codex/auto-gate-remediation --to refs/heads/<default-branch> --description "Auto remediation run focused on SonarQube gate repair. Cross-repository Fortify follow-up, if any, is recorded separately." --reviewers "<u1,u2,...>"
bitbucket pr update --project SAMPLE --repo sample-service --id 123 --description "Auto remediation run focused on SonarQube gate repair. Cross-repository Fortify follow-up, if any, is recorded separately."
```

Replace `<merged-after-date>` with the follow-up window recorded in repository state instead of a fixed calendar date.

## Jenkins verification

Run these only when a `ci` provider is installed and remote CI follow-up is part of the current run.

```bash
jenkins config get
jenkins job get --job folder-a/sample-service-build
jenkins build get --job folder-a/sample-service-build --number 182
jenkins build console --job folder-a/sample-service-build --number 182 --tail 200
```

## Local Git and state

```bash
git -C "/path/to/workspace/sample-org/sample-service" fetch origin
git -C "/path/to/workspace/sample-org/sample-service" worktree add "$HOME/.config/gate-remediation/worktrees/sample-service" -b codex/auto-gate-remediation origin/<default-branch>
git -C "$HOME/.config/gate-remediation/worktrees/sample-service" status --short
```

If `"$HOME/.config/gate-remediation/worktrees/<repo-key>"` already exists from an earlier run, reuse that tracked worktree instead of running `worktree add -b` again. Refresh it with `git fetch`, inspect `status --short`, and continue on the existing `codex/auto-gate-remediation` checkout unless the local state explicitly tells you to discard and recreate it.

## Targeted repository validation

```bash
git -C "/path/to/workspace/sample-org/sample-portal" rev-parse --show-toplevel
git -C "/path/to/workspace/sample-org/sample-admin-web" rev-parse --show-toplevel
find "/path/to/workspace/sample-org" -mindepth 1 -name .git -type d
find "/path/to/workspace/sample-org" -mindepth 1 -name .git -type d | sed 's#/\.git$##' | rg '/sample-portal$'
```

Use direct `git rev-parse --show-toplevel` checks for `REPO_PATHS`. For `REPO_NAMES`, discover repository roots under `ROOT_DIR`, match conservatively by directory name, and stop on zero-hit or multi-hit ambiguity. Use `ROOT_DIR` discovery only when the active targeting mode still requires name resolution or full inventory.

## SonarQube default-branch follow-up

```bash
bitbucket pr get --project SAMPLE --repo sample-service --id 123
sonarqube analysis result --project sample-service
sonarqube quality-gate get --project sample-service
```

Persist the merged revision from the tracked PR metadata first, then bind the SonarQube verdict by matching fresh `analysisDate` plus `revision` to that merged revision. Use the default-branch Git follow-up commands only to confirm when `origin/<default-branch>` has reached the same revision; do not rebind to a newer head commit from an unrelated merge.

## Default-branch Git follow-up

```bash
git -C "/path/to/workspace/sample-org/sample-service" fetch origin
git -C "/path/to/workspace/sample-org/sample-service" merge-base --is-ancestor <expected-default-revision> origin/<default-branch>
git -C "/path/to/workspace/sample-org/sample-service" rev-parse origin/<default-branch>
```

Use `merge-base --is-ancestor` to confirm the tracked merged revision is already contained in `origin/<default-branch>` even when newer unrelated commits have landed after the merge. Use `rev-parse origin/<default-branch>` only to record the current default-branch head, not to replace `expectedDefaultRevision`.

## Repo understanding local helper

```bash
node skills/repo-understanding/scripts/repo_understanding_cli.mjs refresh /path/to/workspace/sample-org/sample-service --mode incremental
node skills/repo-understanding/scripts/repo_understanding_cli.mjs search /path/to/workspace/sample-org/sample-service "sonarqube reliability gate failure after merge"
node skills/repo-understanding/scripts/repo_understanding_cli.mjs explain /path/to/workspace/sample-org/sample-service src/auth/service.ts
node skills/repo-understanding/scripts/repo_understanding_cli.mjs diff-impact /path/to/workspace/sample-org/sample-service --base-ref origin/<default-branch>
```
