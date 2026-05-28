export declare const SUPPORTED_ADMIN_ACTIONS: readonly ["cluster-nodes", "cluster-node-offline", "cluster-node-delete", "zdu-state", "zdu-start", "zdu-approve", "zdu-cancel", "reindex-status", "reindex-trigger", "reindex-progress", "reindex-issues", "index-snapshot", "index-summary", "settings-set-base-url", "settings-columns", "settings-columns-set", "email-templates-get", "email-templates-upload", "email-templates-apply", "email-templates-revert", "email-template-types", "monitoring-app", "monitoring-app-set", "monitoring-ipd", "monitoring-jmx-exposed", "monitoring-jmx-metrics", "monitoring-jmx-start", "monitoring-jmx-stop", "app-roles", "app-role-get", "app-role-update", "terminology", "terminology-set", "password-policy", "upgrade-status", "upgrade-run", "user-password-set", "user-app-add", "user-app-remove", "user-session-delete", "user-anonymize", "user-anonymize-validate", "user-anonymize-progress", "user-anonymize-rerun", "user-anonymize-unlock", "user-duplicated-count", "user-duplicated-list", "session-get", "session-create", "session-delete", "websudo-acquire", "websudo-release", "zdu-retry", "cluster-index-snapshot", "index-snapshot-running", "reindex-request", "reindex-request-get", "reindex-request-bulk", "monitoring-ipd-set", "app-roles-bulk-update"];
export declare function getAdminHelp(action?: string): string;
type AdminCommandClient = {
    get: <T>(path: string, query?: Record<string, string | number | boolean | null | undefined>) => Promise<T>;
    post: <T>(path: string, json: unknown) => Promise<T>;
    put: <T>(path: string, json: unknown) => Promise<T>;
    delete: (path: string, query?: Record<string, string | number | boolean | null | undefined>) => Promise<void>;
};
export declare function runAdminCommand(argv: string[], client: AdminCommandClient): Promise<unknown>;
export {};
