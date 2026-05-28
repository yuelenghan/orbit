export declare const SUPPORTED_PLATFORM_ACTIONS: readonly ["server-info", "app-properties-list", "app-properties-get", "license", "audit-list", "permissions", "my-permissions", "permission-schemes", "permission-scheme-get", "notification-schemes", "notification-scheme-get", "workflow-scheme-get", "priority-schemes", "webhook-list", "webhook-get", "webhook-create", "webhook-update", "webhook-delete", "screens", "screen-tabs", "screen-tab-create", "screen-tab-update", "screen-tab-delete", "screen-tab-fields", "screen-tab-add-field", "screen-tab-remove-field", "screen-available-fields", "workflow-properties", "workflow-property-set", "workflow-property-delete", "workflow-scheme-create", "workflow-scheme-update", "workflow-scheme-delete", "workflow-schemes", "workflow-scheme-create-draft", "workflow-scheme-draft-get", "workflow-scheme-draft-update", "workflow-scheme-draft-delete", "workflow-scheme-default-get", "workflow-scheme-default-set", "workflow-scheme-default-delete", "workflow-scheme-issuetype-get", "workflow-scheme-issuetype-set", "workflow-scheme-issuetype-delete", "workflow-scheme-workflow-get", "workflow-scheme-workflow-set", "workflow-scheme-workflow-delete", "permission-scheme-create", "permission-scheme-update", "permission-scheme-delete", "permission-scheme-grants", "permission-scheme-grant-add", "permission-scheme-grant-delete", "priority-scheme-get", "priority-scheme-create", "priority-scheme-update", "priority-scheme-delete", "app-property-set", "advanced-settings", "audit-create", "license-validate", "screen-add-to-default", "screen-tab-move-field", "screen-tab-move", "avatar-system", "avatar-temporary", "avatar-crop", "universal-avatar-list", "universal-avatar-create", "universal-avatar-delete", "project-avatars", "project-avatar-set", "project-avatar-delete", "user-avatar-set", "issue-type-avatar-set", "permission-scheme-attribute-get", "permission-scheme-attribute-set"];
export declare function getPlatformHelp(action?: string): string;
type PlatformCommandClient = {
    getServerInfo: <T>() => Promise<T>;
    listApplicationProperties: <T>() => Promise<T>;
    getApplicationProperty: <T>(key: string) => Promise<T>;
    getLicense: <T>() => Promise<T>;
    listAuditRecords: <T>() => Promise<T>;
    listPermissions: <T>() => Promise<T>;
    getMyPermissions: <T>(params?: {
        projectKey?: string;
        issueKey?: string;
        projectId?: string;
        issueId?: string;
    }) => Promise<T>;
    listPermissionSchemes: <T>() => Promise<T>;
    getPermissionScheme: <T>(id: string) => Promise<T>;
    listNotificationSchemes: <T>() => Promise<T>;
    getNotificationScheme: <T>(id: string) => Promise<T>;
    getWorkflowScheme: <T>(id: string) => Promise<T>;
    listPrioritySchemes: <T>() => Promise<T>;
    get: <T>(path: string, query?: Record<string, string | number | boolean | null | undefined>) => Promise<T>;
    post: <T>(path: string, json: unknown) => Promise<T>;
    put: <T>(path: string, json: unknown) => Promise<T>;
    delete: (path: string, query?: Record<string, string | number | boolean | null | undefined>) => Promise<void>;
};
export declare function runPlatformCommand(argv: string[], client: PlatformCommandClient): Promise<unknown>;
export {};
