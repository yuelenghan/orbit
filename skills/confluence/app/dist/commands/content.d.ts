import type { ConfluenceClient } from '../confluence/client.js';
export declare function runContentCommand(argv: string[], client: ConfluenceClient): Promise<{
    id: string | undefined;
    status: string | undefined;
    value: string | undefined;
    representation: string | undefined;
    completed: boolean;
    async: true;
} | {
    id: string | undefined;
    name: string | undefined;
    contentType: string | undefined;
    description: string | undefined;
    space: {
        key?: string;
        name?: string;
    } | undefined;
    body: {
        storage?: {
            value?: string;
            representation?: string;
        };
    } | undefined;
} | {
    representation: string | undefined;
    value: string | undefined;
    webresource: unknown;
    async: false;
} | {
    nextStart?: number | undefined;
    results: {
        id: string | undefined;
        name: string | undefined;
        contentType: string | undefined;
        description: string | undefined;
        space: {
            key?: string;
            name?: string;
        } | undefined;
        body: {
            storage?: {
                value?: string;
                representation?: string;
            };
        } | undefined;
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    results: {
        id: string | undefined;
        name: string | undefined;
        contentType: string | undefined;
        description: string | undefined;
        space: {
            key?: string;
            name?: string;
        } | undefined;
        body: {
            storage?: {
                value?: string;
                representation?: string;
            };
        } | undefined;
    }[];
    count: number;
    fetchedAll: true;
} | {
    published: true;
    id: string | undefined;
    title: string | undefined;
    type: string | undefined;
    status: string | undefined;
    space: {
        key?: string;
        name?: string;
    } | undefined;
    version: number | undefined;
    body: {
        storage: {
            value: string | undefined;
            representation: string | undefined;
        };
    };
    url: string | undefined;
} | {
    draft: true;
    sharedDraft: boolean;
    id: string | undefined;
    title: string | undefined;
    type: string | undefined;
    status: string | undefined;
    space: {
        key?: string;
        name?: string;
    } | undefined;
    version: number | undefined;
    body: {
        storage: {
            value: string | undefined;
            representation: string | undefined;
        };
    };
    url: string | undefined;
} | {
    id: string;
    discarded: true;
    status: "draft";
    sharedDraft: boolean;
}>;
