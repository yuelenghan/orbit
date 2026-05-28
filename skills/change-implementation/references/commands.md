# Commands

Packaged-skill commands below use packaged launchers. Resolve each packaged launcher path once and reuse it.
Run the `repo-understanding` helper commands from the `orbit` repository root, or replace `skills/repo-understanding/...` with the real installed skill root before use.
Resolve `<default-branch>` once from repository metadata plus `DEFAULT_BRANCH_CANDIDATES`, then substitute it into the branch-sensitive commands below.

## Jira inventory and detail

```bash
jira issue search --jql "<JQL>" --max-results 50
jira issue get --key PROJ-123
jira issue comment list --key PROJ-123
```

## Optional Confluence readback

```bash
confluence search content --cql "text ~ 'PROJ-123'" --type page --limit 5
confluence page get --id <PAGE_ID> --expand body.storage
```

## Repository discovery

```bash
find /path/to/root -name .git -type d -prune
git -C /path/to/repo rev-parse --show-toplevel
git -C /path/to/repo rev-parse --abbrev-ref origin/HEAD
```

## Issue-to-repo hints from Bitbucket

```bash
bitbucket jira issue-commits --issue-key PROJ-123
bitbucket pr list --project PROJ --repo service-a --state OPEN --source refs/heads/codex/proj-123
bitbucket repo required-reviewers --project PROJ --repo service-a --source-ref refs/heads/codex/proj-123 --target-ref refs/heads/<default-branch>
```

## Repo understanding local helper

```bash
node skills/repo-understanding/scripts/repo_understanding_cli.mjs refresh /path/to/repo --mode incremental
node skills/repo-understanding/scripts/repo_understanding_cli.mjs search /path/to/repo "PROJ-123 login timeout acceptance criteria"
node skills/repo-understanding/scripts/repo_understanding_cli.mjs explain /path/to/repo src/auth/service.ts
node skills/repo-understanding/scripts/repo_understanding_cli.mjs diff-impact /path/to/repo --base-ref origin/<default-branch>
```

## Local Git and PR delivery

```bash
git -C /path/to/repo fetch origin
git -C /path/to/repo worktree add "$HOME/.config/change-implementation/worktrees/PROJ-123" -b codex/proj-123 origin/<default-branch>
git -C "$HOME/.config/change-implementation/worktrees/PROJ-123" status --short
bitbucket pr create --project PROJ --repo service-a --title "[PROJ-123] Implement login timeout handling" --from refs/heads/codex/proj-123 --to refs/heads/<default-branch> --description "<text>" --reviewers "<u1,u2>"
bitbucket pr update --project PROJ --repo service-a --id 456 --description "<text>"
```

If `"$HOME/.config/change-implementation/worktrees/<issue-key>"` already exists from an earlier run, reuse that tracked worktree instead of running `worktree add -b` again. Refresh it with `git fetch`, inspect `status --short`, and continue on the existing `codex/<issue-key-lower>` checkout unless local state explicitly tells you to recreate it.

## Optional Jenkins follow-up

```bash
jenkins config get
jenkins job get --job folder-a/service-a-pr
jenkins build get --job folder-a/service-a-pr --number 182
jenkins build console --job folder-a/service-a-pr --number 182 --tail 200
```
