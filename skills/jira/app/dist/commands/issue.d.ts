export declare const SUPPORTED_ISSUE_ACTIONS: readonly ["get", "search", "create", "update", "delete", "bulk-create", "transition", "comment", "assign", "link", "watcher", "vote", "worklog", "attachment", "property", "remote-link", "link-get", "link-delete", "notify", "subtasks", "edit-meta", "archive", "restore", "pinned-comments", "subtask-move", "bulk-archive"];
type IssueCommandDeps = {
    configPath?: string;
};
export declare function getIssueHelp(action?: string, subaction?: string): string;
export declare function runIssueCommand(argv: string[], deps?: IssueCommandDeps): Promise<unknown>;
export {};
