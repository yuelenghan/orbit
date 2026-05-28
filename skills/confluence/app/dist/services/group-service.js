import { buildPagedPath, parseNextStart } from '../lib/pagination.js';
function mapGroup(group) {
    return {
        type: group.type,
        id: group.id,
        name: group.name,
    };
}
function mapGroupMember(member) {
    return {
        type: member.type,
        accountId: member.accountId,
        username: member.username,
        userKey: member.userKey,
        displayName: member.displayName,
    };
}
export function createGroupService(client) {
    return {
        async getByName(params) {
            const group = await client.get(`/rest/api/group/${encodeURIComponent(params.name)}`);
            return mapGroup(group);
        },
        async listPage(params) {
            const response = await client.get(buildPagedPath('/rest/api/group', params));
            const results = (response.results ?? []).map(mapGroup);
            const hasMore = Boolean(response._links?.next);
            const nextStart = parseNextStart(response._links?.next);
            return {
                results,
                count: results.length,
                start: response.start ?? params.start,
                limit: response.limit ?? params.limit,
                hasMore,
                ...(hasMore && nextStart !== undefined ? { nextStart } : {}),
            };
        },
        async listAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.listPage({ start, limit: params.batchSize });
                results.push(...page.results);
                if (!page.hasMore) {
                    break;
                }
                start = page.nextStart ?? page.start + page.limit;
            }
            return {
                results,
                count: results.length,
                fetchedAll: true,
            };
        },
        async membersPage(params) {
            const response = await client.get(buildPagedPath(`/rest/api/group/${encodeURIComponent(params.name)}/member`, params));
            const results = (response.results ?? []).map(mapGroupMember);
            const hasMore = Boolean(response._links?.next);
            const nextStart = parseNextStart(response._links?.next);
            return {
                name: params.name,
                results,
                count: results.length,
                start: response.start ?? params.start,
                limit: response.limit ?? params.limit,
                hasMore,
                ...(hasMore && nextStart !== undefined ? { nextStart } : {}),
            };
        },
        async membersAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.membersPage({ name: params.name, start, limit: params.batchSize });
                results.push(...page.results);
                if (!page.hasMore) {
                    break;
                }
                start = page.nextStart ?? page.start + page.limit;
            }
            return {
                name: params.name,
                results,
                count: results.length,
                fetchedAll: true,
            };
        },
        async addMember(params) {
            await client.put(`/rest/api/user/${encodeURIComponent(params.username)}/group/${encodeURIComponent(params.name)}`, {});
            return {
                group: params.name,
                username: params.username,
                added: true,
            };
        },
        async removeMember(params) {
            await client.delete(`/rest/api/user/${encodeURIComponent(params.username)}/group/${encodeURIComponent(params.name)}`);
            return {
                group: params.name,
                username: params.username,
                removed: true,
            };
        },
    };
}
