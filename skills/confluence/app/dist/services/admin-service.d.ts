import type { ConfluenceClient } from '../confluence/client.js';
export declare function createAdminService(client: ConfluenceClient): {
    accessModeGet(): Promise<{
        enabled: boolean | undefined;
        mode: string | undefined;
        status: string | undefined;
        message: string | undefined;
    }>;
    longtaskListPage(params: {
        start: number;
        limit: number;
    }): Promise<{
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
    }>;
    longtaskListAll(params: {
        batchSize: number;
    }): Promise<{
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
    }>;
    longtaskGet(params: {
        id: string;
    }): Promise<{
        id: string | undefined;
        name: string | undefined;
        status: string | undefined;
        successful: boolean | undefined;
        finished: boolean | undefined;
        elapsedTime: number | undefined;
        percentageComplete: number | undefined;
        messages: string[];
    }>;
    longtaskWait(params: {
        id: string;
        intervalMs: number;
        timeoutMs: number;
    }): Promise<{
        completed: true;
        attempts: number;
        waitedMs: number;
        id: string | undefined;
        name: string | undefined;
        status: string | undefined;
        successful: boolean | undefined;
        finished: boolean | undefined;
        elapsedTime: number | undefined;
        percentageComplete: number | undefined;
        messages: string[];
    }>;
    auditSearchPage(params: {
        start: number;
        limit: number;
        text?: string;
        author?: string;
        from?: string;
        to?: string;
        categories?: string[];
    }): Promise<{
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
    }>;
    auditSearchAll(params: {
        batchSize: number;
        text?: string;
        author?: string;
        from?: string;
        to?: string;
        categories?: string[];
    }): Promise<{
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
};
