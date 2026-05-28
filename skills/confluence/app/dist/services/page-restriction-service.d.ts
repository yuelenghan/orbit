import type { ConfluenceClient } from '../confluence/client.js';
type RestrictionOperation = 'read' | 'update';
export declare function createPageRestrictionService(client: ConfluenceClient): {
    list(params: {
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
    get(params: {
        id: string;
        operation: RestrictionOperation;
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
    set(params: {
        id: string;
        operation: RestrictionOperation;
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
    addUser(params: {
        id: string;
        operation: RestrictionOperation;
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
    removeUser(params: {
        id: string;
        operation: RestrictionOperation;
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
    addGroup(params: {
        id: string;
        operation: RestrictionOperation;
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
    removeGroup(params: {
        id: string;
        operation: RestrictionOperation;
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
};
export {};
