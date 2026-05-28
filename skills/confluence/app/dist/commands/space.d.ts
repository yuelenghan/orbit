import type { ConfluenceClient } from '../confluence/client.js';
export declare function runSpaceCommand(argv: string[], client: ConfluenceClient): Promise<{
    nextStart?: number | undefined;
    results: {
        id: string | undefined;
        prefix: string | undefined;
        name: string | undefined;
        label: string | undefined;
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
        label: string | undefined;
    }[];
    count: number;
    fetchedAll: true;
} | {
    key: string;
    name: string;
    removed: true;
} | {
    key: string;
    deleted: true;
} | {
    key: string;
    archived: true;
} | {
    key: string;
    name: string | undefined;
    type: string | undefined;
    status: string | undefined;
} | {
    nextStart?: number | undefined;
    results: {
        id: number | undefined;
        operation: {
            key: string | undefined;
            targetType: string | undefined;
        };
        users: {
            type: string | undefined;
            accountId: string | undefined;
            username: string | undefined;
            userKey: string | undefined;
            displayName: string | undefined;
        }[];
        groups: {
            type: string | undefined;
            id: string | undefined;
            name: string | undefined;
        }[];
        anonymousAccess: boolean | undefined;
        unlicensedAccess: boolean | undefined;
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    id: number | undefined;
    operation: {
        key: string;
        targetType: string;
    };
    subject: {
        type: string;
        identifier: string | undefined;
    };
    added: true;
} | {
    key: string;
    permissionId: number;
    removed: true;
} | {
    results: {
        id: number | undefined;
        operation: {
            key: string | undefined;
            targetType: string | undefined;
        };
        users: {
            type: string | undefined;
            accountId: string | undefined;
            username: string | undefined;
            userKey: string | undefined;
            displayName: string | undefined;
        }[];
        groups: {
            type: string | undefined;
            id: string | undefined;
            name: string | undefined;
        }[];
        anonymousAccess: boolean | undefined;
        unlicensedAccess: boolean | undefined;
    }[];
    count: number;
    fetchedAll: true;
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
    key: string | undefined;
    name: string | undefined;
    type: string | undefined;
    status: string | undefined;
    homepageId: string | undefined;
} | {
    nextStart?: number | undefined;
    results: {
        key: string | undefined;
        name: string | undefined;
        type: string | undefined;
        status: string | undefined;
        homepageId: string | undefined;
    }[];
    count: number;
    start: number;
    limit: number;
    hasMore: boolean;
} | {
    results: {
        key: string | undefined;
        name: string | undefined;
        type: string | undefined;
        status: string | undefined;
        homepageId: string | undefined;
    }[];
    count: number;
    fetchedAll: true;
} | {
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
} | {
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
} | {
    key: string;
    theme: {
        key: string | undefined;
        name: string | undefined;
        description: string | undefined;
    };
} | {
    key: string;
    colorScheme: {
        light: {
            topBarColor?: string;
            topBarMenuSelectedBgColor?: string;
            topBarMenuSelectedTextColor?: string;
            breadcrumbsTextColor?: string;
            headerButtonBgColor?: string;
            headerButtonTextColor?: string;
            searchFieldTextColor?: string;
            searchFieldBgColor?: string;
            menuItemSelectedBgColor?: string;
            menuItemSelectedTextColor?: string;
            menuItemTextColor?: string;
            headingTextColor?: string;
            linkColor?: string;
        } | undefined;
        dark: {
            topBarColor?: string;
            topBarMenuSelectedBgColor?: string;
            topBarMenuSelectedTextColor?: string;
            breadcrumbsTextColor?: string;
            headerButtonBgColor?: string;
            headerButtonTextColor?: string;
            searchFieldTextColor?: string;
            searchFieldBgColor?: string;
            menuItemSelectedBgColor?: string;
            menuItemSelectedTextColor?: string;
            menuItemTextColor?: string;
            headingTextColor?: string;
            linkColor?: string;
        } | undefined;
    };
} | {
    key: string;
    watching: boolean;
}>;
