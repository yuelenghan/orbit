import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_JIRA_ACTIONS: readonly ["create-issue", "issue-commits", "entity-link", "pr-issues"];
export declare function getJiraHelp(action?: string): string;
export declare function runJiraCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
