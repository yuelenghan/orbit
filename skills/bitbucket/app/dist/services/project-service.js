import { getPaginatedValues } from '../lib/pagination.js';
function buildReviewerGroupsPath(projectKey) {
    return `/rest/api/latest/projects/${encodeURIComponent(projectKey)}/settings/reviewer-groups`;
}
export function createProjectService(client) {
    return {
        async list() {
            const response = await client.get('/rest/api/latest/projects');
            return response.values;
        },
        async get(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}`);
        },
        async create(params) {
            return client.post('/rest/api/latest/projects', {
                key: params.key,
                name: params.name,
                ...(params.description !== undefined ? { description: params.description } : {}),
            });
        },
        async update(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}`, {
                ...(params.name !== undefined ? { name: params.name } : {}),
                ...(params.description !== undefined ? { description: params.description } : {}),
            });
        },
        async delete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}`);
            return {
                deleted: true,
                projectKey: params.projectKey,
            };
        },
        async reviewerGroupList(params) {
            return getPaginatedValues(client, buildReviewerGroupsPath(params.projectKey));
        },
        async reviewerGroupCreate(params) {
            return client.post(buildReviewerGroupsPath(params.projectKey), {
                name: params.name,
                ...(params.description !== undefined ? { description: params.description } : {}),
                ...(params.avatarUrl !== undefined ? { avatarUrl: params.avatarUrl } : {}),
            });
        },
        async reviewerGroupGet(params) {
            return client.get(`${buildReviewerGroupsPath(params.projectKey)}/${encodeURIComponent(params.groupId)}`);
        },
        async reviewerGroupUpdate(params) {
            return client.put(`${buildReviewerGroupsPath(params.projectKey)}/${encodeURIComponent(params.groupId)}`, {
                ...(params.name !== undefined ? { name: params.name } : {}),
                ...(params.description !== undefined ? { description: params.description } : {}),
                ...(params.avatarUrl !== undefined ? { avatarUrl: params.avatarUrl } : {}),
            });
        },
        async reviewerGroupDelete(params) {
            await client.delete(`${buildReviewerGroupsPath(params.projectKey)}/${encodeURIComponent(params.groupId)}`);
            return {
                deleted: true,
                projectKey: params.projectKey,
                groupId: params.groupId,
            };
        },
        async mergeStrategyGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings/pull-requests/${encodeURIComponent(params.scmId)}`);
        },
        async mergeStrategySet(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings/pull-requests/${encodeURIComponent(params.scmId)}`, params.data);
        },
        async autoDeclineGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings/auto-decline`);
        },
        async autoDeclineSet(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings/auto-decline`, {
                enabled: params.enabled,
                ...(params.inactivityWeeks !== undefined ? { inactivityWeeks: params.inactivityWeeks } : {}),
            });
        },
        async autoDeclineDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings/auto-decline`);
            return { deleted: true, projectKey: params.projectKey };
        },
        async autoMergeGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings/auto-merge`);
        },
        async autoMergeSet(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings/auto-merge`, { enabled: params.enabled });
        },
        async autoMergeDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings/auto-merge`);
            return { deleted: true, projectKey: params.projectKey };
        },
        async avatar(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/avatar.png`);
        },
        async avatarUpdate(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/avatar.png`, params.data);
        },
        async hookAvatar(params) {
            return client.get(`/rest/api/latest/hooks/${encodeURIComponent(params.hookKey)}/avatar`);
        },
        async hookScripts(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/hook-scripts`);
        },
        async hookScriptSet(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/hook-scripts/${encodeURIComponent(params.scriptId)}`, params.data);
        },
        async hookScriptRemove(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/hook-scripts/${encodeURIComponent(params.scriptId)}`);
            return { deleted: true, projectKey: params.projectKey, scriptId: params.scriptId };
        },
        async settingsRestrictionGet(params) {
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings-restriction`;
            const query = new URLSearchParams();
            if (params.feature)
                query.set('feature', params.feature);
            const queryString = query.toString();
            return client.get(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
        },
        async settingsRestrictionSet(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings-restriction`, params.data);
        },
        async settingsRestrictionDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings-restriction`, params.data);
            return { deleted: true, projectKey: params.projectKey };
        },
        async settingsRestrictionAll(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings-restriction/all`);
        },
    };
}
