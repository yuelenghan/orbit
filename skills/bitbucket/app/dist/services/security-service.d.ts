import type { BitbucketClient } from '../bitbucket/client.js';
type RepoScopeParams = {
    projectKey: string;
    repoSlug: string;
};
type ProjectScopeParams = {
    projectKey: string;
};
type RepoRuleIdParams = RepoScopeParams & {
    ruleId: string;
};
type RepoAllowlistIdParams = RepoScopeParams & {
    allowlistId: string;
};
type RepoDataParams = RepoScopeParams & {
    data: unknown;
};
type RepoRuleIdDataParams = RepoRuleIdParams & {
    data: unknown;
};
type RepoAllowlistIdDataParams = RepoAllowlistIdParams & {
    data: unknown;
};
type ProjectRuleIdParams = ProjectScopeParams & {
    ruleId: string;
};
type ProjectAllowlistIdParams = ProjectScopeParams & {
    allowlistId: string;
};
type ProjectDataParams = ProjectScopeParams & {
    data: unknown;
};
type ProjectRuleIdDataParams = ProjectRuleIdParams & {
    data: unknown;
};
type ProjectAllowlistIdDataParams = ProjectAllowlistIdParams & {
    data: unknown;
};
type GlobalDataParams = {
    data: unknown;
};
type GlobalRuleIdParams = {
    ruleId: string;
};
type GlobalRuleIdDataParams = GlobalRuleIdParams & {
    data: unknown;
};
type X509IdParams = {
    id: string;
};
type X509IdDataParams = X509IdParams & {
    data: unknown;
};
type GpgFingerprintParams = {
    fingerprint: string;
};
export declare function createSecurityService(client: BitbucketClient): {
    repoRuleList(params: RepoScopeParams): Promise<unknown[]>;
    repoRuleCreate(params: RepoDataParams): Promise<unknown>;
    repoRuleGet(params: RepoRuleIdParams): Promise<unknown>;
    repoRuleUpdate(params: RepoRuleIdDataParams): Promise<unknown>;
    repoRuleDelete(params: RepoRuleIdParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        ruleId: string;
    }>;
    repoAllowlistList(params: RepoScopeParams): Promise<unknown[]>;
    repoAllowlistCreate(params: RepoDataParams): Promise<unknown>;
    repoAllowlistGet(params: RepoAllowlistIdParams): Promise<unknown>;
    repoAllowlistUpdate(params: RepoAllowlistIdDataParams): Promise<unknown>;
    repoAllowlistDelete(params: RepoAllowlistIdParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        allowlistId: string;
    }>;
    repoExemptGet(params: RepoScopeParams): Promise<unknown>;
    repoExemptSet(params: RepoScopeParams): Promise<unknown>;
    repoExemptDelete(params: RepoScopeParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
    }>;
    projectRuleList(params: ProjectScopeParams): Promise<unknown[]>;
    projectRuleCreate(params: ProjectDataParams): Promise<unknown>;
    projectRuleGet(params: ProjectRuleIdParams): Promise<unknown>;
    projectRuleUpdate(params: ProjectRuleIdDataParams): Promise<unknown>;
    projectRuleDelete(params: ProjectRuleIdParams): Promise<{
        deleted: boolean;
        projectKey: string;
        ruleId: string;
    }>;
    projectAllowlistList(params: ProjectScopeParams): Promise<unknown[]>;
    projectAllowlistCreate(params: ProjectDataParams): Promise<unknown>;
    projectAllowlistGet(params: ProjectAllowlistIdParams): Promise<unknown>;
    projectAllowlistUpdate(params: ProjectAllowlistIdDataParams): Promise<unknown>;
    projectAllowlistDelete(params: ProjectAllowlistIdParams): Promise<{
        deleted: boolean;
        projectKey: string;
        allowlistId: string;
    }>;
    projectExemptList(params: ProjectScopeParams): Promise<unknown[]>;
    projectExemptSet(params: ProjectDataParams): Promise<unknown>;
    globalRuleList(): Promise<unknown[]>;
    globalRuleCreate(params: GlobalDataParams): Promise<unknown>;
    globalRuleGet(params: GlobalRuleIdParams): Promise<unknown>;
    globalRuleUpdate(params: GlobalRuleIdDataParams): Promise<unknown>;
    globalRuleDelete(params: GlobalRuleIdParams): Promise<{
        deleted: boolean;
        ruleId: string;
    }>;
    globalExemptList(): Promise<unknown[]>;
    globalExemptSet(params: GlobalDataParams): Promise<unknown>;
    x509List(): Promise<unknown[]>;
    x509Create(params: GlobalDataParams): Promise<unknown>;
    x509CrlUpdate(params: X509IdDataParams): Promise<unknown>;
    x509Delete(params: X509IdParams): Promise<{
        deleted: boolean;
        id: string;
    }>;
    signingConfigGet(): Promise<unknown>;
    signingConfigSet(params: GlobalDataParams): Promise<unknown>;
    gpgList(): Promise<unknown[]>;
    gpgCreate(params: GlobalDataParams): Promise<unknown>;
    gpgDeleteAll(): Promise<{
        deleted: boolean;
    }>;
    gpgDelete(params: GpgFingerprintParams): Promise<{
        deleted: boolean;
        fingerprint: string;
    }>;
};
export {};
