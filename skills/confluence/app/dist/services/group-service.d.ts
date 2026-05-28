import type { ConfluenceClient } from '../confluence/client.js';
export declare function createGroupService(client: ConfluenceClient): {
    getByName(params: {
        name: string;
    }): Promise<{
        type: string | undefined;
        id: string | undefined;
        name: string | undefined;
    }>;
    listPage(params: {
        start: number;
        limit: number;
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
    listAll(params: {
        batchSize: number;
    }): Promise<{
        results: {
            type: string | undefined;
            id: string | undefined;
            name: string | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
    membersPage(params: {
        name: string;
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        name: string;
        results: {
            type: string | undefined;
            accountId: string | undefined;
            username: string | undefined;
            userKey: string | undefined;
            displayName: string | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    membersAll(params: {
        name: string;
        batchSize: number;
    }): Promise<{
        name: string;
        results: {
            type: string | undefined;
            accountId: string | undefined;
            username: string | undefined;
            userKey: string | undefined;
            displayName: string | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
    addMember(params: {
        name: string;
        username: string;
    }): Promise<{
        group: string;
        username: string;
        added: true;
    }>;
    removeMember(params: {
        name: string;
        username: string;
    }): Promise<{
        group: string;
        username: string;
        removed: true;
    }>;
};
