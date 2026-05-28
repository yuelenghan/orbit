import { parseNextStart } from '../lib/pagination.js';
function mapUser(user) {
    return {
        type: user.type,
        accountId: user.accountId,
        username: user.username,
        userKey: user.userKey,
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
function buildGroupsPath(params) {
    const query = new URLSearchParams();
    if (params.accountId !== undefined) {
        query.set('accountId', params.accountId);
    }
    if (params.username !== undefined) {
        query.set('username', params.username);
    }
    return `/rest/api/user/memberof?${query.toString()}`;
}
export function createUserService(client) {
    return {
        async getByAccountId(params) {
            const user = await client.get(`/rest/api/user?accountId=${encodeURIComponent(params.accountId)}`);
            return mapUser(user);
        },
        async getByUsername(params) {
            const user = await client.get(`/rest/api/user?username=${encodeURIComponent(params.username)}`);
            return mapUser(user);
        },
        async getCurrent() {
            const user = await client.get('/rest/api/user/current');
            return mapUser(user);
        },
        async groupsByAccountId(params) {
            const response = await client.get(buildGroupsPath(params));
            const results = (response.results ?? []).map(mapGroup);
            const hasMore = Boolean(response._links?.next);
            return {
                results,
                count: results.length,
                start: response.start ?? 0,
                limit: response.limit ?? results.length,
                hasMore,
                ...(hasMore && parseNextStart(response._links?.next) !== undefined
                    ? { nextStart: parseNextStart(response._links?.next) }
                    : {}),
            };
        },
        async groupsByUsername(params) {
            const response = await client.get(buildGroupsPath(params));
            const results = (response.results ?? []).map(mapGroup);
            const hasMore = Boolean(response._links?.next);
            return {
                results,
                count: results.length,
                start: response.start ?? 0,
                limit: response.limit ?? results.length,
                hasMore,
                ...(hasMore && parseNextStart(response._links?.next) !== undefined
                    ? { nextStart: parseNextStart(response._links?.next) }
                    : {}),
            };
        },
    };
}
