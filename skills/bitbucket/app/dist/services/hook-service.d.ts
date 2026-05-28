import type { BitbucketClient } from '../bitbucket/client.js';
type ListHooksParams = {
    projectKey: string;
    repoSlug: string;
};
type GetHookParams = ListHooksParams & {
    hookKey: string;
};
type ProjectListHooksParams = {
    projectKey: string;
};
type ProjectHookParams = {
    projectKey: string;
    hookKey: string;
};
type RepoHookSettingsUpdateParams = ListHooksParams & {
    hookKey: string;
    data: unknown;
};
type ProjectHookSettingsUpdateParams = {
    projectKey: string;
    hookKey: string;
    data: unknown;
};
export declare function createHookService(client: BitbucketClient): {
    list(params: ListHooksParams): Promise<{
        key: string | undefined;
        name: string | undefined;
        description: string | undefined;
        type: string | undefined;
        enabled: boolean;
        configured: boolean;
        scopeType: string | undefined;
    }[]>;
    get(params: GetHookParams): Promise<{
        key: string | undefined;
        name: string | undefined;
        description: string | undefined;
        type: string | undefined;
        enabled: boolean;
        configured: boolean;
        scopeType: string | undefined;
    }>;
    enable(params: GetHookParams): Promise<{
        enabled: boolean;
        projectKey: string;
        repoSlug: string;
        hookKey: string;
    }>;
    disable(params: GetHookParams): Promise<{
        enabled: boolean;
        projectKey: string;
        repoSlug: string;
        hookKey: string;
    }>;
    projectList(params: ProjectListHooksParams): Promise<{
        key: string | undefined;
        name: string | undefined;
        description: string | undefined;
        type: string | undefined;
        enabled: boolean;
        configured: boolean;
        scopeType: string | undefined;
    }[]>;
    projectEnable(params: ProjectHookParams): Promise<{
        enabled: boolean;
        projectKey: string;
        hookKey: string;
    }>;
    projectDisable(params: ProjectHookParams): Promise<{
        enabled: boolean;
        projectKey: string;
        hookKey: string;
    }>;
    repoGet(params: GetHookParams): Promise<unknown>;
    repoDelete(params: GetHookParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        hookKey: string;
    }>;
    repoSettingsGet(params: GetHookParams): Promise<unknown>;
    repoSettingsUpdate(params: RepoHookSettingsUpdateParams): Promise<unknown>;
    projectGet(params: ProjectHookParams): Promise<unknown>;
    projectSettingsGet(params: ProjectHookParams): Promise<unknown>;
    projectSettingsUpdate(params: ProjectHookSettingsUpdateParams): Promise<unknown>;
};
export {};
