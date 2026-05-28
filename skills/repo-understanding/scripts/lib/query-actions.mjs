import { createHash } from "node:crypto";
import { join } from "node:path";
import { ensureRepoCache, writeJson } from "./cache-paths.mjs";
import { resolveChangedFiles } from "./file-inventory.mjs";
import { buildStructureIndex, loadUnderstandingState } from "./structure-index.mjs";

function compareById(left, right) {
  return left.id.localeCompare(right.id);
}

export function tokenize(text) {
  if (typeof text !== "string") {
    return [];
  }
  return text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2);
}

function normalizeSemanticAnnotation(entry) {
  if (!entry || typeof entry !== "object") {
    return null;
  }
  return {
    summary: entry.summary ?? null,
    keywords: Array.isArray(entry.keywords) ? entry.keywords : [],
    responsibilities: Array.isArray(entry.responsibilities) ? entry.responsibilities : [],
    risk_hints: Array.isArray(entry.risk_hints) ? entry.risk_hints : [],
    test_hints: Array.isArray(entry.test_hints) ? entry.test_hints : [],
    story_alignment_terms: Array.isArray(entry.story_alignment_terms) ? entry.story_alignment_terms : [],
    confidence: entry.confidence ?? null,
    source_commit: entry.source_commit ?? null,
    generated_at: entry.generated_at ?? null,
    agent: entry.agent ?? null,
  };
}

function semanticMapFromCache(semanticCache) {
  const byNodeId = new Map();
  for (const entry of semanticCache?.annotations ?? []) {
    if (typeof entry?.node_id === "string" && entry.node_id) {
      byNodeId.set(entry.node_id, normalizeSemanticAnnotation(entry));
    }
  }
  return byNodeId;
}

export function mergeSemanticOntoNodes(nodes, semanticCache) {
  const semanticsByNodeId = semanticMapFromCache(semanticCache);
  return nodes.map((node) => ({
    ...node,
    semantic: semanticsByNodeId.get(node.id) ?? null,
  }));
}

function collectByIds(nodeById, ids) {
  return [...new Set(ids)]
    .map((id) => nodeById.get(id))
    .filter(Boolean)
    .sort(compareById);
}

function buildStateView(state) {
  const nodes = mergeSemanticOntoNodes(state.structureIndex.nodes, state.semanticCache);
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const edges = Array.isArray(state.structureIndex.edges) ? state.structureIndex.edges : [];
  const layers = Array.isArray(state.structureIndex.layers) ? state.structureIndex.layers : [];
  const layerByNodeId = new Map();

  for (const layer of layers) {
    for (const nodeId of layer.node_ids ?? []) {
      if (!layerByNodeId.has(nodeId)) {
        layerByNodeId.set(nodeId, layer);
      }
    }
  }

  return {
    ...state,
    nodes,
    nodeById,
    edges,
    layers,
    layerByNodeId,
  };
}

export function requireState(repoRoot) {
  const state = loadUnderstandingState(repoRoot);
  if (!state?.manifest || !state?.structureIndex || !Array.isArray(state.structureIndex.nodes)) {
    const error = new Error(`Repo-understanding cache missing for "${repoRoot}". Run refresh first.`);
    error.code = "REFRESH_REQUIRED";
    throw error;
  }
  return buildStateView(state);
}

export function scoreText(tokens, value, weight) {
  if (!Array.isArray(tokens) || tokens.length === 0 || !value || !weight) {
    return 0;
  }
  const haystackTokens = new Set(tokenize(Array.isArray(value) ? value.join(" ") : String(value)));
  if (haystackTokens.size === 0) {
    return 0;
  }
  let matches = 0;
  for (const token of tokens) {
    if (haystackTokens.has(token)) {
      matches += 1;
    }
  }
  return (matches / tokens.length) * weight;
}

export function scoreNode(node, queryTokens) {
  if (!node || queryTokens.length === 0) {
    return 0;
  }

  const semantic = node.semantic ?? {};
  return (
    scoreText(queryTokens, [node.path, node.symbol].filter(Boolean), 5) +
    scoreText(queryTokens, node.summary, 2) +
    scoreText(queryTokens, semantic.summary, 3) +
    scoreText(queryTokens, semantic.keywords, 4) +
    scoreText(queryTokens, semantic.responsibilities, 4) +
    scoreText(queryTokens, semantic.story_alignment_terms, 5)
  );
}

function findNodeByTarget(state, target) {
  if (typeof target !== "string" || !target.trim()) {
    return null;
  }
  const trimmedTarget = target.trim();
  const symbolSeparator = trimmedTarget.lastIndexOf(":");
  if (symbolSeparator > 0) {
    const path = trimmedTarget.slice(0, symbolSeparator);
    const symbol = trimmedTarget.slice(symbolSeparator + 1);
    const symbolMatch = state.nodes.find((node) => node.path === path && node.symbol === symbol);
    if (symbolMatch) {
      return symbolMatch;
    }
  }

  return state.nodes.find((node) => node.path === trimmedTarget && node.symbol === null) ?? null;
}

function relatedNodeIdsFromEdges(edges, seedIds) {
  const relatedIds = new Set();
  const relatedEdges = [];

  for (const edge of edges) {
    if (seedIds.has(edge.source) || seedIds.has(edge.target)) {
      relatedEdges.push(edge);
      relatedIds.add(edge.source);
      relatedIds.add(edge.target);
    }
  }

  for (const id of seedIds) {
    relatedIds.delete(id);
  }

  return { relatedIds, relatedEdges };
}

