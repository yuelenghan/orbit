import type { ConfluenceClient } from '../confluence/client.js';
export declare function createSearchService(client: ConfluenceClient): {
    searchContentPage(params: {
        cql: string;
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
    searchContentAll(params: {
        cql: string;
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
    pagesPage(params: {
        cql: string;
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
    pagesAll(params: {
        cql: string;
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
    searchAllPage(params: {
        cql: string;
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            user?: {
                type?: string;
                username?: string;
                userKey?: string;
                displayName?: string;
                accountId?: string;
            } | undefined;
            space?: {
                key?: string;
                name?: string;
                type?: string;
                status?: string;
            } | undefined;
            content?: {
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
            } | undefined;
            title: string | undefined;
            excerpt: string | undefined;
            url: string | undefined;
            entityType: string | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    searchAllAll(params: {
        cql: string;
        batchSize: number;
    }): Promise<{
        results: {
            user?: {
                type?: string;
                username?: string;
                userKey?: string;
                displayName?: string;
                accountId?: string;
            } | undefined;
            space?: {
                key?: string;
                name?: string;
                type?: string;
                status?: string;
            } | undefined;
            content?: {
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
            } | undefined;
            title: string | undefined;
            excerpt: string | undefined;
            url: string | undefined;
            entityType: string | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
};
