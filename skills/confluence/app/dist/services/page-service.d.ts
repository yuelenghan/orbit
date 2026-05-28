import type { ConfluenceClient } from '../confluence/client.js';
type PageCreateParams = {
    spaceKey: string;
    title: string;
    body: string;
    parentId?: string;
};
type PageUpdateParams = {
    id: string;
    title: string;
    body: string;
    version: number;
    spaceKey?: string;
};
type PageMoveParams = {
    id: string;
    parentId: string;
    version: number;
};
type PageCopyParams = {
    id: string;
    targetSpaceKey: string;
    parentId?: string;
    title?: string;
    copyAttachments: boolean;
    copyPermissions: boolean;
    copyProperties: boolean;
    copyLabels: boolean;
};
export declare function createPageService(client: ConfluenceClient): {
    get(params: {
        id: string;
        expand?: string[];
    }): Promise<{
        url: string | undefined;
        descendants?: {
            page: {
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
            };
        } | undefined;
        children?: {
            page: {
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
            };
        } | undefined;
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
        ancestors?: {
            id?: string;
            title?: string;
            type?: string;
        }[] | undefined;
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
    create(params: PageCreateParams): Promise<{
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
    update(params: PageUpdateParams): Promise<{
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
    move(params: PageMoveParams): Promise<{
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
    reorder(params: {
        id: string;
        position: "before" | "after" | "append";
        targetId: string;
    }): Promise<{
        id: string;
        position: "before" | "after" | "append";
        targetId: string;
        reordered: true;
    }>;
    delete(params: {
        id: string;
        purgeTrashed: boolean;
    }): Promise<{
        id: string;
        deleted: true;
        purgeTrashed: boolean;
    }>;
    copy(params: PageCopyParams): Promise<{
        taskId: string | undefined;
        copiedFrom: string;
        targetSpace: string;
    }>;
    trashListPage(params: {
        spaceKey: string;
        start: number;
        limit: number;
    }): Promise<{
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
    }>;
    trashListAll(params: {
        spaceKey: string;
        batchSize: number;
    }): Promise<{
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
    }>;
    trashRestore(params: {
        id: string;
    }): Promise<{
        id: string;
        title: string | undefined;
        status: "current";
        restored: true;
    }>;
    ancestors(params: {
        id: string;
    }): Promise<{
        results: {
            id: string | undefined;
            title: string | undefined;
            type: string | undefined;
        }[];
        count: number;
    }>;
    childrenPage(params: {
        id: string;
        start: number;
        limit: number;
    }): Promise<{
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
    }>;
    childrenAll(params: {
        id: string;
        batchSize: number;
    }): Promise<{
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
    }>;
    descendantsPage(params: {
        id: string;
        start: number;
        limit: number;
    }): Promise<{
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
    }>;
    descendantsAll(params: {
        id: string;
        batchSize: number;
    }): Promise<{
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
