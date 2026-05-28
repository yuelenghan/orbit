import type { ConfluenceClient } from '../confluence/client.js';
export declare function runPageCommand(argv: string[], client: ConfluenceClient): Promise<{
    nextStart?: number | undefined;
    results: {
        id: string | undefined;
        prefix: string | undefined;
        name: string | undefined;
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    results: {
        id: string | undefined;
        prefix: string | undefined;
        name: string | undefined;
    }[];
    count: number;
    fetchedAll: true;
} | {
    id: string;
    results: {
        id: string | undefined;
        prefix: string | undefined;
        name: string | undefined;
    }[];
    count: number;
} | {
    id: string;
    name: string;
    removed: true;
} | {
    id: string | undefined;
    key: string | undefined;
    value: unknown;
    version: number | undefined;
} | {
    nextStart?: number | undefined;
    results: {
        id: string | undefined;
        key: string | undefined;
        value: unknown;
        version: number | undefined;
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    results: {
        id: string | undefined;
        key: string | undefined;
        value: unknown;
        version: number | undefined;
    }[];
    count: number;
    fetchedAll: true;
} | {
    id: string;
    key: string;
    deleted: true;
} | {
    id: string;
    operations: {
        operation: string | undefined;
        users: {
            type: string | undefined;
            username: string | undefined;
            userKey: string | undefined;
            accountId: string | undefined;
            displayName: string | undefined;
        }[];
        groups: {
            type: string | undefined;
            id: string | undefined;
            name: string | undefined;
        }[];
    }[];
    count: number;
} | {
    id: string;
    operation: string;
    users: {
        type: string | undefined;
        username: string | undefined;
        userKey: string | undefined;
        accountId: string | undefined;
        displayName: string | undefined;
    }[];
    groups: {
        type: string | undefined;
        id: string | undefined;
        name: string | undefined;
    }[];
} | {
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
} | {
    nextStart?: number | undefined;
    results: {
        number: number | undefined;
        when: string | undefined;
        message: string | undefined;
        minorEdit: boolean | undefined;
        by: {
            type: string | undefined;
            accountId: string | undefined;
            username: string | undefined;
            userKey: string | undefined;
            displayName: string | undefined;
        };
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    id: string;
    position: "before" | "after" | "append";
    targetId: string;
    reordered: true;
} | {
    id: string;
    deleted: true;
    purgeTrashed: boolean;
} | {
    taskId: string | undefined;
    copiedFrom: string;
    targetSpace: string;
} | {
    id: string;
    title: string | undefined;
    status: "current";
    restored: true;
} | {
    results: {
        id: string | undefined;
        title: string | undefined;
        type: string | undefined;
    }[];
    count: number;
} | {
    id: string | undefined;
    title: string | undefined;
    type: string | undefined;
    status: string | undefined;
    latestVersion: number | undefined;
    created: {
        when: string | undefined;
        by: {
            type: string | undefined;
            accountId: string | undefined;
            username: string | undefined;
            userKey: string | undefined;
            displayName: string | undefined;
        };
    };
    lastUpdated: {
        number: number | undefined;
        when: string | undefined;
        message: string | undefined;
        minorEdit: boolean | undefined;
        by: {
            type: string | undefined;
            accountId: string | undefined;
            username: string | undefined;
            userKey: string | undefined;
            displayName: string | undefined;
        };
    };
    contributors: {
        type: string | undefined;
        accountId: string | undefined;
        username: string | undefined;
        userKey: string | undefined;
        displayName: string | undefined;
    }[];
    url: string | undefined;
} | {
    results: {
        number: number | undefined;
        when: string | undefined;
        message: string | undefined;
        minorEdit: boolean | undefined;
        by: {
            type: string | undefined;
            accountId: string | undefined;
            username: string | undefined;
            userKey: string | undefined;
            displayName: string | undefined;
        };
    }[];
    count: number;
    fetchedAll: true;
} | {
    id: string | undefined;
    title: string | undefined;
    type: string | undefined;
    status: string | undefined;
    version: number | undefined;
    body: {
        storage: {
            value: string | undefined;
            representation: string | undefined;
        };
    };
    by: {
        type: string | undefined;
        accountId: string | undefined;
        username: string | undefined;
        userKey: string | undefined;
        displayName: string | undefined;
    };
    when: string | undefined;
    message: string | undefined;
    url: string | undefined;
} | {
    id: string;
    watching: boolean;
}>;
