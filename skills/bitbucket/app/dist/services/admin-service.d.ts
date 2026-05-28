import type { BitbucketClient } from '../bitbucket/client.js';
type DataParams = {
    data: unknown;
};
type UserSlugParams = {
    userSlug: string;
};
type LabelParams = {
    label: string;
};
type LoggerParams = {
    logger: string;
};
type LogLevelParams = {
    logger: string;
    level: string;
};
type JobIdParams = {
    jobId: string;
};
export declare function createAdminService(client: BitbucketClient): {
    mailGet(): Promise<unknown>;
    mailSet(params: DataParams): Promise<unknown>;
    mailDelete(): Promise<{
        deleted: boolean;
    }>;
    mailSenderGet(): Promise<unknown>;
    mailSenderSet(params: DataParams): Promise<unknown>;
    mailSenderDelete(): Promise<{
        deleted: boolean;
    }>;
    rateLimitHistory(): Promise<unknown>;
    rateLimitGet(): Promise<unknown>;
    rateLimitSet(params: DataParams): Promise<unknown>;
    rateLimitUsersList(): Promise<unknown>;
    rateLimitUsersSet(params: DataParams): Promise<unknown>;
    rateLimitUserGet(params: UserSlugParams): Promise<unknown>;
    rateLimitUserSet(params: UserSlugParams & DataParams): Promise<unknown>;
    rateLimitUserDelete(params: UserSlugParams): Promise<{
        deleted: boolean;
        userSlug: string;
    }>;
    labelList(): Promise<unknown>;
    labelGet(params: LabelParams): Promise<unknown>;
    labelRepos(params: LabelParams): Promise<unknown>;
    logGet(params: LoggerParams): Promise<unknown>;
    logSet(params: LogLevelParams): Promise<unknown>;
    rootLogGet(): Promise<unknown>;
    rootLogSet(params: {
        level: string;
    }): Promise<unknown>;
    exportStart(params: DataParams): Promise<unknown>;
    exportPreview(params: DataParams): Promise<unknown>;
    exportGet(params: JobIdParams): Promise<unknown>;
    exportCancel(params: JobIdParams): Promise<unknown>;
    exportMessages(params: JobIdParams): Promise<unknown>;
    importStart(params: DataParams): Promise<unknown>;
    importGet(params: JobIdParams): Promise<unknown>;
    importCancel(params: JobIdParams): Promise<unknown>;
    importMessages(params: JobIdParams): Promise<unknown>;
    meshStart(params: DataParams): Promise<unknown>;
    meshPreview(params: DataParams): Promise<unknown>;
    meshRepos(): Promise<unknown>;
    meshSummaries(): Promise<unknown>;
    meshSummary(): Promise<unknown>;
    meshGet(params: JobIdParams): Promise<unknown>;
    meshCancel(params: JobIdParams): Promise<unknown>;
    meshMessages(params: JobIdParams): Promise<unknown>;
    meshJobSummary(params: JobIdParams): Promise<unknown>;
    archivePolicyGet(): Promise<unknown>;
    archivePolicySet(params: DataParams): Promise<unknown>;
    deletePolicyGet(): Promise<unknown>;
    deletePolicySet(params: DataParams): Promise<unknown>;
    dismissRetention(): Promise<{
        dismissed: boolean;
    }>;
};
export {};
