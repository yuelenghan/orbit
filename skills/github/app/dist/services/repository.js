import { getPaginatedValues } from '../lib/pagination.js';

function encodeSegment(segment) {
  return encodeURIComponent(segment);
}

function buildRepoPath(namespace, repo) {
  return `/repos/${encodeSegment(namespace)}/${encodeSegment(repo)}`;
}

export function createRepositoryService(client) {
  return {
    async list({ namespace }) {
      const orgPath = `/orgs/${encodeSegment(namespace)}/repos?per_page=100`;
      try {
        return await getPaginatedValues(client, orgPath);
      } catch (error) {
        if (!(error instanceof Error) || !String(error.message).includes('status 404')) {
          throw error;
        }
        const userPath = `/users/${encodeSegment(namespace)}/repos?per_page=100`;
        return getPaginatedValues(client, userPath);
      }
    },

    async get({ namespace, repo }) {
      return client.get(buildRepoPath(namespace, repo));
    },

    async search({ query }) {
      return client.get(`/search/repositories?q=${encodeURIComponent(query)}`);
    },

    async content({ namespace, repo, path, ref }) {
      const encodedPath = path.split('/').map(encodeSegment).join('/');
      const suffix = ref ? `?ref=${encodeURIComponent(ref)}` : '';
      const response = await client.get(`${buildRepoPath(namespace, repo)}/contents/${encodedPath}${suffix}`);
      return {
        path: response.path,
        encoding: response.encoding,
        content: response.content,
        decoded: response.encoding === 'base64' ? Buffer.from(response.content, 'base64').toString('utf8') : response.content,
      };
    },

    async defaultBranchGet({ namespace, repo }) {
      const repository = await client.get(buildRepoPath(namespace, repo));
      return { name: repository.default_branch };
    },
  };
}
