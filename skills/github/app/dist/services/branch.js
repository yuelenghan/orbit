import { getPaginatedValues } from '../lib/pagination.js';

function encodeSegment(segment) {
  return encodeURIComponent(segment);
}

function buildRepoPath(namespace, repo) {
  return `/repos/${encodeSegment(namespace)}/${encodeSegment(repo)}`;
}

export function createBranchService(client) {
  return {
    async list({ namespace, repo }) {
      return getPaginatedValues(client, `${buildRepoPath(namespace, repo)}/branches?per_page=100`);
    },

    async create({ namespace, repo, name, startPoint }) {
      let sha = startPoint;
      if (!/^[0-9a-f]{40}$/i.test(startPoint)) {
        const ref = startPoint.startsWith('refs/') ? startPoint.replace(/^refs\//, '') : `heads/${startPoint}`;
        const source = await client.get(`${buildRepoPath(namespace, repo)}/git/ref/${ref}`);
        sha = source.object.sha;
      }

      return client.post(`${buildRepoPath(namespace, repo)}/git/refs`, {
        ref: `refs/heads/${name}`,
        sha,
      });
    },
  };
}
