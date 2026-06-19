# Cross-Review and Re-Review

This reference defines the shared two-phase quality assurance pattern used by scenario skills for review processes. Read this file together with `parallel-dispatch.md` and `safety-rules.md`.
Treat it as shared execution guidance: scenario `SKILL.md` files should supply only skill-specific review lenses, thresholds, and retention rules instead of restating the generic cross-review lifecycle.

## Overview

Every review phase that produces findings driving downstream actions (PR comments, code changes, Jira tickets, readiness reports) applies two additional quality gates:

1. **Cross-Review (交叉评审)**: Multiple subagents independently review the same target from distinct perspectives. Findings are merged to increase coverage, identify contradictions, and assign confidence levels.

2. **Re-Review / Adversarial Verification (复审)**: For each finding above the severity threshold, a separate subagent attempts to refute it. Only findings that survive adversarial verification are confirmed and passed downstream.

These phases are pure read+analyze — they produce no external writes. The shared write confirmation protocol in `safety-rules.md` is not triggered.

## When to Apply

Apply this pattern to any review phase that:
- Produces findings that drive downstream actions (code changes, PR comments, tickets, reports)
- Has subjective or judgment-based analysis where different reviewers may disagree
- Would benefit from multiple independent perspectives to reduce blind spots

## Parameter Conventions

Skills that support cross-review and re-review use these shared parameters:

| Parameter | Required | Description | Default |
|-----------|----------|-------------|---------|
| `CROSS_REVIEW_COUNT` | No | Number of independent cross-review subagents | `5` |
| `RE_REVIEW_SEVERITY` | No | Severity threshold for triggering re-review: `high` (only 🚫🔴), `medium` (🟡 and above), `all` (every finding) | `medium` |

Skill-specific cross-review lenses are documented in each skill's own steps. The count parameter is a ceiling — if a skill defines fewer lenses than `CROSS_REVIEW_COUNT`, the actual dispatched count is the lens count.

## Phase A: Cross-Review (交叉评审)

### Workflow

1. **Prepare**: Parent assembles the review target (diff, context.md, alert list, story list, findings) and the review lenses for this skill.
2. **Dispatch**: Parent dispatches N subagents concurrently, one per lens. Each subagent receives the full review target plus its specific lens instructions.
3. **Collect**: Parent waits for all subagents to complete. Failed subagents are recorded; remaining subagents' findings proceed.
4. **Merge**: Parent merges findings from all successful subagents and classifies each finding by agreement level.
5. **Retain**: Parent retains only the merge summary in main context. Detailed per-reviewer findings are persisted to local state when the skill defines a persistence root.

### Dispatch Rules

Follow the dispatch rules in `parallel-dispatch.md`:

- **Work unit**: One review lens → independently analyze the full review target from that lens's perspective.
- **Batch size**: `CROSS_REVIEW_COUNT` (default 5). All lenses are dispatched in a single batch since they share no mutable state.
- **Inline fallback**: Process every lens sequentially when `SUBAGENT_MODE=off`, dispatch is unavailable on this platform, or the review target is trivial (single finding, single story). The same merge rules apply regardless of execution path.
- **Worker failure**: A failed lens is recorded with its error. The merge proceeds with the remaining successful lenses. If fewer than 2 lenses succeed, the cross-review is inconclusive — flag all findings as `UNVERIFIED` and continue with re-review only.

### Merge Rules

After all lens subagents return, the parent merges findings into a unified list and classifies each:

| Agreement Level | Condition | Meaning | Action |
|-----------------|-----------|---------|--------|
| `CONFIRMED` | ≥ 2 reviewers independently identify the same finding | High confidence — multiple perspectives agree | Accept directly; still subject to re-review if severity ≥ threshold |
| `UNIQUE` | Only 1 reviewer identifies the finding | Needs verification — may be a blind spot or a false positive | Flag for re-review regardless of severity threshold |
| `CONFLICT` | Two reviewers directly contradict each other on the same code/issue | Unresolved disagreement | Do not resolve automatically; surface both positions to the user with source reviewer labels |

When merging, the parent must:

1. **Deduplicate by identity**: Two findings are the "same" when they point to the same file+line (for code review), same issue key (for requirement review), or same alert id (for security triage) AND describe the same problem category.
2. **Normalize severity**: If reviewers assign different severities to the same finding, use the highest severity and note the disagreement.
3. **Preserve lens provenance**: Each merged finding records which lenses identified it (e.g., `lenses: ["security-bug", "maintainability"]`).
4. **Surface contradictions immediately**: `CONFLICT` items are blocking — the parent must present them to the user before proceeding, because they represent genuine ambiguity that automation cannot resolve.

### Merge Output Shape

```json
{
  "cross_review_summary": {
    "reviewers_dispatched": 5,
    "reviewers_succeeded": 5,
    "reviewers_failed": 0,
    "total_raw_findings": 23,
    "merged_findings": 15,
    "by_confidence": {
      "confirmed": 10,
      "unique": 4,
      "conflict": 1
    }
  },
  "findings": [
    {
      "id": "F1",
      "category": "security",
      "severity": "🔴",
      "file": "src/auth/login.ts",
      "line": 42,
      "description": "SQL injection via unsanitized user input",
      "confidence": "CONFIRMED",
      "lenses": ["security-bug", "maintainability"],
      "severity_disagreement": false
    }
  ],
  "conflicts": [
    {
      "id": "C1",
      "file": "src/api/handler.ts",
      "line": 87,
      "position_a": {"lens": "business-logic", "claim": "AC3 is not implemented"},
      "position_b": {"lens": "design-consistency", "claim": "AC3 is implemented via the decorator pattern"}
    }
  ]
}
```

