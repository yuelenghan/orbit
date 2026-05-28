import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_WEBHOOK_ACTIONS: readonly ["list", "get", "create", "update", "delete", "test", "latest-event", "statistics", "summary", "repo-list", "repo-create", "repo-get", "repo-update", "repo-delete", "repo-search", "repo-test", "repo-latest-event", "repo-statistics", "repo-summary"];
export declare function getWebhookHelp(action?: string): string;
export declare function runWebhookCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
