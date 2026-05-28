import type { ConfluenceClient } from '../confluence/client.js';
type SpaceListFilters = {
    type?: 'global' | 'personal';
    status?: 'current' | 'archived';
    label?: string;
    favourite?: boolean;
    expand?: string[];
};
export declare function createSpaceService(client: ConfluenceClient): {
    list(): Promise<{
        key: string | undefined;
        name: string | undefined;
        type: string | undefined;
        status: string | undefined;
        homepageId: string | undefined;
    }[]>;
    listPage(params: {
        start: number;
        limit: number;
    } & SpaceListFilters): Promise<{
        nextStart?: number | undefined;
        results: {
            key: string | undefined;
            name: string | undefined;
            type: string | undefined;
            status: string | undefined;
            homepageId: string | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    listAll(params: {
        batchSize: number;
    } & SpaceListFilters): Promise<{
        results: {
            key: string | undefined;
            name: string | undefined;
            type: string | undefined;
            status: string | undefined;
            homepageId: string | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
    get(params: {
        key: string;
        expand?: string[];
    }): Promise<{
        key: string | undefined;
        name: string | undefined;
        type: string | undefined;
        status: string | undefined;
        homepageId: string | undefined;
    }>;
    listContentPage(params: {
        key: string;
        type?: "page" | "blogpost";
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            id: string | undefined;
            title: string | undefined;
            type: string | undefined;
            status: string | undefined;
            space: {
                key?: string;
                name?: string;
            } | undefined;
            version: number | undefined;
            url: string | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    listContentAll(params: {
        key: string;
        type?: "page" | "blogpost";
        batchSize: number;
    }): Promise<{
        results: {
            id: string | undefined;
            title: string | undefined;
            type: string | undefined;
            status: string | undefined;
            space: {
                key?: string;
                name?: string;
            } | undefined;
            version: number | undefined;
            url: string | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
};
export {};
