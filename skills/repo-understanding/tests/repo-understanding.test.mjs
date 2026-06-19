import test from "node:test";
import assert from "node:assert/strict";
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdtempSync,
  mkdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cacheHome = mkdtempSync(join(tmpdir(), "repo-understanding-cache-home-"));
process.env.DEVOPS_REPO_UNDERSTANDING_HOME = cacheHome;

const { repoCachePaths, ensureRepoCache, repoFingerprint } = await import("../scripts/lib/cache-paths.mjs");
const { listRepoFiles, readRepoFile, getGitCommit, getDefaultBranch, resolveChangedFiles } = await import("../scripts/lib/file-inventory.mjs");

const fixtureRoot = fileURLToPath(new URL("./fixtures/sample-repo", import.meta.url));
const cachePathsModuleUrl = new URL("../scripts/lib/cache-paths.mjs", import.meta.url).href;

function runGit(repoRoot, args) {
  const result = spawnSync("git", ["-C", repoRoot, ...args], { encoding: "utf8" });
  assert.equal(
    result.status,
    0,
    result.stderr.trim() || result.stdout.trim() || `git ${args.join(" ")} failed`,
  );
  return result;
}

function prepareFixtureRepo({ initializeGit = true } = {}) {
  const tempParent = mkdtempSync(join(tmpdir(), "repo-understanding-"));
  const tempRoot = join(tempParent, "repo");
  cpSync(fixtureRoot, tempRoot, { recursive: true });

  if (initializeGit) {
    runGit(tempRoot, ["init"]);
    runGit(tempRoot, ["symbolic-ref", "HEAD", "refs/heads/master"]);
    runGit(tempRoot, ["config", "user.name", "Codex Test"]);
    runGit(tempRoot, ["config", "user.email", "codex@example.com"]);
    runGit(tempRoot, ["add", "."]);
    runGit(tempRoot, ["commit", "-m", "fixture"]);
  }

  return tempRoot;
}

function prepareTempRepo() {
  const tempRoot = mkdtempSync(join(tmpdir(), "repo-understanding-custom-"));
  mkdirSync(join(tempRoot, "src"), { recursive: true });
  return tempRoot;
}

function spawnNode(script, { envOverrides = {}, unsetEnv = [] } = {}) {
  const env = { ...process.env, ...envOverrides };
  for (const key of unsetEnv) {
    delete env[key];
  }
  const result = spawnSync("node", ["--input-type=module", "-e", script], {
    encoding: "utf8",
    env,
  });
  assert.equal(
    result.status,
    0,
    result.stderr.trim() || result.stdout.trim() || "node child process failed",
  );
  return result;
}

function inspectCachePathsInSubprocess(repoRoot, { envOverrides = {}, unsetEnv = [] } = {}) {
  const script = `
    import { ensureRepoCache, repoCachePaths, LOCAL_STATE_ROOT } from ${JSON.stringify(cachePathsModuleUrl)};
    const repoRoot = ${JSON.stringify(repoRoot)};
    const before = repoCachePaths(repoRoot);
    const after = ensureRepoCache(repoRoot);
    process.stdout.write(JSON.stringify({ localStateRoot: LOCAL_STATE_ROOT, before, after }));
  `;
  const result = spawnNode(script, { envOverrides, unsetEnv });
  return JSON.parse(result.stdout);
}

function findLayer(structureIndex, name) {
  return structureIndex.layers.find((layer) => layer.name === name) ?? null;
}

function hasEdge(structureIndex, source, target, kind) {
  return structureIndex.edges.some((edge) =>
    edge.source === source &&
    edge.target === target &&
    edge.kind === kind,
  );
}

test("prepareFixtureRepo initializes fixtures on master", () => {
  const repoRoot = prepareFixtureRepo();
  const headRef = spawnSync("git", ["-C", repoRoot, "symbolic-ref", "--short", "HEAD"], {
    encoding: "utf8",
  });

  assert.equal(headRef.status, 0, headRef.stderr.trim() || headRef.stdout.trim());
  assert.equal(headRef.stdout.trim(), "master");
});

test("ensureRepoCache uses the test-local state root and creates expected directories", () => {
  const repoRoot = prepareFixtureRepo();
  const paths = ensureRepoCache(repoRoot);
  assert.equal(paths.repoId.length, 16);
  assert.equal(repoCachePaths(repoRoot).root, paths.root);
  assert.ok(paths.root.startsWith(cacheHome));
  assert.ok(existsSync(paths.root));
  assert.ok(existsSync(paths.diffCache));
  assert.ok(existsSync(paths.snapshots));
  assert.ok(existsSync(paths.logs));
});

