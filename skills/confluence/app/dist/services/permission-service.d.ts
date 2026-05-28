import type { ConfluenceClient } from '../confluence/client.js';
export declare function createPermissionService(client: ConfluenceClient): {
    checkUserPage(params: {
        accountId?: string;
        username?: string;
        userKey?: string;
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            operation: string | undefined;
            anonymousAccess: boolean;
            unlicensedAccess: boolean;
            target: {
                type: string | undefined;
                key: string | undefined;
                id: string | undefined;
                title: string | undefined;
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
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    checkUserAll(params: {
        accountId?: string;
        username?: string;
        userKey?: string;
        batchSize: number;
    }): Promise<{
        results: {
            operation: string | undefined;
            anonymousAccess: boolean;
            unlicensedAccess: boolean;
            target: {
                type: string | undefined;
                key: string | undefined;
                id: string | undefined;
                title: string | undefined;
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
        }[];
        count: number;
        fetchedAll: true;
    }>;
    checkGroupPage(params: {
        groupName?: string;
        groupId?: string;
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            operation: string | undefined;
            anonymousAccess: boolean;
            unlicensedAccess: boolean;
            target: {
                type: string | undefined;
                key: string | undefined;
                id: string | undefined;
                title: string | undefined;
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
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    checkGroupAll(params: {
        groupName?: string;
        groupId?: string;
        batchSize: number;
    }): Promise<{
        results: {
            operation: string | undefined;
            anonymousAccess: boolean;
            unlicensedAccess: boolean;
            target: {
                type: string | undefined;
                key: string | undefined;
                id: string | undefined;
                title: string | undefined;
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
        }[];
        count: number;
        fetchedAll: true;
    }>;
};
