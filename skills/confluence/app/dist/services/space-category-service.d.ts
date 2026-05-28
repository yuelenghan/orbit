import type { ConfluenceClient } from '../confluence/client.js';
export declare function createSpaceCategoryService(client: ConfluenceClient): {
    listPage(params: {
        key: string;
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            id: string | undefined;
            prefix: string | undefined;
            name: string | undefined;
            label: string | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    listAll(params: {
        key: string;
        batchSize: number;
    }): Promise<{
        results: {
            id: string | undefined;
            prefix: string | undefined;
            name: string | undefined;
            label: string | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
    add(params: {
        key: string;
        name: string;
    }): Promise<never>;
    remove(params: {
        key: string;
        name: string;
    }): Promise<{
        key: string;
        name: string;
        removed: true;
    }>;
};
