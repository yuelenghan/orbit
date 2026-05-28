import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";

const FALLBACK_EXCLUDE_SEGMENTS = new Set([
  ".git",
  "node_modules",
  "dist",
  "build",
  "out",
  "coverage",
  "__pycache__",
  ".idea",
  ".vscode",
]);

function readIgnoreLines(repoRoot) {
  const ignorePaths = [
    join(repoRoot, ".understand-anything", ".understandignore"),
    join(repoRoot, ".understandignore"),
  ];
  return ignorePaths
    .filter((filePath) => existsSync(filePath))
    .flatMap((filePath) =>
      readFileSync(filePath, "utf8")
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("#")),
    );
}

function globToRegExp(pattern) {
  const escaped = pattern.replace(/[|\\{}()[\]^$+?.]/g, "\\$&");
  return new RegExp(`^${escaped.replace(/\*/g, "[^/]*")}$`);
}

function normalizePath(filePath) {
  try {
    return realpathSync(filePath);
  } catch {
    return resolve(filePath);
  }
}

function shouldIgnoreRelativePath(relativePath, extraRules) {
  const normalized = relativePath.replace(/\\/g, "/");
  const segments = normalized.split("/");
  if (segments.some((segment) => FALLBACK_EXCLUDE_SEGMENTS.has(segment))) {
    return true;
  }

  for (const rule of extraRules) {
    const cleanRule = rule.replace(/\/$/, "");
    if (rule.endsWith("/") && normalized.startsWith(cleanRule + "/")) {
      return true;
    }
    if (cleanRule.includes("*")) {
      const matcher = globToRegExp(cleanRule);
      if (
        (cleanRule.includes("/") && matcher.test(normalized)) ||
        (!cleanRule.includes("/") && (matcher.test(normalized) || segments.some((segment) => matcher.test(segment))))
      ) {
        return true;
      }
    }
    if (normalized === cleanRule || normalized.endsWith("/" + cleanRule)) {
      return true;
    }
  }

  return false;
}

function walkFiles(repoRoot, currentDir, extraRules, results) {
  for (const entry of readdirSync(currentDir)) {
    const fullPath = join(currentDir, entry);
    const relPath = relative(repoRoot, fullPath).replace(/\\/g, "/");
    if (shouldIgnoreRelativePath(relPath, extraRules)) {
      continue;
    }
    const stat = lstatSync(fullPath);
    if (stat.isSymbolicLink()) {
      continue;
    }
    if (stat.isDirectory()) {
      walkFiles(repoRoot, fullPath, extraRules, results);
      continue;
    }
    results.push(relPath);
  }
}

function isSymlinkEntry(repoRoot, relativePath) {
  try {
    return lstatSync(join(repoRoot, relativePath)).isSymbolicLink();
  } catch {
    return false;
  }
}

export function listRepoFiles(repoRoot) {
  const extraRules = readIgnoreLines(repoRoot);
  const gitResult = spawnSync(
    "git",
    ["-C", repoRoot, "ls-files", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8" },
  );

  if (gitResult.status === 0) {
    return gitResult.stdout
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .filter((relativePath) => existsSync(join(repoRoot, relativePath)))
      .filter((relativePath) => !shouldIgnoreRelativePath(relativePath, extraRules))
      .filter((relativePath) => !isSymlinkEntry(repoRoot, relativePath));
  }

  const results = [];
  walkFiles(repoRoot, repoRoot, extraRules, results);
  return results.sort();
}

export function readRepoFile(repoRoot, relativePath) {
  const normalizedRoot = normalizePath(repoRoot);
  const candidatePath = normalizePath(resolve(normalizedRoot, relativePath));
  if (candidatePath !== normalizedRoot && !candidatePath.startsWith(normalizedRoot + sep)) {
    throw new Error(`Path "${relativePath}" resolves outside the repo root`);
  }
  return readFileSync(candidatePath, "utf8");
}

export function getGitCommit(repoRoot) {
  const result = spawnSync("git", ["-C", repoRoot, "rev-parse", "HEAD"], { encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : "NO_GIT_COMMIT";
}

export function getDefaultBranch(repoRoot) {
  const remoteHead = spawnSync(
    "git",
    ["-C", repoRoot, "symbolic-ref", "refs/remotes/origin/HEAD"],
    { encoding: "utf8" },
  );
  if (remoteHead.status === 0) {
    const value = remoteHead.stdout.trim();
    const prefix = "refs/remotes/origin/";
    return value.startsWith(prefix) ? value.slice(prefix.length) || "HEAD" : value;
  }

  const localBranches = spawnSync("git", ["-C", repoRoot, "branch", "--format=%(refname:short)"], {
    encoding: "utf8",
  });
  if (localBranches.status === 0) {
    const branches = new Set(
      localBranches.stdout.split("\n").map((line) => line.trim()).filter(Boolean),
    );
    if (branches.has("main")) {
      return "main";
    }
    if (branches.has("master")) {
      return "master";
    }
  }
  return "UNKNOWN";
}

export function resolveChangedFiles(repoRoot, baseRef) {
  if (!baseRef) {
    return [];
  }
  if (baseRef.startsWith("-")) {
    throw new Error(`Invalid baseRef "${baseRef}": option-like values are not allowed`);
  }
  const result = spawnSync(
    "git",
    ["-C", repoRoot, "diff", "--name-only", baseRef],
    { encoding: "utf8" },
  );
  if (result.status !== 0) {
    const reason = result.stderr.trim() || `git diff failed for baseRef "${baseRef}"`;
    throw new Error(`Failed to resolve changed files for baseRef "${baseRef}": ${reason}`);
  }
  const untracked = spawnSync(
    "git",
    ["-C", repoRoot, "ls-files", "--others", "--exclude-standard"],
    { encoding: "utf8" },
  );
  if (untracked.status !== 0) {
    const reason = untracked.stderr.trim() || "git ls-files failed for untracked files";
    throw new Error(`Failed to resolve changed files for baseRef "${baseRef}": ${reason}`);
  }

  const changed = new Set();
  for (const output of [result, untracked]) {
    for (const line of output.stdout.split("\n").map((entry) => entry.trim()).filter(Boolean)) {
      changed.add(line);
    }
  }

  return [...changed].sort();
}
