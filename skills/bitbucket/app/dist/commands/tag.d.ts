import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_TAG_ACTIONS: readonly ["list", "get", "create", "delete"];
export declare function getTagHelp(action?: string): string;
export declare function runTagCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
