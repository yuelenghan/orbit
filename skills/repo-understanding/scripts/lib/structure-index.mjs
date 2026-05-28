import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { ensureRepoCache, readJsonIfExists, writeJson } from "./cache-paths.mjs";
import {
  listRepoFiles,
  readRepoFile,
  getGitCommit,
  getDefaultBranch,
  resolveChangedFiles,
} from "./file-inventory.mjs";

const TEXT_EXTENSIONS = [
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".java",
  ".py",
  ".yml",
  ".yaml",
  ".json",
  ".sql",
  ".md",
  ".sh",
];
const TEST_PATTERNS = [/\.test\./, /\.spec\./, /__tests__\//, /^tests\//];
const CONFIG_PATTERNS = [/^src\/config\//, /\.ya?ml$/, /\.json$/, /\.env/];
const PIPELINE_PATTERNS = [/^Jenkinsfile$/, /^\.github\/workflows\//, /^\.gitlab-ci\.yml$/];
const SCRIPT_PATTERNS = [/^scripts\//, /\.sh$/];
const DOC_PATTERNS = [/\.md$/, /^docs\//];
const SQL_PATTERNS = [/\.sql$/];
const TEST_ROOT_SEGMENTS = new Set(["tests", "test", "__tests__"]);
const SOURCE_ROOT_SEGMENTS = new Set(["src", "lib", "app", "server", "client"]);
const DIRECT_EDGE_KINDS = new Set(["contains", "imports"]);

function isJavaScriptLikePath(relativePath) {
  return (
    relativePath.endsWith(".ts") ||
    relativePath.endsWith(".tsx") ||
    relativePath.endsWith(".js") ||
    relativePath.endsWith(".jsx") ||
    relativePath.endsWith(".mjs")
  );
}

function isIndexableTextPath(relativePath) {
  return TEXT_EXTENSIONS.some((ext) => relativePath.endsWith(ext)) || relativePath === "Jenkinsfile";
}

function sha(content) {
  return createHash("sha256").update(content).digest("hex");
}

function classifyNodeKind(relativePath) {
  if (PIPELINE_PATTERNS.some((rule) => rule.test(relativePath))) return "pipeline";
  if (TEST_PATTERNS.some((rule) => rule.test(relativePath))) return "test";
  if (SQL_PATTERNS.some((rule) => rule.test(relativePath))) return "sql";
  if (SCRIPT_PATTERNS.some((rule) => rule.test(relativePath))) return "script";
  if (CONFIG_PATTERNS.some((rule) => rule.test(relativePath))) return "config";
  if (DOC_PATTERNS.some((rule) => rule.test(relativePath))) return "document";
  return "file";
}

function detectLanguage(relativePath) {
  if (relativePath.endsWith(".java")) return "java";
  if (relativePath.endsWith(".ts") || relativePath.endsWith(".tsx")) return "typescript";
  if (relativePath.endsWith(".js") || relativePath.endsWith(".jsx") || relativePath.endsWith(".mjs")) return "javascript";
  if (relativePath.endsWith(".py")) return "python";
  if (relativePath.endsWith(".sql")) return "sql";
  if (relativePath.endsWith(".yml") || relativePath.endsWith(".yaml")) return "yaml";
  if (relativePath.endsWith(".md")) return "markdown";
  if (relativePath.endsWith(".sh")) return "shell";
  if (relativePath === "Jenkinsfile") return "groovy";
  return "unknown";
}

function lineAtOffset(content, offset) {
  return content.slice(0, offset).split("\n").length;
}

function extractFunctions(relativePath, content) {
  const functions = [];

  if (isJavaScriptLikePath(relativePath)) {
    const regex = /export\s+(?:async\s+)?function\s+([A-Za-z0-9_]+)\s*\(/g;
    for (const match of content.matchAll(regex)) {
      const line = lineAtOffset(content, match.index ?? 0);
      functions.push({ name: match[1], lineRange: [line, line + 3] });
    }
  }

  if (relativePath.endsWith(".py")) {
    const regex = /^def\s+([A-Za-z0-9_]+)\s*\(/gm;
    for (const match of content.matchAll(regex)) {
      const line = lineAtOffset(content, match.index ?? 0);
      functions.push({ name: match[1], lineRange: [line, line + 3] });
    }
  }

  if (relativePath.endsWith(".java")) {
    const regex = /(?:public|protected|private)\s+[A-Za-z0-9_<>\[\]]+\s+([A-Za-z0-9_]+)\s*\(/g;
    for (const match of content.matchAll(regex)) {
      const line = lineAtOffset(content, match.index ?? 0);
      functions.push({ name: match[1], lineRange: [line, line + 5] });
    }
  }

  return functions;
}

function extractClasses(relativePath, content) {
  if (
    !isJavaScriptLikePath(relativePath) &&
    !relativePath.endsWith(".java")
  ) {
    return [];
  }

  const regex = /(export\s+)?(class|interface|enum)\s+([A-Za-z0-9_]+)/g;
  return [...content.matchAll(regex)].map((match) => {
    const line = lineAtOffset(content, match.index ?? 0);
    return { name: match[3], lineRange: [line, line + 10] };
  });
}

function extractImports(relativePath, content) {
  if (
    !isJavaScriptLikePath(relativePath) &&
    !relativePath.endsWith(".py")
  ) {
    return [];
  }

  const imports = [];
  const jsRegex = /from\s+["']([^"']+)["']/g;
  for (const match of content.matchAll(jsRegex)) {
    imports.push(match[1]);
  }

  const pyRegex = /^from\s+([A-Za-z0-9_\.]+)\s+import\s+/gm;
  for (const match of content.matchAll(pyRegex)) {
    imports.push(match[1]);
  }

  return imports.filter((value) => value.startsWith(".") || value.startsWith(".."));
}

function resolveImportTarget(fromPath, imported, inventorySet) {
  const baseDir = dirname(fromPath);
  const normalizedBase = normalize(join(baseDir, imported)).replace(/\\/g, "/");
  const candidates = [
    normalizedBase,
    `${normalizedBase}.ts`,
    `${normalizedBase}.tsx`,
    `${normalizedBase}.js`,
    `${normalizedBase}.jsx`,
    `${normalizedBase}.mjs`,
    `${normalizedBase}.py`,
    `${normalizedBase}.yml`,
    `${normalizedBase}.yaml`,
    `${normalizedBase}.json`,
    `${normalizedBase}/index.ts`,
    `${normalizedBase}/index.tsx`,
    `${normalizedBase}/index.js`,
    `${normalizedBase}/index.jsx`,
    `${normalizedBase}/index.mjs`,
  ];
  return candidates.find((candidate) => inventorySet.has(candidate)) ?? null;
}

function detectLayers(nodes) {
  const layerMap = new Map();
  const nodesByPath = new Map();

  for (const node of nodes) {
    const existing = nodesByPath.get(node.path) ?? [];
    existing.push(node);
    nodesByPath.set(node.path, existing);
  }

  for (const node of nodes.filter((entry) =>
    ["file", "config", "pipeline", "test", "script", "document"].includes(entry.kind),
  )) {
    const path = node.path.toLowerCase();
    let layerName = "Core";
    if (node.kind === "test") layerName = "Test Layer";
    else if (node.kind === "config") layerName = "Configuration Layer";
    else if (node.kind === "pipeline") layerName = "Pipeline Layer";
    else if (node.kind === "script") layerName = "Automation Layer";
    else if (node.kind === "document") layerName = "Documentation Layer";
    else if (path.includes("/controller") || path.includes("/api") || path.includes("/route")) layerName = "API Layer";
    else if (path.includes("/service")) layerName = "Service Layer";
    else if (path.includes("/config")) layerName = "Configuration Layer";

    const existing = layerMap.get(layerName) ?? [];
    const relatedNodes = nodesByPath.get(node.path) ?? [node];
    existing.push(...relatedNodes.map((entry) => entry.id));
    layerMap.set(layerName, existing);
  }

  return [...layerMap.entries()].map(([name, nodeIds]) => ({
    id: `layer:${name.toLowerCase().replace(/\s+/g, "-")}`,
    name,
    description: `${name} for repository understanding`,
    node_ids: [...new Set(nodeIds)],
  }));
}

function stripExtension(relativePath) {
  return relativePath.replace(/\.[^.]+$/, "");
}

function uniqueNonEmpty(values) {
  return [...new Set(values.filter(Boolean))];
}

function comparableTestStems(relativePath) {
  const baseStem = stripExtension(relativePath).replace(/\.(test|spec)$/, "");
  const segments = baseStem.split("/");
  const derived = [];
  for (let index = 0; index < segments.length; index += 1) {
    if (TEST_ROOT_SEGMENTS.has(segments[index])) {
      derived.push(segments.slice(index + 1).join("/"));
    }
  }
  return uniqueNonEmpty([baseStem, ...derived]);
}

function comparableSourceStems(relativePath) {
  const baseStem = stripExtension(relativePath);
  const segments = baseStem.split("/");
  const derived = [];
  for (let index = 0; index < segments.length; index += 1) {
    if (SOURCE_ROOT_SEGMENTS.has(segments[index])) {
      derived.push(segments.slice(index + 1).join("/"));
    }
  }
  return uniqueNonEmpty([baseStem, ...derived]);
}

function buildTestEdges(nodes) {
  const sourceFiles = nodes.filter((node) => node.kind === "file");
  const testFiles = nodes.filter((node) => node.kind === "test");
  const edges = [];

  for (const testFile of testFiles) {
    const testStems = comparableTestStems(testFile.path);
    for (const sourceFile of sourceFiles) {
      const sourceStems = comparableSourceStems(sourceFile.path);
      if (testStems.some((testStem) => sourceStems.includes(testStem))) {
        edges.push({
          source: sourceFile.id,
          target: testFile.id,
          kind: "tested_by",
        });
      }
    }
  }

  return edges;
}

function buildConfigEdges(nodes, directEdges) {
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const edges = [];

  for (const edge of directEdges) {
    if (edge.kind !== "imports") {
      continue;
    }
    const sourceNode = nodeById.get(edge.source);
    const targetNode = nodeById.get(edge.target);
    if (!sourceNode || !targetNode) {
      continue;
    }
    if (!["file", "script", "pipeline", "test"].includes(sourceNode.kind)) {
      continue;
    }
    if (targetNode.kind !== "config") {
      continue;
    }
    edges.push({
      source: edge.source,
      target: edge.target,
      kind: "configures",
    });
  }

  return edges;
}

function buildFingerprint(filePath, content, functions, classes, imports) {
  return {
    file_path: filePath,
    content_hash: sha(content),
    function_names: functions.map((fn) => fn.name).sort(),
    class_names: classes.map((cls) => cls.name).sort(),
    imports: [...imports].sort(),
    total_lines: content.endsWith("\n")
      ? Math.max(0, content.split("\n").length - 1)
      : content.split("\n").length,
  };
}

function changedFingerprint(oldEntry, newEntry) {
  return JSON.stringify(oldEntry) !== JSON.stringify(newEntry);
}

function normalizeAnnotationArray(payload) {
  return Array.isArray(payload?.annotations) ? payload.annotations : [];
}

function normalizeNodeArray(payload) {
  return Array.isArray(payload?.nodes) ? payload.nodes : [];
}

function normalizeEdgeArray(payload) {
  return Array.isArray(payload?.edges) ? payload.edges : [];
}

function nodePathFromId(nodeId) {
  if (typeof nodeId !== "string" || !nodeId) {
    return null;
  }
  const segments = nodeId.split(":");
  return segments.length >= 2 ? segments[1] : null;
}

function groupNodesByPath(nodes) {
  const nodesByPath = new Map();
  for (const node of nodes) {
    const existing = nodesByPath.get(node.path) ?? [];
    existing.push(node);
    nodesByPath.set(node.path, existing);
  }
  return nodesByPath;
}

function dedupeEdges(edges) {
  const seen = new Set();
  return edges.filter((edge) => {
    const key = `${edge.kind}:${edge.source}:${edge.target}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function sortNodes(nodes) {
  return [...nodes].sort((left, right) => left.id.localeCompare(right.id));
}

function sortEdges(edges) {
  return [...edges].sort((left, right) =>
    `${left.kind}:${left.source}:${left.target}`.localeCompare(`${right.kind}:${right.source}:${right.target}`),
  );
}

function canUseGitDiff(previousManifest) {
  return (
    previousManifest?.last_indexed_commit &&
    previousManifest.last_indexed_commit !== "NO_GIT_COMMIT" &&
    previousManifest.used_git_inventory !== false
  );
}

function normalizedImportList(fingerprintEntry) {
  return Array.isArray(fingerprintEntry?.imports) ? fingerprintEntry.imports : [];
}

function importerNeedsReanalysis(relativePath, previousFingerprints, previousInventorySet, inventorySet) {
  const priorEntry = previousFingerprints[relativePath];
  for (const imported of normalizedImportList(priorEntry)) {
    const previousTarget = resolveImportTarget(relativePath, imported, previousInventorySet);
    const currentTarget = resolveImportTarget(relativePath, imported, inventorySet);
    if (previousTarget !== currentTarget) {
      return true;
    }
  }
  return false;
}

function preserveDirectEdge(edge, changedPathSet, inventorySet) {
  if (!DIRECT_EDGE_KINDS.has(edge.kind)) {
    return false;
  }
  const sourcePath = nodePathFromId(edge.source);
  const targetPath = nodePathFromId(edge.target);
  if (!sourcePath || !inventorySet.has(sourcePath) || changedPathSet.has(sourcePath)) {
    return false;
  }
  if (edge.kind === "contains") {
    return true;
  }
  return Boolean(targetPath && inventorySet.has(targetPath));
}

function analyzeFile(relativePath, content, inventorySet) {
  const kind = classifyNodeKind(relativePath);
  const language = detectLanguage(relativePath);
  const functions = extractFunctions(relativePath, content);
  const classes = extractClasses(relativePath, content);
  const imports = extractImports(relativePath, content);
  const fileId = `file:${relativePath}`;
  const nodes = [
    {
      id: fileId,
      kind,
      path: relativePath,
      symbol: null,
      range: null,
      facets: { language },
      complexity: functions.length + classes.length > 2 ? "moderate" : "simple",
      summary: content.slice(0, 120).replace(/\s+/g, " ").trim(),
    },
  ];
  const directEdges = [];

  for (const fn of functions) {
    const functionId = `function:${relativePath}:${fn.name}`;
    nodes.push({
      id: functionId,
      kind: "function",
      path: relativePath,
      symbol: fn.name,
      range: fn.lineRange,
      facets: { language },
      complexity: "moderate",
      summary: `Function ${fn.name} in ${relativePath}`,
    });
    directEdges.push({ source: fileId, target: functionId, kind: "contains" });
  }

  for (const cls of classes) {
    const classId = `class:${relativePath}:${cls.name}`;
    nodes.push({
      id: classId,
      kind: "class",
      path: relativePath,
      symbol: cls.name,
      range: cls.lineRange,
      facets: { language },
      complexity: "moderate",
      summary: `Class ${cls.name} in ${relativePath}`,
    });
    directEdges.push({ source: fileId, target: classId, kind: "contains" });
  }

  for (const imported of imports) {
    const resolvedTarget = resolveImportTarget(relativePath, imported, inventorySet);
    if (resolvedTarget) {
      directEdges.push({ source: fileId, target: `file:${resolvedTarget}`, kind: "imports" });
    }
  }

  return {
    language,
    nodes,
    directEdges,
    fingerprint: buildFingerprint(relativePath, content, functions, classes, imports),
  };
}

function annotationFilePath(entry) {
  if (typeof entry?.node_id !== "string" || !entry.node_id) {
    return typeof entry?.path === "string" && entry.path ? entry.path : null;
  }
  const segments = entry.node_id.split(":");
  if (segments.length < 2) {
    return typeof entry?.path === "string" && entry.path ? entry.path : null;
  }
  return segments[1];
}

export function buildStructureIndex(repoRoot, options = {}) {
  const paths = ensureRepoCache(repoRoot);
  const previousManifest = readJsonIfExists(paths.manifest, null);
  const previousStructureIndex = readJsonIfExists(paths.structureIndex, null);
  const previousSemantic = readJsonIfExists(paths.semanticCache, { annotations: [] });
  const previousSnapshots = readJsonIfExists(join(paths.snapshots, "fingerprints.json"), { files: {} });
  const refreshMode = options.mode ?? "full";
  const explicitChangedFiles = Array.isArray(options.changedFiles) ? options.changedFiles : [];
  const shouldResolveGitChangedFiles =
    refreshMode === "incremental" &&
    canUseGitDiff(previousManifest);
  const gitChangedFiles = shouldResolveGitChangedFiles
    ? resolveChangedFiles(repoRoot, previousManifest.last_indexed_commit)
    : [];
  const changedFiles = [...new Set([...explicitChangedFiles, ...gitChangedFiles])].sort();
  const inventory = listRepoFiles(repoRoot)
    .filter((relativePath) => isIndexableTextPath(relativePath))
    .sort();
  const inventorySet = new Set(inventory);
  const previousFingerprints = previousSnapshots.files ?? {};
  const previousInventorySet = new Set(Object.keys(previousFingerprints));
  const previousNodes = normalizeNodeArray(previousStructureIndex);
  const previousEdges = normalizeEdgeArray(previousStructureIndex);
  const previousNodesByPath = groupNodesByPath(previousNodes);
  const deletedFiles = Object.keys(previousFingerprints).filter((filePath) => !inventorySet.has(filePath));
  const incrementalStateAvailable =
    refreshMode === "incremental" &&
    previousManifest &&
    previousStructureIndex &&
    previousSnapshots &&
    (explicitChangedFiles.length > 0 || shouldResolveGitChangedFiles);
  const missingCarryForwardFiles = incrementalStateAvailable
    ? inventory.filter((relativePath) =>
        !previousFingerprints[relativePath] || !previousNodesByPath.has(relativePath),
      )
    : [];
  const dependencyAffectedFiles = incrementalStateAvailable
    ? inventory.filter((relativePath) =>
        !changedFiles.includes(relativePath) &&
        !missingCarryForwardFiles.includes(relativePath) &&
        importerNeedsReanalysis(relativePath, previousFingerprints, previousInventorySet, inventorySet),
      )
    : [];
  const effectiveChangedFiles = incrementalStateAvailable
    ? [...new Set([...changedFiles, ...deletedFiles, ...missingCarryForwardFiles, ...dependencyAffectedFiles])].sort()
    : inventory;
  const changedPathSet = new Set(effectiveChangedFiles);
  const nextFingerprints = {};
  const mergedNodes = [];
  const directEdges = [];

  if (incrementalStateAvailable) {
    for (const relativePath of inventory) {
      if (changedPathSet.has(relativePath)) {
        continue;
      }
      const existingNodes = previousNodesByPath.get(relativePath) ?? [];
      mergedNodes.push(...existingNodes);
      if (previousFingerprints[relativePath]) {
        nextFingerprints[relativePath] = previousFingerprints[relativePath];
      }
    }

    for (const edge of previousEdges) {
      if (preserveDirectEdge(edge, changedPathSet, inventorySet)) {
        directEdges.push(edge);
      }
    }
  }

  for (const relativePath of effectiveChangedFiles) {
    if (!inventorySet.has(relativePath)) {
      continue;
    }
    const content = readRepoFile(repoRoot, relativePath);
    const analysis = analyzeFile(relativePath, content, inventorySet);
    mergedNodes.push(...analysis.nodes);
    directEdges.push(...analysis.directEdges);
    nextFingerprints[relativePath] = analysis.fingerprint;
  }

  const nodes = sortNodes(mergedNodes);
  const directGraphEdges = sortEdges(dedupeEdges(directEdges));
  const edges = sortEdges(dedupeEdges([
    ...directGraphEdges,
    ...buildTestEdges(nodes),
    ...buildConfigEdges(nodes, directGraphEdges),
  ]));
  const languages = new Set(
    nodes
      .map((node) => node.facets?.language)
      .filter(Boolean),
  );

  const structurallyChangedFiles = [...new Set([
    ...Object.entries(nextFingerprints)
      .filter(([filePath, fingerprint]) => changedFingerprint(previousSnapshots.files?.[filePath], fingerprint))
      .map(([filePath]) => filePath),
    ...Object.keys(previousSnapshots.files ?? {}).filter((filePath) => !nextFingerprints[filePath]),
  ])].sort();
  const staleFiles = new Set(structurallyChangedFiles);
  const nextSemantic = {
    annotations: normalizeAnnotationArray(previousSemantic).filter((entry) => !staleFiles.has(annotationFilePath(entry))),
  };

  const manifest = {
    repo_root: repoRoot,
    repo_fingerprint: paths.repoId,
    default_branch: getDefaultBranch(repoRoot),
    last_indexed_commit: getGitCommit(repoRoot),
    refresh_mode: refreshMode,
    changed_files: changedFiles,
    indexed_files: inventory.length,
    indexed_at: new Date().toISOString(),
    used_git_inventory: existsSync(join(repoRoot, ".git")),
  };

  const structureIndex = {
    version: "0.1.0",
    project: {
      repo_root: repoRoot,
      git_commit: manifest.last_indexed_commit,
      default_branch: manifest.default_branch,
      languages: [...languages].filter((value) => value !== "unknown"),
      frameworks: [],
    },
    nodes,
    edges,
    layers: detectLayers(nodes),
  };

  writeJson(paths.manifest, manifest);
  writeJson(paths.structureIndex, structureIndex);
  writeJson(paths.semanticCache, nextSemantic);
  writeJson(join(paths.snapshots, "fingerprints.json"), { files: nextFingerprints });

  return { manifest, structureIndex, semanticCache: nextSemantic, structurallyChangedFiles };
}

export function mergeSemanticAnnotations(repoRoot, annotationsPayload) {
  const paths = ensureRepoCache(repoRoot);
  const current = readJsonIfExists(paths.semanticCache, { annotations: [] });
  const validEntries = normalizeAnnotationArray(annotationsPayload).filter((entry) =>
    entry.node_id &&
    entry.source_commit &&
    entry.generated_at &&
    entry.agent &&
    Object.hasOwn(entry, "confidence") &&
    entry.confidence !== null &&
    (
      entry.summary ||
      (entry.keywords && entry.keywords.length > 0) ||
      (entry.responsibilities && entry.responsibilities.length > 0) ||
      (entry.risk_hints && entry.risk_hints.length > 0) ||
      (entry.test_hints && entry.test_hints.length > 0) ||
      (entry.story_alignment_terms && entry.story_alignment_terms.length > 0)
    ),
  );
  const merged = {
    annotations: [
      ...normalizeAnnotationArray(current).filter(
        (existing) => !validEntries.some((incoming) => incoming.node_id === existing.node_id),
      ),
      ...validEntries,
    ],
  };
  writeJson(paths.semanticCache, merged);
  return merged;
}

export function loadUnderstandingState(repoRoot) {
  const paths = ensureRepoCache(repoRoot);
  return {
    manifest: readJsonIfExists(paths.manifest, null),
    structureIndex: readJsonIfExists(paths.structureIndex, null),
    semanticCache: readJsonIfExists(paths.semanticCache, { annotations: [] }),
    paths,
  };
}
