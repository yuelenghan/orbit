import type { ConfluenceClient } from '../confluence/client.js';
export declare function createPagePropertyService(client: ConfluenceClient): {
    listPage(params: {
        id: string;
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            id: string | undefined;
            key: string | undefined;
            value: unknown;
            version: number | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    listAll(params: {
        id: string;
        batchSize: number;
    }): Promise<{
        results: {
            id: string | undefined;
            key: string | undefined;
            value: unknown;
            version: number | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
    list(params: {
        id: string;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            id: string | undefined;
            key: string | undefined;
            value: unknown;
            version: number | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    get(params: {
        id: string;
        key: string;
    }): Promise<{
        id: string | undefined;
        key: string | undefined;
        value: unknown;
        version: number | undefined;
    }>;
    set(params: {
        id: string;
        key: string;
        value: unknown;
    }): Promise<{
        updated: true;
        id: string | undefined;
        key: string | undefined;
        value: unknown;
        version: number | undefined;
    } | {
        updated: false;
        id: string | undefined;
        key: string | undefined;
        value: unknown;
        version: number | undefined;
    }>;
    delete(params: {
        id: string;
        key: string;
    }): Promise<{
        id: string;
        key: string;
        deleted: true;
    }>;
};
