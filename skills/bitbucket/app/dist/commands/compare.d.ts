import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_COMPARE_ACTIONS: readonly ["changes", "commits", "diff", "diff-stats-summary"];
export declare function getCompareHelp(action?: string): string;
export declare function runCompareCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
