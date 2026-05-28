import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_HOOK_ACTIONS: readonly ["list", "get", "enable", "disable", "script-create", "project-list", "project-enable", "project-disable", "script-get", "script-update", "script-delete", "script-content", "repo-get", "repo-delete", "repo-settings-get", "repo-settings-update", "project-get", "project-settings-get", "project-settings-update"];
export declare function getHookHelp(action?: string): string;
export declare function runHookCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
