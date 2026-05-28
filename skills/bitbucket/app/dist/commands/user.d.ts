import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_USER_ACTIONS: readonly ["list", "get", "admin-list", "admin-create", "admin-update", "admin-delete", "admin-add-group", "admin-remove-group", "admin-add-groups", "admin-clear-captcha", "admin-set-credentials", "admin-erasure-get", "admin-erasure-create", "admin-more-members", "admin-more-non-members", "admin-rename", "admin-directories", "update", "set-credentials", "avatar-update", "avatar-delete", "settings-get", "settings-update", "admin-add-group-deprecated"];
export declare function getUserHelp(action?: string): string;
export declare function runUserCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
