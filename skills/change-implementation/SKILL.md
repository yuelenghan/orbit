---
name: change-implementation
description: "Use when a scheduled or operator-initiated workflow should pull Jira Stories or defect-style Issues through JQL, map them to repositories under a user-provided ROOT_DIR, use repo-understanding before editing, implement locally, and deliver the result to one Bitbucket PR with optional Jenkins follow-up."
metadata:
  author: Orbit contributors
  version: "0.1.0"
---

# Change Implementation

Use this skill for one recurring or operator-initiated automation flow that turns Jira Stories or defect-style Issues into repository-local changes and one Bitbucket PR. `repo-understanding` is mandatory in the implementation path, and repository search must stay inside the user-provided `ROOT_DIR`.

## Prerequisites

- Jira Skill
- Bitbucket Skill

`confluence` is an optional read helper when Story context is thin. `jenkins` is an optional verification helper when a conservative remote path is already known. `repo-understanding` is a source-first local helper and must not be treated as a sibling packaged CLI requiring `config get` preflight.

## Required Inputs

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `ROOT_DIR` | Yes | Root directory that contains candidate repositories | `/path/to/workspace/sample-org` |
| `JQL` | Yes | Jira query that selects the work-item queue | `assignee = currentUser() AND status = "Ready For Dev" ORDER BY priority DESC` |
| `MODE` | Yes | One of `shadow` or `implement` | `implement` |
| `DEFAULT_BRANCH_CANDIDATES` | Yes | Ordered default branch candidates | `master,main,develop` |
| `MAX_ITEMS_PER_RUN` | No | Maximum work items processed in one run | `3` |
| `MAX_ITERATIONS_PER_ITEM` | No | Maximum patch loops per item | `3` |
| `MAX_RUNTIME_PER_ITEM_MIN` | No | Maximum minutes per item | `120` |

Ask for any missing required inputs in one plain-text message. Do not guess outside `ROOT_DIR`.

## Before You Start

Read:

- `../using-orbit/references/safety-rules.md`
- `references/usage.md`
- `references/commands.md`

Follow the packaged launchers for all external-system access. Do not call raw REST APIs.

The shared write confirmation protocol in `../using-orbit/references/safety-rules.md` still applies by default. `shadow` mode remains read and report only. In `implement` mode, only the writes listed under **Allowed Automatic Writes** may bypass the shared confirmation protocol. All other shared safety rules still apply.

Before using optional `confluence` or `jenkins`, run their own `config get` checks first.

## Local Persistence

Persist local state under:

```text
~/.config/change-implementation/
```

Use that root for item state, reports, repo-index snapshots, and reusable worktrees.
Use the Jira issue key exactly as it appears in Jira for `issues/<issue-key>/` and `worktrees/<issue-key>/`.
Use lower-case only for the Git branch name `codex/<issue-key-lower>`.

## Recurring Run Order

1. Load tracked issue state from `~/.config/change-implementation/issues/`.
2. Re-read each tracked issue's Jira details and comments before deciding whether it is still safe to continue.
3. Process already-tracked issues first only when the refreshed Jira facts still support the same repository-local work.
4. Query Jira with the configured `JQL` for new or untracked items.
5. Discover repositories only under `ROOT_DIR`.
6. Map new items conservatively.
7. Enqueue only new `AUTO_IMPLEMENTABLE` items that are not already tracked.
8. Emit one run summary and persist per-item state changes.

## Workflow

### Item states

- `DISCOVERED`
- `CONTEXT_GATHERING`
- `REPO_SCOPED`
- `PATCHING`
- `LOCAL_VERIFYING`
- `PR_OPEN`
- `WAIT_REMOTE_VERIFY`
- `WAIT_USER_REVIEW`
- `BLOCKED`
- `EXHAUSTED`

`WAIT_USER_REVIEW` is the success state for `v1`: the automation work is complete for this item and the PR is ready for human review or merge.

### Phase 1: Inventory

1. Read Jira issues with the configured `JQL`.
2. Read each queued item's description and comments.
3. When a Story's Jira context is thin and `confluence` is available, read matching design context by issue key.
4. Discover repositories only under `ROOT_DIR`.
5. Build the latest repository index.
6. Map each item to a repository conservatively.
7. Carry forward issue type, context quality, mapping quality, local verification hints, and remote verification hints into item state.
8. Classify each item into `AUTO_IMPLEMENTABLE`, `MAPPING_AMBIGUOUS`, `CONTEXT_INCOMPLETE`, `LOCAL_VERIFY_UNKNOWN`, `CROSS_REPO_CHANGE`, or `EXHAUSTED`.
9. Reserve `REMOTE_VERIFY_UNKNOWN` for the post-PR path only.

