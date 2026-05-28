import type { BitbucketClient } from '../bitbucket/client.js';
type ListBranchesParams = {
    projectKey: string;
    repoSlug: string;
};
type CreateBranchParams = {
    projectKey: string;
    repoSlug: string;
    name: string;
    startPoint: string;
};
type DeleteBranchParams = {
    projectKey: string;
    repoSlug: string;
    name: string;
    dryRun?: boolean;
    endPoint?: string;
};
type GetDefaultBranchParams = {
    projectKey: string;
    repoSlug: string;
};
type SetDefaultBranchParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
};
export declare function createBranchService(client: BitbucketClient): {
    list(params: ListBranchesParams): Promise<unknown[]>;
    create(params: CreateBranchParams): Promise<unknown>;
    delete(params: DeleteBranchParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        name: string;
    }>;
    defaultGet(params: GetDefaultBranchParams): Promise<unknown>;
    defaultSet(params: SetDefaultBranchParams): Promise<object>;
};
export {};
