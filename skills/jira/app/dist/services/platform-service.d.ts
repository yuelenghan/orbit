type PlatformClient = {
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
export declare function createPlatformService(client: PlatformClient): {
    serverInfo: <T>() => Promise<T>;
    applicationPropertiesList: <T>() => Promise<T>;
    applicationPropertiesGet: <T>(key: string) => Promise<T>;
    license: <T>() => Promise<T>;
    auditRecords: <T>() => Promise<T>;
    permissions: <T>() => Promise<T>;
    myPermissions: <T>(params?: {
        projectKey?: string;
        issueKey?: string;
        projectId?: string;
        issueId?: string;
    }) => Promise<T>;
    permissionSchemes: <T>() => Promise<T>;
    permissionSchemeGet: <T>(id: string) => Promise<T>;
    notificationSchemes: <T>() => Promise<T>;
    notificationSchemeGet: <T>(id: string) => Promise<T>;
    workflowSchemeGet: <T>(id: string) => Promise<T>;
    prioritySchemes: <T>() => Promise<T>;
    webhookList: <T>() => Promise<T>;
    webhookGet: <T>(id: string) => Promise<T>;
    webhookCreate: <T>(params: {
        name: string;
        url: string;
        events: string[];
        filters?: Record<string, string>;
    }) => Promise<T>;
    webhookUpdate: <T>(id: string, params: {
        name?: string;
        url?: string;
        events?: string[];
    }) => Promise<T>;
    webhookDelete: (id: string) => Promise<{
        deleted: boolean;
    }>;
    screens: <T>() => Promise<T>;
    screenTabs: <T>(screenId: string) => Promise<T>;
    screenTabCreate: <T>(screenId: string, name: string) => Promise<T>;
    screenTabUpdate: <T>(screenId: string, tabId: string, name: string) => Promise<T>;
    screenTabDelete: (screenId: string, tabId: string) => Promise<{
        deleted: boolean;
    }>;
    screenTabFields: <T>(screenId: string, tabId: string) => Promise<T>;
    screenTabAddField: <T>(screenId: string, tabId: string, fieldId: string) => Promise<T>;
    screenTabRemoveField: (screenId: string, tabId: string, fieldId: string) => Promise<{
        removed: boolean;
    }>;
    screenAvailableFields: <T>(screenId: string) => Promise<T>;
    workflowProperties: <T>(workflowId: string) => Promise<T>;
    workflowPropertySet: (workflowId: string, key: string, value: string) => Promise<{
        set: boolean;
    }>;
    workflowPropertyDelete: (workflowId: string, key: string) => Promise<{
        deleted: boolean;
    }>;
    workflowSchemeCreate: <T>(params: {
        name: string;
        description?: string;
    }) => Promise<T>;
    workflowSchemeUpdate: <T>(id: string, params: {
        name?: string;
        description?: string;
    }) => Promise<T>;
    workflowSchemeDelete: (id: string) => Promise<{
        deleted: boolean;
    }>;
    workflowSchemes: <T>() => Promise<T>;
    workflowSchemeCreateDraft: <T>(id: string) => Promise<T>;
    workflowSchemeDraftGet: <T>(id: string) => Promise<T>;
    workflowSchemeDraftUpdate: <T>(id: string, payload: unknown) => Promise<T>;
    workflowSchemeDraftDelete: (id: string) => Promise<{
        deleted: boolean;
    }>;
    workflowSchemeDefaultGet: <T>(id: string) => Promise<T>;
    workflowSchemeDefaultSet: <T>(id: string, workflow: string) => Promise<T>;
    workflowSchemeDefaultDelete: (id: string) => Promise<{
        deleted: boolean;
    }>;
    workflowSchemeIssuetypeGet: <T>(id: string, issueType: string) => Promise<T>;
    workflowSchemeIssuetypeSet: <T>(id: string, issueType: string, workflow: string) => Promise<T>;
    workflowSchemeIssuetypeDelete: (id: string, issueType: string) => Promise<{
        deleted: boolean;
    }>;
    workflowSchemeWorkflowGet: <T>(id: string) => Promise<T>;
    workflowSchemeWorkflowSet: <T>(id: string, payload: unknown) => Promise<T>;
    workflowSchemeWorkflowDelete: (id: string, workflowName: string) => Promise<{
        deleted: boolean;
    }>;
    permissionSchemeCreate: <T>(params: {
        name: string;
        description?: string;
    }) => Promise<T>;
    permissionSchemeUpdate: <T>(id: string, params: {
        name?: string;
        description?: string;
    }) => Promise<T>;
    permissionSchemeDelete: (id: string) => Promise<{
        deleted: boolean;
    }>;
    permissionSchemeGrants: <T>(id: string) => Promise<T>;
    permissionSchemeGrantAdd: <T>(id: string, payload: unknown) => Promise<T>;
    permissionSchemeGrantDelete: (schemeId: string, grantId: string) => Promise<{
        deleted: boolean;
    }>;
    prioritySchemeGet: <T>(id: string) => Promise<T>;
    prioritySchemeCreate: <T>(params: {
        name: string;
        description?: string;
    }) => Promise<T>;
    prioritySchemeUpdate: <T>(id: string, params: {
        name?: string;
        description?: string;
    }) => Promise<T>;
    prioritySchemeDelete: (id: string) => Promise<{
        deleted: boolean;
    }>;
    appPropertySet: (key: string, value: string) => Promise<{
        set: boolean;
    }>;
    advancedSettings: <T>() => Promise<T>;
    auditCreate: <T>(params: {
        summary: string;
        category?: string;
    }) => Promise<T>;
    licenseValidate: <T>(license: string) => Promise<T>;
    screenAddToDefault: <T>(fieldId: string) => Promise<T>;
    screenTabMoveField: (screenId: string, tabId: string, fieldId: string, position: string) => Promise<{
        moved: boolean;
    }>;
    screenTabMove: (screenId: string, tabId: string, position: number) => Promise<{
        moved: boolean;
    }>;
    avatarSystem: <T>(type: string) => Promise<T>;
    avatarTemporary: <T>(type: string, payload: unknown) => Promise<T>;
    avatarCrop: <T>(type: string, payload: unknown) => Promise<T>;
    universalAvatarList: <T>(type: string, ownerId: string) => Promise<T>;
    universalAvatarCreate: <T>(type: string, ownerId: string, payload: unknown) => Promise<T>;
    universalAvatarDelete: (type: string, ownerId: string, avatarId: string) => Promise<{
        deleted: boolean;
    }>;
    projectAvatars: <T>(projectKey: string) => Promise<T>;
    projectAvatarSet: (projectKey: string, avatarId: string) => Promise<{
        set: boolean;
    }>;
    projectAvatarDelete: (projectKey: string, avatarId: string) => Promise<{
        deleted: boolean;
    }>;
    userAvatarSet: (username: string, payload: unknown) => Promise<{
        set: boolean;
    }>;
    issueTypeAvatarSet: (issueTypeId: string, payload: unknown) => Promise<{
        set: boolean;
    }>;
    permissionSchemeAttributeGet: <T>(schemeId: string, attributeKey: string) => Promise<T>;
    permissionSchemeAttributeSet: (schemeId: string, attributeKey: string, value: string) => Promise<{
        set: boolean;
    }>;
};
export {};
