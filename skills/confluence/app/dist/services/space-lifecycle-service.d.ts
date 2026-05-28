import type { ConfluenceClient } from '../confluence/client.js';
type SpaceDescriptionRepresentation = 'plain' | 'view' | 'storage';
export declare function createSpaceLifecycleService(client: ConfluenceClient): {
    create(params: {
        key: string;
        name: string;
        type?: "global" | "personal";
        description?: string;
        descriptionRepresentation?: SpaceDescriptionRepresentation;
    }): Promise<{
        id: string | undefined;
        key: string | undefined;
        name: string | undefined;
        type: string | undefined;
        status: string | undefined;
        homepageId: string | undefined;
        url: string | undefined;
    }>;
    update(params: {
        key: string;
        name: string;
        type?: "global" | "personal";
        description?: string;
        descriptionRepresentation?: SpaceDescriptionRepresentation;
    }): Promise<{
        id: string | undefined;
        key: string | undefined;
        name: string | undefined;
        type: string | undefined;
        status: string | undefined;
        homepageId: string | undefined;
        url: string | undefined;
    }>;
    delete(params: {
        key: string;
    }): Promise<{
        key: string;
        deleted: true;
    }>;
    archive(params: {
        key: string;
    }): Promise<{
        key: string;
        archived: true;
    }>;
    status(params: {
        key: string;
    }): Promise<{
        key: string;
        name: string | undefined;
        type: string | undefined;
        status: string | undefined;
    }>;
};
export {};
