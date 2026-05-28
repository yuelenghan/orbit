import type { ConfluenceClient } from '../confluence/client.js';
type BlogpostCreateParams = {
    spaceKey: string;
    title: string;
    body: string;
};
type BlogpostUpdateParams = {
    id: string;
    title: string;
    body: string;
    version: number;
    spaceKey?: string;
};
export declare function createBlogpostService(client: ConfluenceClient): {
    get(params: {
        id: string;
        expand?: string[];
    }): Promise<{
        url: string | undefined;
        metadata?: {
            labels: {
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
            };
        } | undefined;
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
    }>;
    create(params: BlogpostCreateParams): Promise<{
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
    }>;
    update(params: BlogpostUpdateParams): Promise<{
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
    }>;
    delete(params: {
        id: string;
        purgeTrashed: boolean;
    }): Promise<{
        id: string;
        deleted: true;
        purgeTrashed: boolean;
    }>;
    history(params: {
        id: string;
    }): Promise<{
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
    }>;
    versionsPage(params: {
        id: string;
        start: number;
        limit: number;
    }): Promise<{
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
    }>;
    versionsAll(params: {
        id: string;
        batchSize: number;
    }): Promise<{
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
    }>;
    version(params: {
        id: string;
        version: number;
    }): Promise<{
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
    }>;
    labelsPage(params: {
        id: string;
        prefix?: string;
        start: number;
        limit: number;
    }): Promise<{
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
    }>;
    labelsAll(params: {
        id: string;
        prefix?: string;
        batchSize: number;
    }): Promise<{
        results: {
            id: string | undefined;
            prefix: string | undefined;
            name: string | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
    labelsAdd(params: {
        id: string;
        name: string;
    }): Promise<{
        id: string;
        results: {
            id: string | undefined;
            prefix: string | undefined;
            name: string | undefined;
        }[];
        count: number;
    }>;
    labelsRemove(params: {
        id: string;
        name: string;
    }): Promise<{
        id: string;
        name: string;
        removed: true;
    }>;
    propertiesPage(params: {
        id: string;
        start: number;
        limit: number;
    }): Promise<{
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
    }>;
    propertiesAll(params: {
        id: string;
        batchSize: number;
    }): Promise<{
        results: {
            id: string | undefined;
            key: string | undefined;
            value: unknown;
            version: number | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
    propertiesGet(params: {
        id: string;
        key: string;
    }): Promise<{
        id: string | undefined;
        key: string | undefined;
        value: unknown;
        version: number | undefined;
    }>;
    propertiesSet(params: {
        id: string;
        key: string;
        value: unknown;
    }): Promise<{
        updated: true;
        id: string | undefined;
        key: string | undefined;
        value: unknown;
        version: number | undefined;
    } | {
        updated: false;
        id: string | undefined;
        key: string | undefined;
        value: unknown;
        version: number | undefined;
    }>;
    propertiesDelete(params: {
        id: string;
        key: string;
    }): Promise<{
        id: string;
        key: string;
        deleted: true;
    }>;
    restrictionsList(params: {
        id: string;
    }): Promise<{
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
    }>;
    restrictionsGet(params: {
        id: string;
        operation: "read" | "update";
    }): Promise<{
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
    }>;
    restrictionsSet(params: {
        id: string;
        operation: "read" | "update";
        users: Array<{
            type?: string;
            accountId?: string;
            username?: string;
            userKey?: string;
        }>;
        groups: Array<{
            type?: string;
            id?: string;
            name?: string;
        }>;
    }): Promise<{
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
    }>;
    restrictionsAddUser(params: {
        id: string;
        operation: "read" | "update";
        user: {
            accountId?: string;
            username?: string;
            userKey?: string;
        };
    }): Promise<{
        updated: false;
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
        updated: true;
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
    }>;
    restrictionsRemoveUser(params: {
        id: string;
        operation: "read" | "update";
        user: {
            accountId?: string;
            username?: string;
            userKey?: string;
        };
    }): Promise<{
        updated: false;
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
        updated: true;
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
    }>;
    restrictionsAddGroup(params: {
        id: string;
        operation: "read" | "update";
        group: {
            id?: string;
            name?: string;
        };
    }): Promise<{
        updated: false;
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
        updated: true;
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
    }>;
    restrictionsRemoveGroup(params: {
        id: string;
        operation: "read" | "update";
        group: {
            id?: string;
            name?: string;
        };
    }): Promise<{
        updated: false;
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
        updated: true;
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
    }>;
    watchStatus(params: {
        id: string;
    }): Promise<{
        id: string;
        watching: boolean;
    }>;
    watchAdd(params: {
        id: string;
    }): Promise<{
        id: string;
        watching: true;
    }>;
    watchRemove(params: {
        id: string;
    }): Promise<{
        id: string;
        watching: false;
    }>;
};
export {};