## Phase B: Re-Review / Adversarial Verification (复审)

### Workflow

1. **Select**: From the merged cross-review findings, select findings for re-review based on `RE_REVIEW_SEVERITY`:
   - `high`: only 🚫 and 🔴
   - `medium`: 🚫, 🔴, and 🟡 (default)
   - `all`: every finding including 🟢
   - Additionally, all `UNIQUE` confidence findings are re-reviewed regardless of severity.
2. **Dispatch**: For each selected finding, dispatch one subagent whose sole task is to **attempt to refute** the finding. Re-review subagents are independent and can be dispatched concurrently.
3. **Collect**: Wait for all verifiers. Failed verifiers are recorded; the finding is conservatively kept but marked `VERIFIER_FAILED`.
4. **Classify**: Each finding receives a final verdict.

### Re-Review Verdict

| Verdict | Meaning | Disposition |
|---------|---------|-------------|
| `CONFIRMED` | Finding is real, severity is correct, fix suggestion is appropriate | Include in final output as-is |
| `REFUTED` | Finding is not actually a problem (false positive, unreachable code, scanner error, already handled elsewhere) | Remove from final output; record in audit log |
| `ADJUSTED` | Finding is real but severity or scope needs adjustment | Include with corrected severity/scope; note original and adjusted values |
| `VERIFIER_FAILED` | The re-review subagent failed to produce a verdict | Keep the finding conservatively; mark as unverified |

### Re-Review Subagent Instructions

Every re-review subagent receives these core instructions:

```
You are an adversarial verifier. Your task is to challenge a review finding and determine whether it is real.

Finding to verify:
- File: <path>
- Line: <line>
- Severity: <severity>
- Description: <description>
- Suggested fix: <fix>

Your job:
1. Read the actual code at the cited location.
2. Try to REFUTE the finding:
   - Is the code path actually reachable at runtime?
   - Is there existing validation/guarding that handles this case?
   - Is the suggested fix correct, or would it introduce new problems?
   - Could this be a false positive from pattern matching?
   - Is the severity appropriate for the actual risk?
3. Return your verdict: CONFIRMED, REFUTED, or ADJUSTED.
4. If ADJUSTED, provide the corrected severity and/or description.
5. Provide concrete evidence for your verdict — cite specific code lines, execution paths, or framework protections.

Do NOT:
- Expand scope beyond this finding
- Suggest unrelated improvements
- Speculate without code evidence
```

### Merge After Re-Review

After all verifiers complete, the parent:

1. Removes `REFUTED` findings from the final output.
2. Updates `ADJUSTED` findings with corrected severity/scope.
3. Records `VERIFIER_FAILED` findings with a warning marker.
4. Produces a final re-review summary:

```json
{
  "re_review_summary": {
    "findings_reviewed": 14,
    "confirmed": 10,
    "refuted": 2,
    "adjusted": 1,
    "verifier_failed": 1
  }
}
```

## Complete Two-Phase Output

After both phases complete, the parent produces a unified quality report that downstream steps consume:

```markdown
## Review Quality Report

### Cross-Review
| Metric | Value |
|--------|-------|
| Reviewers | 5 dispatched, 5 succeeded |
| Raw findings | 23 → 15 after dedup |
| CONFIRMED (≥2 lenses) | 10 |
| UNIQUE (1 lens) | 4 |
| CONFLICT | 1 |

### Re-Review (threshold: medium)
| Metric | Value |
|--------|-------|
| Findings reviewed | 14 |
| ✅ CONFIRMED | 10 |
| ❌ REFUTED | 2 |
| ⚠️ ADJUSTED | 1 |
| ❓ VERIFIER_FAILED | 1 |

### Final Findings
- 🚫 Blocks merge: 1
- 🔴 Must fix: 3
- 🟡 Suggested: 5
- 🟢 Optional: 2
```

## Main Context Retention

The parent retains only the quality report summary in main context. Detailed findings (per-lens raw output, per-finding verification evidence) are persisted to local state when the skill defines a persistence root. Skills that do not have local persistence keep the merged finding list but discard raw lens-level output.

## Dispatch Infrastructure

Cross-review and re-review workers use the worker prompt structure and platform mapping defined in `parallel-dispatch.md`, with these cross-review-specific vocabulary substitutions: "dispatch a cross-review subagent" (Phase A) and "dispatch a re-review verifier" (Phase B) map to the same platform dispatch mechanisms as the generic "dispatch a worker" instruction. Work-unit details use "review target, lens or finding id" and instructions use "lens-specific review instructions or adversarial verification instructions" per the phases above.

## Integration with Existing Dispatch

When a skill already dispatches parallel workers for its primary analysis (e.g., per-Story analysis in sprint-kickoff, per-alert processing in security-fix-guide), the cross-review phase runs **after** all primary workers complete and their results are merged. Cross-review subagents receive the merged results as input, not the raw per-worker outputs.

When a skill uses a linear subagent pipeline (e.g., reverse verification in change-implementation), cross-review is inserted at the comparison/judgment stage — the stage that produces findings from analyzed data — not at the extraction or inference stages.
