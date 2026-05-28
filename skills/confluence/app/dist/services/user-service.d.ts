import type { ConfluenceClient } from '../confluence/client.js';
export declare function createUserService(client: ConfluenceClient): {
    getByAccountId(params: {
        accountId: string;
    }): Promise<{
        type: string | undefined;
        accountId: string | undefined;
        username: string | undefined;
        userKey: string | undefined;
        displayName: string | undefined;
    }>;
    getByUsername(params: {
        username: string;
    }): Promise<{
        type: string | undefined;
        accountId: string | undefined;
        username: string | undefined;
        userKey: string | undefined;
        displayName: string | undefined;
    }>;
    getCurrent(): Promise<{
        type: string | undefined;
        accountId: string | undefined;
        username: string | undefined;
        userKey: string | undefined;
        displayName: string | undefined;
    }>;
    groupsByAccountId(params: {
        accountId: string;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            type: string | undefined;
            id: string | undefined;
            name: string | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    groupsByUsername(params: {
        username: string;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            type: string | undefined;
            id: string | undefined;
            name: string | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
};
