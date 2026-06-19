# Reverse Verification Reference

This document details the reverse verification mechanism that ensures implementation matches critical design documents.

## Overview

Reverse verification works by:

1. **Forward path**: Requirements → Design documents → Code implementation
2. **Reverse verification**: Code implementation → Inferred design → Compare with original design

## Critical Design Types

### Flowchart

Constraints extracted:
- Step sequence (order matters)
- Branch conditions (if/else logic)
- Loop structures (while/for patterns)
- Parallel paths (concurrent flows)

Inference method:
- Trace execution paths through code
- Map function calls to flow steps
- Extract conditional logic for branches
- Identify loop constructs

### API Specification

Constraints extracted:
- Endpoint paths and HTTP methods
- Request body schema (fields, types, required/optional)
- Response body schema (success and error cases)
- Status codes for each scenario
- Authentication requirements

Inference method:
- Parse route definitions (Express, Fastify, Spring, etc.)
- Extract handler function signatures
- Analyze request validation logic
- Map response objects to schemas

### Data Model

Constraints extracted:
- Entity/field names
- Field types and constraints (required, min, max, pattern)
- Relationships (one-to-one, one-to-many, many-to-many)
- Indexes and unique constraints
- Default values and computed fields

Inference method:
- Parse ORM/entity definitions
- Extract validation schemas (Joi, Zod, Yup, etc.)
- Analyze database migration files
- Map DTO/interface definitions

### State Machine

Constraints extracted:
- Valid states
- Transitions (from-state → trigger → to-state)
- Initial state
- Final/terminal states
- Guards and actions

Inference method:
- Identify state variables in code
- Trace state transition functions
- Extract conditionals that guard transitions
- Map events/triggers to state changes

### UI Interaction Flow

Constraints extracted:
- Page/screen sequence
- User interactions (click, input, submit)
- State changes per interaction
- Error handling flows
- Loading and empty states

Inference method:
- Parse component hierarchy
- Extract event handlers
- Trace state updates (useState, Redux, etc.)
- Identify navigation/routing calls

### Pipeline Configuration

Constraints extracted:
- Step names and sequence
- Dependencies between steps
- Environment variables
- Artifact inputs/outputs
- Failure handling strategy

Inference method:
- Parse CI/CD config files (Jenkinsfile, .gitlab-ci.yml, etc.)
- Extract stage/job definitions
- Map dependencies and triggers
- Identify environment references

## Subagent Specifications

### design-constraint-extractor

**Purpose**: Extract structured constraints from design documents.

**Input**:
```json
{
  "design_documents": [
    {
      "id": "D1",
      "type": "flowchart",
      "source": "confluence-page:12345",
      "title": "User Login Flow"
    }
  ]
}
```

**Output**:
```json
{
  "constraints": [
    {
      "design_id": "D1",
      "type": "flowchart",
      "constraints": [
        {
          "id": "C1",
          "kind": "step_sequence",
          "value": ["input_credentials", "validate_format", "call_api", "handle_result"],
          "source_location": "design_doc_section_2.1"
        },
        {
          "id": "C2",
          "kind": "branch_condition",
          "step": "handle_result",
          "branches": [
            {"condition": "success", "target": "store_session"},
            {"condition": "failure", "target": "show_error"}
          ]
        }
      ]
    }
  ],
  "summary": {
    "total_constraints": 5,
    "by_type": {"flowchart": 3, "api_spec": 2}
  }
}
```

### reverse-design-inferrer

**Purpose**: Infer actual design from implemented code.

**Input**:
```json
{
  "code_path": "/path/to/repo",
  "change_scope": ["src/components/Login.tsx", "src/api/auth.ts"],
  "design_types": ["flowchart", "api_spec"]
}
```

**Output**:
```json
{
  "inferred_designs": [
    {
      "design_id": "D1_inferred",
      "type": "flowchart",
      "inferred_from": ["src/components/Login.tsx"],
      "constraints": [
        {
          "id": "C1_inferred",
          "kind": "step_sequence",
          "value": ["input_credentials", "validate_format", "call_api", "handle_result"],
          "code_locations": ["Login.tsx:45", "Login.tsx:67", "Login.tsx:89"]
        }
      ]
    }
  ],
  "summary": {
    "files_analyzed": 2,
    "constraints_inferred": 5
  }
}
```

### design-comparator

**Purpose**: Compare original design constraints with inferred design.

**Input**:
```json
{
  "original_constraints": { /* from design-constraint-extractor */ },
  "inferred_designs": { /* from reverse-design-inferrer */ }
}
```

