export function createUserService(client) {
    const buildAdminUserPath = (params) => {
        const searchParams = new URLSearchParams();
        if (params?.userSlug !== undefined)
            searchParams.set('name', params.userSlug);
        if (params?.displayName !== undefined)
            searchParams.set('displayName', params.displayName);
        if (params?.emailAddress !== undefined)
            searchParams.set('emailAddress', params.emailAddress);
        if (params?.password !== undefined)
            searchParams.set('password', params.password);
        if (params?.notify !== undefined)
            searchParams.set('notify', String(params.notify));
        if (params?.addToDefaultGroup !== undefined)
            searchParams.set('addToDefaultGroup', String(params.addToDefaultGroup));
        const query = searchParams.toString();
        return query.length > 0 ? `/rest/api/latest/admin/users?${query}` : '/rest/api/latest/admin/users';
    };
    return {
        async list(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined) {
                searchParams.set('filter', params.filter);
            }
            const query = searchParams.toString();
            const path = query.length > 0
                ? `/rest/api/latest/users?${query}`
                : '/rest/api/latest/users';
            const response = await client.get(path);
            if (Array.isArray(response)) {
                return response;
            }
            return response.values ?? [];
        },
        async get(params) {
            return client.get(`/rest/api/latest/users/${encodeURIComponent(params.userSlug)}`);
        },
        async adminList(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined) {
                searchParams.set('filter', params.filter);
            }
            const query = searchParams.toString();
            const path = query.length > 0
                ? `/rest/api/latest/admin/users?${query}`
                : '/rest/api/latest/admin/users';
            const response = await client.get(path);
            if (Array.isArray(response)) {
                return response;
            }
            return response.values ?? [];
        },
        async adminCreate(params) {
            const response = await client.post(buildAdminUserPath(params), undefined);
            return response ?? { created: true };
        },
        async adminDelete(params) {
            await client.delete(buildAdminUserPath({ userSlug: params.userSlug }));
            return { deleted: true, userSlug: params.userSlug };
        },
        async adminUpdate(params) {
            return client.put('/rest/api/latest/admin/users', {
                name: params.userSlug,
                ...(params.displayName !== undefined ? { displayName: params.displayName } : {}),
                ...(params.email !== undefined ? { email: params.email } : {}),
            });
        },
        async adminAddGroup(params) {
            return client.post('/rest/api/latest/admin/users/add-group', {
                context: params.userSlug,
                itemName: params.groupName,
            });
        },
        async adminRemoveGroup(params) {
            return client.post('/rest/api/latest/admin/users/remove-group', {
                context: params.userSlug,
                itemName: params.groupName,
            });
        },
        async adminAddGroups(params) {
            return client.post('/rest/api/latest/admin/users/add-groups', {
                user: params.name,
                groups: params.groups,
            });
        },
        async adminClearCaptcha(params) {
            await client.delete(`/rest/api/latest/admin/users/captcha?name=${encodeURIComponent(params.name)}`);
            return { cleared: true, name: params.name };
        },
        async adminSetCredentials(params) {
            await client.put('/rest/api/latest/admin/users/credentials', {
                name: params.name,
                password: params.password,
                passwordConfirm: params.passwordConfirm,
            });
            return { updated: true, name: params.name };
        },
        async adminErasureGet(params) {
            return client.get(`/rest/api/latest/admin/users/erasure?name=${encodeURIComponent(params.name)}`);
        },
        async adminErasureCreate(params) {
            return client.post('/rest/api/latest/admin/users/erasure', {
                name: params.name,
            });
        },
        async adminMoreMembers(params) {
            return client.get(`/rest/api/latest/admin/users/more-members?context=${encodeURIComponent(params.context)}`);
        },
        async adminMoreNonMembers(params) {
            return client.get(`/rest/api/latest/admin/users/more-non-members?context=${encodeURIComponent(params.context)}`);
        },
        async adminRename(params) {
            return client.post('/rest/api/latest/admin/users/rename', {
                name: params.name,
                newName: params.newName,
            });
        },
        async adminDirectories() {
            return client.get('/rest/api/latest/admin/user-directories');
        },
        async update(params) {
            return client.put('/rest/api/latest/users', params.data);
        },
        async setCredentials(params) {
            return client.put('/rest/api/latest/users/credentials', params.data);
        },
        async avatarUpdate(params) {
            return client.post(`/rest/api/latest/users/${encodeURIComponent(params.userSlug)}/avatar.png`, {});
        },
        async avatarDelete(params) {
            await client.delete(`/rest/api/latest/users/${encodeURIComponent(params.userSlug)}/avatar.png`);
            return { deleted: true, userSlug: params.userSlug };
        },
        async settingsGet(params) {
            return client.get(`/rest/api/latest/users/${encodeURIComponent(params.userSlug)}/settings`);
        },
        async settingsUpdate(params) {
            return client.post(`/rest/api/latest/users/${encodeURIComponent(params.userSlug)}/settings`, params.data);
        },
        async adminAddGroupDeprecated(params) {
            return client.post('/rest/api/latest/admin/users/add-group', {
                context: params.name,
                itemName: params.group,
            });
        },
    };
}
