import type { BitbucketClient } from '../bitbucket/client.js';
type RepoCommitParams = {
    projectKey: string;
    repoSlug: string;
    commitId: string;
};
type StatusCreateParams = RepoCommitParams & {
    key: string;
    state: string;
    url: string;
    name?: string;
    description?: string;
};
type StatusDeleteParams = RepoCommitParams & {
    key: string;
};
type StatsMultiParams = {
    commitIds: string[];
};
type StatsGetParams = {
    commitId: string;
};
type ReportParams = RepoCommitParams & {
    reportKey: string;
};
type ReportCreateParams = ReportParams & {
    title: string;
    details?: string;
    result?: string;
    data?: unknown[];
    reporter?: string;
    link?: string;
    logoUrl?: string;
};
type AnnotationListParams = ReportParams;
type AnnotationBulkCreateParams = ReportParams & {
    annotations: unknown[];
};
type AnnotationDeleteParams = ReportParams;
type AnnotationSetParams = ReportParams & {
    externalId: string;
    annotation: Record<string, unknown>;
};
type RepoParams = {
    projectKey: string;
    repoSlug: string;
};
type JenkinsTriggerParams = RepoParams & {
    branch: string;
};
type RequiredCreateParams = RepoParams & {
    refMatcher: Record<string, unknown>;
    requiredCount: number;
    buildParentKeys?: string[];
};
type RequiredUpdateParams = RepoParams & {
    conditionId: string;
    refMatcher: Record<string, unknown>;
    requiredCount: number;
    buildParentKeys?: string[];
};
type RequiredDeleteParams = RepoParams & {
    conditionId: string;
};
type DeploymentGetParams = RepoCommitParams;
type DeploymentCreateParams = RepoCommitParams & {
    key: string;
    environment: string;
    url: string;
    state?: string;
    description?: string;
};
type DeploymentDeleteParams = RepoCommitParams & {
    key: string;
};
export declare function createBuildService(client: BitbucketClient): {
    statusList(params: RepoCommitParams): Promise<unknown[]>;
    statusCreate(params: StatusCreateParams): Promise<unknown>;
    statusDelete(params: StatusDeleteParams): Promise<{
        deleted: boolean;
        commitId: string;
        key: string;
    }>;
    stats(params: StatsMultiParams): Promise<unknown>;
    statsGet(params: StatsGetParams): Promise<unknown>;
    insightReportList(params: RepoCommitParams): Promise<unknown[]>;
    insightReportGet(params: ReportParams): Promise<unknown>;
    insightReportCreate(params: ReportCreateParams): Promise<unknown>;
    insightReportDelete(params: ReportParams): Promise<{
        deleted: boolean;
        commitId: string;
        reportKey: string;
    }>;
    insightAnnotationList(params: AnnotationListParams): Promise<unknown[]>;
    insightAnnotationCreate(params: AnnotationBulkCreateParams): Promise<unknown>;
    insightAnnotationDelete(params: AnnotationDeleteParams): Promise<{
        deleted: boolean;
        commitId: string;
        reportKey: string;
    }>;
    insightAnnotationSet(params: AnnotationSetParams): Promise<unknown>;
    requiredList(params: RepoParams): Promise<unknown[]>;
    jenkinsTrigger(params: JenkinsTriggerParams): Promise<{
        triggered: boolean;
        branch: string;
    }>;
    requiredCreate(params: RequiredCreateParams): Promise<unknown>;
    requiredUpdate(params: RequiredUpdateParams): Promise<unknown>;
    requiredDelete(params: RequiredDeleteParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        conditionId: string;
    }>;
    deploymentGet(params: DeploymentGetParams): Promise<unknown>;
    deploymentCreate(params: DeploymentCreateParams): Promise<unknown>;
    deploymentDelete(params: DeploymentDeleteParams): Promise<{
        deleted: boolean;
        commitId: string;
        key: string;
    }>;
    commitAnnotations(params: RepoCommitParams): Promise<unknown[]>;
};
export {};