**Output**:
```json
{
  "deviation_report": {
    "conforming": [
      {
        "constraint_id": "C1",
        "original": {"kind": "step_sequence", "value": ["a", "b", "c"]},
        "inferred": {"kind": "step_sequence", "value": ["a", "b", "c"]},
        "status": "match"
      }
    ],
    "deviations": [
      {
        "constraint_id": "C2",
        "kind": "branch_condition",
        "original": {"condition": "failure", "target": "show_error"},
        "inferred": {"condition": "failure", "target": "clear_form"},
        "difference": "target mismatch: expected 'show_error', got 'clear_form'",
        "code_location": "Login.tsx:95",
        "suggested_fix": "Change clear_form() call to show_error() or add show_error before clear_form"
      }
    ],
    "cannot_verify": [
      {
        "constraint_id": "C3",
        "reason": "No corresponding code found for constraint",
        "original": {"kind": "timeout", "value": "30s"}
      }
    ]
  },
  "summary": {
    "total": 5,
    "conforming": 3,
    "deviations": 1,
    "cannot_verify": 1
  }
}
```

### auto-fixer

**Purpose**: Automatically fix deviations between design and implementation.

The current reverse-verification workflow uses the **merged deviation report from the `cross-comparator` stage** as the auto-fixer input. The single `design-comparator` shape above remains the base output schema for one comparator lens; the parent merges multiple comparator results before entering auto-fix.

**Input**:
```json
{
  "deviations": [ /* from merged cross-comparator output */ ],
  "code_path": "/path/to/repo",
  "previous_attempts": [
    {"strategy": "direct_replace", "result": "increased_deviations"}
  ]
}
```

**Output**:
```json
{
  "fix_result": {
    "success": true,
    "fixes_applied": [
      {
        "deviation_id": "D2",
        "strategy": "replace_function_call",
        "changes": [
          {
            "file": "Login.tsx",
            "line": 95,
            "old": "clear_form()",
            "new": "show_error()"
          }
        ]
      }
    ],
    "strategies_tried": ["direct_replace"],
    "strategies_remaining": []
  },
  "summary": {
    "deviations_fixed": 1,
    "deviations_remaining": 0
  }
}
```

### cross-comparator

**Purpose**: Multiple independent comparators cross-validate the design-to-code comparison. Each comparator receives the same original constraints and inferred designs but applies a different analytical lens. Results are merged per the cross-review merge rules in `../../using-orbit/references/cross-review.md`.

**Dispatch**: N comparators (default N=3 per `CROSS_REVIEW_COUNT` for this pipeline stage) are dispatched concurrently. Each receives the full constraint set and inferred design set.

**Review lenses for reverse verification**:

| Lens | Focus | Bias |
|------|-------|------|
| `strict-match` | Exact structural conformance | Flags any deviation; strictest interpretation |
| `semantic-equivalence` | Behavioral equivalence, not structural identity | Allows implementation variants that achieve the same behavior |
| `risk-prioritized` | Security, data integrity, state correctness | Flags only deviations with user-visible or security impact |

**Input**:
```json
{
  "original_constraints": { /* from design-constraint-extractor */ },
  "inferred_designs": { /* from reverse-design-inferrer */ },
  "lens": "strict-match"
}
```

**Output**: Same shape as design-comparator output (deviation_report with conforming, deviations, cannot_verify, summary). Each comparator's output is independently produced.

**Merge**: After all comparators complete, the parent merges deviation reports following the cross-review merge rules:

1. Deviations found by ≥ 2 comparators → `CONFIRMED`, enter auto-fix loop.
2. Deviations found by only 1 comparator → `UNIQUE`, flagged for manual review in the verification report but still enter auto-fix at lower priority.
3. Comparators directly contradict (one reports match, another reports deviation for the same constraint) → `CONFLICT`, surfaced to user.

The merged deviation count is the count of unique `CONFIRMED` + `UNIQUE` deviations after deduplication.

### fix-verifier

**Purpose**: After auto-fix applies changes, adversarially verify that each fix: (i) resolved the target deviation, (ii) did not introduce new deviations, and (iii) did not break other conforming constraints. This is the re-review phase applied to reverse verification fixes.

**Input**:
```json
{
  "fixes_applied": [ /* from auto-fixer */ ],
  "original_constraints": { /* full constraint set */ },
  "previous_deviation_report": { /* pre-fix deviation report */ },
  "code_path": "/path/to/repo",
  "changed_files": ["src/components/Login.tsx"]
}
```

**Output**:
```json
{
  "fix_verification": {
    "verified_fixes": [
      {
        "fix_id": "F1",
        "deviation_id": "D2",
        "status": "RESOLVED",
        "new_deviations_introduced": 0,
        "broken_constraints": []
      }
    ],
    "regressions": [
      {
        "fix_id": "F2",
        "deviation_id": "D3",
        "status": "REGRESSION",
        "broken_constraint": "C4",
        "description": "Fix for D3 broke previously conforming constraint C4"
      }
    ],
    "unresolved": [
      {
        "fix_id": "F3",
        "deviation_id": "D5",
        "status": "UNRESOLVED",
        "reason": "Fix applied but deviation still present"
      }
    ]
  },
  "summary": {
    "fixes_verified": 3,
    "resolved": 1,
    "regressions": 1,
    "unresolved": 1
  }
}
```

