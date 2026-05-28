import type { BitbucketClient } from '../bitbucket/client.js';
type ListTagsParams = {
    projectKey: string;
    repoSlug: string;
};
type GetTagParams = {
    projectKey: string;
    repoSlug: string;
    name: string;
};
type CreateTagParams = GetTagParams & {
    startPoint: string;
    message?: string;
};
export declare function createTagService(client: BitbucketClient): {
    list(params: ListTagsParams): Promise<unknown[]>;
    get(params: GetTagParams): Promise<unknown>;
    create(params: CreateTagParams): Promise<unknown>;
    delete(params: GetTagParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        name: string;
    }>;
};
export {};
