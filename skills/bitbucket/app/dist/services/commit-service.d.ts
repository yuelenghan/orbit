import type { BitbucketClient } from '../bitbucket/client.js';
type ReadCommitParams = {
    projectKey: string;
    repoSlug: string;
    commitId: string;
};
type CreateCommitCommentParams = ReadCommitParams & {
    text: string;
};
type ListCommitsParams = {
    projectKey: string;
    repoSlug: string;
};
type CreateBuildStatusParams = ReadCommitParams & {
    key: string;
    state: string;
    url: string;
    name?: string;
    description?: string;
};
type CommitCommentParams = ReadCommitParams & {
    commentId: string;
};
type UpdateCommitCommentParams = CommitCommentParams & {
    text: string;
    version: number;
};
type DeleteCommitCommentParams = CommitCommentParams & {
    version: number;
};
type CommitDiffPathParams = ReadCommitParams & {
    path: string;
};
type CommitDiffStatsSummaryParams = ReadCommitParams & {
    path: string;
};
type CommitMergeBaseParams = ReadCommitParams & {
    otherCommitId: string;
};
type CommitCommentReactionParams = CommitCommentParams & {
    emoticon: string;
};
export declare function createCommitService(client: BitbucketClient): {
    list(params: ListCommitsParams): Promise<unknown[]>;
    get(params: ReadCommitParams): Promise<unknown>;
    changes(params: ReadCommitParams): Promise<{
        path: string | undefined;
        type: string | undefined;
        executable: boolean;
    }[]>;
    comments(params: ReadCommitParams): Promise<unknown[]>;
    commentCreate(params: CreateCommitCommentParams): Promise<unknown>;
    pullRequests(params: ReadCommitParams): Promise<unknown[]>;
    buildStatus(params: ReadCommitParams): Promise<{
        commitId: string;
        total: number;
        countsByState: Record<string, number>;
        statuses: {
            key: string | undefined;
            state: string | undefined;
            name: string | undefined;
            url: string | undefined;
            description: string | undefined;
        }[];
    }>;
    buildStatusCreate(params: CreateBuildStatusParams): Promise<{
        created: boolean;
        commitId: string;
        key: string;
    }>;
    commentGet(params: CommitCommentParams): Promise<unknown>;
    commentUpdate(params: UpdateCommitCommentParams): Promise<unknown>;
    commentDelete(params: DeleteCommitCommentParams): Promise<{
        deleted: boolean;
        commitId: string;
        commentId: string;
    }>;
    diffPath(params: CommitDiffPathParams): Promise<string>;
    diffStatsSummary(params: CommitDiffStatsSummaryParams): Promise<unknown>;
    mergeBase(params: CommitMergeBaseParams): Promise<unknown>;
    watch(params: ReadCommitParams): Promise<{
        watching: boolean;
    }>;
    unwatch(params: ReadCommitParams): Promise<{
        watching: boolean;
    }>;
    commentReact(params: CommitCommentReactionParams): Promise<{
        reacted: boolean;
    }>;
    commentUnreact(params: CommitCommentReactionParams): Promise<{
        unreacted: boolean;
    }>;
};
export {};
