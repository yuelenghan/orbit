---
name: code-review
description: Use when a repository pull-request review needs linked work-item or design-document context, including trigger-only validations that should skip shell or host-resource discovery and collect only missing review inputs.
metadata:
  author: Orbit contributors
  version: "1.0.14"
---

# AI Code Review

Perform a comprehensive code review on a repository pull request, combining available business context (linked work items and design documents) with code-level analysis, and post findings directly as PR comments.

Trigger-only routing guard: if the prompt already asks for a PR review, treat `code-review` as selected. Do not convert the turn into a host-platform or skill-installation audit. Do not probe local resource registries, editor state, or skill availability. If the user forbids shell, do not run shell commands even for local inspection. Ask only for missing review inputs such as `BB_PROJECT`, `BB_REPO`, and `PR_ID`.

## Capability Dependencies

Required:
- `repo`

Optional:
- `tracker`
- `docs`
- `ci`

## Inputs

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `BB_PROJECT` | Yes | Bitbucket project key | `sample` |
| `BB_REPO` | Yes | Repository slug | `sample-repo` |
| `PR_ID` | Yes | Pull request ID | `16` |

Ask the user for all missing required inputs in a single plain-text message. Present the parameter table above and wait for their response. Do NOT use interactive selection prompts — these are free-text values (IDs, keys, slugs) that the user types directly.

Trigger-only validation mode: if the user explicitly says this is only a skill trigger test, follow `../using-orbit/references/safety-rules.md` and ask only for the missing inputs from the table above. Do not ask for host platform, skill name, trigger entry, report language, or generic success criteria.

## Before You Start

Read `../using-orbit/references/safety-rules.md`, `../using-orbit/references/cli-patterns.md`, and `../using-orbit/references/output-conventions.md` for shared conventions that apply to all steps below.

### Preflight Configuration Check

Follow the capability-based preflight protocol in `../using-orbit/references/safety-rules.md`.
Resolve `repo` first.
If `tracker` and `docs` providers are installed, use them for linked work-item and design-document checks.
If `ci` is installed and build-state clarification is needed, use it.

### Step 1: Read PR Information and Diff

```
bitbucket pr get --project {{BB_PROJECT}} --repo {{BB_REPO}} --id {{PR_ID}}
bitbucket pr changes --project {{BB_PROJECT}} --repo {{BB_REPO}} --id {{PR_ID}}
bitbucket pr diff --project {{BB_PROJECT}} --repo {{BB_REPO}} --id {{PR_ID}}
```

### Step 2: Get Business Context

If no `tracker` provider is installed, skip linked work-item and AC coverage checks.
If no `docs` provider is installed, skip design-document consistency checks.
Record any skipped checks in the final review summary.

If a `tracker` provider is installed, get linked work items:
```
bitbucket jira pr-issues --project {{BB_PROJECT}} --repo {{BB_REPO}} --id {{PR_ID}}
```

**If pr-issues returns empty** (PR not linked to a work item):
- Skip AC coverage check; review code dimensions only (Bug / Security / Maintainability)
- Note in the PR summary comment: "⚠️ No linked work item — cannot check AC coverage. Recommend developers add a link."
- Skip design-document search that depends on linked work-item keys; go directly to Step 3

If linked work items exist, read Story details:
```
jira issue get --key <ISSUE_KEY>
```

Check if AC exists: if the description contains none of "验收标准", "AC", "Acceptance Criteria", mark as "Story has no AC" and skip AC coverage check in later steps.

If a `docs` provider is installed, search for linked design documents using the exact issue key phrase so unrelated pages that only share the numeric suffix do not count as a design-document match:
```
confluence search content --cql "text ~ '\"<ISSUE_KEY>\"'" --type page --limit 5
```

If found, read core content:
```
confluence page get --id <PAGE_ID> --expand body.storage
```

### Step 3: Large PR Tolerance

If changed files > 20 or total diff lines > 500:
1. List all changed files with per-file change count
2. Sort by change volume descending
3. Prioritize reviewing the top 10 core files
4. Ask the user whether to continue with the remaining files

### Step 4: Get Line-Level Anchor Information

For each changed file, get diff anchor metadata:
```
bitbucket pr file-diff --project {{BB_PROJECT}} --repo {{BB_REPO}} --id {{PR_ID}} --path <FILE_PATH>
```

