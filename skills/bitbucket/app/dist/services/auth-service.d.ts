import type { BitbucketClient } from '../bitbucket/client.js';
type ProjectTokenParams = {
    projectKey: string;
};
type RepoTokenParams = {
    projectKey: string;
    repoSlug: string;
};
type UserTokenParams = {
    userSlug: string;
};
type TokenIdParams = {
    tokenId: string;
};
type KeyIdParams = {
    keyId: string;
};
type CreateTokenBody = {
    name: string;
    permissions: string[];
    expiryDays?: number;
};
type UpdateTokenBody = {
    name?: string;
    permissions?: string[];
    expiryDays?: number;
};
export declare function createAuthService(client: BitbucketClient): {
    projectTokenList(params: ProjectTokenParams): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }[]>;
    projectTokenCreate(params: ProjectTokenParams & CreateTokenBody): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }>;
    projectTokenGet(params: ProjectTokenParams & TokenIdParams): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }>;
    projectTokenUpdate(params: ProjectTokenParams & TokenIdParams & UpdateTokenBody): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }>;
    projectTokenDelete(params: ProjectTokenParams & TokenIdParams): Promise<{
        deleted: boolean;
        projectKey: string;
        tokenId: string;
    }>;
    repoTokenList(params: RepoTokenParams): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }[]>;
    repoTokenCreate(params: RepoTokenParams & CreateTokenBody): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }>;
    repoTokenGet(params: RepoTokenParams & TokenIdParams): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }>;
    repoTokenUpdate(params: RepoTokenParams & TokenIdParams & UpdateTokenBody): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }>;
    repoTokenDelete(params: RepoTokenParams & TokenIdParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        tokenId: string;
    }>;
    userTokenList(params: UserTokenParams): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }[]>;
    userTokenCreate(params: UserTokenParams & CreateTokenBody): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }>;
    userTokenGet(params: UserTokenParams & TokenIdParams): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }>;
    userTokenUpdate(params: UserTokenParams & TokenIdParams & UpdateTokenBody): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        permissions: string[];
        createdDate: number | undefined;
        expiryDays: number | undefined;
    }>;
    userTokenDelete(params: UserTokenParams & TokenIdParams): Promise<{
        deleted: boolean;
        userSlug: string;
        tokenId: string;
    }>;
    repoSshList(params: RepoTokenParams): Promise<unknown[]>;
    repoSshAdd(params: RepoTokenParams & {
        keyText: string;
        label?: string;
    }): Promise<unknown>;
    repoSshGet(params: RepoTokenParams & KeyIdParams): Promise<unknown>;
    repoSshDelete(params: RepoTokenParams & KeyIdParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string;
        keyId: string;
    }>;
    repoSshPermission(params: RepoTokenParams & KeyIdParams & {
        permission: string;
    }): Promise<unknown>;
    projectSshList(params: ProjectTokenParams): Promise<unknown[]>;
    projectSshAdd(params: ProjectTokenParams & {
        keyText: string;
        label?: string;
    }): Promise<unknown>;
    projectSshGet(params: ProjectTokenParams & KeyIdParams): Promise<unknown>;
    projectSshDelete(params: ProjectTokenParams & KeyIdParams): Promise<{
        deleted: boolean;
        projectKey: string;
        keyId: string;
    }>;
    projectSshPermission(params: ProjectTokenParams & KeyIdParams & {
        permission: string;
    }): Promise<unknown>;
    sshRevoke(params: KeyIdParams): Promise<{
        deleted: boolean;
        keyId: string;
    }>;
    sshProjects(params: KeyIdParams): Promise<unknown[]>;
    sshRepos(params: KeyIdParams): Promise<unknown[]>;
    userSshList(): Promise<unknown[]>;
    userSshAdd(params: {
        keyText: string;
        label?: string;
    }): Promise<unknown>;
    userSshDeleteAll(): Promise<{
        deleted: boolean;
    }>;
    userSshGet(params: KeyIdParams): Promise<unknown>;
    userSshDelete(params: KeyIdParams): Promise<{
        deleted: boolean;
        keyId: string;
    }>;
    sshSettings(): Promise<unknown>;
    idpList(): Promise<unknown[]>;
    idpCreate(params: {
        data: unknown;
    }): Promise<unknown>;
    idpGet(params: {
        id: string;
    }): Promise<unknown>;
    idpDelete(params: {
        id: string;
    }): Promise<{
        deleted: boolean;
        id: string;
    }>;
    idpUpdate(params: {
        id: string;
        data: unknown;
    }): Promise<unknown>;
    jitUsers(): Promise<unknown>;
    loginOptions(): Promise<unknown>;
    ssoGet(): Promise<unknown>;
    ssoUpdate(params: {
        data: unknown;
    }): Promise<unknown>;
    basicauthGet(): Promise<unknown>;
    basicauthUpdate(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvAuthenticate(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvCaptcha(): Promise<unknown>;
    tsvRecoveryCode(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvTotpCode(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvElevateStatus(): Promise<unknown>;
    tsvElevatePassword(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvElevateRecovery(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvElevateTotp(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvSsoStatus(): Promise<unknown>;
    tsvStatus(): Promise<unknown>;
    tsvCompleteEnforced(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvCompleteUpdate(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvCompleteVoluntary(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvRotateRecovery(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvStartEnforced(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvStartUpdate(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvStartVoluntary(params: {
        data: unknown;
    }): Promise<unknown>;
    tsvUnenroll(): Promise<{
        deleted: boolean;
    }>;
    tsvUnenrollUser(params: {
        userName: string;
    }): Promise<{
        deleted: boolean;
        userName: string;
    }>;
};
export {};
