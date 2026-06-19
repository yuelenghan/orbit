import { getPaginatedValues } from '../lib/pagination.js';

function encodeSegment(segment) {
  return encodeURIComponent(segment);
}

function buildRepoPath(namespace, repo) {
  return `/repos/${encodeSegment(namespace)}/${encodeSegment(repo)}`;
}

export function createCommitService(client) {
  return {
    async list({ namespace, repo }) {
      return getPaginatedValues(client, `${buildRepoPath(namespace, repo)}/commits?per_page=100`);
    },

    async get({ namespace, repo, sha }) {
      return client.get(`${buildRepoPath(namespace, repo)}/commits/${encodeURIComponent(sha)}`);
    },

    async changes({ namespace, repo, sha }) {
      const commit = await client.get(`${buildRepoPath(namespace, repo)}/commits/${encodeURIComponent(sha)}`);
      return commit.files ?? [];
    },

    async pullRequests({ namespace, repo, sha }) {
      return getPaginatedValues(client, `${buildRepoPath(namespace, repo)}/commits/${encodeURIComponent(sha)}/pulls?per_page=100`);
    },
  };
}
