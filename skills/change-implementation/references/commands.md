# Commands

Packaged-skill commands below use packaged launchers. Resolve each packaged launcher path once and reuse it.
Current command snippets are provider examples after capability resolution; they do not redefine the scenario contract.
Run the `repo-understanding` helper commands from the Orbit repository root (where `skills/repo-understanding/...` exists), or replace that path with the real installed `repo-understanding` skill root before use.
Resolve `<default-branch>` once from repository metadata plus `DEFAULT_BRANCH_CANDIDATES`, then substitute it into the branch-sensitive commands below.

For multi-repo execution, keep orchestration constraints explicit:

- `DELIVERY_MODE=multi-repo` may proceed only when the conservative repository set stays within `MAX_REPOS_PER_ITEM`.
- `SUBAGENT_MODE=auto` may batch only ready repository children, up to `MAX_ACTIVE_REPO_WORKERS`.
- `SUBAGENT_MODE=off` must run the same repository-child queue sequentially.
- Any repository child with unmet `dependsOn` edges must stay queued until its dependencies reach `WAIT_USER_REVIEW`.

## Tracker inventory and detail (provider examples)

Jira examples:

```bash
jira issue search --jql "<TRACKER_QUERY>" --max-results 50
jira issue get --key PROJ-123
jira issue comment list --key PROJ-123
jira issue subtasks --key PROJ-123
jira issue remote-link list --key PROJ-123
```

GitHub Issue examples:

```bash
github-issue issue search --namespace sample-org --repo planning --query "<TRACKER_QUERY>"
github-issue issue get --namespace sample-org --repo planning --number 123
```

If the selected tracker provider does not expose a standalone comment-read command, continue with the issue body plus provider-native fields already returned by `tracker.issue.get` instead of inventing one.

## Optional docs-provider readback (provider examples)

Confluence examples:

```bash
confluence search content --cql "text ~ 'PROJ-123'" --type page --limit 5
confluence page get --id <PAGE_ID> --expand body.storage
```

Obsidian examples:

```bash
obsidian content search --query "PROJ-123"
```

## Repository discovery and decomposition hints

```bash
find /path/to/root -name .git -type d -prune
git -C /path/to/repo rev-parse --show-toplevel
git -C /path/to/repo rev-parse --abbrev-ref origin/HEAD
```

## Issue-to-repo hints through the selected repo provider

Bitbucket examples:
```bash
bitbucket jira issue-commits --issue-key PROJ-123
bitbucket pr list --project PROJ --repo service-a --state OPEN --source refs/heads/codex/proj-123-service-a
```

GitHub examples:
```bash
github commit pull-requests --namespace sample-org --repo service-a --sha <COMMIT_SHA>
github pr list --namespace sample-org --repo service-a --state open --head codex/proj-123
github pr requested-reviewers --namespace sample-org --repo service-a --number <PR_NUMBER>
```

GitLab examples:
```bash
gitlab commit pull-requests --namespace sample-org --repo service-a --sha <COMMIT_SHA>
gitlab pr list --namespace sample-org --repo service-a --state opened
```

Use local repository-name hints, provider-native issue-to-repo history, and persisted overrides to decide whether the item stays `single-repo` or enters conservative `multi-repo` decomposition.

## Repo worker local helper

```bash
node skills/repo-understanding/scripts/repo_understanding_cli.mjs refresh /path/to/repo --mode incremental
node skills/repo-understanding/scripts/repo_understanding_cli.mjs search /path/to/repo "PROJ-123 login timeout acceptance criteria"
node skills/repo-understanding/scripts/repo_understanding_cli.mjs explain /path/to/repo src/auth/service.ts
node skills/repo-understanding/scripts/repo_understanding_cli.mjs diff-impact /path/to/repo --base-ref origin/<default-branch>
```

Run these commands per repository child, not once across an entire multi-repo issue.

## Repo worker local Git and PR delivery

```bash
git -C /path/to/repo fetch origin
git -C /path/to/repo worktree add "$HOME/.config/change-implementation/worktrees/PROJ-123/service-a" -b codex/proj-123-service-a origin/<default-branch>
git -C "$HOME/.config/change-implementation/worktrees/PROJ-123/service-a" status --short
git -C "$HOME/.config/change-implementation/worktrees/PROJ-123/service-a" merge-base --is-ancestor origin/<default-branch> HEAD
git -C "$HOME/.config/change-implementation/worktrees/PROJ-123/service-a" rebase origin/<default-branch>
bitbucket pr list --project PROJ --repo service-a --state OPEN --source refs/heads/codex/proj-123-service-a
bitbucket repo required-reviewers --project PROJ --repo service-a --source-ref refs/heads/codex/proj-123-service-a --target-ref refs/heads/<default-branch>
bitbucket pr create --project PROJ --repo service-a --title "[PROJ-123] Implement service-a changes" --from refs/heads/codex/proj-123-service-a --to refs/heads/<default-branch> --description "<text>" --reviewers "<u1,u2>"
bitbucket pr update --project PROJ --repo service-a --id 456 --description "<text>"
```

GitHub examples:
```bash
github pr create --namespace sample-org --repo service-a --title "[PROJ-123] Implement service-a changes" --head codex/proj-123-service-a --base <default-branch> --description "<text>"
github pr update --namespace sample-org --repo service-a --number 456 --description "<text>"
```

GitLab examples:
```bash
gitlab pr create --namespace sample-org --repo service-a --title "[PROJ-123] Implement service-a changes" --head codex/proj-123-service-a --base <default-branch> --description "<text>"
gitlab pr update --namespace sample-org --repo service-a --number 456 --description "<text>"
```

If `DELIVERY_MODE=single-repo`, keep using `codex/<issue-key-lower>` and `worktrees/<issue-key>/<repo-key>/`.
If `DELIVERY_MODE=multi-repo`, use `codex/<issue-key-lower>-<repo-slug>` and `worktrees/<issue-key>/<repo-key>/`.

If `"$HOME/.config/change-implementation/worktrees/<issue-key>/<repo-key>"` already exists from an earlier run, reuse that tracked worktree instead of running `worktree add -b` again only after `git merge-base --is-ancestor origin/<default-branch> HEAD` confirms the branch already contains the latest remote target base. Refresh it with `git fetch` first. If that check fails, rebase the automation branch onto `origin/<default-branch>` or recreate the tracked worktree from that latest remote base before any more `repo-understanding`, patching, or verification steps continue. If rebase would overwrite foreign local changes, require force-pushing over human-owned work, or cannot be resolved conservatively, stop instead of continuing on stale base.

## Optional CI follow-up (provider examples)

Jenkins examples:

```bash
jenkins config get
jenkins job get --job folder-a/service-a-pr
jenkins build get --job folder-a/service-a-pr --number 182
jenkins build console --job folder-a/service-a-pr --number 182 --tail 200
```

GitHub Workflow examples:

```bash
github-workflow config get
github-workflow job get --namespace sample-org --repo service-a --workflow ci.yml
github-workflow build get --namespace sample-org --repo service-a --number <RUN_ID>
github-workflow build console --namespace sample-org --repo service-a --number <RUN_ID>
```

Infer CI follow-up per repository child. Do not assume one Jenkins job or one GitHub Actions workflow path covers every repository inside a multi-repo issue.