test("ensureRepoCache migrates the old default cache root when the new default root is absent", () => {
  const repoRoot = prepareFixtureRepo();
  const tempHome = mkdtempSync(join(tmpdir(), "repo-understanding-home-"));
  const oldRoot = join(tempHome, ".config", "devops-understand");
  const migratedFile = join(oldRoot, "repos", "legacy-repo", "manifest.json");
  mkdirSync(join(oldRoot, "repos", "legacy-repo"), { recursive: true });
  writeFileSync(migratedFile, '{"legacy":true}\n', "utf8");

  const payload = inspectCachePathsInSubprocess(repoRoot, {
    envOverrides: { HOME: tempHome },
    unsetEnv: ["DEVOPS_REPO_UNDERSTANDING_HOME"],
  });

  const newRoot = join(tempHome, ".config", "repo-understanding");
  assert.equal(payload.localStateRoot, newRoot);
  assert.ok(existsSync(join(newRoot, "repos", "legacy-repo", "manifest.json")));
  assert.ok(!existsSync(oldRoot));
});

test("ensureRepoCache prefers the new default root and does not merge the old default root", () => {
  const repoRoot = prepareFixtureRepo();
  const tempHome = mkdtempSync(join(tmpdir(), "repo-understanding-home-"));
  const newRoot = join(tempHome, ".config", "repo-understanding");
  const oldRoot = join(tempHome, ".config", "devops-understand");
  mkdirSync(newRoot, { recursive: true });
  mkdirSync(oldRoot, { recursive: true });
  writeFileSync(join(newRoot, "new-only.txt"), "new\n", "utf8");
  writeFileSync(join(oldRoot, "old-only.txt"), "old\n", "utf8");

  const payload = inspectCachePathsInSubprocess(repoRoot, {
    envOverrides: { HOME: tempHome },
    unsetEnv: ["DEVOPS_REPO_UNDERSTANDING_HOME"],
  });

  assert.equal(payload.localStateRoot, newRoot);
  assert.ok(existsSync(join(newRoot, "new-only.txt")));
  assert.ok(existsSync(join(oldRoot, "old-only.txt")));
  assert.ok(!existsSync(join(newRoot, "old-only.txt")));
});

test("ensureRepoCache honors DEVOPS_REPO_UNDERSTANDING_HOME over default-root migration", () => {
  const repoRoot = prepareFixtureRepo();
  const tempHome = mkdtempSync(join(tmpdir(), "repo-understanding-home-"));
  const customRoot = join(tempHome, "custom-repo-understanding");
  const oldRoot = join(tempHome, ".config", "devops-understand");
  mkdirSync(oldRoot, { recursive: true });
  writeFileSync(join(oldRoot, "legacy.txt"), "legacy\n", "utf8");

  const payload = inspectCachePathsInSubprocess(repoRoot, {
    envOverrides: {
      HOME: tempHome,
      DEVOPS_REPO_UNDERSTANDING_HOME: customRoot,
    },
  });

  assert.equal(payload.localStateRoot, customRoot);
  assert.ok(existsSync(customRoot));
  assert.ok(existsSync(join(oldRoot, "legacy.txt")));
  assert.ok(!existsSync(join(tempHome, ".config", "repo-understanding")));
});

test("repoFingerprint normalizes repo root aliases before hashing", () => {
  const repoRoot = prepareFixtureRepo();
  const aliasRoot = join(dirname(repoRoot), "repo-link");
  symlinkSync(repoRoot, aliasRoot);
  assert.equal(repoFingerprint(repoRoot), repoFingerprint(aliasRoot));
});

test("listRepoFiles prefers git-aware enumeration", () => {
  const repoRoot = prepareFixtureRepo();
  const files = listRepoFiles(repoRoot);
  assert.ok(files.includes("src/auth/controller.ts"));
  assert.ok(files.includes("src/config/app.yml"));
  assert.ok(files.includes("Jenkinsfile"));
});

test("listRepoFiles applies .understandignore rules to git-backed enumeration", () => {
  const repoRoot = prepareFixtureRepo();
  writeFileSync(join(repoRoot, ".understandignore"), "*.tmp\n", "utf8");
  writeFileSync(join(repoRoot, "src/auth/debug.tmp"), "temporary\n", "utf8");

  const files = listRepoFiles(repoRoot);
  assert.ok(files.includes("src/auth/controller.ts"));
  assert.ok(!files.includes("src/auth/debug.tmp"));
});

test("listRepoFiles keeps nested matches visible for path-qualified wildcard rules", () => {
  const repoRoot = prepareFixtureRepo();
  writeFileSync(join(repoRoot, ".understandignore"), "src/*.tmp\n", "utf8");
  writeFileSync(join(repoRoot, "src", "top.tmp"), "temporary\n", "utf8");
  writeFileSync(join(repoRoot, "src", "auth", "debug.tmp"), "temporary\n", "utf8");

  const files = listRepoFiles(repoRoot);
  assert.ok(!files.includes("src/top.tmp"));
  assert.ok(files.includes("src/auth/debug.tmp"));
});