function uniqueSortedStrings(values) {
  return [...new Set(values.filter(Boolean))].sort();
}

function reasonForNode(node) {
  return node.symbol ? `matched ${node.path}:${node.symbol}` : `matched ${node.path}`;
}

export function searchRepository(repoRoot, query, options = {}) {
  if (typeof query !== "string" || !query.trim()) {
    return { query, hits: [] };
  }

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) {
    return { query, hits: [] };
  }
  const state = requireState(repoRoot);
  const limit = Number.isInteger(options.limit) && options.limit > 0 ? options.limit : 10;
  const hits = state.nodes
    .map((node) => ({
      node_id: node.id,
      path: node.path,
      symbol: node.symbol,
      kind: node.kind,
      score: scoreNode(node, queryTokens),
      reason: reasonForNode(node),
    }))
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score || left.node_id.localeCompare(right.node_id))
    .slice(0, limit);

  return { query, hits };
}

export function explainTarget(repoRoot, target) {
  const state = requireState(repoRoot);
  const targetNode = findNodeByTarget(state, target);
  if (!targetNode) {
    return {
      target,
      missing: true,
      hint: "Target not found in local cache. Run refresh again and retry.",
    };
  }

  const childNodeIds = state.edges
    .filter((edge) => edge.kind === "contains" && edge.source === targetNode.id)
    .map((edge) => edge.target);
  const childNodes = collectByIds(state.nodeById, childNodeIds);
  const { relatedIds, relatedEdges } = relatedNodeIdsFromEdges(state.edges, new Set([targetNode.id]));
  for (const childNode of childNodes) {
    relatedIds.delete(childNode.id);
  }

  return {
    target,
    target_node: targetNode,
    child_nodes: childNodes,
    related_nodes: collectByIds(state.nodeById, [...relatedIds]),
    related_edges: relatedEdges.sort((left, right) =>
      `${left.kind}:${left.source}:${left.target}`.localeCompare(`${right.kind}:${right.source}:${right.target}`),
    ),
    layer: state.layerByNodeId.get(targetNode.id) ?? null,
  };
}

export function changedFilesFromBase(repoRoot, baseRef) {
  if (!baseRef) {
    return [];
  }
  return resolveChangedFiles(repoRoot, baseRef);
}

export function diffCacheKey(repoRoot, baseRef, changedFiles) {
  return createHash("sha256")
    .update(JSON.stringify({
      repoRoot,
      baseRef: baseRef ?? null,
      changedFiles: [...changedFiles].sort(),
    }))
    .digest("hex")
    .slice(0, 16);
}

export function diffImpact(repoRoot, options = {}) {
  const explicitChangedFiles = Array.isArray(options.changedFiles) ? options.changedFiles : [];
  const baseRef = options.baseRef ?? null;
  const changedFiles = uniqueSortedStrings([
    ...explicitChangedFiles,
    ...changedFilesFromBase(repoRoot, baseRef),
  ]);
  let state = requireState(repoRoot);

  if (changedFiles.length > 0) {
    buildStructureIndex(repoRoot, {
      mode: "incremental",
      changedFiles,
    });
    state = requireState(repoRoot);
  }

  const changedFileNodes = state.nodes.filter((node) =>
    node.symbol === null && changedFiles.includes(node.path),
  );
  const changedFileNodeIds = new Set(changedFileNodes.map((node) => node.id));
  const containedChildIds = new Set();

  for (const edge of state.edges) {
    if (edge.kind === "contains" && changedFileNodeIds.has(edge.source)) {
      containedChildIds.add(edge.target);
    }
  }

  const impactedNodeIds = new Set([...changedFileNodeIds, ...containedChildIds]);
  const { relatedIds, relatedEdges } = relatedNodeIdsFromEdges(state.edges, impactedNodeIds);
  const changedNodes = collectByIds(state.nodeById, [...changedFileNodeIds]);
  const containedChildren = collectByIds(state.nodeById, [...containedChildIds]);
  const affectedNodes = collectByIds(state.nodeById, [...relatedIds]);
  const impactedEdges = relatedEdges.sort((left, right) =>
    `${left.kind}:${left.source}:${left.target}`.localeCompare(`${right.kind}:${right.source}:${right.target}`),
  );
  const affectedLayerIds = new Set(
    [...changedNodes, ...containedChildren, ...affectedNodes]
      .map((node) => state.layerByNodeId.get(node.id)?.id)
      .filter(Boolean),
  );
  const affectedLayers = state.layers
    .filter((layer) => affectedLayerIds.has(layer.id))
    .sort((left, right) => left.id.localeCompare(right.id));

  const result = {
    base_ref: baseRef,
    changed_files: changedFiles,
    changed_nodes: changedNodes,
    contained_children: containedChildren,
    affected_nodes: affectedNodes,
    impacted_edges: impactedEdges,
    affected_layers: affectedLayers,
    risk_summary: {
      changed_node_count: changedNodes.length,
      affected_node_count: affectedNodes.length,
      affected_layer_count: affectedLayers.length,
      has_test_surface: impactedEdges.some((edge) => edge.kind === "tested_by"),
      has_config_surface: impactedEdges.some((edge) => edge.kind === "configures"),
    },
  };

  const paths = ensureRepoCache(repoRoot);
  const cacheKey = diffCacheKey(repoRoot, baseRef, changedFiles);
  const cachePath = join(paths.diffCache, `${cacheKey}.json`);
  writeJson(cachePath, result);

  return {
    ...result,
    cache_key: cacheKey,
    cache_path: cachePath,
  };
}
