import type { BitbucketClient } from '../bitbucket/client.js';
type CreateHookScriptParams = {
    name: string;
    description?: string;
    type: string;
    content: string;
};
type HookScriptIdentityParams = {
    scriptId: string;
};
type UpdateHookScriptParams = HookScriptIdentityParams & {
    name: string;
    content: string;
    description?: string;
    type?: string;
};
export declare function createHookScriptService(client: BitbucketClient): {
    create(params: CreateHookScriptParams): Promise<unknown>;
    get(params: HookScriptIdentityParams): Promise<unknown>;
    update(params: UpdateHookScriptParams): Promise<unknown>;
    delete(params: HookScriptIdentityParams): Promise<{
        deleted: boolean;
        scriptId: string;
    }>;
    content(params: HookScriptIdentityParams): Promise<string>;
};
export {};
