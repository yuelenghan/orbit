# Commands

Packaged-skill commands below use packaged launchers. Resolve each packaged launcher path once and reuse it.
Run the `repo-understanding` helper commands from the Orbit repository root, or replace `skills/repo-understanding/...` with the real installed skill root before use.
Subagent dispatch is a host-side orchestration behavior, not a packaged CLI command. Repo workers reuse the same repo-local SonarQube, Fortify, selected repo provider, Git, selected CI provider, and `repo-understanding` commands documented here.

## Provider selection preflight

Use this strict order before any repo or provider preflight work:

- In an interactive run with omitted provider input or `REPAIR_PROVIDERS=auto`, discover installed supported provider skills first.
- In an interactive run with omitted provider input or `REPAIR_PROVIDERS=auto`, one installed provider may be selected automatically, while multiple installed providers require a user choice of one provider from the discovered installed-provider list for the current run, or the menu label `all`.
- Do not use memories, prior reports, or old session transcripts to infer which providers are installed for this step. Discover the installed-provider set from the current live workspace or sibling-skill tree before asking the question.
- When that interactive provider-choice question is required, skip any generic memory lookup or repo-history quick pass that the host would normally run for repo tasks. Do not read `MEMORY.md` or any other memory file before the question is asked and answered.
- When that interactive provider-choice question is required, treat it as an input-only stage that outranks repo inspection, old-run recovery, and provider-specific preflight.
- Before that interactive provider-choice question is asked and answered, only read the current installed sibling-skill tree, the direct user inputs already present in the conversation, and minimal current workspace metadata needed to enumerate installed providers.
- Before that interactive provider-choice question is asked and answered, do not read `report/`, `~/.config/gate-remediation/reports/`, `~/.config/gate-remediation/runs/`, `~/.config/gate-remediation/clusters/`, prior `state.json` files, `~/.codex/memories/`, `~/.codex/sessions/`, archived sessions, rollout summaries, or target repository source trees.
- Before that interactive provider-choice question is asked and answered, do not resume an old run.
- Do not validate repositories, inspect Git state, or read prior findings before provider choice is complete.
- Do not call provider CLI or selected provider CLIs before provider choice is complete.
- Build that first interactive provider-choice prompt from the discovered installed-provider set for the current run. Phrase it naturally for the current conversation language instead of reusing one fixed sentence template, inline the discovered option labels in the prompt itself, and ask the user to type exactly one provider name or `all`. Do not hardcode provider names into the question text, do not hardcode provider counts such as "two providers", and do not ask the user to type a literal `REPAIR_PROVIDERS=...` assignment in that first menu.
- When multiple installed providers require that interactive choice, the very first user-visible assistant message after discovery must be that provider-choice question itself. Do not send a preamble, a progress note, an acknowledgement, or a "let me inspect first" message before the question, and do not narrate discovery/tool-use steps to the user. If the host normally emits progress commentary before local discovery, suppress that commentary for this step.
- In that interactive menu, `all` resolves internally to the full discovered installed-provider set for the current run; it is not a literal accepted `REPAIR_PROVIDERS` value, and the user must not be asked to restate `all` as a comma-separated assignment before continuation.
- After the user answers `all`, normalize `selectedProviders` to the full discovered installed-provider set for the current run and continue from the next missing input or config step instead of reopening provider selection.
- In a Chinese interactive run, do not pin the first question to one canned wording. Generate the wording from the actual discovered installed-provider set for that run, keep the concrete provider labels and `all` visible in the question, and still require exactly one provider name or `all`.
- Finish the provider-choice question before running any repo-validation command, Git inspection command, or provider `config get` command.

After provider choice is complete, check only installed providers that are relevant to the current selection decision:

When the current provider-selection decision is `sonarqube` only:

```bash
sonarqube config get
```

When the current provider-selection decision is `fortify` only:

```bash
bash "${FORTIFY_SKILL_DIR}/bin/fortify" config get
```

When the current provider-selection decision includes both providers:

```bash
sonarqube config get
bash "${FORTIFY_SKILL_DIR}/bin/fortify" config get
```

