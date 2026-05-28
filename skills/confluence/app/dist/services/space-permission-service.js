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
function mapPermission(permission) {
    return {
        id: permission.id,
        operation: {
            key: permission.operation?.key,
            targetType: permission.operation?.targetType,
        },
        users: (permission.subjects?.user?.results ?? []).map(mapUser),
        groups: (permission.subjects?.group?.results ?? []).map(mapGroup),
        anonymousAccess: permission.anonymousAccess,
        unlicensedAccess: permission.unlicensedAccess,
    };
}
function buildListPath(params) {
    const query = new URLSearchParams({
        start: String(params.start),
        limit: String(params.limit),
    });
    if (params.operationKey) {
        query.set('operationKey', params.operationKey);
    }
    if (params.targetType) {
        query.set('targetType', params.targetType);
    }
    if (params.subjectType) {
        query.set('subjectType', params.subjectType);
    }
    if (params.subjectValue) {
        query.set('subjectValue', params.subjectValue);
    }
    return `/rest/api/space/${encodeURIComponent(params.key)}/permissions?${query.toString()}`;
}
export function createSpacePermissionService(client) {
    return {
        async listPage(params) {
            const response = await client.get(buildListPath(params));
            const results = (response.results ?? []).map(mapPermission);
            const hasMore = Boolean(response._links?.next);
            const nextStart = parseNextStart(response._links?.next);
            return {
                results,
                count: response.size ?? results.length,
                start: response.start ?? params.start,
                limit: response.limit ?? params.limit,
                hasMore,
                ...(hasMore && nextStart !== undefined ? { nextStart } : {}),
            };
        },
        async add(params) {
            const subject = params.username
                ? { type: 'user', identifier: params.username }
                : { type: 'group', identifier: params.groupName };
            const response = await client.post(`/rest/api/space/${encodeURIComponent(params.key)}/permission`, {
                subject,
                operation: {
                    key: params.operation,
                    target: params.targetType,
                },
            });
            return {
                id: response.id,
                operation: {
                    key: response.operation?.key ?? params.operation,
                    targetType: response.operation?.targetType ?? params.targetType,
                },
                subject: {
                    type: subject.type,
                    identifier: subject.identifier,
                },
                added: true,
            };
        },
        async remove(params) {
            await client.delete(`/rest/api/space/${encodeURIComponent(params.key)}/permission/${params.permissionId}`);
            return {
                key: params.key,
                permissionId: params.permissionId,
                removed: true,
            };
        },
        async listAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.listPage({
                    key: params.key,
                    start,
                    limit: params.batchSize,
                    operationKey: params.operationKey,
                    targetType: params.targetType,
                    subjectType: params.subjectType,
                    subjectValue: params.subjectValue,
                });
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
