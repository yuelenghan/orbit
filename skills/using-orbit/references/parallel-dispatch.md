# Parallel Worker Dispatch

This reference defines the shared dispatch vocabulary, fallback rules, and platform mapping used by scenario skills that support optional parallel worker dispatch. Read this file together with `safety-rules.md`.
Treat it as shared execution guidance: scenario `SKILL.md` files should name only their skill-specific work units, caps, and exceptions instead of re-explaining the generic dispatch model.

## Core Principles

1. **Dispatch is an optional throughput optimization, never a precondition.** A skill step that can dispatch workers must always keep an inline sequential fallback. If worker dispatch is unavailable on the current platform, continue sequentially with the same step semantics — do not stop for orchestration reasons alone.

2. **Each worker owns one independent work unit.** Workers must not share mutable state, edit the same files, or depend on partial results from another in-flight worker. The parent orchestrator is responsible for decomposing work into independent units, dispatching them, collecting results, and merging.

3. **Worker scope is bounded.** A worker receives exactly the context it needs for its assigned work unit — issue keys, file paths, repo coordinates — and must not widen its scope beyond that unit. If a worker discovers that its work requires a cross-unit dependency, it signals back to the parent instead of reaching into another worker's domain.

4. **Concurrency is bounded.** Every skill that supports dispatch defines a `MAX_CONCURRENT_*` parameter with a conservative default. The parent must not exceed that ceiling in a single batch.

## Parameter Conventions

These are the canonical definitions for dispatch-related parameters. Scenario SKILL.md files reference these definitions instead of re-defining the parameters in their own input tables.

| Parameter | Required | Description | Default |
|-----------|----------|-------------|---------|
| `SUBAGENT_MODE` | No | `off` — process all work units inline in the parent flow. `auto` — attempt parallel worker dispatch when the platform supports it and the work-unit count exceeds 1. | `auto` |
| `MAX_CONCURRENT_<UNIT>` | No | Maximum parallel workers for a given work-unit type. Replace `<UNIT>` with the skill-specific unit name (e.g., `REPOS`, `ISSUES`, `STORIES`, `BUGS`, `COMMITS`, `FINDINGS`). Each skill documents its own unit name and default. | (skill-specific) |

Known unit names across this skill pack: `REPOS` (change-implementation, gate-remediation, release-orchestration, deployment-verification, delivery-metrics), `ISSUES` (delivery-metrics), `STORIES` (sprint-kickoff), `BUGS` (knowledge-capture), `COMMITS` (knowledge-capture, incident-response), `FINDINGS` (reserved for future use).

## Dispatch Vocabulary

Scenario skills use these abstract terms. Each host platform maps them to its native dispatch mechanism.

| Term | Meaning |
|------|---------|
| **work unit** | One independent, self-contained task — a single security finding, one Jira Story, one repository, one analysis dimension. |
| **batch** | A group of work units dispatched concurrently, sized ≤ the skill's `MAX_CONCURRENT_*` cap. |
| **worker** | An isolated execution context that processes exactly one work unit. |
| **parent / orchestrator** | The main skill flow that decomposes work, dispatches batches, collects results, merges findings, and handles the inline fallback. |
| **dispatch** | Hand a work unit to a worker for independent processing. |
| **collect** | Gather completed worker results before merging or proceeding to the next batch. |
| **inline fallback** | Process a work unit sequentially inside the parent flow when dispatch is unavailable or `SUBAGENT_MODE=off`. |

## Platform Mapping

When a skill instruction says "dispatch a worker", each platform resolves it as follows:

| Skill instruction | Claude Code | Codex | Copilot CLI |
|---|---|---|---|
| Dispatch one worker | `Agent` tool | `spawn_agent` | `task` with `agent_type` |
| Dispatch N workers in parallel | Issue N `Agent` calls concurrently | Issue N `spawn_agent` calls concurrently | Issue N `task` calls concurrently |
| Collect worker results | Agent return value (final text or structured output) | `wait_agent` | `read_agent` |
| Worker dispatch is unavailable | `Agent` tool absent or error | `spawn_agent` absent or `multi_agent` not enabled | `task` tool absent or error |

Codex requires `multi_agent = true` in `~/.codex/config.toml` for `spawn_agent` / `wait_agent` / `close_agent`. If that feature flag is off, treat dispatch as unavailable and fall back to inline.

## Fallback Rules

Apply these rules in order at each dispatch point:

1. **`SUBAGENT_MODE=off`** → process all work units sequentially inline. The rest of the skill step semantics are identical.
2. **Platform does not support dispatch** → same as `SUBAGENT_MODE=off`.
3. **Only 1 work unit** → process it inline; dispatching adds overhead with no parallelism benefit.
4. **Worker failure** → the failed work unit is recorded with its error. Remaining workers in the batch continue. After the batch completes, the parent reports which units failed and offers the user the option to retry failed units inline.

The inline fallback path must produce the same output structure as the dispatch path so that downstream steps consume a uniform result regardless of which path was taken.

## Worker Prompt Structure

When dispatching a worker, the parent constructs a self-contained prompt. The worker must not rely on the parent's session context or conversation history.

A worker prompt needs three things: **what to process** (the work unit), **how to process it** (the inline step instructions), and **what to return** (the output shape). Keep it minimal — the worker follows the same inline steps the parent would, so the prompt is a task assignment, not a tutorial.

```
Process one <work-unit-type> for <skill-name>.

Work unit: <specific details — issue key, file path, finding id, repo coordinates>

Steps:
<inline steps — the same operations the parent would perform sequentially>

Context (pre-fetched, do not re-query):
<CLI outputs, file contents, business context the worker needs>

Return: <output structure — JSON shape, markdown format, or finding list>

Boundary: Stay within this work unit. Report cross-unit dependencies; do not expand scope.
```

The parent supplies every fact the worker needs inline. The worker should never re-query data the parent already fetched, except when the skill step explicitly requires repo-local or provider-local reads that cannot be pre-fetched.
