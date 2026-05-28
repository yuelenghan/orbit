import { parseNextStart } from '../lib/pagination.js';
import { mapIdentityUser } from './identity-user-shape.js';
function mapGroup(group) {
    return {
        type: group.type,
        id: group.id,
        name: group.name,
    };
}
function mapPermission(entry) {
    return {
        operation: entry.operation,
        anonymousAccess: entry.anonymousAccess ?? false,
        unlicensedAccess: entry.unlicensedAccess ?? false,
        target: {
            type: entry.target?.type,
            key: entry.target?.key,
            id: entry.target?.id,
            title: entry.target?.title,
        },
        users: (entry.subjects?.user?.results ?? []).map(mapIdentityUser),
        groups: (entry.subjects?.group?.results ?? []).map(mapGroup),
    };
}
function buildPermissionPath(params) {
    const query = new URLSearchParams({
        start: String(params.start),
        limit: String(params.limit),
    });
    if (params.subjectType === 'user') {
        if (params.accountId !== undefined)
            query.set('accountId', params.accountId);
        if (params.username !== undefined)
            query.set('username', params.username);
        if (params.userKey !== undefined)
            query.set('userKey', params.userKey);
    }
    else {
        if (params.groupName !== undefined)
            query.set('groupName', params.groupName);
        if (params.groupId !== undefined)
            query.set('groupId', params.groupId);
    }
    return `/rest/api/permissions/check?${query.toString()}`;
}
export function createPermissionService(client) {
    return {
        async checkUserPage(params) {
            const response = await client.get(buildPermissionPath({
                subjectType: 'user',
                ...params,
            }));
            const results = (response.results ?? []).map(mapPermission);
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
        async checkUserAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.checkUserPage({ ...params, start, limit: params.batchSize });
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
        async checkGroupPage(params) {
            const response = await client.get(buildPermissionPath({
                subjectType: 'group',
                ...params,
            }));
            const results = (response.results ?? []).map(mapPermission);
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
        async checkGroupAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.checkGroupPage({ ...params, start, limit: params.batchSize });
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
    };
}
