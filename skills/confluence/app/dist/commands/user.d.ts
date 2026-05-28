import type { ConfluenceClient } from '../confluence/client.js';
export declare function runUserCommand(argv: string[], client: ConfluenceClient): Promise<{
    type: string | undefined;
    accountId: string | undefined;
    username: string | undefined;
    userKey: string | undefined;
    displayName: string | undefined;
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
}>;
