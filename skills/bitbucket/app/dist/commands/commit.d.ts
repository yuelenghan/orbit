import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_COMMIT_ACTIONS: readonly ["list", "get", "changes", "comments", "comment-create", "comment-get", "comment-update", "comment-delete", "pull-requests", "build-status", "build-status-create", "diff-path", "diff-stats-summary", "merge-base", "watch", "unwatch", "comment-react", "comment-unreact"];
export declare function getCommitHelp(action?: string): string;
export declare function runCommitCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
