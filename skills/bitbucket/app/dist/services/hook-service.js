import { getPaginatedValues } from '../lib/pagination.js';
function toHooksCollectionPath(params) {
    return `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/settings/hooks`;
}
function toProjectHooksCollectionPath(params) {
    return `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/settings/hooks`;
}
function normalizeHook(hook) {
    return {
        key: hook.key,
        name: hook.name,
        description: hook.description,
        type: hook.type,
        enabled: hook.enabled ?? false,
        configured: hook.configured ?? false,
        scopeType: hook.scope?.type,
    };
}
export function createHookService(client) {
    function toHookItemPath(params) {
        return `${toHooksCollectionPath(params)}/${encodeURIComponent(params.hookKey)}`;
    }
    return {
        async list(params) {
            const hooks = await getPaginatedValues(client, toHooksCollectionPath(params));
            return hooks.map(normalizeHook);
        },
        async get(params) {
            const response = await client.get(toHookItemPath(params));
            return normalizeHook(response);
        },
        async enable(params) {
            await client.put(`${toHookItemPath(params)}/enabled`, {});
            return {
                enabled: true,
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                hookKey: params.hookKey,
            };
        },
        async disable(params) {
            await client.delete(`${toHookItemPath(params)}/enabled`);
            return {
                enabled: false,
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                hookKey: params.hookKey,
            };
        },
        async projectList(params) {
            const hooks = await getPaginatedValues(client, toProjectHooksCollectionPath(params));
            return hooks.map(normalizeHook);
        },
        async projectEnable(params) {
            await client.put(`${toProjectHooksCollectionPath(params)}/${encodeURIComponent(params.hookKey)}/enabled`, {});
            return {
                enabled: true,
                projectKey: params.projectKey,
                hookKey: params.hookKey,
            };
        },
        async projectDisable(params) {
            await client.delete(`${toProjectHooksCollectionPath(params)}/${encodeURIComponent(params.hookKey)}/enabled`);
            return {
                enabled: false,
                projectKey: params.projectKey,
                hookKey: params.hookKey,
            };
        },
        async repoGet(params) {
            return client.get(toHookItemPath(params));
        },
        async repoDelete(params) {
            await client.delete(toHookItemPath(params));
            return {
                deleted: true,
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                hookKey: params.hookKey,
            };
        },
        async repoSettingsGet(params) {
            return client.get(`${toHookItemPath(params)}/settings`);
        },
        async repoSettingsUpdate(params) {
            return client.put(`${toHookItemPath(params)}/settings`, params.data);
        },
        async projectGet(params) {
            return client.get(`${toProjectHooksCollectionPath(params)}/${encodeURIComponent(params.hookKey)}`);
        },
        async projectSettingsGet(params) {
            return client.get(`${toProjectHooksCollectionPath(params)}/${encodeURIComponent(params.hookKey)}/settings`);
        },
        async projectSettingsUpdate(params) {
            return client.put(`${toProjectHooksCollectionPath(params)}/${encodeURIComponent(params.hookKey)}/settings`, params.data);
        },
    };
}