- Use sibling-skill discovery to decide whether `sonarqube` or `fortify` is installed before running any conditional `config get` command above.
- After the interactive choice, run only the matching conditional `config get` command or commands above for the chosen providers. If the user chose `all`, every provider in the discovered installed-provider set must pass the matching `config get` before continuing.
- In an automation run with omitted provider input or `REPAIR_PROVIDERS=auto`, discover installed supported provider skills first and run only the matching conditional `config get` command or commands above for those installed supported provider skills; then resolve `selectedProviders` from the installed-plus-configured subset.
- If omitted provider input or `REPAIR_PROVIDERS=auto` finds no supported provider skill installed at all, stop as `BLOCKED` instead of pretending the run has no provider scope.
- If omitted provider input or `REPAIR_PROVIDERS=auto` finds installed providers but none of them pass `config get`, stop as `WAIT_USER_CONFIG`.
- If `REPAIR_PROVIDERS` explicitly selects a provider that is not installed, stop as `BLOCKED` and tell the user which provider skill must be installed before continuing.
- If `REPAIR_PROVIDERS` explicitly selects one provider and that provider's `config get` fails, stop as `WAIT_USER_CONFIG`; the same failure may degrade coverage only when that provider is installed but outside `selectedProviders`.
- If `REPAIR_PROVIDERS=sonarqube,fortify` and either `config get` fails, stop and restore that provider's config before continuing.

## Dependency config preflight and persistence

Start with the dependencies required by the active phase after provider choice completes:

- If `REPAIR_PROVIDERS` is omitted, resolve provider scope exactly like `REPAIR_PROVIDERS=auto`. Fresh automation templates should still prefer explicit `REPAIR_PROVIDERS=auto` for clarity, but omission now follows the same installed-provider rules. Ignore any legacy `repairProvidersDefault` field if it is still present in `~/.config/gate-remediation/config.json`.
- one selected `repo` provider and one selected `quality` provider are baseline-required for the normal repair path.
- For an explicit provider list, first verify each requested provider skill is installed through sibling-skill discovery, then run `config get` for those requested providers. If an explicitly selected provider is not installed, stop as `BLOCKED` and tell the user which provider skill must be installed before continuing.
- For omitted provider input or `REPAIR_PROVIDERS=auto`, discover installed supported provider skills first. In interactive runs, resolve the user's choice from that installed set before provider `config get` for the chosen providers. In automation runs, run `config get` for those installed supported provider skills first, then resolve `selectedProviders` from the installed-plus-configured subset.
- If an installed selected provider is not configured, stop as `WAIT_USER_CONFIG`.
- Add `jenkins` or `github-workflow` only when the run needs remote verification or SonarQube default-branch post-merge follow-up.
- Check the current `security_scan` provider only when that inventory or follow-up route is in scope. Missing current `security_scan` provider config degrades that portion of the run instead of blocking a safe quality-first repair path by itself.
- If a provider is installed but outside `selectedProviders`, missing config may be recorded as degraded coverage for the run, but it must not block the run.

Bitbucket examples:
```bash
bitbucket config get

bitbucket config set --base-url "$BITBUCKET_BASE_URL" --token "$BITBUCKET_TOKEN"
```

When `selectedProviders` includes `sonarqube`:

```bash
sonarqube config get
sonarqube config set --base-url "$SONARQUBE_BASE_URL" --token "$SONARQUBE_TOKEN"
```

GitHub examples:
```bash
github config get
sonarqube config get

github config set --base-url "$GITHUB_BASE_URL" --token "$GITHUB_TOKEN"
sonarqube config set --base-url "$SONARQUBE_BASE_URL" --token "$SONARQUBE_TOKEN"
```

GitLab examples:
```bash
gitlab config get
sonarqube config get

gitlab config set --base-url "$GITLAB_BASE_URL" --token "$GITLAB_TOKEN"
sonarqube config set --base-url "$SONARQUBE_BASE_URL" --token "$SONARQUBE_TOKEN"
```

Add Jenkins or GitHub Workflow only when the current phase requires remote verification or SonarQube default-branch post-merge follow-up:

```bash
jenkins config get
jenkins config set --base-url "$JENKINS_BASE_URL" --user "$JENKINS_USER" --token "$JENKINS_TOKEN"
```

```bash
github-workflow config get
github-workflow config set --base-url "$GITHUB_BASE_URL" --token "$GITHUB_TOKEN"
```

When `selectedProviders` includes `fortify`:

```bash
bash "${FORTIFY_SKILL_DIR}/bin/fortify" config get
bash "${FORTIFY_SKILL_DIR}/bin/fortify" config set --ssc-url "$FORTIFY_SSC_URL" --ssc-token "$FORTIFY_SSC_TOKEN"
```

If a provider is installed but outside `selectedProviders`, you may run that provider's `config get` only to record degraded coverage for the run; do not stop the run unless that provider was explicitly selected.

