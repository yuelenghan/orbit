import type { BitbucketClient } from '../bitbucket/client.js';
type GetProjectParams = {
    projectKey: string;
};
type CreateProjectParams = {
    key: string;
    name: string;
    description?: string;
};
type UpdateProjectParams = {
    projectKey: string;
    name?: string;
    description?: string;
};
type ReviewerGroupListParams = {
    projectKey: string;
};
type ReviewerGroupCreateParams = {
    projectKey: string;
    name: string;
    description?: string;
    avatarUrl?: string;
};
type ReviewerGroupGetParams = {
    projectKey: string;
    groupId: string;
};
type ReviewerGroupUpdateParams = {
    projectKey: string;
    groupId: string;
    name?: string;
    description?: string;
    avatarUrl?: string;
};
type ReviewerGroupDeleteParams = {
    projectKey: string;
    groupId: string;
};
type MergeStrategyGetParams = {
    projectKey: string;
    scmId: string;
};
type MergeStrategySetParams = {
    projectKey: string;
    scmId: string;
    data: unknown;
};
type AutoDeclineSetParams = {
    projectKey: string;
    enabled: boolean;
    inactivityWeeks?: number;
};
type AutoMergeSetParams = {
    projectKey: string;
    enabled: boolean;
};
type AvatarUpdateParams = {
    projectKey: string;
    data: unknown;
};
type HookScriptSetParams = {
    projectKey: string;
    scriptId: string;
    data: unknown;
};
type HookScriptRemoveParams = {
    projectKey: string;
    scriptId: string;
};
type SettingsRestrictionGetParams = {
    projectKey: string;
    feature?: string;
};
type SettingsRestrictionMutationParams = {
    projectKey: string;
    data: unknown;
};
export declare function createProjectService(client: BitbucketClient): {
    list(): Promise<unknown[]>;
    get(params: GetProjectParams): Promise<unknown>;
    create(params: CreateProjectParams): Promise<unknown>;
    update(params: UpdateProjectParams): Promise<unknown>;
    delete(params: GetProjectParams): Promise<{
        deleted: boolean;
        projectKey: string;
    }>;
    reviewerGroupList(params: ReviewerGroupListParams): Promise<unknown[]>;
    reviewerGroupCreate(params: ReviewerGroupCreateParams): Promise<unknown>;
    reviewerGroupGet(params: ReviewerGroupGetParams): Promise<unknown>;
    reviewerGroupUpdate(params: ReviewerGroupUpdateParams): Promise<unknown>;
    reviewerGroupDelete(params: ReviewerGroupDeleteParams): Promise<{
        deleted: boolean;
        projectKey: string;
        groupId: string;
    }>;
    mergeStrategyGet(params: MergeStrategyGetParams): Promise<unknown>;
    mergeStrategySet(params: MergeStrategySetParams): Promise<unknown>;
    autoDeclineGet(params: GetProjectParams): Promise<unknown>;
    autoDeclineSet(params: AutoDeclineSetParams): Promise<unknown>;
    autoDeclineDelete(params: GetProjectParams): Promise<{
        deleted: boolean;
        projectKey: string;
    }>;
    autoMergeGet(params: GetProjectParams): Promise<unknown>;
    autoMergeSet(params: AutoMergeSetParams): Promise<unknown>;
    autoMergeDelete(params: GetProjectParams): Promise<{
        deleted: boolean;
        projectKey: string;
    }>;
    avatar(params: GetProjectParams): Promise<unknown>;
    avatarUpdate(params: AvatarUpdateParams): Promise<unknown>;
    hookAvatar(params: {
        hookKey: string;
    }): Promise<unknown>;
    hookScripts(params: GetProjectParams): Promise<unknown[]>;
    hookScriptSet(params: HookScriptSetParams): Promise<unknown>;
    hookScriptRemove(params: HookScriptRemoveParams): Promise<{
        deleted: boolean;
        projectKey: string;
        scriptId: string;
    }>;
    settingsRestrictionGet(params: SettingsRestrictionGetParams): Promise<unknown>;
    settingsRestrictionSet(params: SettingsRestrictionMutationParams): Promise<unknown>;
    settingsRestrictionDelete(params: SettingsRestrictionMutationParams): Promise<{
        deleted: boolean;
        projectKey: string;
    }>;
    settingsRestrictionAll(params: GetProjectParams): Promise<unknown>;
};
export {};