test("listRepoFiles fallback respects .understandignore wildcard rules", () => {
  const repoRoot = prepareFixtureRepo({ initializeGit: false });
  mkdirSync(join(repoRoot, "local-cache"), { recursive: true });
  writeFileSync(join(repoRoot, ".understandignore"), "*.tmp\nlocal-cache/\n", "utf8");
  writeFileSync(join(repoRoot, "scratch.tmp"), "temporary\n", "utf8");
  writeFileSync(join(repoRoot, "src/auth/debug.tmp"), "temporary\n", "utf8");
  writeFileSync(join(repoRoot, "local-cache/data.json"), "{}\n", "utf8");

  const files = listRepoFiles(repoRoot);
  assert.ok(files.includes("src/auth/controller.ts"));
  assert.ok(!files.includes("scratch.tmp"));
  assert.ok(!files.includes("src/auth/debug.tmp"));
  assert.ok(!files.includes("local-cache/data.json"));
});

test("listRepoFiles fallback does not follow symlink escapes outside the repo root", () => {
  const repoRoot = prepareFixtureRepo({ initializeGit: false });
  mkdirSync(join(dirname(repoRoot), "outside", "secret"), { recursive: true });
  writeFileSync(join(dirname(repoRoot), "outside", "secret", "data.txt"), "secret\n", "utf8");
  symlinkSync("../outside", join(repoRoot, "link"));

  const files = listRepoFiles(repoRoot);
  assert.ok(files.includes("src/auth/controller.ts"));
  assert.ok(!files.includes("link/secret/data.txt"));
});

test("listRepoFiles hides git-backed symlinks that fall outside read boundaries", () => {
  const repoRoot = prepareFixtureRepo();
  mkdirSync(join(dirname(repoRoot), "outside"), { recursive: true });
  writeFileSync(join(dirname(repoRoot), "outside", "secret.txt"), "secret\n", "utf8");
  symlinkSync("../outside/secret.txt", join(repoRoot, "outside-link.txt"));
  spawnSync("git", ["-C", repoRoot, "add", "outside-link.txt"], { encoding: "utf8" });

  const files = listRepoFiles(repoRoot);
  assert.ok(!files.includes("outside-link.txt"));
  assert.throws(() => readRepoFile(repoRoot, "outside-link.txt"), /outside the repo root/);
});

test("listRepoFiles omits tracked files deleted from the working tree", () => {
  const repoRoot = prepareFixtureRepo();
  rmSync(join(repoRoot, "src", "auth", "service.ts"));

  const files = listRepoFiles(repoRoot);
  assert.ok(!files.includes("src/auth/service.ts"));
  assert.ok(files.includes("src/auth/controller.ts"));
});

test("resolveChangedFiles includes tracked and untracked changes against a base ref", () => {
  const repoRoot = prepareFixtureRepo();
  writeFileSync(join(repoRoot, "src/auth/service.ts"), "export function login() { return true; }\n", "utf8");
  writeFileSync(join(repoRoot, "src/auth/new-helper.ts"), "export const helper = true;\n", "utf8");
  const changed = resolveChangedFiles(repoRoot, "HEAD");
  assert.deepEqual(changed, ["src/auth/new-helper.ts", "src/auth/service.ts"]);
});

test("resolveChangedFiles rejects dash-prefixed baseRef values", () => {
  const repoRoot = prepareFixtureRepo();
  assert.throws(() => resolveChangedFiles(repoRoot, "--cached"), /baseRef/i);
});

test("resolveChangedFiles throws when baseRef is invalid", () => {
  const repoRoot = prepareFixtureRepo();
  writeFileSync(join(repoRoot, "src/auth/service.ts"), "export function login() { return true; }\n", "utf8");
  assert.throws(() => resolveChangedFiles(repoRoot, "does-not-exist"), /does-not-exist/);
});

test("getDefaultBranch prefers local main or master instead of the current branch", () => {
  const repoRoot = prepareFixtureRepo();
  spawnSync("git", ["-C", repoRoot, "checkout", "-b", "feature/login"], { encoding: "utf8" });
  assert.equal(getDefaultBranch(repoRoot), "master");
});

test("getDefaultBranch preserves slash-containing remote default branch names", () => {
  const repoRoot = prepareFixtureRepo();
  spawnSync("git", ["-C", repoRoot, "update-ref", "refs/remotes/origin/release/mainline", "HEAD"], {
    encoding: "utf8",
  });
  spawnSync("git", ["-C", repoRoot, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/release/mainline"], {
    encoding: "utf8",
  });
  assert.equal(getDefaultBranch(repoRoot), "release/mainline");
});

