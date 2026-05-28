import type { ConfluenceClient } from '../confluence/client.js';
export declare function runAdminCommand(argv: string[], client: ConfluenceClient): Promise<{
    enabled: boolean | undefined;
    mode: string | undefined;
    status: string | undefined;
    message: string | undefined;
} | {
    id: string | undefined;
    name: string | undefined;
    status: string | undefined;
    successful: boolean | undefined;
    finished: boolean | undefined;
    elapsedTime: number | undefined;
    percentageComplete: number | undefined;
    messages: string[];
} | {
    nextStart?: number | undefined;
    results: {
        id: string | undefined;
        name: string | undefined;
        status: string | undefined;
        successful: boolean | undefined;
        finished: boolean | undefined;
        elapsedTime: number | undefined;
        percentageComplete: number | undefined;
        messages: string[];
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    results: {
        id: string | undefined;
        name: string | undefined;
        status: string | undefined;
        successful: boolean | undefined;
        finished: boolean | undefined;
        elapsedTime: number | undefined;
        percentageComplete: number | undefined;
        messages: string[];
    }[];
    count: number;
    fetchedAll: true;
} | {
    nextStart?: number | undefined;
    results: {
        id: string | undefined;
        summary: string | undefined;
        category: string | undefined;
        createdAt: string | undefined;
        author: {
            displayName?: string;
            username?: string;
            userKey?: string;
            accountId?: string;
        } | undefined;
        remoteAddress: string | undefined;
        changedValues: {
            key?: string;
            oldValue?: string;
            newValue?: string;
        }[];
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    results: {
        id: string | undefined;
        summary: string | undefined;
        category: string | undefined;
        createdAt: string | undefined;
        author: {
            displayName?: string;
            username?: string;
            userKey?: string;
            accountId?: string;
        } | undefined;
        remoteAddress: string | undefined;
        changedValues: {
            key?: string;
            oldValue?: string;
            newValue?: string;
        }[];
    }[];
    count: number;
    fetchedAll: true;
}>;
