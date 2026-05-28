import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

function resolveLocalStateRoot() {
  const configuredRoot = process.env.DEVOPS_REPO_UNDERSTANDING_HOME?.trim();
  if (configuredRoot) {
    return configuredRoot;
  }

  const configRoot = join(homedir(), ".config");
  const localStateRoot = join(configRoot, "repo-understanding");
  const legacyStateRoot = join(configRoot, "devops-understand");

  if (existsSync(localStateRoot)) {
    return localStateRoot;
  }
  if (existsSync(legacyStateRoot)) {
    mkdirSync(dirname(localStateRoot), { recursive: true });
    renameSync(legacyStateRoot, localStateRoot);
    return localStateRoot;
  }
  return localStateRoot;
}

export const LOCAL_STATE_ROOT = resolveLocalStateRoot();

export function repoFingerprint(repoRoot) {
  let normalizedRoot;
  try {
    normalizedRoot = realpathSync(repoRoot);
  } catch {
    normalizedRoot = resolve(repoRoot);
  }
  return createHash("sha256").update(normalizedRoot).digest("hex").slice(0, 16);
}

export function repoCachePaths(repoRoot) {
  const repoId = repoFingerprint(repoRoot);
  const repoRootPath = join(LOCAL_STATE_ROOT, "repos", repoId);
  return {
    repoId,
    root: repoRootPath,
    manifest: join(repoRootPath, "manifest.json"),
    structureIndex: join(repoRootPath, "structure-index.json"),
    semanticCache: join(repoRootPath, "semantic-cache.json"),
    diffCache: join(repoRootPath, "diff-cache"),
    snapshots: join(repoRootPath, "snapshots"),
    logs: join(repoRootPath, "logs"),
  };
}

export function ensureRepoCache(repoRoot) {
  const paths = repoCachePaths(repoRoot);
  for (const dir of [paths.root, paths.diffCache, paths.snapshots, paths.logs]) {
    mkdirSync(dir, { recursive: true });
  }
  return paths;
}

export function readJsonIfExists(filePath, fallback) {
  if (!existsSync(filePath)) {
    return fallback;
  }
  try {
    return JSON.parse(readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

export function writeJson(filePath, data) {
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}
