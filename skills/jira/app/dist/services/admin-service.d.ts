type AdminClient = {
    get: <T>(path: string, query?: Record<string, string | number | boolean | null | undefined>) => Promise<T>;
    post: <T>(path: string, json: unknown) => Promise<T>;
    put: <T>(path: string, json: unknown) => Promise<T>;
    delete: (path: string, query?: Record<string, string | number | boolean | null | undefined>) => Promise<void>;
};
export declare function createAdminService(client: AdminClient): {
    clusterNodes: <T>() => Promise<T>;
    clusterNodeOffline: (nodeId: string) => Promise<{
        offline: boolean;
    }>;
    clusterNodeDelete: (nodeId: string) => Promise<{
        deleted: boolean;
    }>;
    zduState: <T>() => Promise<T>;
    zduStart: <T>() => Promise<T>;
    zduApprove: <T>() => Promise<T>;
    zduCancel: <T>() => Promise<T>;
    reindexStatus: <T>() => Promise<T>;
    reindexTrigger: <T>() => Promise<T>;
    reindexProgress: <T>() => Promise<T>;
    reindexIssues: <T>(issueKeys: string[]) => Promise<T>;
    indexSnapshot: <T>() => Promise<T>;
    indexSummary: <T>() => Promise<T>;
    settingsSetBaseUrl: (url: string) => Promise<{
        set: boolean;
    }>;
    settingsColumns: <T>() => Promise<T>;
    settingsColumnsSet: (columns: unknown) => Promise<{
        set: boolean;
    }>;
    emailTemplatesGet: <T>() => Promise<T>;
    emailTemplatesUpload: <T>(content: unknown) => Promise<T>;
    emailTemplatesApply: <T>() => Promise<T>;
    emailTemplatesRevert: <T>() => Promise<T>;
    emailTemplateTypes: <T>() => Promise<T>;
    monitoringApp: <T>() => Promise<T>;
    monitoringAppSet: (enabled: boolean) => Promise<{
        set: boolean;
    }>;
    monitoringIpd: <T>() => Promise<T>;
    monitoringJmxExposed: <T>() => Promise<T>;
    monitoringJmxMetrics: <T>() => Promise<T>;
    monitoringJmxStart: <T>() => Promise<T>;
    monitoringJmxStop: <T>() => Promise<T>;
    appRoles: <T>() => Promise<T>;
    appRoleGet: <T>(key: string) => Promise<T>;
    appRoleUpdate: <T>(key: string, payload: unknown) => Promise<T>;
    terminology: <T>() => Promise<T>;
    terminologySet: <T>(payload: unknown) => Promise<T>;
    passwordPolicy: <T>() => Promise<T>;
    upgradeStatus: <T>() => Promise<T>;
    upgradeTrigger: <T>() => Promise<T>;
    userPasswordSet: (username: string, password: string) => Promise<{
        set: boolean;
    }>;
    userAppAdd: (username: string, applicationKey: string) => Promise<{
        added: boolean;
    }>;
    userAppRemove: (username: string, applicationKey: string) => Promise<{
        removed: boolean;
    }>;
    userSessionDelete: (username: string) => Promise<{
        deleted: boolean;
    }>;
    userAnonymize: <T>(username: string) => Promise<T>;
    userAnonymizeValidate: <T>(username: string) => Promise<T>;
    userAnonymizeProgress: <T>() => Promise<T>;
    userAnonymizeRerun: <T>(username: string) => Promise<T>;
    userAnonymizeUnlock: <T>(username: string) => Promise<T>;
    userDuplicatedCount: <T>() => Promise<T>;
    userDuplicatedList: <T>() => Promise<T>;
    sessionGet: <T>() => Promise<T>;
    sessionCreate: <T>(username: string, password: string) => Promise<T>;
    sessionDelete: () => Promise<{
        deleted: boolean;
    }>;
    websudoAcquire: <T>() => Promise<T>;
    websudoRelease: () => Promise<{
        released: boolean;
    }>;
    zduRetry: <T>() => Promise<T>;
    clusterIndexSnapshot: (nodeId: string) => Promise<{
        triggered: boolean;
    }>;
    indexSnapshotRunning: <T>() => Promise<T>;
    reindexRequest: <T>(payload: unknown) => Promise<T>;
    reindexRequestGet: <T>(requestId: string) => Promise<T>;
    reindexRequestBulk: <T>() => Promise<T>;
    monitoringIpdSet: (payload: unknown) => Promise<{
        set: boolean;
    }>;
    appRolesBulkUpdate: <T>(payload: unknown) => Promise<T>;
};
export {};