Guardrails:

- Use `MAPPING_AMBIGUOUS` only after issue-commit evidence, repo-name hints, and local overrides still do not produce a unique repository under `ROOT_DIR`.
- Use `CONTEXT_INCOMPLETE` when a Story still lacks testable acceptance criteria or a defect still lacks usable failure context after Jira plus optional Confluence readback.
- Use `CROSS_REPO_CHANGE` when the work clearly spans multiple repositories or shared contracts that cannot be validated from one repository alone.
- Use `LOCAL_VERIFY_UNKNOWN` only after config overrides, repository markers, and previously persisted successful commands still cannot yield one conservative local verification path.
- Use `REMOTE_VERIFY_UNKNOWN` only after PR creation when remote verification is required and the Jenkins path still cannot be tied conservatively to the current branch or PR head.

### Phase 2: Context And Plan

1. Reuse tracked item state and its local worktree when they already exist.
2. Run `repo-understanding refresh`, then `search`, then `explain` before the first patch cycle.
3. Narrow the candidate code, config, test, and pipeline surfaces.
4. Build one small repository-local patch plan aligned to Story AC or defect behavior.
5. Resolve one conservative local verification command.

Guardrails:

- Do not enter patching when the only plausible change is broader than one repository.
- Do not invent requirement details that are absent from Jira or optional Confluence context.
- When refreshed Jira context, the mapped repository, or verification hints changed since the last run, rerun `repo-understanding refresh`, `search`, and `explain` before patching.
- Persist the selected repository, branch, verification hints, and grounded file targets into local item state before patching.

### Phase 3: Local Implementation To PR

1. Reuse or create branch `codex/<issue-key-lower>` and one worktree under `~/.config/change-implementation/worktrees/<issue-key>/` for the item.
2. Apply one small patch set aligned to the grounded context.
3. Run local verification before every push.
4. Run `repo-understanding diff-impact` before final local verification and PR finalization.
5. Before creating a new PR, compute Bitbucket default reviewers with `bitbucket repo required-reviewers` and pass them into `bitbucket pr create --reviewers`.
6. Push the implementation branch and create or update one PR.
7. When a conservative Jenkins path is known, wait for the existing branch or PR verification path; if it does not auto-start within the wait window and the job is triggerable, trigger that existing job manually.
8. Move to `WAIT_USER_REVIEW` only when local verification passed and either remote verification is green for a known Jenkins path or remote verification is configured as optional for the repository.
9. If remote verification is required but the Jenkins path is still unknown after PR creation, stop as `REMOTE_VERIFY_UNKNOWN` with concrete next actions instead of guessing.

### Phase 4: Stop Reporting

1. State the stop classification and the concrete blocker facts.
2. Explain why that blocker prevents safe continuation in the current run.
3. Give the user a short `next actions` list.
4. Say whether rerun is useful immediately or only after the listed actions are completed.
5. Persist that guidance in the local report and per-item state.
6. Make the user-visible stop guidance concise Chinese by default.
7. If a PR already exists, tell the user to continue from the same branch and PR instead of starting over.

## Allowed Automatic Writes

In `implement` mode only, these writes may bypass the shared confirmation protocol:

- local code edits
- local test edits
- local build or verification configuration edits
- implementation branch creation or reuse
- commits on `codex/<issue-key-lower>`
- PR create and PR update
- manual trigger of an existing Jenkins job when the documented wait window expires and the job is triggerable
- local state files under `~/.config/change-implementation/`

## Forbidden Automatic Writes

- merge to the default branch
- Jira transition, comment, assign, or field update
- Confluence page or comment writes
- creating a new Jenkins job or modifying Jenkins configuration
- force-pushing over human-owned work without explicit user instruction

## Completion

An item reaches successful completion only when it is in `WAIT_USER_REVIEW`.

That requires:

- one conservative repository mapping under `ROOT_DIR`
- sufficient Story or defect context
- `repo-understanding` refresh, search, explain, and diff-impact completed
- local verification passed
- one PR exists for the implementation branch
- Bitbucket default reviewers were carried into PR creation when available
- if a Jenkins path was known, the latest remote verification for the current branch or PR head is green

`PR_OPEN`, `WAIT_REMOTE_VERIFY`, and `REMOTE_VERIFY_UNKNOWN` are not complete states. They must tell the user how to continue.
