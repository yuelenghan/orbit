# Usage guidance

## Scope guard

- Analyze only the local repository passed as `REPO_ROOT`.
- Keep the understanding cache local-first under `~/.config/repo-understanding/`.
- Treat structure as source of truth and semantic annotations as cache.
- Exclude dashboard, graph UI, tours, and browser-only flows from `v1`.

## Refresh modes

- `full`: enumerate files, rebuild structure, recompute fingerprints, invalidate stale semantic entries
- `incremental`: re-read only files changed since the last indexed commit when `git diff` can determine them
- `semantic-only`: merge an externally generated annotation payload into `semantic-cache.json` without rebuilding structure

## Semantic annotation contract

Each semantic annotation entry must include:

- `node_id`
- `source_commit`
- `generated_at`
- `agent`
- `confidence`
- at least one of `summary`, `keywords`, `responsibilities`, `risk_hints`, `test_hints`, `story_alignment_terms`

If any of these fields are missing, reject the entry instead of writing partial cache state.

## Search rules

- Rank by `name`, `keywords`, `summary`, `responsibilities`, and `story_alignment_terms`.
- Search must keep file-system facts visible in the output.
- An empty query returns no hits.

## Explain rules

- Accept file paths and `path:symbol` selectors.
- Return the target node, contained child nodes, one-hop related nodes, layer, related tests, and config or pipeline surfaces when present.
- If a target is missing from the cache, tell the caller to run `refresh` again instead of guessing.

## Diff-impact rules

- Prefer `git diff --name-only <base>` when `BASE_REF` is provided so local working-tree changes are included.
- Map changed files to file nodes first, then include contained symbol nodes and one-hop neighbors.
- Surface related tests, config files, scripts, and pipeline assets in the risk summary.

## Local cache layout

```text
~/.config/repo-understanding/
  repos/
    <repo-fingerprint>/
      manifest.json
      structure-index.json
      semantic-cache.json
      diff-cache/
      snapshots/
      logs/
```

## Failure handling

- If `REPO_ROOT` is not a git repo, fall back to recursive local walking and say so in `manifest.json`.
- If a cache file is missing or malformed, rebuild that file from repository facts instead of preserving broken state.
- If semantic cache is stale for a node, drop that annotation and keep the structural node.
