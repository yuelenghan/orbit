import type { ConfluenceClient } from '../confluence/client.js';
export declare function runGroupCommand(argv: string[], client: ConfluenceClient): Promise<{
    type: string | undefined;
    id: string | undefined;
    name: string | undefined;
} | {
    nextStart?: number | undefined;
    results: {
        type: string | undefined;
        id: string | undefined;
        name: string | undefined;
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    results: {
        type: string | undefined;
        id: string | undefined;
        name: string | undefined;
    }[];
    count: number;
    fetchedAll: true;
} | {
    nextStart?: number | undefined;
    name: string;
    results: {
        type: string | undefined;
        accountId: string | undefined;
        username: string | undefined;
        userKey: string | undefined;
        displayName: string | undefined;
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    name: string;
    results: {
        type: string | undefined;
        accountId: string | undefined;
        username: string | undefined;
        userKey: string | undefined;
        displayName: string | undefined;
    }[];
    count: number;
    fetchedAll: true;
} | {
    group: string;
    username: string;
    added: true;
} | {
    group: string;
    username: string;
    removed: true;
}>;
