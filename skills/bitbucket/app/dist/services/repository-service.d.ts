import type { BitbucketClient } from '../bitbucket/client.js';
type ListRepositoriesParams = {
    projectKey: string;
};
type GetRepositoryParams = {
    projectKey: string;
    repoSlug: string;
};
type CreateRepositoryParams = {
    projectKey: string;
    name: string;
    scmId?: string;
    forkable?: boolean;
    public?: boolean;
};
type ForkRepositoryParams = GetRepositoryParams & {
    targetProjectKey: string;
    name?: string;
};
type UpdateRepositoryParams = GetRepositoryParams & {
    name?: string;
    description?: string;
};
type RepositorySettingParams = {
    projectKey: string;
    repoSlug: string;
    settingKey: string;
};
type UpsertRepositorySettingParams = RepositorySettingParams & {
    value: unknown;
};
type UpdatePullRequestSettingsParams = {
    projectKey: string;
    repoSlug: string;
    requiredApprovers?: number;
    requiredAllTasksComplete?: boolean;
    requiredSuccessfulBuilds?: number;
};
type ProjectScopedParams = {
    projectKey: string;
};
type BranchRestrictionsParams = {
    projectKey: string;
    repoSlug?: string;
};
type DefaultTasksParams = {
    projectKey: string;
    repoSlug?: string;
};
type CreateBranchRestrictionParams = {
    projectKey: string;
    repoSlug?: string;
    value: unknown;
};
type DefaultTaskMutationParams = {
    projectKey: string;
    repoSlug?: string;
    taskId?: string;
    value?: unknown;
};
type DefaultReviewerConditionMutationParams = {
    projectKey: string;
    repoSlug?: string;
    value: unknown;
};
type DefaultReviewerConditionUpdateParams = {
    projectKey: string;
    repoSlug: string;
    conditionId: string;
    value: unknown;
};
type DefaultReviewerConditionDeleteParams = {
    projectKey: string;
    repoSlug: string;
    conditionId: string;
};
type ProjectDefaultReviewerConditionUpdateParams = {
    projectKey: string;
    conditionId: string;
    value: unknown;
};
type ProjectDefaultReviewerConditionDeleteParams = {
    projectKey: string;
    conditionId: string;
};
type RequiredReviewersParams = {
    projectKey: string;
    repoSlug: string;
    sourceRefId?: string;
    targetRefId?: string;
    sourceRepoId?: string;
    targetRepoId?: string;
};
type RepositoryBrowseParams = {
    projectKey: string;
    repoSlug: string;
    path?: string;
    at?: string;
};
type RepositoryRawParams = {
    projectKey: string;
    repoSlug: string;
    path: string;
    at?: string;
};
type RepositoryFileUpsertParams = {
    projectKey: string;
    repoSlug: string;
    branch: string;
    path: string;
    content: string;
    message: string;
};
type RepositoryFilesParams = {
    projectKey: string;
    repoSlug: string;
    at?: string;
};
type RepositoryFilesPathParams = {
    projectKey: string;
    repoSlug: string;
    path: string;
    at?: string;
};
type RefChangeActivitiesParams = {
    projectKey: string;
    repoSlug: string;
    ref?: string;
};
type RefChangeActivitiesBranchesParams = {
    projectKey: string;
    repoSlug: string;
};
type RepoHookScriptsParams = {
    projectKey: string;
    repoSlug: string;
};
type RepoHookScriptSetParams = {
    projectKey: string;
    repoSlug: string;
    scriptId: string;
    data: unknown;
};
type RepoHookScriptRemoveParams = {
    projectKey: string;
    repoSlug: string;
    scriptId: string;
};
type RepositoryArchiveParams = {
    projectKey: string;
    repoSlug: string;
    path?: string;
    filename?: string;
    at?: string;
    prefix?: string;
    format?: string;
};
type RepositoryDiffParams = {
    projectKey: string;
    repoSlug: string;
    since?: string;
    until?: string;
    path?: string;
};
type RepositoryDiffPathParams = {
    projectKey: string;
    repoSlug: string;
    path: string;
    since?: string;
    until?: string;
};
type AutoDeclineSetParams = {
    projectKey: string;
    repoSlug: string;
    enabled: boolean;
    inactivityWeeks?: number;
};
type AutoMergeSetParams = {
    projectKey: string;
    repoSlug: string;
    enabled: boolean;
};
type LabelAddParams = {
    projectKey: string;
    repoSlug: string;
    name: string;
};
type LabelRemoveParams = {
    projectKey: string;
    repoSlug: string;
    labelName: string;
};
type LastModifiedParams = {
    projectKey: string;
    repoSlug: string;
    at?: string;
};
type LastModifiedPathParams = {
    projectKey: string;
    repoSlug: string;
    path: string;
    at?: string;
};
type AttachmentParams = {
    projectKey: string;
    repoSlug: string;
    attachmentId: string;
};
type AttachmentMetadataSetParams = AttachmentParams & {
    data: unknown;
};
type ReviewerGroupListParams = {
    projectKey: string;
    repoSlug: string;
};
type ReviewerGroupCreateParams = {
    projectKey: string;
    repoSlug: string;
    name: string;
    description?: string;
    avatarUrl?: string;
};
type ReviewerGroupGetParams = {
    projectKey: string;
    repoSlug: string;
    groupId: string;
};
type ReviewerGroupUpdateParams = {
    projectKey: string;
    repoSlug: string;
    groupId: string;
    name?: string;
    description?: string;
    avatarUrl?: string;
};
type ReviewerGroupDeleteParams = {
    projectKey: string;
    repoSlug: string;
    groupId: string;
};
type ReviewerGroupUsersParams = {
    projectKey: string;
    repoSlug: string;
    groupId: string;
};
type BranchRestrictionGetParams = {
    projectKey: string;
    repoSlug: string;
    restrictionId: string;
};
type ProjectBranchRestrictionGetParams = {
    projectKey: string;
    restrictionId: string;
};
type SyncStatusParams = {
    projectKey: string;
    repoSlug: string;
};
type SyncParams = {
    projectKey: string;
    repoSlug: string;
    action?: string;
};
type RepoChangesParams = {
    projectKey: string;
    repoSlug: string;
    since?: string;
    until?: string;
};
type RepoPatchParams = {
    projectKey: string;
    repoSlug: string;
    since?: string;
    until?: string;
};
type BranchInfoParams = {
    projectKey: string;
    repoSlug: string;
    commitId: string;
};
type DefaultBranchSetParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
};
type RepoSearchParams = {
    name?: string;
    projectname?: string;
    permission?: string;
    visibility?: string;
};
type RepositoryDocParams = {
    projectKey: string;
    repoSlug: string;
    at?: string;
};
type RepositoryFileUpsertResult = {
    branch: string;
    path: string;
    mode: 'created' | 'updated';
    commitId?: string;
};
export declare function createRepositoryService(client: BitbucketClient): {
    list(params: ListRepositoriesParams): Promise<unknown[]>;
    get(params: GetRepositoryParams): Promise<unknown>;
    create(params: CreateRepositoryParams): Promise<unknown>;
    update(params: UpdateRepositoryParams): Promise<unknown>;
    delete(params: GetRepositoryParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
    }>;
    fork(params: ForkRepositoryParams): Promise<unknown>;
    getSetting(params: RepositorySettingParams): Promise<unknown>;
    createSetting(params: UpsertRepositorySettingParams): Promise<unknown>;
    updateSetting(params: UpsertRepositorySettingParams): Promise<unknown>;
    deleteSetting(_params: RepositorySettingParams): Promise<never>;
    browse(params: RepositoryBrowseParams): Promise<unknown>;
    raw(params: RepositoryRawParams): Promise<{
        path: string;
        at: string | undefined;
        content: string;
    }>;
    content(params: RepositoryRawParams): Promise<{
        path: string;
        revision: string | undefined;
        lineCount: number;
        lines: {
            line: number | undefined;
            text: string;
            truncated: boolean;
        }[];
        content: string;
    }>;
    fileUpsert(params: RepositoryFileUpsertParams): Promise<RepositoryFileUpsertResult>;
    files(params: RepositoryFilesParams): Promise<unknown[]>;
    filesPath(params: RepositoryFilesPathParams): Promise<unknown[]>;
    archive(params: RepositoryArchiveParams): Promise<{
        path: string | undefined;
        filename: string | undefined;
        at: string | undefined;
        prefix: string | undefined;
        format: string | undefined;
        content: string;
    }>;
    pullRequestSettings(params: GetRepositoryParams): Promise<unknown>;
    updatePullRequestSettings(params: UpdatePullRequestSettingsParams): Promise<unknown>;
    defaultReviewerConditions(params: GetRepositoryParams): Promise<unknown[]>;
    projectDefaultReviewerConditions(params: ProjectScopedParams): Promise<unknown[]>;
    createProjectDefaultReviewerCondition(params: DefaultReviewerConditionMutationParams): Promise<unknown>;
    createDefaultReviewerCondition(params: DefaultReviewerConditionMutationParams & {
        repoSlug: string;
    }): Promise<unknown>;
    branchRestrictions(params: BranchRestrictionsParams): Promise<unknown[]>;
    createBranchRestriction(params: CreateBranchRestrictionParams): Promise<unknown>;
    defaultTasks(params: DefaultTasksParams): Promise<unknown[]>;
    createDefaultTask(params: DefaultTaskMutationParams & {
        value: unknown;
    }): Promise<unknown>;
    updateDefaultTask(params: DefaultTaskMutationParams & {
        taskId: string;
        value: unknown;
    }): Promise<unknown>;
    deleteDefaultTask(params: DefaultTaskMutationParams & {
        taskId: string;
    }): Promise<{
        taskId: string;
        repoSlug?: string | undefined;
        deleted: boolean;
        projectKey: string;
    }>;
    clearDefaultTasks(params: DefaultTasksParams): Promise<{
        repoSlug?: string | undefined;
        cleared: boolean;
        projectKey: string;
    }>;
    requiredReviewers(params: RequiredReviewersParams): Promise<unknown>;
    diff(params: RepositoryDiffParams): Promise<string>;
    diffPath(params: RepositoryDiffPathParams): Promise<string>;
    autoDeclineGet(params: GetRepositoryParams): Promise<unknown>;
    autoDeclineSet(params: AutoDeclineSetParams): Promise<unknown>;
    autoDeclineDelete(params: GetRepositoryParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
    }>;
    autoMergeGet(params: GetRepositoryParams): Promise<unknown>;
    autoMergeSet(params: AutoMergeSetParams): Promise<unknown>;
    autoMergeDelete(params: GetRepositoryParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
    }>;
    watch(params: GetRepositoryParams): Promise<{
        watching: boolean;
        projectKey: string;
        repoSlug: string;
    }>;
    unwatch(params: GetRepositoryParams): Promise<{
        watching: boolean;
        projectKey: string;
        repoSlug: string;
    }>;
    labelList(params: GetRepositoryParams): Promise<unknown[]>;
    labelAdd(params: LabelAddParams): Promise<unknown>;
    labelRemove(params: LabelRemoveParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        labelName: string;
    }>;
    lastModified(params: LastModifiedParams): Promise<unknown>;
    lastModifiedPath(params: LastModifiedPathParams): Promise<unknown>;
    attachmentGet(params: AttachmentParams): Promise<unknown>;
    attachmentDelete(params: AttachmentParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        attachmentId: string;
    }>;
    attachmentMetadataGet(params: AttachmentParams): Promise<unknown>;
    attachmentMetadataSet(params: AttachmentMetadataSetParams): Promise<unknown>;
    attachmentMetadataDelete(params: AttachmentParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        attachmentId: string;
    }>;
    reviewerGroupList(params: ReviewerGroupListParams): Promise<unknown[]>;
    reviewerGroupCreate(params: ReviewerGroupCreateParams): Promise<unknown>;
    reviewerGroupGet(params: ReviewerGroupGetParams): Promise<unknown>;
    reviewerGroupUpdate(params: ReviewerGroupUpdateParams): Promise<unknown>;
    reviewerGroupDelete(params: ReviewerGroupDeleteParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        groupId: string;
    }>;
    reviewerGroupUsers(params: ReviewerGroupUsersParams): Promise<unknown[]>;
    branchRestrictionGet(params: BranchRestrictionGetParams): Promise<unknown>;
    branchRestrictionDelete(params: BranchRestrictionGetParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        restrictionId: string;
    }>;
    search(params: RepoSearchParams): Promise<unknown[]>;
    readme(params: RepositoryDocParams): Promise<unknown>;
    contributing(params: RepositoryDocParams): Promise<unknown>;
    license(params: RepositoryDocParams): Promise<unknown>;
    forks(params: GetRepositoryParams): Promise<unknown[]>;
    updateDefaultReviewerCondition(params: DefaultReviewerConditionUpdateParams): Promise<unknown>;
    deleteDefaultReviewerCondition(params: DefaultReviewerConditionDeleteParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        conditionId: string;
    }>;
    updateProjectDefaultReviewerCondition(params: ProjectDefaultReviewerConditionUpdateParams): Promise<unknown>;
    deleteProjectDefaultReviewerCondition(params: ProjectDefaultReviewerConditionDeleteParams): Promise<{
        deleted: boolean;
        projectKey: string;
        conditionId: string;
    }>;
    projectBranchRestrictionGet(params: ProjectBranchRestrictionGetParams): Promise<unknown>;
    projectBranchRestrictionDelete(params: ProjectBranchRestrictionGetParams): Promise<{
        deleted: boolean;
        projectKey: string;
        restrictionId: string;
    }>;
    syncStatus(params: SyncStatusParams): Promise<unknown>;
    syncDisable(params: SyncStatusParams): Promise<unknown>;
    sync(params: SyncParams): Promise<unknown>;
    changes(params: RepoChangesParams): Promise<unknown[]>;
    patch(params: RepoPatchParams): Promise<string>;
    recentRepos(): Promise<unknown[]>;
    branchInfo(params: BranchInfoParams): Promise<unknown>;
    refChangeActivities(params: RefChangeActivitiesParams): Promise<unknown[]>;
    refChangeActivitiesBranches(params: RefChangeActivitiesBranchesParams): Promise<unknown[]>;
    hookScripts(params: RepoHookScriptsParams): Promise<unknown[]>;
    hookScriptSet(params: RepoHookScriptSetParams): Promise<unknown>;
    hookScriptRemove(params: RepoHookScriptRemoveParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        scriptId: string;
    }>;
    defaultBranchGet(params: GetRepositoryParams): Promise<unknown>;
    defaultBranchSet(params: DefaultBranchSetParams): Promise<unknown>;
    recreate(params: GetRepositoryParams): Promise<unknown>;
    related(params: GetRepositoryParams): Promise<unknown>;
};
export {};
