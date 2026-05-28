import type { ConfluenceClient } from '../confluence/client.js';
export declare function createWebhookService(client: ConfluenceClient): {
    listPage(params: {
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            id: string | undefined;
            name: string | undefined;
            url: string | undefined;
            events: string[];
            enabled: boolean | undefined;
            description: string | undefined;
            filters: Record<string, unknown> | undefined;
            configuration: Record<string, unknown> | undefined;
            createdDate: string | undefined;
            updatedDate: string | undefined;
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
            id: string | undefined;
            name: string | undefined;
            url: string | undefined;
            events: string[];
            enabled: boolean | undefined;
            description: string | undefined;
            filters: Record<string, unknown> | undefined;
            configuration: Record<string, unknown> | undefined;
            createdDate: string | undefined;
            updatedDate: string | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
    get(params: {
        id: string;
    }): Promise<{
        id: string | undefined;
        name: string | undefined;
        url: string | undefined;
        events: string[];
        enabled: boolean | undefined;
        description: string | undefined;
        filters: Record<string, unknown> | undefined;
        configuration: Record<string, unknown> | undefined;
        createdDate: string | undefined;
        updatedDate: string | undefined;
    }>;
    create(params: {
        name: string;
        url: string;
        events: string[];
        enabled?: boolean;
        description?: string;
        filters?: Record<string, unknown>;
        configuration?: Record<string, unknown>;
    }): Promise<{
        id: string | undefined;
        name: string | undefined;
        url: string | undefined;
        events: string[];
        enabled: boolean | undefined;
        description: string | undefined;
        filters: Record<string, unknown> | undefined;
        configuration: Record<string, unknown> | undefined;
        createdDate: string | undefined;
        updatedDate: string | undefined;
    }>;
    update(params: {
        id: string;
        name?: string;
        url?: string;
        events?: string[];
        enabled?: boolean;
        description?: string;
        filters?: Record<string, unknown>;
        configuration?: Record<string, unknown>;
    }): Promise<{
        id: string | undefined;
        name: string | undefined;
        url: string | undefined;
        events: string[];
        enabled: boolean | undefined;
        description: string | undefined;
        filters: Record<string, unknown> | undefined;
        configuration: Record<string, unknown> | undefined;
        createdDate: string | undefined;
        updatedDate: string | undefined;
    }>;
    delete(params: {
        id: string;
    }): Promise<{
        id: string;
        deleted: true;
    }>;
};
