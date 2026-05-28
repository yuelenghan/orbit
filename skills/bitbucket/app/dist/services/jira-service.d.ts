import type { BitbucketClient } from '../bitbucket/client.js';
type CreateIssueParams = {
    commentId: string;
    issueKey: string;
};
type IssueCommitsParams = {
    issueKey: string;
    maxChanges?: string;
};
type EntityLinkParams = {
    projectKey: string;
};
type PrIssuesParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
};
export declare function createJiraService(client: BitbucketClient): {
    createIssue(params: CreateIssueParams): Promise<unknown>;
    issueCommits(params: IssueCommitsParams): Promise<unknown>;
    entityLink(params: EntityLinkParams): Promise<unknown>;
    prIssues(params: PrIssuesParams): Promise<unknown>;
};
export {};
