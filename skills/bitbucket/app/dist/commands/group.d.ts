import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_GROUP_ACTIONS: readonly ["list", "members", "admin-list", "admin-create", "admin-delete", "admin-add-user", "admin-remove-user", "admin-add-users", "more-non-members", "admin-add-user-deprecated", "admin-remove-user-deprecated"];
export declare function getGroupHelp(action?: string): string;
export declare function runGroupCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
