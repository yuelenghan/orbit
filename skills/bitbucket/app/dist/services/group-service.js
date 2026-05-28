export function createGroupService(client) {
    const buildAdminGroupPath = (params) => {
        const searchParams = new URLSearchParams();
        if (params && 'groupName' in params)
            searchParams.set('name', params.groupName);
        if (params && 'filter' in params && params.filter !== undefined)
            searchParams.set('filter', params.filter);
        const query = searchParams.toString();
        return query.length > 0 ? `/rest/api/latest/admin/groups?${query}` : '/rest/api/latest/admin/groups';
    };
    return {
        async list(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined) {
                searchParams.set('filter', params.filter);
            }
            const query = searchParams.toString();
            const path = query.length > 0
                ? `/rest/api/latest/groups?${query}`
                : '/rest/api/latest/groups';
            const response = await client.get(path);
            return response.values ?? [];
        },
        async members(params) {
            const searchParams = new URLSearchParams();
            searchParams.set('context', params.groupName);
            if (params.filter !== undefined) {
                searchParams.set('filter', params.filter);
            }
            const response = await client.get(`/rest/api/latest/admin/groups/more-members?${searchParams.toString()}`);
            return response.values ?? [];
        },
        async adminList(params) {
            const response = await client.get(buildAdminGroupPath(params));
            return response.values ?? [];
        },
        async adminCreate(params) {
            const response = await client.post(buildAdminGroupPath(params), undefined);
            return response ?? { created: true };
        },
        async adminDelete(params) {
            await client.delete(buildAdminGroupPath(params));
            return { deleted: true, groupName: params.groupName };
        },
        async adminAddUser(params) {
            return client.post('/rest/api/latest/admin/groups/add-user', {
                context: params.groupName,
                itemName: params.userSlug,
            });
        },
        async adminRemoveUser(params) {
            return client.post('/rest/api/latest/admin/groups/remove-user', {
                context: params.groupName,
                itemName: params.userSlug,
            });
        },
        async adminAddUsers(params) {
            return client.post('/rest/api/latest/admin/groups/add-users', {
                group: params.group,
                users: params.users,
            });
        },
        async moreNonMembers(params) {
            const searchParams = new URLSearchParams();
            searchParams.set('context', params.context);
            if (params.filter !== undefined) {
                searchParams.set('filter', params.filter);
            }
            const response = await client.get(`/rest/api/latest/admin/groups/more-non-members?${searchParams.toString()}`);
            return response.values ?? [];
        },
        async adminAddUserDeprecated(params) {
            return client.post('/rest/api/latest/admin/groups/add-user', {
                context: params.group,
                itemName: params.user,
            });
        },
        async adminRemoveUserDeprecated(params) {
            return client.post('/rest/api/latest/admin/groups/remove-user', {
                context: params.group,
                itemName: params.user,
            });
        },
    };
}
