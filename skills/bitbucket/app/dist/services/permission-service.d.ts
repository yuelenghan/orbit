import type { BitbucketClient } from '../bitbucket/client.js';
type ProjectUserListParams = {
    projectKey: string;
};
type RepoUserListParams = {
    projectKey: string;
    repoSlug: string;
};
type ProjectUserPermissionMutationParams = {
    projectKey: string;
    user: string;
    permission: string;
};
type RepoUserPermissionMutationParams = {
    projectKey: string;
    repoSlug: string;
    user: string;
    permission: string;
};
type GlobalUserPermissionMutationParams = {
    user: string;
    permission: string;
};
type GlobalGroupPermissionMutationParams = {
    group: string;
    permission?: string;
};
type ProjectGroupPermissionMutationParams = {
    projectKey: string;
    group: string;
    permission?: string;
};
type RepoGroupPermissionMutationParams = {
    projectKey: string;
    repoSlug: string;
    group: string;
    permission?: string;
};
export declare function createPermissionService(client: BitbucketClient): {
    globalUserList(): Promise<unknown[]>;
    globalGroupList(): Promise<unknown[]>;
    globalGroupGrant(params: GlobalGroupPermissionMutationParams & {
        permission: string;
    }): Promise<{
        granted: boolean;
        scope: string;
        group: string;
        permission: string;
    }>;
    globalGroupRevoke(params: GlobalGroupPermissionMutationParams): Promise<{
        revoked: boolean;
        scope: string;
        group: string;
    }>;
    globalUserGrant(params: GlobalUserPermissionMutationParams): Promise<unknown>;
    globalUserRevoke(params: GlobalUserPermissionMutationParams): Promise<{
        revoked: boolean;
        scope: string;
        user: string;
        permission: string;
    }>;
    projectUserList(params: ProjectUserListParams): Promise<unknown[]>;
    projectGroupList(params: ProjectUserListParams): Promise<unknown[]>;
    projectGroupGrant(params: ProjectGroupPermissionMutationParams & {
        permission: string;
    }): Promise<{
        granted: boolean;
        scope: string;
        projectKey: string;
        group: string;
        permission: string;
    }>;
    projectGroupRevoke(params: ProjectGroupPermissionMutationParams): Promise<{
        revoked: boolean;
        scope: string;
        projectKey: string;
        group: string;
    }>;
    projectUserGrant(params: ProjectUserPermissionMutationParams): Promise<unknown>;
    projectUserRevoke(params: ProjectUserPermissionMutationParams): Promise<{
        revoked: boolean;
        scope: string;
        projectKey: string;
        user: string;
        permission: string;
    }>;
    repoUserList(params: RepoUserListParams): Promise<unknown[]>;
    repoGroupList(params: RepoUserListParams): Promise<unknown[]>;
    repoGroupGrant(params: RepoGroupPermissionMutationParams & {
        permission: string;
    }): Promise<{
        granted: boolean;
        scope: string;
        projectKey: string;
        repoSlug: string;
        group: string;
        permission: string;
    }>;
    repoGroupRevoke(params: RepoGroupPermissionMutationParams): Promise<{
        revoked: boolean;
        scope: string;
        projectKey: string;
        repoSlug: string;
        group: string;
    }>;
    repoUserGrant(params: RepoUserPermissionMutationParams): Promise<unknown>;
    repoUserRevoke(params: RepoUserPermissionMutationParams): Promise<{
        revoked: boolean;
        scope: string;
        projectKey: string;
        repoSlug: string;
        user: string;
        permission: string;
    }>;
    globalGroupNone(params: {
        filter?: string;
    }): Promise<unknown[]>;
    globalUserNone(params: {
        filter?: string;
    }): Promise<unknown[]>;
    repoUserNone(params: {
        projectKey: string;
        repoSlug: string;
        filter?: string;
    }): Promise<unknown[]>;
    repoGroupNone(params: {
        projectKey: string;
        repoSlug: string;
        filter?: string;
    }): Promise<unknown[]>;
    repoDeleteAll(params: {
        projectKey: string;
        repoSlug: string;
    }): Promise<{
        revoked: boolean;
        scope: string;
        projectKey: string;
        repoSlug: string;
    }>;
    repoSearch(params: {
        projectKey: string;
        repoSlug: string;
        filter?: string;
        permission?: string;
    }): Promise<unknown[]>;
    projectUserNone(params: {
        projectKey: string;
        filter?: string;
    }): Promise<unknown[]>;
    projectGroupNone(params: {
        projectKey: string;
        filter?: string;
    }): Promise<unknown[]>;
    projectSearch(params: {
        projectKey: string;
        filter?: string;
        permission?: string;
    }): Promise<unknown[]>;
    projectDeleteAll(params: {
        projectKey: string;
    }): Promise<{
        revoked: boolean;
        scope: string;
        projectKey: string;
    }>;
    projectPermissionCheck(params: {
        projectKey: string;
        permission: string;
    }): Promise<unknown>;
    projectPermissionGrant(params: {
        projectKey: string;
        permission: string;
    }): Promise<{
        granted: boolean;
        scope: string;
        projectKey: string;
        permission: string;
    }>;
};
export {};
