#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { buildStructureIndex, mergeSemanticAnnotations } from "./lib/structure-index.mjs";
import { diffImpact, explainTarget, searchRepository } from "./lib/query-actions.mjs";

function fail(action, message, code = "USAGE") {
  const payload = {
    ok: false,
    action,
    error: {
      code,
      message,
    },
  };
  process.stdout.write(JSON.stringify(payload) + "\n");
  process.exit(1);
}

function ok(action, result) {
  process.stdout.write(JSON.stringify({ ok: true, action, result }) + "\n");
}

function parseArgs(argv) {
  const positionals = [];
  const flags = {};

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) {
      positionals.push(arg);
      continue;
    }
    const flagName = arg.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      flags[flagName] = true;
      continue;
    }
    if (flagName === "changed-file") {
      const existing = Array.isArray(flags[flagName]) ? flags[flagName] : [];
      existing.push(next);
      flags[flagName] = existing;
    } else {
      flags[flagName] = next;
    }
    index += 1;
  }

  return { positionals, flags };
}

async function main() {
  const { positionals, flags } = parseArgs(process.argv.slice(2));
  const [action, repoRoot] = positionals;

  if (!action) {
    fail("unknown", "Missing action. Use refresh, search, explain, or diff-impact.");
  }
  if (!repoRoot) {
    fail(action, "Missing repo root.");
  }

  try {
    if (action === "refresh") {
      const mode = flags.mode ?? "full";
      if (mode === "semantic-only") {
        if (typeof flags["annotations-file"] !== "string" || !flags["annotations-file"]) {
          fail(action, "--annotations-file is required for --mode semantic-only");
        }
        const payload = JSON.parse(readFileSync(flags["annotations-file"], "utf8"));
        ok(action, mergeSemanticAnnotations(repoRoot, payload));
        return;
      }
      const flaggedChangedFiles = Array.isArray(flags["changed-file"])
        ? flags["changed-file"]
        : typeof flags["changed-file"] === "string"
          ? [flags["changed-file"]]
          : [];
      ok(action, buildStructureIndex(repoRoot, {
        mode,
        changedFiles: [...flaggedChangedFiles, ...positionals.slice(2)],
      }));
      return;
    }

    if (action === "search") {
      const query = positionals.slice(2).join(" ").trim();
      if (!query) {
        fail(action, "Missing query text.");
      }
      ok(action, searchRepository(repoRoot, query, {
        limit: Number.parseInt(flags.limit, 10) || undefined,
      }));
      return;
    }

    if (action === "explain") {
      const target = positionals.slice(2).join(" ").trim();
      if (!target) {
        fail(action, "Missing explain target.");
      }
      ok(action, explainTarget(repoRoot, target));
      return;
    }

    if (action === "diff-impact") {
      const flaggedChangedFiles = Array.isArray(flags["changed-file"])
        ? flags["changed-file"]
        : typeof flags["changed-file"] === "string"
          ? [flags["changed-file"]]
          : [];
      ok(action, diffImpact(repoRoot, {
        baseRef: typeof flags["base-ref"] === "string" ? flags["base-ref"] : undefined,
        changedFiles: [...flaggedChangedFiles, ...positionals.slice(2)],
      }));
      return;
    }

    fail(action, `Unknown action "${action}".`, "UNKNOWN_ACTION");
  } catch (error) {
    const payload = {
      ok: false,
      action,
      error: {
        code: error?.code ?? "RUNTIME_ERROR",
        message: error instanceof Error ? error.message : String(error),
      },
    };
    process.stdout.write(JSON.stringify(payload) + "\n");
    process.exit(1);
  }
}

await main();
