import { getPaginatedValues } from '../lib/pagination.js';

function encodeSegment(segment) {
  return encodeURIComponent(segment);
}

function buildRepoPath(namespace, repo) {
  return `/repos/${encodeSegment(namespace)}/${encodeSegment(repo)}`;
}

function buildPullPath(namespace, repo) {
  return `${buildRepoPath(namespace, repo)}/pulls`;
}

export function createPullRequestService(client) {
  return {
    async list({ namespace, repo, state = 'open', head, base }) {
      const params = new URLSearchParams({ state, per_page: '100' });
      if (head) params.set('head', `${namespace}:${head}`);
      if (base) params.set('base', base);
      return getPaginatedValues(client, `${buildPullPath(namespace, repo)}?${params.toString()}`);
    },

    async get({ namespace, repo, number }) {
      return client.get(`${buildPullPath(namespace, repo)}/${encodeURIComponent(String(number))}`);
    },

    async changes({ namespace, repo, number }) {
      return getPaginatedValues(client, `${buildPullPath(namespace, repo)}/${encodeURIComponent(String(number))}/files?per_page=100`);
    },

    async diff({ namespace, repo, number }) {
      return client.getText(`${buildPullPath(namespace, repo)}/${encodeURIComponent(String(number))}`, {
        Accept: 'application/vnd.github.v3.diff',
      });
    },

    async activities({ namespace, repo, number }) {
      const issueTimeline = await getPaginatedValues(client, `${buildRepoPath(namespace, repo)}/issues/${encodeURIComponent(String(number))}/timeline?per_page=100`);
      const reviews = await getPaginatedValues(client, `${buildPullPath(namespace, repo)}/${encodeURIComponent(String(number))}/reviews?per_page=100`);
      return { timeline: issueTimeline, reviews };
    },

    async create({ namespace, repo, title, head, base, description }) {
      return client.post(buildPullPath(namespace, repo), {
        title,
        head,
        base,
        body: description,
      });
    },

    async update({ namespace, repo, number, title, description, base }) {
      return client.patch(`${buildPullPath(namespace, repo)}/${encodeURIComponent(String(number))}`, {
        ...(title === undefined ? {} : { title }),
        ...(description === undefined ? {} : { body: description }),
        ...(base === undefined ? {} : { base }),
      });
    },

    async comment({ namespace, repo, number, text }) {
      return client.post(`${buildRepoPath(namespace, repo)}/issues/${encodeURIComponent(String(number))}/comments`, { body: text });
    },

    async reviewComment({ namespace, repo, number, commitId, path, line, side, text }) {
      return client.post(`${buildPullPath(namespace, repo)}/${encodeURIComponent(String(number))}/comments`, {
        body: text,
        commit_id: commitId,
        path,
        line,
        side,
      });
    },

    async approve({ namespace, repo, number, body }) {
      return client.post(`${buildPullPath(namespace, repo)}/${encodeURIComponent(String(number))}/reviews`, {
        event: 'APPROVE',
        ...(body ? { body } : {}),
      });
    },

    async requestedReviewers({ namespace, repo, number }) {
      return client.get(`${buildPullPath(namespace, repo)}/${encodeURIComponent(String(number))}/requested_reviewers`);
    },
  };
}