test("getDefaultBranch returns UNKNOWN when no remote or local default branch exists", () => {
  const repoRoot = prepareFixtureRepo();
  spawnSync("git", ["-C", repoRoot, "branch", "-M", "feature/login"], { encoding: "utf8" });
  assert.equal(getDefaultBranch(repoRoot), "UNKNOWN");
});

test("readRepoFile rejects traversal outside the repo root", () => {
  const repoRoot = prepareFixtureRepo({ initializeGit: false });
  writeFileSync(join(dirname(repoRoot), "outside.txt"), "outside\n", "utf8");
  assert.throws(() => readRepoFile(repoRoot, "../outside.txt"), /outside the repo root/);
});

test("getGitCommit returns the committed HEAD hash for git repos", () => {
  const repoRoot = prepareFixtureRepo();
  const expectedHead = spawnSync("git", ["-C", repoRoot, "rev-parse", "HEAD"], { encoding: "utf8" });
  assert.equal(expectedHead.status, 0);
  assert.equal(getGitCommit(repoRoot), expectedHead.stdout.trim());
});

test("getGitCommit returns NO_GIT_COMMIT for non-git repos", () => {
  const repoRoot = prepareFixtureRepo({ initializeGit: false });
  assert.equal(getGitCommit(repoRoot), "NO_GIT_COMMIT");
});

test("buildStructureIndex produces file, function, config, test, pipeline, and script nodes", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareFixtureRepo();
  const result = buildStructureIndex(repoRoot, { mode: "full" });
  const nodeKinds = new Set(result.structureIndex.nodes.map((node) => node.kind));
  assert.ok(nodeKinds.has("file"));
  assert.ok(nodeKinds.has("function"));
  assert.ok(nodeKinds.has("config"));
  assert.ok(nodeKinds.has("test"));
  assert.ok(nodeKinds.has("pipeline"));
  assert.ok(nodeKinds.has("script"));
});

test("buildStructureIndex assigns explicit test nodes to Test Layer and writes cache artifacts", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareFixtureRepo();
  const result = buildStructureIndex(repoRoot, { mode: "full" });
  const paths = repoCachePaths(repoRoot);

  const testLayer = findLayer(result.structureIndex, "Test Layer");
  const serviceLayer = findLayer(result.structureIndex, "Service Layer");
  assert.ok(testLayer);
  assert.ok(testLayer.node_ids.includes("file:tests/auth/service.test.ts"));
  assert.ok(!serviceLayer?.node_ids.includes("file:tests/auth/service.test.ts"));
  assert.equal(
    hasEdge(result.structureIndex, "file:src/auth/service.ts", "file:src/config/app.yml", "configures"),
    true,
  );

  assert.ok(existsSync(paths.manifest));
  assert.ok(existsSync(paths.structureIndex));
  assert.ok(existsSync(paths.semanticCache));
  assert.ok(existsSync(join(paths.snapshots, "fingerprints.json")));
});

