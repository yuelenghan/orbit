import type { ConfluenceClient } from '../confluence/client.js';
export declare function createPageLabelService(client: ConfluenceClient): {
    listPage(params: {
        id: string;
        prefix?: string;
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            id: string | undefined;
            prefix: string | undefined;
            name: string | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    listAll(params: {
        id: string;
        prefix?: string;
        batchSize: number;
    }): Promise<{
        results: {
            id: string | undefined;
            prefix: string | undefined;
            name: string | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
    list(params: {
        id: string;
        prefix?: string;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            id: string | undefined;
            prefix: string | undefined;
            name: string | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    add(params: {
        id: string;
        name: string;
    }): Promise<{
        id: string;
        results: {
            id: string | undefined;
            prefix: string | undefined;
            name: string | undefined;
        }[];
        count: number;
    }>;
    remove(params: {
        id: string;
        name: string;
    }): Promise<{
        id: string;
        name: string;
        removed: true;
    }>;
};
