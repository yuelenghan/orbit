import type { ConfluenceClient } from '../confluence/client.js';
export declare function runPermissionCommand(argv: string[], client: ConfluenceClient): Promise<{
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
} | {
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