**Integration**: The fix-verifier runs after each auto-fix iteration. If regressions are detected, the parent rolls back the offending fix and marks that strategy as `regression` (in addition to the existing `increased_deviations` check). If a fix is `UNRESOLVED`, the deviation remains in the deviation list for the next iteration.

## Fix Strategies

Strategies are tried in order, skipping those that failed in previous iterations:

1. **direct_replace**: Replace incorrect code directly with correct implementation
2. **add_missing_step**: Insert missing step in sequence
3. **reorder_steps**: Reorder steps to match design sequence
4. **add_branch**: Add missing branch/condition
5. **fix_condition**: Correct branch condition logic
6. **add_validation**: Add missing validation/constraint
7. **refactor_structure**: Restructure code to match design pattern

## Convergence Detection (with Cross-Review and Re-Review)

```
iteration = 0
prev_deviation_count = infinity
no_progress_rounds = 0

# Phase A: Cross-Review — dispatch N comparators with different lenses
comparator_results = dispatch_comparators(
    lenses=["strict-match", "semantic-equivalence", "risk-prioritized"],
    original_constraints=original,
    inferred_designs=inferred
)
merged_deviations = cross_review_merge(comparator_results)

while True:
    current_deviation_count = len(merged_deviations)

    if current_deviation_count == 0:
        return SUCCESS

    if current_deviation_count < prev_deviation_count:
        no_progress_rounds = 0
    else:
        no_progress_rounds += 1
        if no_progress_rounds >= MAX_NO_PROGRESS_ROUNDS:
            return ESCALATE

    prev_deviation_count = current_deviation_count
    fix_result = auto_fix(merged_deviations)

    # Re-Review: verify each fix with fix-verifier subagent
    fix_verification = dispatch_fix_verifier(
        fixes_applied=fix_result.fixes_applied,
        original_constraints=original,
        previous_deviations=merged_deviations,
        code_path=repo_path,
        changed_files=fix_result.changed_files
    )

    # Handle regressions
    if fix_verification.regressions:
        for regression in fix_verification.regressions:
            rollback(regression.fix_id)
            mark_strategy_failed(fix_result.strategy, reason="regression")

    # Handle unresolved
    if fix_verification.unresolved:
        merged_deviations = fix_verification.unresolved  # carry forward

    # Handle increased deviations from fix-verifier
    if fix_result.increased_deviations:
        rollback()
        mark_strategy_failed(fix_result.strategy)
```

## Report Persistence

Detailed verification report is saved to:

```
~/.config/change-implementation/issues/<issue-key>/repos/<repo-key>/verification-report.md
```

Report structure:

```markdown
# Reverse Verification Report

## Summary

| Design | Type | Conforming | Deviations | Status |
|--------|------|------------|------------|--------|
| D1 | flowchart | 3 | 1 | ❌ |
| D2 | api_spec | 4 | 0 | ✅ |

## Iteration History

| Round | Deviations | Action | Result |
|-------|------------|--------|--------|
| 1 | 2 | auto-fix | Fixed 1 |
| 2 | 1 | auto-fix | Fixed 1 |
| 3 | 0 | verify | ✅ Pass |

## Detailed Results

### D1: User Login Flow (flowchart)

#### Constraint C1: Step Sequence
- **Original**: input → validate → call_api → handle_result
- **Inferred**: input → validate → call_api → handle_result
- **Status**: ✅ Match

#### Constraint C2: Failure Branch
- **Original**: failure → show_error
- **Inferred**: failure → clear_form
- **Status**: ❌ Mismatch
- **Location**: Login.tsx:95
- **Fix Applied**: Replaced clear_form() with show_error()
```

## Main Context Retention

Main context retains only:

```markdown
## Reverse Verification Status

### Cross-Review
| Comparator Lens | Deviations Found |
|-----------------|-----------------|
| strict-match | 3 |
| semantic-equivalence | 1 |
| risk-prioritized | 2 |

Merged: 2 CONFIRMED, 1 UNIQUE, 0 CONFLICT

### Fix Iterations
| Round | Deviations | Fix Result | Fix Verify |
|-------|------------|------------|------------|
| 1 | 3 | auto-fix (direct_replace) | 1 resolved, 0 regressions |
| 2 | 2 | auto-fix (add_branch) | 1 resolved, 0 regressions |
| 3 | 1 | auto-fix (fix_condition) | 1 resolved, 0 regressions |

### Final
| Design | Status | Deviations |
|--------|--------|------------|
| D1 flowchart | ✅ | 0 |
| D2 api_spec | ✅ | 0 |

Iterations: 3
Result: ✅ Pass
```

Full report available at: `verification-report.md`
