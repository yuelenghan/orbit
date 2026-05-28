import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_BRANCH_ACTIONS: readonly ["list", "create", "delete", "default-get", "default-set"];
export declare function getBranchHelp(action?: string): string;
export declare function runBranchCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
