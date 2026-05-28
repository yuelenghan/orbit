import type { BitbucketClient } from '../bitbucket/client.js';
type ReadSystemParams = {
    projectKey?: string;
};
type SetDefaultBranchParams = {
    id: string;
};
type SetBannerParams = {
    message: string;
    active: boolean;
};
type UpdateLicenseParams = {
    license: string;
};
type RegisterMeshNodeParams = {
    name: string;
    rpcUrl: string;
    rpcId?: string;
    state?: string;
    offline?: boolean;
    availabilityZone?: string;
};
type MeshNodeIdentityParams = {
    id: string;
};
type UpdateMeshNodeParams = MeshNodeIdentityParams & RegisterMeshNodeParams;
type DeleteMeshNodeParams = MeshNodeIdentityParams & {
    force?: boolean;
};
type MarkupPreviewParams = {
    text: string;
    urlMode?: string;
    hardwrap?: boolean;
};
type MergeStrategiesGetParams = {
    scmId: string;
};
type MergeStrategiesSetParams = {
    scmId: string;
    data: unknown;
};
type SshAdminSetParams = {
    data: unknown;
};
type MeshNodeIdParams = {
    nodeId: string;
};
export declare function createSystemService(client: BitbucketClient): {
    applicationProperties(_params?: ReadSystemParams): Promise<unknown>;
    license(_params?: ReadSystemParams): Promise<unknown>;
    licenseUpdate(params: UpdateLicenseParams): Promise<unknown>;
    defaultBranchGet(): Promise<unknown>;
    defaultBranchSet(params: SetDefaultBranchParams): Promise<unknown>;
    defaultBranchClear(): Promise<{
        cleared: boolean;
    }>;
    bannerGet(): Promise<unknown>;
    bannerSet(params: SetBannerParams): Promise<unknown>;
    bannerClear(): Promise<{
        cleared: boolean;
    }>;
    cluster(): Promise<unknown>;
    meshNodes(): Promise<unknown>;
    meshNodeRegister(params: RegisterMeshNodeParams): Promise<unknown>;
    meshNodeGet(params: MeshNodeIdentityParams): Promise<unknown>;
    meshNodeUpdate(params: UpdateMeshNodeParams): Promise<unknown>;
    meshNodeDelete(params: DeleteMeshNodeParams): Promise<{
        force?: boolean | undefined;
        deleted: boolean;
        id: string;
    }>;
    markupPreview(params: MarkupPreviewParams): Promise<{
        html?: string;
    }>;
    mergeStrategiesGet(params: MergeStrategiesGetParams): Promise<unknown>;
    mergeStrategiesSet(params: MergeStrategiesSetParams): Promise<unknown>;
    sshAdminGet(): Promise<unknown>;
    sshAdminSet(params: SshAdminSetParams): Promise<unknown>;
    sshKeyTypes(): Promise<unknown>;
    meshPem(): Promise<string>;
    meshConnectivity(): Promise<unknown>;
    meshSupportZips(): Promise<unknown>;
    meshSupportZip(params: MeshNodeIdParams): Promise<unknown>;
    buildCapabilities(): Promise<unknown>;
    deploymentCapabilities(): Promise<unknown>;
};
export {};
