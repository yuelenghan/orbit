import { compactRecord } from '../lib/object.js';
export function createGroupService(client) {
    return {
        async searchGroups(input) {
            return client.get('/api/user_groups/search', compactRecord({
                q: input.query,
                p: input.page,
                ps: input.pageSize,
                f: input.fields,
                managed: input.managed,
            }));
        },
        async createGroup(input) {
            await client.post('/api/user_groups/create', undefined, compactRecord({
                name: input.group,
                description: input.description,
            }));
            return {
                action: 'create',
                group: input.group,
            };
        },
        async updateGroup(input) {
            await client.post('/api/user_groups/update', undefined, compactRecord({
                currentName: input.group,
                name: input.name,
                description: input.description,
            }));
            return {
                action: 'update',
                group: input.group,
                name: input.name,
            };
        },
        async deleteGroup(input) {
            await client.post('/api/user_groups/delete', undefined, {
                name: input.group,
            });
            return {
                action: 'delete',
                group: input.group,
            };
        },
        async listGroupUsers(input) {
            return client.get('/api/user_groups/users', compactRecord({
                name: input.group,
                p: input.page,
                ps: input.pageSize,
                q: input.query,
                selected: input.selected,
            }));
        },
        async addUserToGroup(input) {
            await client.post('/api/user_groups/add_user', undefined, {
                name: input.group,
                login: input.login,
            });
            return {
                action: 'add-user',
                group: input.group,
                login: input.login,
            };
        },
        async removeUserFromGroup(input) {
            await client.post('/api/user_groups/remove_user', undefined, {
                name: input.group,
                login: input.login,
            });
            return {
                action: 'remove-user',
                group: input.group,
                login: input.login,
            };
        },
    };
}
