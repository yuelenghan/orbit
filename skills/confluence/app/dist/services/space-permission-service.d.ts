import type { ConfluenceClient } from '../confluence/client.js';
export declare function createSpacePermissionService(client: ConfluenceClient): {
    listPage(params: {
        key: string;
        start: number;
        limit: number;
        operationKey?: string;
        targetType?: string;
        subjectType?: "user" | "group";
        subjectValue?: string;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            id: number | undefined;
            operation: {
                key: string | undefined;
                targetType: string | undefined;
            };
            users: {
                type: string | undefined;
                accountId: string | undefined;
                username: string | undefined;
                userKey: string | undefined;
                displayName: string | undefined;
            }[];
            groups: {
                type: string | undefined;
                id: string | undefined;
                name: string | undefined;
            }[];
            anonymousAccess: boolean | undefined;
            unlicensedAccess: boolean | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    add(params: {
        key: string;
        operation: string;
        targetType: string;
        username?: string;
        groupName?: string;
    }): Promise<{
        id: number | undefined;
        operation: {
            key: string;
            targetType: string;
        };
        subject: {
            type: string;
            identifier: string | undefined;
        };
        added: true;
    }>;
    remove(params: {
        key: string;
        permissionId: number;
    }): Promise<{
        key: string;
        permissionId: number;
        removed: true;
    }>;
    listAll(params: {
        key: string;
        batchSize: number;
        operationKey?: string;
        targetType?: string;
        subjectType?: "user" | "group";
        subjectValue?: string;
    }): Promise<{
        results: {
            id: number | undefined;
            operation: {
                key: string | undefined;
                targetType: string | undefined;
            };
            users: {
                type: string | undefined;
                accountId: string | undefined;
                username: string | undefined;
                userKey: string | undefined;
                displayName: string | undefined;
            }[];
            groups: {
                type: string | undefined;
                id: string | undefined;
                name: string | undefined;
            }[];
            anonymousAccess: boolean | undefined;
            unlicensedAccess: boolean | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
};