test("buildStructureIndex derives configures edges from import facts instead of summary text", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareFixtureRepo();
  writeFileSync(
    join(repoRoot, "src/auth/commented-config-user.ts"),
    [
      "// " + "very long leading comment ".repeat(12).trim(),
      'import config from "../config/app.yml";',
      "",
      "export function useConfig() {",
      "  return config.auth.issuer;",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  const result = buildStructureIndex(repoRoot, { mode: "full" });
  assert.equal(
    hasEdge(
      result.structureIndex,
      "file:src/auth/commented-config-user.ts",
      "file:src/config/app.yml",
      "configures",
    ),
    true,
  );
});

test("buildStructureIndex invalidates semantic entries for structurally changed files", async () => {
  const { buildStructureIndex, loadUnderstandingState } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareFixtureRepo();
  buildStructureIndex(repoRoot, { mode: "full" });

  const paths = repoCachePaths(repoRoot);
  writeFileSync(
    paths.semanticCache,
    JSON.stringify(
      {
        annotations: [
          {
            node_id: "file:src/auth/service.ts",
            path: "src/auth/service.ts",
            source_commit: "fixture",
            generated_at: new Date().toISOString(),
            agent: "test",
            confidence: 0.9,
            summary: "cached summary",
          },
        ],
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );

  writeFileSync(
    join(repoRoot, "src/auth/service.ts"),
    [
      'import config from "../config/app.yml";',
      "",
      "export async function login(username, password) {",
      "  return { username, password, issuer: config.auth.issuer };",
      "}",
      "",
      "export async function refreshToken(token) {",
      "  return { token, refreshed: true };",
      "}",
      "",
      "export async function logout(token) {",
      "  return { token, revoked: true };",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  const result = buildStructureIndex(repoRoot, { mode: "full" });
  assert.ok(result.structurallyChangedFiles.includes("src/auth/service.ts"));

  const state = loadUnderstandingState(repoRoot);
  assert.equal(
    state.semanticCache.annotations.some((entry) => entry.node_id === "file:src/auth/service.ts"),
    false,
  );
});

test("buildStructureIndex invalidates stale semantic entries based on node_id even when path mismatches", async () => {
  const { buildStructureIndex, loadUnderstandingState } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareFixtureRepo();
  buildStructureIndex(repoRoot, { mode: "full" });

  const paths = repoCachePaths(repoRoot);
  writeFileSync(
    paths.semanticCache,
    JSON.stringify(
      {
        annotations: [
          {
            node_id: "function:src/auth/service.ts:login",
            path: "src/auth/controller.ts",
            source_commit: "fixture",
            generated_at: new Date().toISOString(),
            agent: "test",
            confidence: 0.9,
            summary: "stale function summary",
          },
        ],
      },
      null,
      2,
    ) + "\n",
    "utf8",
  );

  writeFileSync(
    join(repoRoot, "src/auth/service.ts"),
    [
      'import config from "../config/app.yml";',
      "",
      "export async function login(username, password) {",
      "  return { username, password, issuer: config.auth.issuer };",
      "}",
      "",
      "export async function refreshToken(token) {",
      "  return { token, refreshed: true };",
      "}",
      "",
      "export async function logout(token) {",
      "  return { token, revoked: true };",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  const result = buildStructureIndex(repoRoot, { mode: "full" });
  assert.ok(result.structurallyChangedFiles.includes("src/auth/service.ts"));

  const state = loadUnderstandingState(repoRoot);
  assert.equal(
    state.semanticCache.annotations.some((entry) => entry.node_id === "function:src/auth/service.ts:login"),
    false,
  );
});

test("mergeSemanticAnnotations keeps otherwise valid entries with confidence 0", async () => {
  const { mergeSemanticAnnotations, loadUnderstandingState } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareFixtureRepo();

  const merged = mergeSemanticAnnotations(repoRoot, {
    annotations: [
      {
        node_id: "file:src/auth/service.ts",
        source_commit: "fixture",
        generated_at: new Date().toISOString(),
        agent: "test",
        confidence: 0,
        summary: "zero-confidence but valid annotation",
      },
    ],
  });

  assert.equal(merged.annotations.length, 1);
  assert.equal(merged.annotations[0].confidence, 0);

  const state = loadUnderstandingState(repoRoot);
  assert.equal(state.semanticCache.annotations.length, 1);
  assert.equal(state.semanticCache.annotations[0].confidence, 0);
});

test(".mjs files are indexed as javascript modules with file and function nodes", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareTempRepo();
  writeFileSync(
    join(repoRoot, "src/main.mjs"),
    [
      "export function run() {",
      '  return "ok";',
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  const result = buildStructureIndex(repoRoot, { mode: "full" });
  assert.equal(result.manifest.indexed_files, 1);
  assert.equal(result.structureIndex.project.languages.includes("javascript"), true);
  assert.equal(
    result.structureIndex.nodes.some((node) => node.id === "file:src/main.mjs" && node.kind === "file"),
    true,
  );
  assert.equal(
    result.structureIndex.nodes.some((node) => node.id === "function:src/main.mjs:run" && node.kind === "function"),
    true,
  );
});

test("incremental refresh on a non-git repo does not crash after a full refresh", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareFixtureRepo({ initializeGit: false });

  buildStructureIndex(repoRoot, { mode: "full" });
  const result = buildStructureIndex(repoRoot, { mode: "incremental" });

  assert.equal(result.manifest.last_indexed_commit, "NO_GIT_COMMIT");
  assert.equal(result.manifest.refresh_mode, "incremental");
  assert.equal(result.manifest.used_git_inventory, false);
  assert.ok(result.manifest.indexed_files > 0);
});

test("buildStructureIndex uses exact tested_by stem matching instead of substring matching", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareTempRepo();
  mkdirSync(join(repoRoot, "tests"), { recursive: true });
  writeFileSync(join(repoRoot, "src/auth.ts"), "export function auth() { return true; }\n", "utf8");
  writeFileSync(join(repoRoot, "src/oauth.ts"), "export function oauth() { return true; }\n", "utf8");
  writeFileSync(
    join(repoRoot, "tests/oauth.test.ts"),
    'import { oauth } from "../src/oauth";\n\ntest("oauth", () => oauth());\n',
    "utf8",
  );

  const result = buildStructureIndex(repoRoot, { mode: "full" });
  assert.equal(
    hasEdge(result.structureIndex, "file:src/oauth.ts", "file:tests/oauth.test.ts", "tested_by"),
    true,
  );
  assert.equal(
    hasEdge(result.structureIndex, "file:src/auth.ts", "file:tests/oauth.test.ts", "tested_by"),
    false,
  );
});

test("incremental refresh reuses unchanged graph facts without rereading untouched files", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareFixtureRepo({ initializeGit: false });
  const untouchedPath = join(repoRoot, "src/auth/controller.ts");
  const changedRelativePath = "src/auth/service.ts";

  buildStructureIndex(repoRoot, { mode: "full" });

  chmodSync(untouchedPath, 0);
  writeFileSync(
    join(repoRoot, changedRelativePath),
    [
      'import config from "../config/app.yml";',
      "",
      "export async function login(username, password) {",
      "  return { username, password, issuer: config.auth.issuer };",
      "}",
      "",
      "export async function refreshToken(token) {",
      "  return { token, refreshed: true };",
      "}",
      "",
      "export async function logout(token) {",
      "  return { token, revoked: true };",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  const result = buildStructureIndex(repoRoot, {
    mode: "incremental",
    changedFiles: [changedRelativePath],
  });

  assert.deepEqual(result.manifest.changed_files, [changedRelativePath]);
  assert.equal(
    result.structureIndex.nodes.some((node) => node.id === "file:src/auth/controller.ts"),
    true,
  );
  assert.equal(
    result.structureIndex.nodes.some((node) => node.id === "function:src/auth/service.ts:logout"),
    true,
  );
  assert.ok(result.structurallyChangedFiles.includes(changedRelativePath));
});

test("incremental refresh requeues unchanged importers when a new target makes a relative import resolvable", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareTempRepo();
  writeFileSync(
    join(repoRoot, "src/consumer.ts"),
    [
      'import cfg from "./cfg";',
      "",
      "export function readCfg() {",
      "  return cfg.enabled;",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  const initial = buildStructureIndex(repoRoot, { mode: "full" });
  assert.equal(
    hasEdge(initial.structureIndex, "file:src/consumer.ts", "file:src/cfg.json", "imports"),
    false,
  );
  assert.equal(
    hasEdge(initial.structureIndex, "file:src/consumer.ts", "file:src/cfg.json", "configures"),
    false,
  );

  writeFileSync(join(repoRoot, "src/cfg.json"), '{ "enabled": true }\n', "utf8");

  const result = buildStructureIndex(repoRoot, {
    mode: "incremental",
    changedFiles: ["src/cfg.json"],
  });

  assert.equal(
    hasEdge(result.structureIndex, "file:src/consumer.ts", "file:src/cfg.json", "imports"),
    true,
  );
  assert.equal(
    hasEdge(result.structureIndex, "file:src/consumer.ts", "file:src/cfg.json", "configures"),
    true,
  );
});

test("directory imports resolve index.tsx and index.jsx targets", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const repoRoot = prepareTempRepo();
  mkdirSync(join(repoRoot, "src/Widget"), { recursive: true });
  mkdirSync(join(repoRoot, "src/Legacy"), { recursive: true });
  writeFileSync(
    join(repoRoot, "src/consumer.tsx"),
    'import { Widget } from "./Widget";\n\nexport function renderWidget() { return Widget(); }\n',
    "utf8",
  );
  writeFileSync(
    join(repoRoot, "src/legacy.jsx"),
    'import { Legacy } from "./Legacy";\n\nexport function renderLegacy() { return Legacy(); }\n',
    "utf8",
  );
  writeFileSync(
    join(repoRoot, "src/Widget/index.tsx"),
    "export function Widget() { return null; }\n",
    "utf8",
  );
  writeFileSync(
    join(repoRoot, "src/Legacy/index.jsx"),
    "export function Legacy() { return null; }\n",
    "utf8",
  );

  const result = buildStructureIndex(repoRoot, { mode: "full" });
  assert.equal(
    hasEdge(result.structureIndex, "file:src/consumer.tsx", "file:src/Widget/index.tsx", "imports"),
    true,
  );
  assert.equal(
    hasEdge(result.structureIndex, "file:src/legacy.jsx", "file:src/Legacy/index.jsx", "imports"),
    true,
  );
});

test("searchRepository ranks auth service hits for auth queries", async () => {
  const { buildStructureIndex, mergeSemanticAnnotations } = await import("../scripts/lib/structure-index.mjs");
  const { searchRepository } = await import("../scripts/lib/query-actions.mjs");
  const repoRoot = prepareFixtureRepo();
  buildStructureIndex(repoRoot, { mode: "full" });
  mergeSemanticAnnotations(repoRoot, {
    annotations: [
      {
        node_id: "file:src/auth/service.ts",
        source_commit: getGitCommit(repoRoot),
        generated_at: "2026-05-27T00:00:00.000Z",
        agent: "test-suite",
        confidence: 0.94,
        summary: "Authentication service that handles login and refresh token flows.",
        keywords: ["auth", "login", "refresh", "token"],
        responsibilities: ["serve authentication requests", "refresh access tokens"],
        story_alignment_terms: ["authentication", "token refresh", "login timeout"],
      },
      {
        node_id: "file:src/auth/controller.ts",
        source_commit: getGitCommit(repoRoot),
        generated_at: "2026-05-27T00:00:00.000Z",
        agent: "test-suite",
        confidence: 0.78,
        summary: "HTTP controller for auth endpoints.",
        keywords: ["controller", "http", "auth"],
      },
    ],
  });

  const result = searchRepository(repoRoot, "auth login token refresh");
  assert.equal(result.query, "auth login token refresh");
  assert.ok(result.hits.length > 0);
  assert.deepEqual(
    Object.keys(result.hits[0]),
    ["node_id", "path", "symbol", "kind", "score", "reason"],
  );
  assert.equal(result.hits[0].node_id, "file:src/auth/service.ts");
  assert.equal(result.hits[0].path, "src/auth/service.ts");
  assert.equal(result.hits[0].symbol, null);
  assert.equal(result.hits[0].kind, "file");
  assert.match(result.hits[0].reason, /matched src\/auth\/service\.ts/);
});

test("searchRepository treats zero-token queries as empty without requiring cache state", async () => {
  const { searchRepository } = await import("../scripts/lib/query-actions.mjs");
  const repoRoot = prepareFixtureRepo({ initializeGit: false });

  assert.deepEqual(searchRepository(repoRoot, "."), { query: ".", hits: [] });
  assert.deepEqual(searchRepository(repoRoot, "a"), { query: "a", hits: [] });
});

test("searchRepository matches camelCase identifiers on a fresh structural cache", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const { searchRepository } = await import("../scripts/lib/query-actions.mjs");
  const repoRoot = prepareFixtureRepo();
  buildStructureIndex(repoRoot, { mode: "full" });

  const result = searchRepository(repoRoot, "refresh token");
  assert.ok(result.hits.length > 0);
  assert.ok(
    result.hits.some((hit) => hit.node_id === "function:src/auth/service.ts:refreshToken"),
  );
});

test("explainTarget returns target node, child nodes, and related layer", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const { explainTarget } = await import("../scripts/lib/query-actions.mjs");
  const repoRoot = prepareFixtureRepo();
  buildStructureIndex(repoRoot, { mode: "full" });

  const result = explainTarget(repoRoot, "src/auth/service.ts");
  assert.equal(result.target, "src/auth/service.ts");
  assert.equal(result.target_node.id, "file:src/auth/service.ts");
  assert.deepEqual(
    result.child_nodes.map((node) => node.id),
    [
      "function:src/auth/service.ts:login",
      "function:src/auth/service.ts:refreshToken",
    ],
  );
  assert.equal(result.layer?.name, "Service Layer");
  assert.ok(result.related_nodes.some((node) => node.id === "file:tests/auth/service.test.ts"));
});

test("diffImpact returns changed nodes and related test surfaces", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const { diffImpact } = await import("../scripts/lib/query-actions.mjs");
  const repoRoot = prepareFixtureRepo();
  buildStructureIndex(repoRoot, { mode: "full" });
  writeFileSync(
    join(repoRoot, "src/auth/service.ts"),
    [
      'import config from "../config/app.yml";',
      "",
      "export async function login(username, password) {",
      "  return { username, password, issuer: config.auth.issuer, audited: true };",
      "}",
      "",
      "export async function refreshToken(token) {",
      "  return { token, refreshed: true };",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  const result = diffImpact(repoRoot, { baseRef: "HEAD" });
  assert.deepEqual(result.changed_files, ["src/auth/service.ts"]);
  assert.deepEqual(
    result.changed_nodes.map((node) => node.id),
    ["file:src/auth/service.ts"],
  );
  assert.deepEqual(
    result.contained_children.map((node) => node.id),
    [
      "function:src/auth/service.ts:login",
      "function:src/auth/service.ts:refreshToken",
    ],
  );
  assert.ok(result.affected_nodes.some((node) => node.id === "file:tests/auth/service.test.ts"));
  assert.ok(result.impacted_edges.some((edge) => edge.kind === "tested_by"));
  assert.ok(result.affected_layers.some((layer) => layer.name === "Test Layer"));
  assert.deepEqual(result.risk_summary, {
    changed_node_count: 1,
    affected_node_count: result.affected_nodes.length,
    affected_layer_count: result.affected_layers.length,
    has_test_surface: true,
    has_config_surface: true,
  });
});

test("diffImpact reflects new child symbols from current changed-file structure without a manual refresh", async () => {
  const { buildStructureIndex } = await import("../scripts/lib/structure-index.mjs");
  const { diffImpact } = await import("../scripts/lib/query-actions.mjs");
  const repoRoot = prepareFixtureRepo();
  buildStructureIndex(repoRoot, { mode: "full" });
  writeFileSync(
    join(repoRoot, "src/auth/service.ts"),
    [
      'import config from "../config/app.yml";',
      "",
      "export async function login(username, password) {",
      "  return { username, password, issuer: config.auth.issuer };",
      "}",
      "",
      "export async function refreshToken(token) {",
      "  return { token, refreshed: true };",
      "}",
      "",
      "export async function logout(token) {",
      "  return { token, revoked: true };",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  const result = diffImpact(repoRoot, { changedFiles: ["src/auth/service.ts"] });
  assert.ok(
    result.contained_children.some((node) => node.id === "function:src/auth/service.ts:logout"),
  );
});

test("CLI refresh, search, and diff-impact commands return plan-aligned ok=true payloads", () => {
  const repoRoot = prepareFixtureRepo();
  const cliPath = fileURLToPath(new URL("../scripts/repo_understanding_cli.mjs", import.meta.url));

  const refreshResult = spawnSync("node", [cliPath, "refresh", repoRoot, "--mode", "full"], {
    encoding: "utf8",
    env: { ...process.env, DEVOPS_REPO_UNDERSTANDING_HOME: cacheHome },
  });
  assert.equal(refreshResult.status, 0, refreshResult.stderr);
  const refreshPayload = JSON.parse(refreshResult.stdout);
  assert.equal(refreshPayload.ok, true);
  assert.equal(refreshPayload.action, "refresh");

  const refreshIncrementalResult = spawnSync(
    "node",
    [cliPath, "refresh", repoRoot, "--mode", "incremental", "src/auth/service.ts"],
    {
      encoding: "utf8",
      env: { ...process.env, DEVOPS_REPO_UNDERSTANDING_HOME: cacheHome },
    },
  );
  assert.equal(refreshIncrementalResult.status, 0, refreshIncrementalResult.stderr);
  const refreshIncrementalPayload = JSON.parse(refreshIncrementalResult.stdout);
  assert.equal(refreshIncrementalPayload.ok, true);
  assert.deepEqual(refreshIncrementalPayload.result.manifest.changed_files, ["src/auth/service.ts"]);

  const searchResult = spawnSync("node", [cliPath, "search", repoRoot, "auth token refresh"], {
    encoding: "utf8",
    env: { ...process.env, DEVOPS_REPO_UNDERSTANDING_HOME: cacheHome },
  });
  assert.equal(searchResult.status, 0, searchResult.stderr);
  const searchPayload = JSON.parse(searchResult.stdout);
  assert.equal(searchPayload.ok, true);
  assert.equal(searchPayload.action, "search");
  assert.ok(searchPayload.result.hits.length > 0);
  assert.deepEqual(
    Object.keys(searchPayload.result.hits[0]),
    ["node_id", "path", "symbol", "kind", "score", "reason"],
  );

  const diffImpactResult = spawnSync("node", [cliPath, "diff-impact", repoRoot, "src/auth/service.ts"], {
    encoding: "utf8",
    env: { ...process.env, DEVOPS_REPO_UNDERSTANDING_HOME: cacheHome },
  });
  assert.equal(diffImpactResult.status, 0, diffImpactResult.stderr);
  const diffImpactPayload = JSON.parse(diffImpactResult.stdout);
  assert.equal(diffImpactPayload.ok, true);
  assert.equal(diffImpactPayload.action, "diff-impact");
  assert.deepEqual(diffImpactPayload.result.changed_files, ["src/auth/service.ts"]);
  assert.deepEqual(
    diffImpactPayload.result.changed_nodes.map((node) => node.id),
    ["file:src/auth/service.ts"],
  );
  assert.ok(Array.isArray(diffImpactPayload.result.contained_children));
});

test("CLI missing-input paths return structured JSON errors", () => {
  const repoRoot = prepareFixtureRepo();
  const cliPath = fileURLToPath(new URL("../scripts/repo_understanding_cli.mjs", import.meta.url));

  const missingQueryResult = spawnSync("node", [cliPath, "search", repoRoot], {
    encoding: "utf8",
    env: { ...process.env, DEVOPS_REPO_UNDERSTANDING_HOME: cacheHome },
  });
  assert.equal(missingQueryResult.status, 1, missingQueryResult.stderr);
  const missingQueryPayload = JSON.parse(missingQueryResult.stdout);
  assert.deepEqual(missingQueryPayload, {
    ok: false,
    action: "search",
    error: {
      code: "USAGE",
      message: "Missing query text.",
    },
  });

  const missingTargetResult = spawnSync("node", [cliPath, "explain", repoRoot], {
    encoding: "utf8",
    env: { ...process.env, DEVOPS_REPO_UNDERSTANDING_HOME: cacheHome },
  });
  assert.equal(missingTargetResult.status, 1, missingTargetResult.stderr);
  const missingTargetPayload = JSON.parse(missingTargetResult.stdout);
  assert.deepEqual(missingTargetPayload, {
    ok: false,
    action: "explain",
    error: {
      code: "USAGE",
      message: "Missing explain target.",
    },
  });
});
