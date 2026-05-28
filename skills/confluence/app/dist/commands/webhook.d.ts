import type { ConfluenceClient } from '../confluence/client.js';
export declare function runWebhookCommand(argv: string[], client: ConfluenceClient): Promise<{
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
} | {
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
} | {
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
} | {
    id: string;
    deleted: true;
}>;