When a currently selected provider is missing config and the user provides the values in the conversation, run the matching `config set` immediately, rerun `config get`, and only then continue the remediation flow. If a missing config belongs only to an installed provider outside `selectedProviders`, continue and record that degraded coverage for the run.

## Dependent-repository expansion checks

```bash
find "/path/to/workspace/sample-org" -mindepth 1 -name .git -type d | sed 's#/.git$##' | sort
git -C "/path/to/workspace/sample-org/sample-portal" rev-parse --show-toplevel
git -C "/path/to/workspace/sample-org/sample-admin-web" rev-parse --show-toplevel
```

- Use the resolved target scope as the seed set.
- REPO_PATHS without ROOT_DIR must not widen beyond the listed repositories.
- REPO_PATHS + ROOT_DIR or REPO_NAMES + ROOT_DIR may widen only inside the same root when the issue cluster conservatively requires another repository.

## SonarQube inventory and scoped verification

```bash
sonarqube analysis status --project sample-service
sonarqube analysis result --project sample-service
sonarqube quality-gate get --project sample-service --branch codex/auto-gate-remediation
sonarqube quality-gate get --project sample-service --pull-request 216
sonarqube issue search --projects sample-service --resolved false
sonarqube issue search --projects sample-service --branch codex/auto-gate-remediation --resolved false
sonarqube issue search --projects sample-service --pull-request 216 --resolved false
```

Use these SonarQube commands only when `selectedProviders` includes `sonarqube`, or when conservative cross-provider diagnosis for the same issue cluster still needs SonarQube context.
For candidates that entered only from Fortify inventory, run `analysis status` or `analysis result` after repository mapping only when `selectedProviders` still includes `sonarqube` or when conservative cross-provider diagnosis for the same issue cluster still needs SonarQube context, even when the project is absent from the failing-gate inventory.
When a remediation branch or PR exists, treat the scoped `quality-gate get` command as the preferred remote gate verdict instead of relying only on the project-level latest analysis.
When that scoped gate is red, use the matching scoped `issue search` command to localize remaining SonarQube blockers before falling back to operator guidance.

## Fortify inventory

Read application inventory before per-application version inventory.

```bash
bash "${FORTIFY_SKILL_DIR}/bin/fortify" fcli -- ssc app list -o json
bash "${FORTIFY_SKILL_DIR}/bin/fortify" fcli -- ssc appversion list -q 'application.name=="sample-service"' --include active,inactive -o json
bash "${FORTIFY_SKILL_DIR}/bin/fortify" query issues --application-name "sample-service" --version "latest" --severity "medium,high,critical" --output json
```

## Fortify refresh after repair

```bash
bash "${FORTIFY_SKILL_DIR}/bin/fortify" query issues --application-name "sample-service" --version "<patched-version-or-build>" --severity "medium,high,critical" --output json
```

- Use a fresh Fortify issue query against the application version, build, or other stable patched target recorded for this repair attempt, after the relevant rescan or inventory refresh.
- Keep the issue cluster in `WAIT_PROVIDER_REFRESH` until the refreshed Fortify evidence can be tied conservatively to that patched target; a drifting `latest` alias alone is not strong enough completion evidence when the run is tracking a specific patched version or build.
- In a dual-provider post-merge run, once the SonarQube default-branch side is fresh and clear, keep the repository in `WAIT_CLUSTER` while Fortify still needs refresh; if fresh Fortify evidence still shows the issue unresolved, let the parent reopen the cluster from that `WAIT_CLUSTER` path.
- Do not use `MASTER_REGRESSED` for the case where SonarQube is already clear but Fortify is still pending or still failing.
- Do not mark the cluster `DONE` from local patch success alone when `fortify` remains in `selectedProviders`.

## Bitbucket/GitHub/GitLab remediation branch and PR

Bitbucket examples:
```bash
bitbucket branch list --project SAMPLE --repo sample-service
bitbucket pr get --project SAMPLE --repo sample-service --id 123
bitbucket pr list --project SAMPLE --repo sample-service --state OPEN --source codex/auto-gate-remediation
bitbucket pr list --project SAMPLE --repo sample-service --state MERGED --source codex/auto-gate-remediation --after <merged-after-date>
bitbucket repo required-reviewers --project SAMPLE --repo sample-service --source-ref refs/heads/codex/auto-gate-remediation --target-ref refs/heads/<default-branch>
bitbucket pr create --project SAMPLE --repo sample-service --title "[Auto Remediation] Fix issue-cluster blockers" --from refs/heads/codex/auto-gate-remediation --to refs/heads/<default-branch> --description "Auto remediation run for the current issue cluster. Completion waits for fresh post-change evidence tied to this patch cycle." --reviewers "<u1,u2,...>"
bitbucket pr update --project SAMPLE --repo sample-service --id 123 --description "Auto remediation run for the current issue cluster. Completion waits for fresh post-change evidence tied to this patch cycle."
```

