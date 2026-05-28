import type { BitbucketClient } from '../bitbucket/client.js';
type RepoIdParams = {
    repoId: string;
};
type ProjectRepoParams = {
    projectKey: string;
    repoSlug: string;
};
type ProjectIdParams = {
    projectId: string;
};
type DataParams = {
    data: unknown;
};
type MirrorIdParams = {
    mirrorId: string;
};
type RequestIdParams = {
    requestId: string;
};
export declare function createMirrorService(client: BitbucketClient): {
    farmNodes(): Promise<unknown>;
    cloneUrls(params: RepoIdParams): Promise<unknown>;
    progress(): Promise<unknown>;
    outOfSync(): Promise<unknown>;
    repoLockOwner(params: ProjectRepoParams): Promise<unknown>;
    repoSyncStatus(params: ProjectRepoParams): Promise<unknown>;
    refQueue(): Promise<unknown>;
    refQueueCount(): Promise<unknown>;
    lockOwners(): Promise<unknown>;
    allSyncStatus(): Promise<unknown>;
    syncSettingsGet(): Promise<unknown>;
    syncSettingsSet(params: DataParams): Promise<unknown>;
    modeGet(): Promise<unknown>;
    modeSet(params: DataParams): Promise<unknown>;
    mirroredProjects(): Promise<unknown>;
    mirrorProjectsAdd(params: DataParams): Promise<unknown>;
    mirrorProjectAdd(params: ProjectIdParams): Promise<unknown>;
    mirrorProjectRemove(params: ProjectIdParams): Promise<{
        deleted: boolean;
        projectId: string;
    }>;
    upstreamServer(): Promise<unknown>;
    zduEnd(): Promise<unknown>;
    zduStart(): Promise<unknown>;
    preferredMirrorGet(): Promise<unknown>;
    preferredMirrorSet(params: DataParams): Promise<unknown>;
    preferredMirrorDelete(): Promise<{
        deleted: boolean;
    }>;
    analyticsSettings(): Promise<unknown>;
    upstreamAuthenticate(params: DataParams): Promise<unknown>;
    serversList(): Promise<unknown>;
    serverGet(params: MirrorIdParams): Promise<unknown>;
    serverUpgrade(params: MirrorIdParams & DataParams): Promise<unknown>;
    serverDelete(params: MirrorIdParams): Promise<{
        deleted: boolean;
        mirrorId: string;
    }>;
    serverEvent(params: MirrorIdParams & DataParams): Promise<unknown>;
    upstreamProject(params: ProjectIdParams): Promise<unknown>;
    upstreamProjectRepos(params: ProjectIdParams): Promise<unknown>;
    upstreamRepos(): Promise<unknown>;
    upstreamRepo(params: RepoIdParams): Promise<unknown>;
    upstreamRepoMirrors(params: RepoIdParams): Promise<unknown>;
    requestsList(): Promise<unknown>;
    requestCreate(params: DataParams): Promise<unknown>;
    requestGet(params: RequestIdParams): Promise<unknown>;
    requestDelete(params: RequestIdParams): Promise<{
        deleted: boolean;
        requestId: string;
    }>;
    requestAccept(params: RequestIdParams): Promise<unknown>;
    requestReject(params: RequestIdParams): Promise<unknown>;
};
export {};
