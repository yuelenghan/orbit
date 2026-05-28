import type { ConfluenceClient } from '../confluence/client.js';
type ContentBodyRepresentation = 'storage' | 'view' | 'export_view' | 'styled_view' | 'editor' | 'wiki' | 'atlas_doc_format';
type ContentServiceOptions = {
    compatibilityCacheDir?: string;
};
export declare function createContentService(client: ConfluenceClient, options?: ContentServiceOptions): {
    convertSync(params: {
        to: ContentBodyRepresentation;
        from: ContentBodyRepresentation;
        value: string;
        contentId?: string;
        expand?: string[];
    }): Promise<{
        representation: string | undefined;
        value: string | undefined;
        webresource: unknown;
        async: false;
    }>;
    convertAsync(params: {
        to: ContentBodyRepresentation;
        from: ContentBodyRepresentation;
        value: string;
        contentId?: string;
        allowCache?: boolean;
        expand?: string[];
    }): Promise<{
        id: string;
        status: string;
        value: string | undefined;
        representation: string | undefined;
        completed: boolean;
        async: true;
    }>;
    convertAsyncStatus(params: {
        id: string;
    }): Promise<{
        id: string | undefined;
        status: string | undefined;
        value: string | undefined;
        representation: string | undefined;
        completed: boolean;
        async: true;
    }>;
    listTemplatesPage(params: {
        contentType: "page" | "blogpost";
        spaceKey?: string;
        start: number;
        limit: number;
    }): Promise<{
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
    }>;
    listTemplatesAll(params: {
        contentType: "page" | "blogpost";
        spaceKey?: string;
        batchSize: number;
    }): Promise<{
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
    }>;
    getTemplate(params: {
        id: string;
    }): Promise<{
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
    }>;
    listBlueprintsPage(params: {
        spaceKey?: string;
        start: number;
        limit: number;
    }): Promise<{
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
    }>;
    listBlueprintsAll(params: {
        spaceKey?: string;
        batchSize: number;
    }): Promise<{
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
    }>;
    instantiateBlueprint(params: {
        draftId: string;
        title: string;
        spaceKey: string;
        parentId?: string;
        expand?: string[];
    }): Promise<{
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
    }>;
    getDraft(params: {
        id: string;
        shared: boolean;
    }): Promise<{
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
    }>;
    updateDraft(params: {
        id: string;
        title: string;
        body: string;
        version: number;
        shared: boolean;
    }): Promise<{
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
    }>;
    publishDraft(params: {
        id: string;
        title: string;
        body: string;
        version: number;
        shared: boolean;
    }): Promise<{
        published: true;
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
    }>;
    discardDraft(params: {
        id: string;
        shared: boolean;
    }): Promise<{
        id: string;
        discarded: true;
        status: "draft";
        sharedDraft: boolean;
    }>;
};
export {};
