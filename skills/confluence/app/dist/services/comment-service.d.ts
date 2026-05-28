import type { ConfluenceClient } from '../confluence/client.js';
type CommentAuthor = {
    type?: string;
    accountId?: string;
    username?: string;
    userKey?: string;
    displayName?: string;
};
export declare function createCommentService(client: ConfluenceClient): {
    listPage(params: {
        pageId: string;
        start: number;
        limit: number;
        depth?: "all";
    }): Promise<{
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
            author: CommentAuthor | undefined;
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
    }>;
    listAll(params: {
        pageId: string;
        batchSize: number;
        depth?: "all";
    }): Promise<{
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
            author: CommentAuthor | undefined;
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
    }>;
    get(params: {
        id: string;
    }): Promise<{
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
        author: CommentAuthor | undefined;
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
    }>;
    create(params: {
        pageId: string;
        body: string;
    }): Promise<{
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
        author: CommentAuthor | undefined;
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
    }>;
    reply(params: {
        parentId: string;
        body: string;
    }): Promise<{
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
        author: CommentAuthor | undefined;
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
    }>;
    update(params: {
        id: string;
        body: string;
        version: number;
    }): Promise<{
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
        author: CommentAuthor | undefined;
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
    }>;
    descendantsPage(params: {
        id: string;
        start: number;
        limit: number;
    }): Promise<{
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
            author: CommentAuthor | undefined;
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
    }>;
    descendantsAll(params: {
        id: string;
        batchSize: number;
    }): Promise<{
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
            author: CommentAuthor | undefined;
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
    }>;
    delete(params: {
        id: string;
    }): Promise<{
        id: string;
        deleted: true;
    }>;
};
export {};
