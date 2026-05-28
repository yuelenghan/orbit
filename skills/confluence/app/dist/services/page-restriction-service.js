function mapUser(user) {
    return {
        type: user.type,
        username: user.username,
        userKey: user.userKey,
        accountId: user.accountId,
        displayName: user.displayName,
    };
}
function mapGroup(group) {
    return {
        type: group.type,
        id: group.id,
        name: group.name,
    };
}
function mapRestrictionEntry(entry) {
    return {
        operation: entry.operation,
        users: (entry.restrictions?.user?.results ?? []).map(mapUser),
        groups: (entry.restrictions?.group?.results ?? []).map(mapGroup),
    };
}
function buildOperationPath(params) {
    return `/rest/api/content/${encodeURIComponent(params.id)}/restriction/byOperation/${encodeURIComponent(params.operation)}`;
}
function mapRestrictionUsersForPayload(users) {
    return users.map((item) => ({
        type: item.type ?? 'known',
        ...(item.accountId !== undefined ? { accountId: item.accountId } : {}),
        ...(item.username !== undefined ? { username: item.username } : {}),
        ...(item.userKey !== undefined ? { userKey: item.userKey } : {}),
    }));
}
function mapRestrictionGroupsForPayload(groups) {
    return groups.map((item) => ({
        type: item.type ?? 'group',
        ...(item.id !== undefined ? { id: item.id } : {}),
        ...(item.name !== undefined ? { name: item.name } : {}),
    }));
}
function matchesUser(user, target) {
    if (target.accountId !== undefined)
        return user.accountId === target.accountId;
    if (target.username !== undefined)
        return user.username === target.username;
    if (target.userKey !== undefined)
        return user.userKey === target.userKey;
    return false;
}
function matchesGroup(group, target) {
    if (target.id !== undefined)
        return group.id === target.id;
    if (target.name !== undefined)
        return group.name === target.name;
    return false;
}
export function createPageRestrictionService(client) {
    return {
        async list(params) {
            const response = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}/restriction/byOperation`);
            const operations = (response.results ?? []).map(mapRestrictionEntry);
            return {
                id: params.id,
                operations,
                count: operations.length,
            };
        },
        async get(params) {
            const response = await client.get(buildOperationPath(params));
            const mapped = mapRestrictionEntry(response);
            return {
                id: params.id,
                operation: mapped.operation ?? params.operation,
                users: mapped.users,
                groups: mapped.groups,
            };
        },
        async set(params) {
            await client.put(`/rest/api/content/${encodeURIComponent(params.id)}/restriction`, [
                {
                    operation: params.operation,
                    restrictions: {
                        user: mapRestrictionUsersForPayload(params.users),
                        group: mapRestrictionGroupsForPayload(params.groups),
                    },
                },
            ]);
            return this.get({ id: params.id, operation: params.operation });
        },
        async addUser(params) {
            const current = await this.get({ id: params.id, operation: params.operation });
            const alreadyExists = current.users.some((item) => matchesUser(item, params.user));
            if (alreadyExists) {
                return {
                    ...current,
                    updated: false,
                };
            }
            const updated = await this.set({
                id: params.id,
                operation: params.operation,
                users: [...current.users, { type: 'known', ...params.user }],
                groups: current.groups,
            });
            return {
                ...updated,
                updated: true,
            };
        },
        async removeUser(params) {
            const current = await this.get({ id: params.id, operation: params.operation });
            const remainingUsers = current.users.filter((item) => !matchesUser(item, params.user));
            if (remainingUsers.length === current.users.length) {
                return {
                    ...current,
                    updated: false,
                };
            }
            const updated = await this.set({
                id: params.id,
                operation: params.operation,
                users: remainingUsers,
                groups: current.groups,
            });
            return {
                ...updated,
                updated: true,
            };
        },
        async addGroup(params) {
            const current = await this.get({ id: params.id, operation: params.operation });
            const alreadyExists = current.groups.some((item) => matchesGroup(item, params.group));
            if (alreadyExists) {
                return {
                    ...current,
                    updated: false,
                };
            }
            const updated = await this.set({
                id: params.id,
                operation: params.operation,
                users: current.users,
                groups: [...current.groups, { type: 'group', ...params.group }],
            });
            return {
                ...updated,
                updated: true,
            };
        },
        async removeGroup(params) {
            const current = await this.get({ id: params.id, operation: params.operation });
            const remainingGroups = current.groups.filter((item) => !matchesGroup(item, params.group));
            if (remainingGroups.length === current.groups.length) {
                return {
                    ...current,
                    updated: false,
                };
            }
            const updated = await this.set({
                id: params.id,
                operation: params.operation,
                users: current.users,
                groups: remainingGroups,
            });
            return {
                ...updated,
                updated: true,
            };
        },
    };
}
