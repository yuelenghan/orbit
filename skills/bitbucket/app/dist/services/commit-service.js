import { getPaginatedValues } from '../lib/pagination.js';
function normalizeChangeFile(change) {
    return {
        path: typeof change.path?.toString === 'function' ? change.path.toString() : change.path?.toString,
        type: change.type,
        executable: change.executable ?? false,
    };
}
function normalizeBuildStatus(status) {
    return {
        key: status.key,
        state: status.state,
        name: status.name,
        url: status.url,
        description: status.description,
    };
}
export function createCommitService(client) {
    return {
        async list(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits`);
        },
        async get(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}`);
        },
        async changes(params) {
            const changes = await getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/changes`);
            return changes.map(normalizeChangeFile);
        },
        async comments(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/comments`);
        },
        async commentCreate(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/comments`, { text: params.text });
        },
        async pullRequests(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/pull-requests`);
        },
        async buildStatus(params) {
            const response = await client.get(`/rest/build-status/1.0/commits/${encodeURIComponent(params.commitId)}`);
            const statuses = (response.values ?? []).map(normalizeBuildStatus);
            const countsByState = statuses.reduce((acc, status) => {
                if (!status.state) {
                    return acc;
                }
                acc[status.state] = (acc[status.state] ?? 0) + 1;
                return acc;
            }, {});
            return {
                commitId: params.commitId,
                total: statuses.length,
                countsByState,
                statuses,
            };
        },
        async buildStatusCreate(params) {
            await client.post(`/rest/build-status/latest/commits/${encodeURIComponent(params.commitId)}`, {
                key: params.key,
                state: params.state,
                url: params.url,
                ...(params.name !== undefined ? { name: params.name } : {}),
                ...(params.description !== undefined ? { description: params.description } : {}),
                projectKey: params.projectKey,
                repositorySlug: params.repoSlug,
            });
            return {
                created: true,
                commitId: params.commitId,
                key: params.key,
            };
        },
        async commentGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/comments/${encodeURIComponent(params.commentId)}`);
        },
        async commentUpdate(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/comments/${encodeURIComponent(params.commentId)}`, { text: params.text, version: params.version });
        },
        async commentDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/comments/${encodeURIComponent(params.commentId)}?version=${encodeURIComponent(String(params.version))}`);
            return {
                deleted: true,
                commitId: params.commitId,
                commentId: params.commentId,
            };
        },
        async diffPath(params) {
            const pathSegments = params.path
                .split('/')
                .filter((segment) => segment.length > 0)
                .map((segment) => encodeURIComponent(segment))
                .join('/');
            return client.getText(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/diff/${pathSegments}`);
        },
        async diffStatsSummary(params) {
            const pathSegments = params.path
                .split('/')
                .filter((segment) => segment.length > 0)
                .map((segment) => encodeURIComponent(segment))
                .join('/');
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/diff-stats-summary/${pathSegments}`);
        },
        async mergeBase(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/merge-base?otherCommitId=${encodeURIComponent(params.otherCommitId)}`);
        },
        async watch(params) {
            await client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/watch`, {});
            return { watching: true };
        },
        async unwatch(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/watch`);
            return { watching: false };
        },
        async commentReact(params) {
            await client.put(`/rest/comment-likes/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/comments/${encodeURIComponent(params.commentId)}/reactions/${encodeURIComponent(params.emoticon)}`, {});
            return { reacted: true };
        },
        async commentUnreact(params) {
            await client.delete(`/rest/comment-likes/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/comments/${encodeURIComponent(params.commentId)}/reactions/${encodeURIComponent(params.emoticon)}`);
            return { unreacted: true };
        },
    };
}
