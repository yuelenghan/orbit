import type { JiraClient } from '../jira/client.js';
type JsonRecord = Record<string, unknown>;
type BuildIssueFieldsParams = {
    project?: string;
    type?: string;
    summary?: string;
    description?: string;
    fieldsJson?: string;
    fieldsFile?: string;
};
type GetIssueParams = {
    key: string;
};
type SearchIssuesParams = {
    jql: string;
    startAt?: number;
    maxResults?: number;
};
type CreateIssueParams = BuildIssueFieldsParams;
type UpdateIssueParams = BuildIssueFieldsParams & {
    key: string;
};
type TransitionParams = {
    key: string;
    transition: string;
    resolution?: string;
};
type TransitionListParams = {
    key: string;
};
type CommentListParams = {
    key: string;
};
type CommentAddParams = {
    key: string;
    text: string;
};
type CommentGetParams = {
    key: string;
    id: string;
};
type AssignIssueParams = {
    key: string;
    user: string;
};
type LinkIssueParams = {
    key: string;
    type: string;
    to: string;
};
type WatcherParams = {
    key: string;
    user: string;
};
type IssueKeyParams = {
    key: string;
};
type AddWorklogParams = {
    key: string;
    timeSpent: string;
    comment?: string;
};
type AddAttachmentParams = {
    key: string;
    file: string;
};
type GetIssuePropertyParams = {
    key: string;
    propertyKey: string;
};
type BulkCreateIssuesParams = {
    payloadFile: string;
};
type UpdateCommentParams = {
    key: string;
    id: string;
    text: string;
};
type UpdateWorklogParams = {
    key: string;
    id: string;
    timeSpent: string;
    comment?: string;
};
type DeleteAttachmentParams = {
    id: string;
};
type SetPropertyParams = {
    key: string;
    propertyKey: string;
    value: string;
};
type DeletePropertyParams = {
    key: string;
    propertyKey: string;
};
type RemoteLinkGetParams = {
    key: string;
    id: string;
};
type AddRemoteLinkParams = {
    key: string;
    url: string;
    title: string;
};
type UpdateRemoteLinkParams = {
    key: string;
    id: string;
    url: string;
    title: string;
};
type DeleteRemoteLinkParams = {
    key: string;
    id: string;
};
type LinkIdParams = {
    id: string;
};
type NotifyIssueParams = {
    key: string;
    subject: string;
    body: string;
};
export declare function createIssueService(client: JiraClient): {
    buildIssueFields(params: BuildIssueFieldsParams): Promise<JsonRecord>;
    getIssue(params: GetIssueParams): Promise<unknown>;
    searchIssues(params: SearchIssuesParams): Promise<unknown>;
    createIssue(params: CreateIssueParams): Promise<unknown>;
    updateIssue(params: UpdateIssueParams): Promise<unknown>;
    listTransitions(params: TransitionListParams): Promise<unknown>;
    applyTransition(params: TransitionParams): Promise<unknown>;
    listComments(params: CommentListParams): Promise<unknown>;
    getComment(params: CommentGetParams): Promise<unknown>;
    addComment(params: CommentAddParams): Promise<unknown>;
    assignIssue(params: AssignIssueParams): Promise<unknown>;
    linkIssue(params: LinkIssueParams): Promise<unknown>;
    listWatchers(params: IssueKeyParams): Promise<unknown>;
    addWatcher(params: WatcherParams): Promise<unknown>;
    removeWatcher(params: WatcherParams): Promise<unknown>;
    getVotes(params: IssueKeyParams): Promise<unknown>;
    addVote(params: IssueKeyParams): Promise<unknown>;
    removeVote(params: IssueKeyParams): Promise<unknown>;
    listWorklogs(params: IssueKeyParams): Promise<unknown>;
    getWorklog(params: CommentGetParams): Promise<unknown>;
    addWorklog(params: AddWorklogParams): Promise<unknown>;
    listProperties(params: IssueKeyParams): Promise<unknown>;
    getProperty(params: GetIssuePropertyParams): Promise<unknown>;
    listAttachments(params: IssueKeyParams): Promise<unknown>;
    addAttachment(params: AddAttachmentParams): Promise<unknown>;
    deleteIssue(params: IssueKeyParams): Promise<{
        deleted: boolean;
    }>;
    bulkCreateIssues(params: BulkCreateIssuesParams): Promise<unknown>;
    updateComment(params: UpdateCommentParams): Promise<unknown>;
    deleteComment(params: CommentGetParams): Promise<{
        deleted: boolean;
    }>;
    updateWorklog(params: UpdateWorklogParams): Promise<unknown>;
    deleteWorklog(params: CommentGetParams): Promise<{
        deleted: boolean;
    }>;
    deleteAttachment(params: DeleteAttachmentParams): Promise<{
        deleted: boolean;
    }>;
    setProperty(params: SetPropertyParams): Promise<{
        set: boolean;
    }>;
    deleteProperty(params: DeletePropertyParams): Promise<{
        deleted: boolean;
    }>;
    listRemoteLinks(params: IssueKeyParams): Promise<unknown>;
    getRemoteLink(params: RemoteLinkGetParams): Promise<unknown>;
    addRemoteLink(params: AddRemoteLinkParams): Promise<unknown>;
    updateRemoteLink(params: UpdateRemoteLinkParams): Promise<unknown>;
    deleteRemoteLink(params: DeleteRemoteLinkParams): Promise<{
        deleted: boolean;
    }>;
    getLink(params: LinkIdParams): Promise<unknown>;
    deleteLink(params: LinkIdParams): Promise<{
        deleted: boolean;
    }>;
    notifyIssue(params: NotifyIssueParams): Promise<{
        notified: boolean;
    }>;
    listSubtasks(params: IssueKeyParams): Promise<unknown>;
    getEditMeta(params: IssueKeyParams): Promise<unknown>;
    archiveIssue(params: IssueKeyParams): Promise<{
        archived: boolean;
    }>;
    restoreIssue(params: IssueKeyParams): Promise<{
        restored: boolean;
    }>;
    listPinnedComments(params: IssueKeyParams): Promise<unknown>;
    pinComment(params: CommentGetParams): Promise<{
        pinned: boolean;
    }>;
    subtaskMove(params: {
        key: string;
        payloadJson: string;
    }): Promise<{
        moved: boolean;
    }>;
    bulkArchive(params: {
        payloadJson: string;
    }): Promise<unknown>;
};
export type IssueService = ReturnType<typeof createIssueService>;
export {};