GitHub examples:
```bash
github branch list --namespace SAMPLE --repo sample-service
github pr get --namespace SAMPLE --repo sample-service --number 123
github pr list --namespace SAMPLE --repo sample-service --state open --head codex/auto-gate-remediation
github pr list --namespace SAMPLE --repo sample-service --state closed
github pr create --namespace SAMPLE --repo sample-service --title "[Auto Remediation] Fix SonarQube gate and repo-local safe issues" --head codex/auto-gate-remediation --base <default-branch> --description "Auto remediation run focused on SonarQube gate repair. Cross-repository Fortify follow-up, if any, is recorded separately."
github pr update --namespace SAMPLE --repo sample-service --number 123 --description "Auto remediation run focused on SonarQube gate repair. Cross-repository Fortify follow-up, if any, is recorded separately."
```

GitLab examples:
```bash
gitlab branch list --namespace SAMPLE --repo sample-service
gitlab pr get --namespace SAMPLE --repo sample-service --number 123
gitlab pr list --namespace SAMPLE --repo sample-service --state opened
gitlab pr create --namespace SAMPLE --repo sample-service --title "[Auto Remediation] Fix SonarQube gate and repo-local safe issues" --head codex/auto-gate-remediation --base <default-branch> --description "Auto remediation run focused on SonarQube gate repair. Cross-repository Fortify follow-up, if any, is recorded separately."
gitlab pr update --namespace SAMPLE --repo sample-service --number 123 --description "Auto remediation run focused on SonarQube gate repair. Cross-repository Fortify follow-up, if any, is recorded separately."
```

For GitHub merged-follow-up windows, read `state closed` results and filter `merged_at` plus branch metadata in the workflow logic instead of inventing `MERGED`, `--source`, or `--after` flags.

Replace `<merged-after-date>` with the follow-up window recorded in repository state instead of a fixed calendar date.

## Jenkins or GitHub Workflow follow-up for PR and default branch

Use these CI commands only when the current phase needs remote verification, or when `selectedProviders` includes `sonarqube` and the run has already entered the SonarQube default-branch post-merge subpath. `WAIT_MASTER_BUILD` and `WAIT_MASTER_SONAR` belong only to that SonarQube subpath. Fortify-only selected-provider refresh must not imply CI preflight or polling.

Jenkins examples:

```bash
jenkins config get
jenkins job get --job folder-a/sample-service-build
jenkins build get --job folder-a/sample-service-build --number 182
jenkins build console --job folder-a/sample-service-build --number 182 --tail 200
```

GitHub Workflow examples:

```bash
github-workflow config get
github-workflow job get --namespace SAMPLE --repo sample-service --workflow ci.yml
github-workflow build get --namespace SAMPLE --repo sample-service --number <RUN_ID>
github-workflow build console --namespace SAMPLE --repo sample-service --number <RUN_ID>
```

## Local Git worktree reuse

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

Use this block only when `selectedProviders` includes `sonarqube` and the run has already switched into the SonarQube default-branch post-merge subpath. Fortify-only runs should follow the selected-provider refresh path instead of treating this SonarQube block as universal. In a dual-provider run, once this SonarQube subpath is fresh and clear, move the repository into `WAIT_CLUSTER` if another selected provider still needs refresh or still shows the issue unresolved.

```bash
bitbucket pr get --project SAMPLE --repo sample-service --id 123
github pr get --namespace SAMPLE --repo sample-service --number 123
gitlab pr get --namespace SAMPLE --repo sample-service --number 123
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

## Repo-understanding helper inside repair workers

```bash
node skills/repo-understanding/scripts/repo_understanding_cli.mjs refresh /path/to/workspace/sample-org/sample-service --mode incremental
node skills/repo-understanding/scripts/repo_understanding_cli.mjs search /path/to/workspace/sample-org/sample-service "selected provider follow-up still red after merge"
node skills/repo-understanding/scripts/repo_understanding_cli.mjs explain /path/to/workspace/sample-org/sample-service src/auth/service.ts
node skills/repo-understanding/scripts/repo_understanding_cli.mjs diff-impact /path/to/workspace/sample-org/sample-service --base-ref origin/<default-branch>
```