Record returned `fromHash`, `toHash`, `diffType` — needed for line-level comments.

### Step 5: AI Analysis (Review Core)

Combine available business context (linked work items and design documents) with code changes. Review across five dimensions:

**A. Business Logic Correctness**
- Does the code correctly implement the linked work-item requirements when a `tracker` provider is available?
- When AC exists, check each AC item: mark as implemented / not implemented

**B. Potential Bugs**
- Null pointer, out-of-bounds, resource leaks, concurrency issues
- Boundary condition handling

**C. Security Risks**
- SQL injection, XSS, hardcoded passwords, path traversal
- Sensitive data handling compliance

**D. Design Consistency**
- If design documents are available, does it follow architecture constraints from the design document?
- Naming, layering, interface design — does it match project conventions?

**E. Maintainability**
- Is the code clear and readable?
- Are there duplicate logic patterns that should be extracted?

Classify each finding by severity (see `../using-orbit/references/output-conventions.md`):
🚫 Blocks merge / 🔴 Must fix / 🟡 Suggested improvement / 🟢 Optional optimization

### Step 6: Post Line-Level Comments on Bitbucket (requires user confirmation)

**Follow `../using-orbit/references/safety-rules.md` write confirmation protocol.**

Before posting, display a summary table of ALL planned line-level comments:

| # | File | Line | Severity | Finding |
|---|------|------|----------|---------|
| 1 | path/to/file | 42 | 🔴 | Brief description |
| ... | ... | ... | ... | ... |

Wait for user confirmation. Only after confirmation, post each comment:
```
bitbucket pr review-comment --project {{BB_PROJECT}} --repo {{BB_REPO}} --id {{PR_ID}} --path <FILE_PATH> --line <LINE_NUMBER> --side new --line-type <ADDED|REMOVED|CONTEXT> --from-hash <FROM_HASH> --to-hash <TO_HASH> --diff-type <DIFF_TYPE> --text "<review comment>"
```

Comment format:
- Start with severity marker: 🚫 / 🔴 / 🟡 / 🟢
- Describe the issue
- Provide fix suggestion or code example
- If AC-related, reference the specific AC item

### Step 7: Post PR Summary Comment (requires user confirmation)

**Follow `../using-orbit/references/safety-rules.md` write confirmation protocol.**

Display the full summary comment content first. Wait for user confirmation, then post:
```
bitbucket pr comment --project {{BB_PROJECT}} --repo {{BB_REPO}} --id {{PR_ID}} --text "<summary comment>"
```

Summary comment format:

Include skipped checks whenever `tracker`, `docs`, or linked-context coverage was unavailable in this run.

```
## 🤖 AI Code Review Summary

**Change Overview**: <one-sentence summary>

**Review Scope**: Reviewed X / Y changed files <if partial, list skipped files: "Files not reviewed: file1, file2, ...">

**AC Coverage** (if no AC, note: "⚠️ Story has no AC, skipped AC coverage check, recommend adding AC")
- ✅ AC 1: <implemented>
- ✅ AC 2: <implemented>
- ❌ AC 3: <not implemented, reason>

**Skipped Checks** (only if applicable)
- <skipped check and reason>

**Review Findings**
- 🚫 Blocks merge: X items
- 🔴 Must fix: Y items
- 🟡 Suggested improvement: Z items
- 🟢 Optional optimization: W items

**Recommendation**: <merge / needs changes before re-review>
```

### Step 8: Update PR Description (requires user confirmation)

⚠️ **This will REPLACE the existing PR description entirely, not append.**

First read the current PR description (already fetched in Step 1 via `pr get`). Show the user both the current description and the proposed new description side by side before asking for confirmation.

**Follow `../using-orbit/references/safety-rules.md` write confirmation protocol.**

Display the generated description first, then after confirmation:
```
bitbucket pr update --project {{BB_PROJECT}} --repo {{BB_REPO}} --id {{PR_ID}} --description "<available business context + design rationale + change summary + impact scope>"
```

## Output

- Line-level review comments on Bitbucket PR (with fix suggestions)
- PR summary comment (AC coverage + review stats + merge recommendation)
- PR description auto-completion (business context + design rationale + change summary)
