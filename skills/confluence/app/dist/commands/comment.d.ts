import type { ConfluenceClient } from '../confluence/client.js';
export declare function runCommentCommand(argv: string[], client: ConfluenceClient): Promise<{
    id: string | undefined;
    type: string | undefined;
    status: string | undefined;
    title: string | undefined;
    body: {
        storage: {
            value: string | undefined;
            representation: string | undefined;
        };
    };
    version: number | undefined;
    url: string | undefined;
    created: string | undefined;
    author: {
        type?: string;
        accountId?: string;
        username?: string;
        userKey?: string;
        displayName?: string;
    } | undefined;
    parent: {
        id?: string;
        type?: string;
        title?: string;
    } | undefined;
    container: {
        id?: string;
        type?: string;
        title?: string;
    } | undefined;
} | {
    nextStart?: number | undefined;
    results: {
        id: string | undefined;
        type: string | undefined;
        status: string | undefined;
        title: string | undefined;
        body: {
            storage: {
                value: string | undefined;
                representation: string | undefined;
            };
        };
        version: number | undefined;
        url: string | undefined;
        created: string | undefined;
        author: {
            type?: string;
            accountId?: string;
            username?: string;
            userKey?: string;
            displayName?: string;
        } | undefined;
        parent: {
            id?: string;
            type?: string;
            title?: string;
        } | undefined;
        container: {
            id?: string;
            type?: string;
            title?: string;
        } | undefined;
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    results: {
        id: string | undefined;
        type: string | undefined;
        status: string | undefined;
        title: string | undefined;
        body: {
            storage: {
                value: string | undefined;
                representation: string | undefined;
            };
        };
        version: number | undefined;
        url: string | undefined;
        created: string | undefined;
        author: {
            type?: string;
            accountId?: string;
            username?: string;
            userKey?: string;
            displayName?: string;
        } | undefined;
        parent: {
            id?: string;
            type?: string;
            title?: string;
        } | undefined;
        container: {
            id?: string;
            type?: string;
            title?: string;
        } | undefined;
    }[];
    count: number;
    fetchedAll: true;
} | {
    id: string;
    deleted: true;
}>;
