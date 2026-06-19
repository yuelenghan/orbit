# Usage guidance

## Choose the packaged launcher

Run commands only through the packaged launcher via `${BITBUCKET_SKILL_DIR}`:

- macOS/Linux: `${BITBUCKET_SKILL_DIR}/bin/bitbucket`
- Windows: `${BITBUCKET_SKILL_DIR}\bin\bitbucket.cmd`

`${BITBUCKET_SKILL_DIR}` is a documentation placeholder, not a guaranteed shell environment variable.
If the host has not resolved that placeholder, do not execute `${BITBUCKET_SKILL_DIR}/bin/bitbucket` or `${BITBUCKET_SKILL_DIR}\bin\bitbucket.cmd` literally.
Resolve the launcher to a real path once before the first CLI call and reuse it as `BIN`.
Check the current workspace install first, such as `.claude/skills/bitbucket/bin/bitbucket` or `.Codex/skills/bitbucket/bin/bitbucket`, then fall back to the host-provided installed skill directory when available.
Do not bypass launchers with `node dist/cli.js`.

## Environment and platform scope

- This skill targets Bitbucket Data Center environments.
- Do not adapt flows for Bitbucket Cloud unless project scope explicitly changes.
- Some write flows depend on explicitly allowlisted plugin endpoints exposed by the target Bitbucket instance.
- `build jenkins-trigger` relies on the Jenkins plugin trigger endpoint; if the plugin is absent or disabled, expect not-found or permission failures.
- `build trigger` is the simplified alternative: it accepts short branch names and auto-resolves the project key, making it the preferred command when an agent or user does not already know the project key.
- Natural-language routing for "trigger a repository branch build" should start with `build trigger --repo <slug> --branch <name>` when the project key is not already provided.
- Do not run `repo search` only to discover the project key for this scenario.
- If `build trigger` reports multiple projects with the same repo slug, disambiguate with `--project <KEY>`.
- `build jenkins-trigger` is an explicit fallback path, not the default entry for this natural-language scenario.

## Read vs write behavior

- Read operations should return stable, structured output whenever possible.
- Successful CLI reads return a JSON envelope shaped like `{"ok":true,"data":...}`.
- When a follow-up script needs the result set, parse the JSON envelope first and read from `payload["data"]` rather than treating stdout as a bare array.
- For a concrete read task, start with the shortest command path that can answer it.
- For project-wide repository inventory, run `repo list --project <KEY>` directly.
- Do not run `repo --help` first when `repo list --project <KEY>` already answers the user request.
- Do not run `version`, `doctor`, or `--help` first unless the user asked for diagnostics or the launcher itself is failing.
- When exact CLI flags are unclear, use the packaged launcher with `<group> --help` or `<group> <action> --help` instead of guessing syntax.
- Write operations must be explicit and auditable.
- When write operations fail, return clear reasons and preserve actionable context for retry.
- For `build jenkins-trigger`, pass a full branch ref such as `refs/heads/dev`; do not guess or shorten branch names.
- For `build trigger`, short branch names like `dev` are accepted and auto-prefixed; this is the preferred command when the project key is not already known.
- For `build jenkins-trigger`, protected branches `refs/heads/main`, `refs/heads/master`, `refs/heads/prod`, and `refs/heads/production` require explicit confirmation via `--confirm-production true`.
- When a user asks to trigger builds for protected branches, confirm the intent in conversation before issuing the CLI command; the CLI confirmation flag is the final execution gate.

## Project-wide pull request aggregation

- `pr list --project <KEY>` (without `--repo`) automatically aggregates PRs across all repositories in the project.
- Use `--after YYYY-MM-DD` and `--before YYYY-MM-DD` to filter by date range. For MERGED/DECLINED PRs, filtering uses `closedDate`; for OPEN PRs, filtering uses `updatedDate`.
- Example: `pr list --project <KEY> --state OPEN --draft false` lists all open non-draft PRs across the project.
- Example: `pr list --project <KEY> --state MERGED --after 2026-04-22` lists all PRs merged since April 22.
- When draft pull requests should be excluded, use `--draft false`.

## PR review finding classification and routing

- Clean-review (no submission-worthy findings):
  - a review with no submission-worthy findings must return a structured clean result.
  - the clean-path response must be JSON-only, with no markdown, prose, or code fences.
  - check for the clean result before any comment routing, comment suggestion, or submission logic.
  - if the review result is clean, return the structured clean result immediately.
  - do not suggest comments when the review result is clean.
  - do not submit comments when the review result is clean.
  - if the review result is clean and the task is to submit the review result, run `pr approve` and stop.
  - clean review submission is mutually exclusive with comment routing.
  - Return the following JSON object as the clean response (exact JSON-only payload):

    {
      "status": "clean",
      "findings": [],
      "message": "No high-confidence, actionable, non-trivial issues found."
    }

  - Gate: only enter inline/file/PR routing when submission-worthy findings exist.
  - Treat clean approval and finding submission as two separate branches: `clean -> pr approve`, `findings -> comment routing`.

- Classify each finding scope before choosing a submission command.
- Prefer inline comments first when a finding can be reliably anchored to changed lines.
- Default to inline findings when you can reliably anchor to a changed line.
- Use file comments only when the concern is truly whole-file rather than line-specific.
- Use file-level findings only for whole-file issues.
- Use PR comments only for whole-PR or cross-file concerns.
- Use PR-level findings only for whole-PR or cross-file issues.
- read `payload["data"].anchor` from `pr file-diff` before calling `pr review-comment`.
- Only submit inline comments when the selected line is a `+` added line in the patch.
- If the relevant code only appears in context or removed lines, reclassify the finding before submission instead of forcing an inline anchor.
- Pass `payload["data"].anchor.fromHash`, `payload["data"].anchor.toHash`, and `payload["data"].anchor.diffType` through to `pr review-comment` instead of guessing anchor values.
- Submit file-level findings with the confirmed CLI-backed file-level path when the finding is truly whole-file.
- Do not silently widen file-level findings to PR-level.
- Do not add a duplicate broader summary comment for a finding that is already submitted inline.
- If inline placement cannot be submitted reliably, explicitly reclassify the finding before submission and explain why.

Canonical normalized shape:

```ts
type ReviewFinding =
  | {
      scope: 'inline'
      path: string
      line: number
      side: 'new'
      body: string
      anchor: {
        lineType: 'ADDED'
        fromHash: string
        toHash: string
        diffType: 'EFFECTIVE' | 'RANGE' | 'COMMIT'
      }
    }
  | { scope: 'file'; path: string; body: string }
  | { scope: 'pr'; body: string }
```

## Framework positioning

- `repo required-reviewers`, `jira pr-issues`, and `jira issue-commits` are Bitbucket-specific enhancements that extend the shared `repo` capability.
- They are layered on top of the core repository and pull request flow rather than redefining the base provider contract.

## Skill-layer boundaries

- Keep API access centralized in the packaged launcher and CLI runtime.
- Do not call Bitbucket REST endpoints directly from skill content.
- Reuse existing command families and parameter patterns for consistency.
