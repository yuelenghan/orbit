# Usage guidance

## Scope guard

- Search for repositories only under the user-provided `ROOT_DIR`.
- Never guess a repository outside `ROOT_DIR`.
- Use one repository per Jira item in `v1`.
- Treat `repo-understanding` as mandatory before patching, not as an optional afterthought.

## Modes

- `shadow`: read Jira and optional Confluence context, discover repositories, map items, infer verification paths, and report only
- `implement`: inventory plus repository-local implementation, local verification, PR delivery, and optional Jenkins follow-up

The shared write confirmation protocol from `../using-orbit/references/safety-rules.md` still applies by default. `shadow` mode does not allow automatic writes. In `implement` mode, only the writes listed in the top-level skill may bypass the shared confirmation protocol. All other shared safety rules still apply.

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
  worktrees/
    <issue-key>/
```

## Optional operator controls

`config.json` may define optional operator controls for:

- `pause`: a list of issue keys to skip for the current run
- `blacklist`: a list of issue keys to exclude from automation
- `repo_overrides`: explicit issue-key or repo-key mapping hints
- `local_verify_overrides`: per-repository local verification commands
- `jenkins_job_overrides`: per-repository Jenkins job paths
- `remote_verify_required`: per-repository `true|false` override

Use the Jira issue key exactly as it appears in Jira.

For local directories, keep that exact Jira key in `issues/<issue-key>/` and `worktrees/<issue-key>/`.
Use lower-case only for the Git branch name `codex/<issue-key-lower>`.

## Resume rules

- Before continuing a tracked issue, re-read `jira issue get` and `jira issue comment list` for that issue key.
- Do not continue blindly on stale tracked state; re-scope the item against the refreshed Jira facts first.
- When refreshed Jira context, the mapped repository, or verification hints changed, rerun `repo-understanding refresh`, `search`, and `explain` before patching.

## Item classification rules

- Use `AUTO_IMPLEMENTABLE` only when one repository, one local verification path, and one PR path are conservative.
- Use `MAPPING_AMBIGUOUS` when multiple repositories match or no repository under `ROOT_DIR` matches strongly enough.
- Use `CONTEXT_INCOMPLETE` when Story or defect context is too weak to define a safe code change.
- Use `LOCAL_VERIFY_UNKNOWN` when the local verification command is still unknown after checking overrides, repo markers, and previously persisted successful commands.
- Use `REMOTE_VERIFY_UNKNOWN` only after PR creation when remote verification is required and the Jenkins path still cannot be tied conservatively to the current branch or PR head.
- Use `CROSS_REPO_CHANGE` when the work item clearly requires coordinated edits across multiple repositories or shared contracts.

## Context sufficiency rules

- Treat Story context without testable AC as `CONTEXT_INCOMPLETE` unless optional Confluence readback closes the gap.
- Treat defect context without clear expected-versus-actual behavior or reproduction hints as `CONTEXT_INCOMPLETE`.
- Prefer Jira comments as the first supplementary context source for defects.
- Use Confluence only to supplement Story context, not to replace a missing Jira issue body entirely.

## Branch and PR reuse rules

- Reuse one implementation branch per item: `codex/<issue-key-lower>`.
- Reuse the same open PR when it already exists for that branch.
- Do not open a second active PR for the same issue and repository.
- Reuse `~/.config/change-implementation/worktrees/<issue-key>/` instead of creating a fresh worktree every rerun.
- Before creating a new PR, compute Bitbucket default reviewers for the exact source and target refs and pass them into `bitbucket pr create --reviewers`.

## Verification rules

- Local verification is required before PR create or update.
- Infer the local verification command from operator overrides first, repository markers second, and previously persisted successful commands third.
- If no conservative local verification path is known, stop as `LOCAL_VERIFY_UNKNOWN`.
- Remote verification is optional but first-class when a Jenkins path is already known.
- Infer the Jenkins path from operator overrides first and previously persisted successful paths second.
- When remote verification is configured as optional for a repository, `WAIT_USER_REVIEW` may be reached after local verification and PR creation without Jenkins follow-up.
- If the Jenkins path is known but the build is red for a repo-local reason, loop back into patching instead of stopping immediately.
- If remote verification is required and the Jenkins path is unknown after PR creation, stop as `REMOTE_VERIFY_UNKNOWN` with next actions instead of guessing.

## Operator guidance on stop

- Every stopped result must include `why it stopped`, `what the user must change to continue`, and `whether rerun is useful now`.
- Prefer 1-3 concrete next actions over generic advice.
- User-visible stop guidance should be concise Chinese by default.
- If a PR already exists, tell the user to continue from the same branch and PR rather than starting from a new branch.
- When the stop is `LOCAL_VERIFY_UNKNOWN`, tell the user to provide or confirm the canonical local verification command for the mapped repository.
- When the stop is `REMOTE_VERIFY_UNKNOWN`, tell the user to provide or enable a Jenkins path that can be tied conservatively to the current branch or PR head.
- When the stop is `MAPPING_AMBIGUOUS`, tell the user what repository hint or override must be confirmed.
- When the stop is `CONTEXT_INCOMPLETE`, tell the user whether Jira AC, Jira comments, or Confluence design context is the missing piece.
- When the stop is `CROSS_REPO_CHANGE`, tell the user whether the work must be split into repo-local items or moved to a manual multi-repository path before rerun.
- When the stop is `EXHAUSTED`, tell the user whether to narrow scope, add missing context, or raise the iteration/runtime cap before rerun.

## Stop conditions

- CLI config missing or invalid for a required packaged skill
- repository mapping is ambiguous
- Story or defect context is incomplete
- local verification cannot be inferred conservatively
- remote verification cannot be tied conservatively after PR creation
- the work clearly spans multiple repositories
- the same failure class repeats without net progress
- iteration count or runtime exceeds the configured cap
