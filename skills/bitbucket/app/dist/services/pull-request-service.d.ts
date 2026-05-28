import type { BitbucketClient } from '../bitbucket/client.js';
import type { PullRequestState } from './pull-request-state.js';
type PullRequestListOrder = 'NEWEST' | 'OLDEST';
type ListPullRequestsParams = {
    projectKey: string;
    repoSlug: string;
    state?: PullRequestState;
    target?: string;
    source?: string;
    draft?: boolean;
    query?: string;
    order?: PullRequestListOrder;
};
type GetPullRequestParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
};
type GetPullRequestCommentsParams = GetPullRequestParams & {
    path: string;
};
type PullRequestAnchorMetadata = {
    side: 'new';
    lineType: 'ADDED' | 'REMOVED' | 'CONTEXT';
    fromHash: string;
    toHash: string;
    diffType: 'EFFECTIVE' | 'RANGE' | 'COMMIT';
};
type CreatePullRequestParams = {
    projectKey: string;
    repoSlug: string;
    title: string;
    fromRef: string;
    toRef: string;
    description?: string;
    reviewers?: string[];
};
type UpdatePullRequestParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
    title?: string;
    description?: string;
    toRef?: string;
};
type CommentPullRequestParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
    text: string;
    path?: string;
};
type UpdateCommentParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
    commentId: string;
    text: string;
};
type ReplyCommentParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
    commentId: string;
    text: string;
};
type DeleteCommentParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
    commentId: string;
};
type ThreadStateParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
    commentId: string;
};
type PullRequestLifecycleMutationParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
    version: string;
};
type PullRequestApprovalParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
};
type ReviewReadParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
};
type ReviewerMutationParams = ReviewReadParams & {
    user: string;
};
type BlockerCommentParams = ReviewReadParams & {
    commentId: string;
};
type BlockerCommentCreateParams = ReviewReadParams & {
    text: string;
};
type BlockerCommentUpdateParams = ReviewReadParams & {
    commentId: string;
    text: string;
    version: string;
};
type BlockerCommentDeleteParams = ReviewReadParams & {
    commentId: string;
    version: string;
};
type RebaseParams = ReviewReadParams & {
    version: string;
};
type DiffPathParams = ReviewReadParams & {
    path: string;
};
type ParticipantAddParams = ReviewReadParams & {
    user: string;
    role: string;
};
type ApplySuggestionParams = ReviewReadParams & {
    commentId: string;
    commitMessage: string;
};
type InboxListParams = {
    role?: string;
};
type DashboardListParams = {
    state?: string;
    role?: string;
    participantStatus?: string;
};
type FileDiffParams = ReviewReadParams & {
    path: string;
};
type FileDiffResult = {
    path: string;
    patch: string;
    anchor: PullRequestAnchorMetadata;
};
export type ReviewCommentParams = {
    projectKey: string;
    repoSlug: string;
    id: string;
    path: string;
    line: string;
    side: 'new';
    lineType: 'ADDED' | 'REMOVED' | 'CONTEXT';
    fromHash: string;
    toHash: string;
    diffType: 'EFFECTIVE' | 'RANGE' | 'COMMIT';
    text: string;
};
export declare function createPullRequestService(client: BitbucketClient): {
    list(params: ListPullRequestsParams): Promise<unknown[]>;
    get(params: GetPullRequestParams): Promise<unknown>;
    activities(params: ReviewReadParams): Promise<unknown[]>;
    commits(params: ReviewReadParams): Promise<unknown[]>;
    comments(params: GetPullRequestCommentsParams): Promise<{
        id: number | undefined;
        text: string | undefined;
        state: string | undefined;
        author: string | undefined;
        parentId: number | undefined;
        createdDate: number | undefined;
        updatedDate: number | undefined;
        anchor: {
            path: string | undefined;
            line: number | undefined;
            lineType: string | undefined;
            fileType: string | undefined;
            diffType: string | undefined;
            fromHash: string | undefined;
            toHash: string | undefined;
        };
    }[]>;
    create(params: CreatePullRequestParams): Promise<unknown>;
    update(params: UpdatePullRequestParams): Promise<{
        id: number | undefined;
        title: string | undefined;
        description: string | undefined;
        toRef: {
            id: string | undefined;
        };
    }>;
    comment(params: CommentPullRequestParams): Promise<{
        id: number;
        text: string;
    } | {
        id: number;
        text: string;
        path: string;
    }>;
    updateComment(params: UpdateCommentParams): Promise<{
        id: number;
        text: string;
        parentId: number | undefined;
        path: string | undefined;
    }>;
    replyComment(params: ReplyCommentParams): Promise<{
        id: number;
        text: string;
        parentId: number | undefined;
        path: string | undefined;
    }>;
    deleteComment(params: DeleteCommentParams): Promise<{
        id: number;
        deleted: boolean;
    }>;
    changes(params: ReviewReadParams): Promise<{
        path: string | undefined;
        type: string | undefined;
        executable: boolean;
    }[]>;
    diff(params: ReviewReadParams): Promise<{
        patch: string;
    }>;
    patch(params: ReviewReadParams): Promise<{
        patch: string;
    }>;
    fileDiff(params: FileDiffParams): Promise<FileDiffResult>;
    reviewerList(params: ReviewReadParams): Promise<{
        name: string | undefined;
        role: string | undefined;
        approved: boolean;
        status: string | undefined;
    }[]>;
    reviewerAdd(params: ReviewerMutationParams): Promise<{
        name: string | undefined;
        role: string | undefined;
        approved: boolean;
        status: string | undefined;
    }>;
    reviewerAddPut(params: ReviewerMutationParams): Promise<{
        name: string | undefined;
        role: string | undefined;
        approved: boolean;
        status: string | undefined;
    }>;
    reviewerRemove(params: ReviewerMutationParams): Promise<{
        removed: boolean;
        user: string;
    }>;
    participantRead(params: ReviewReadParams): Promise<{
        name: string | undefined;
        role: string | undefined;
        approved: boolean;
        status: string | undefined;
    }[]>;
    reviewComment(params: ReviewCommentParams): Promise<{
        id: number;
        path: string;
        line: number;
        side: "new";
        lineType: "ADDED" | "REMOVED" | "CONTEXT";
        fromHash: string;
        toHash: string;
        diffType: "EFFECTIVE" | "RANGE" | "COMMIT";
        text: string;
    }>;
    mergeCheck(params: ReviewReadParams): Promise<{
        canMerge: boolean;
        conflicted: boolean;
        outcome: string | undefined;
        vetoes: {
            summaryMessage: string | undefined;
            detailedMessage: string | undefined;
        }[];
    }>;
    buildStatus(params: ReviewReadParams): Promise<{
        commitId: string | undefined;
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
    merge(params: PullRequestLifecycleMutationParams): Promise<unknown>;
    decline(params: PullRequestLifecycleMutationParams): Promise<unknown>;
    reopen(params: PullRequestLifecycleMutationParams): Promise<unknown>;
    deletePullRequest(params: PullRequestLifecycleMutationParams): Promise<{
        deleted: boolean;
    }>;
    approve(params: PullRequestApprovalParams): Promise<{
        approved: boolean;
    }>;
    unapprove(params: PullRequestApprovalParams): Promise<{
        approved: boolean;
    }>;
    resolveThread(params: ThreadStateParams): Promise<{
        id: number;
        resolved: boolean;
    }>;
    unresolveThread(params: ThreadStateParams): Promise<{
        id: number;
        resolved: boolean;
    }>;
    autoMergeGet(params: ReviewReadParams): Promise<unknown>;
    autoMergeEnable(params: ReviewReadParams): Promise<unknown>;
    autoMergeDisable(params: ReviewReadParams): Promise<{
        disabled: boolean;
    }>;
    blockerComments(params: ReviewReadParams): Promise<unknown[]>;
    blockerCommentCreate(params: BlockerCommentCreateParams): Promise<unknown>;
    blockerCommentGet(params: BlockerCommentParams): Promise<unknown>;
    blockerCommentUpdate(params: BlockerCommentUpdateParams): Promise<unknown>;
    blockerCommentDelete(params: BlockerCommentDeleteParams): Promise<{
        id: number;
        deleted: boolean;
    }>;
    rebaseCheck(params: ReviewReadParams): Promise<unknown>;
    rebase(params: RebaseParams): Promise<unknown>;
    diffPath(params: DiffPathParams): Promise<{
        patch: string;
    }>;
    diffStatsSummary(params: DiffPathParams): Promise<unknown>;
    mergeBase(params: ReviewReadParams): Promise<unknown>;
    watch(params: ReviewReadParams): Promise<{
        watching: boolean;
    }>;
    unwatch(params: ReviewReadParams): Promise<{
        watching: boolean;
    }>;
    participantAdd(params: ParticipantAddParams): Promise<{
        name: string | undefined;
        role: string | undefined;
        approved: boolean;
        status: string | undefined;
    }>;
    applySuggestion(params: ApplySuggestionParams): Promise<unknown>;
    commitMessageSuggestion(params: ReviewReadParams): Promise<unknown>;
    dashboardSuggestions(): Promise<unknown>;
    dashboardList(params: DashboardListParams): Promise<unknown[]>;
    reviewGet(params: ReviewReadParams): Promise<unknown>;
    reviewSubmit(params: ReviewReadParams): Promise<unknown>;
    reviewDiscard(params: ReviewReadParams): Promise<{
        discarded: boolean;
    }>;
    inbox(params: InboxListParams): Promise<unknown[]>;
    inboxCount(): Promise<unknown>;
    participantSearch(params: {
        projectKey: string;
        repoSlug: string;
        filter?: string;
    }): Promise<unknown[]>;
    commentReact(params: {
        projectKey: string;
        repoSlug: string;
        id: string;
        commentId: string;
        emoticon: string;
    }): Promise<{
        reacted: boolean;
    }>;
    commentUnreact(params: {
        projectKey: string;
        repoSlug: string;
        id: string;
        commentId: string;
        emoticon: string;
    }): Promise<{
        unreacted: boolean;
    }>;
    participantUnassignDeprecated(params: {
        projectKey: string;
        repoSlug: string;
        id: string;
        user: string;
    }): Promise<{
        unassigned: boolean;
        user: string;
    }>;
};
export {};
