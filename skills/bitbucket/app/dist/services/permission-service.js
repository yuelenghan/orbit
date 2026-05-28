export function createPermissionService(client) {
    const buildGlobalUserPermissionPath = (params) => {
        const basePath = '/rest/api/latest/admin/permissions/users';
        if (!params) {
            return basePath;
        }
        return `${basePath}?name=${encodeURIComponent(params.user)}&permission=${encodeURIComponent(params.permission)}`;
    };
    const buildProjectUserPermissionPath = (params) => {
        const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/permissions/users`;
        if (!('user' in params) || !('permission' in params)) {
            return basePath;
        }
        return `${basePath}?name=${encodeURIComponent(params.user)}&permission=${encodeURIComponent(params.permission)}`;
    };
    const buildRepoUserPermissionPath = (params) => {
        const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/permissions/users`;
        if (!('user' in params) || !('permission' in params)) {
            return basePath;
        }
        return `${basePath}?name=${encodeURIComponent(params.user)}&permission=${encodeURIComponent(params.permission)}`;
    };
    const buildGlobalGroupPermissionPath = (params) => {
        const basePath = '/rest/api/latest/admin/permissions/groups';
        if (!params) {
            return basePath;
        }
        const query = new URLSearchParams({ name: params.group, ...(params.permission !== undefined ? { permission: params.permission } : {}) });
        return `${basePath}?${query.toString()}`;
    };
    const buildProjectGroupPermissionPath = (params) => {
        const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/permissions/groups`;
        if (!('group' in params)) {
            return basePath;
        }
        const query = new URLSearchParams({ name: params.group, ...(params.permission !== undefined ? { permission: params.permission } : {}) });
        return `${basePath}?${query.toString()}`;
    };
    const buildRepoGroupPermissionPath = (params) => {
        const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/permissions/groups`;
        if (!('group' in params)) {
            return basePath;
        }
        const query = new URLSearchParams({ name: params.group, ...(params.permission !== undefined ? { permission: params.permission } : {}) });
        return `${basePath}?${query.toString()}`;
    };
    return {
        async globalUserList() {
            const response = await client.get(buildGlobalUserPermissionPath());
            return response.values;
        },
        async globalGroupList() {
            const response = await client.get(buildGlobalGroupPermissionPath());
            return response.values;
        },
        async globalGroupGrant(params) {
            await client.put(buildGlobalGroupPermissionPath(params), {});
            return { granted: true, scope: 'global-group', group: params.group, permission: params.permission };
        },
        async globalGroupRevoke(params) {
            await client.delete(buildGlobalGroupPermissionPath(params));
            return {
                revoked: true,
                scope: 'global-group',
                group: params.group,
            };
        },
        async globalUserGrant(params) {
            return client.put(buildGlobalUserPermissionPath(params), {});
        },
        async globalUserRevoke(params) {
            await client.delete(buildGlobalUserPermissionPath(params));
            return {
                revoked: true,
                scope: 'global',
                user: params.user,
                permission: params.permission,
            };
        },
        async projectUserList(params) {
            const response = await client.get(buildProjectUserPermissionPath(params));
            return response.values;
        },
        async projectGroupList(params) {
            const response = await client.get(buildProjectGroupPermissionPath(params));
            return response.values;
        },
        async projectGroupGrant(params) {
            await client.put(buildProjectGroupPermissionPath(params), {});
            return { granted: true, scope: 'project-group', projectKey: params.projectKey, group: params.group, permission: params.permission };
        },
        async projectGroupRevoke(params) {
            await client.delete(buildProjectGroupPermissionPath(params));
            return {
                revoked: true,
                scope: 'project-group',
                projectKey: params.projectKey,
                group: params.group,
            };
        },
        async projectUserGrant(params) {
            return client.put(buildProjectUserPermissionPath(params), {});
        },
        async projectUserRevoke(params) {
            await client.delete(buildProjectUserPermissionPath(params));
            return {
                revoked: true,
                scope: 'project',
                projectKey: params.projectKey,
                user: params.user,
                permission: params.permission,
            };
        },
        async repoUserList(params) {
            const response = await client.get(buildRepoUserPermissionPath(params));
            return response.values;
        },
        async repoGroupList(params) {
            const response = await client.get(buildRepoGroupPermissionPath(params));
            return response.values;
        },
        async repoGroupGrant(params) {
            await client.put(buildRepoGroupPermissionPath(params), {});
            return { granted: true, scope: 'repo-group', projectKey: params.projectKey, repoSlug: params.repoSlug, group: params.group, permission: params.permission };
        },
        async repoGroupRevoke(params) {
            await client.delete(buildRepoGroupPermissionPath(params));
            return {
                revoked: true,
                scope: 'repo-group',
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                group: params.group,
            };
        },
        async repoUserGrant(params) {
            return client.put(buildRepoUserPermissionPath(params), {});
        },
        async repoUserRevoke(params) {
            await client.delete(buildRepoUserPermissionPath(params));
            return {
                revoked: true,
                scope: 'repository',
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                user: params.user,
                permission: params.permission,
            };
        },
        async globalGroupNone(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined)
                searchParams.set('filter', params.filter);
            const query = searchParams.toString();
            const path = query.length > 0
                ? `/rest/api/latest/admin/permissions/groups/none?${query}`
                : '/rest/api/latest/admin/permissions/groups/none';
            const response = await client.get(path);
            return response.values;
        },
        async globalUserNone(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined)
                searchParams.set('filter', params.filter);
            const query = searchParams.toString();
            const path = query.length > 0
                ? `/rest/api/latest/admin/permissions/users/none?${query}`
                : '/rest/api/latest/admin/permissions/users/none';
            const response = await client.get(path);
            return response.values;
        },
        async repoUserNone(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined)
                searchParams.set('filter', params.filter);
            const query = searchParams.toString();
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/permissions/users/none`;
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            const response = await client.get(path);
            return response.values;
        },
        async repoGroupNone(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined)
                searchParams.set('filter', params.filter);
            const query = searchParams.toString();
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/permissions/groups/none`;
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            const response = await client.get(path);
            return response.values;
        },
        async repoDeleteAll(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/permissions`);
            return {
                revoked: true,
                scope: 'repo-all',
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
            };
        },
        async repoSearch(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined)
                searchParams.set('filter', params.filter);
            if (params.permission !== undefined)
                searchParams.set('permission', params.permission);
            const query = searchParams.toString();
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/permissions/search`;
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            const response = await client.get(path);
            return response.values;
        },
        async projectUserNone(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined)
                searchParams.set('filter', params.filter);
            const query = searchParams.toString();
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/permissions/users/none`;
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            const response = await client.get(path);
            return response.values;
        },
        async projectGroupNone(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined)
                searchParams.set('filter', params.filter);
            const query = searchParams.toString();
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/permissions/groups/none`;
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            const response = await client.get(path);
            return response.values;
        },
        async projectSearch(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined)
                searchParams.set('filter', params.filter);
            if (params.permission !== undefined)
                searchParams.set('permission', params.permission);
            const query = searchParams.toString();
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/permissions/search`;
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            const response = await client.get(path);
            return response.values;
        },
        async projectDeleteAll(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/permissions`);
            return {
                revoked: true,
                scope: 'project-all',
                projectKey: params.projectKey,
            };
        },
        async projectPermissionCheck(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/permissions/${encodeURIComponent(params.permission)}/all`);
        },
        async projectPermissionGrant(params) {
            await client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/permissions/${encodeURIComponent(params.permission)}/all`, {});
            return { granted: true, scope: 'project-permission-all', projectKey: params.projectKey, permission: params.permission };
        },
    };
}
