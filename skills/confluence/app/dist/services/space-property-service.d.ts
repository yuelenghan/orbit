import type { ConfluenceClient } from '../confluence/client.js';
export declare function createSpacePropertyService(client: ConfluenceClient): {
    listPage(params: {
        key: string;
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
        key: string;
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
    get(params: {
        key: string;
        propertyKey: string;
    }): Promise<{
        id: string | undefined;
        key: string | undefined;
        value: unknown;
        version: number | undefined;
    }>;
    set(params: {
        key: string;
        propertyKey: string;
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
        key: string;
        propertyKey: string;
    }): Promise<{
        key: string;
        propertyKey: string;
        deleted: true;
    }>;
};
