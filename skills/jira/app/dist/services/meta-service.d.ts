type MetaClient = {
    listProjects: <T>() => Promise<T>;
    listIssueTypes: <T>(projectKey?: string) => Promise<T>;
    listIssueTypeSchemes: <T>() => Promise<T>;
    getIssueTypeScheme: <T>(schemeId: string) => Promise<T>;
    listIssueTypeSchemeAssociations: <T>(schemeId: string) => Promise<T>;
    getIssueType: <T>(id: string) => Promise<T>;
    listRoles: <T>() => Promise<T>;
    getRole: <T>(id: string) => Promise<T>;
    getRoleActors: <T>(id: string) => Promise<T>;
    listStatuses: <T>() => Promise<T>;
    listPriorities: <T>() => Promise<T>;
    listResolutions: <T>() => Promise<T>;
    getStatus: <T>(idOrName: string) => Promise<T>;
    getPriority: <T>(id: string) => Promise<T>;
    getResolution: <T>(id: string) => Promise<T>;
    listProjectComponents: <T>(projectKey: string) => Promise<T>;
    listProjectVersions: <T>(projectKey: string) => Promise<T>;
    listProjectRoles: <T>(projectKey: string) => Promise<T>;
    listFields: <T>() => Promise<T>;
    findUsers: <T>(query: string) => Promise<T>;
    findGroups: <T>(query: string) => Promise<T>;
    listGroupMembers: <T>(groupName: string) => Promise<T>;
    listFavouriteFilters: <T>() => Promise<T>;
    listDashboards: <T>() => Promise<T>;
    listWorkflows: <T>() => Promise<T>;
    listProjectStatuses: <T>(projectKey: string) => Promise<T>;
    getProjectIssueSecurityScheme: <T>(projectKey: string) => Promise<T>;
    getProjectNotificationScheme: <T>(projectKey: string) => Promise<T>;
    getProjectPermissionScheme: <T>(projectKey: string) => Promise<T>;
    getProjectPriorityScheme: <T>(projectKey: string) => Promise<T>;
    listProjectSecurityLevels: <T>(projectKey: string) => Promise<T>;
    getProjectWorkflowScheme: <T>(projectKey: string) => Promise<T>;
    listProjectProperties: <T>(projectKey: string) => Promise<T>;
    getProjectProperty: <T>(projectKey: string, propertyKey: string) => Promise<T>;
    getProject: <T>(projectKey: string) => Promise<T>;
    getComponent: <T>(componentId: string) => Promise<T>;
    getVersion: <T>(versionId: string) => Promise<T>;
    getProjectRole: <T>(projectKey: string, roleId: string) => Promise<T>;
    listAssignableUsers: <T>(params: {
        projectKey: string;
        query?: string;
    }) => Promise<T>;
    issuePicker: <T>(query: string) => Promise<T>;
    listProjectTypes: <T>() => Promise<T>;
    getProjectType: <T>(projectTypeKey: string) => Promise<T>;
    listProjectCategories: <T>() => Promise<T>;
    getProjectCategory: <T>(categoryId: string) => Promise<T>;
    getFilter: <T>(filterId: string) => Promise<T>;
    getDashboard: <T>(dashboardId: string) => Promise<T>;
    getAttachmentMeta: <T>() => Promise<T>;
    getAttachment: <T>(attachmentId: string) => Promise<T>;
    getJqlAutocompleteData: <T>() => Promise<T>;
    getJqlAutocompleteSuggestions: <T>(params: {
        fieldName: string;
        predicateValue: string;
    }) => Promise<T>;
    getUser: <T>(username: string) => Promise<T>;
    groupUserPicker: <T>(query: string) => Promise<T>;
    userPicker: <T>(query: string) => Promise<T>;
    userPermissionSearch: <T>(query: string) => Promise<T>;
    getCreateMeta: <T>(params?: {
        projectKey?: string;
        issueTypeId?: string;
    }) => Promise<T>;
    getMyself: <T>() => Promise<T>;
    listLinkTypes: <T>() => Promise<T>;
    listTransitions: <T>(issueKey: string) => Promise<T>;
    get: <T>(path: string, query?: Record<string, string | number | boolean | null | undefined>) => Promise<T>;
    post: <T>(path: string, json: unknown) => Promise<T>;
    put: <T>(path: string, json: unknown) => Promise<T>;
    delete: (path: string, query?: Record<string, string | number | boolean | null | undefined>) => Promise<void>;
};
export declare function createMetaService(client: MetaClient): {
    projects: <T>() => Promise<T>;
    issueTypes: <T>(projectKey?: string) => Promise<T>;
    issueTypeSchemes: <T>() => Promise<T>;
    issueTypeSchemeGet: <T>(schemeId: string) => Promise<T>;
    issueTypeSchemeAssociations: <T>(schemeId: string) => Promise<T>;
    issueTypeGet: <T>(id: string) => Promise<T>;
    roles: <T>() => Promise<T>;
    roleGet: <T>(id: string) => Promise<T>;
    roleActorsGet: <T>(id: string) => Promise<T>;
    statuses: <T>() => Promise<T>;
    priorities: <T>() => Promise<T>;
    resolutions: <T>() => Promise<T>;
    statusGet: <T>(idOrName: string) => Promise<T>;
    priorityGet: <T>(id: string) => Promise<T>;
    resolutionGet: <T>(id: string) => Promise<T>;
    projectComponents: <T>(projectKey: string) => Promise<T>;
    projectVersions: <T>(projectKey: string) => Promise<T>;
    projectRoles: <T>(projectKey: string) => Promise<T>;
    fields: () => Promise<{
        id: string;
        name: string;
        schema: Record<string, unknown> | undefined;
        custom: boolean | undefined;
        orderable: boolean | undefined;
        navigable: boolean | undefined;
        searchable: boolean | undefined;
    }[]>;
    users: <T>(query: string) => Promise<T>;
    groups: <T>(query: string) => Promise<T>;
    groupMembers: <T>(groupName: string) => Promise<T>;
    favouriteFilters: <T>() => Promise<T>;
    dashboards: <T>() => Promise<T>;
    workflows: <T>() => Promise<T>;
    statusesByProject: <T>(projectKey: string) => Promise<T>;
    projectIssueSecurityScheme: <T>(projectKey: string) => Promise<T>;
    projectNotificationScheme: <T>(projectKey: string) => Promise<T>;
    projectPermissionScheme: <T>(projectKey: string) => Promise<T>;
    projectPriorityScheme: <T>(projectKey: string) => Promise<T>;
    projectSecurityLevels: <T>(projectKey: string) => Promise<T>;
    projectWorkflowScheme: <T>(projectKey: string) => Promise<T>;
    projectProperties: <T>(projectKey: string) => Promise<T>;
    projectPropertyGet: <T>(projectKey: string, propertyKey: string) => Promise<T>;
    projectGet: <T>(projectKey: string) => Promise<T>;
    componentGet: <T>(componentId: string) => Promise<T>;
    versionGet: <T>(versionId: string) => Promise<T>;
    projectRoleGet: <T>(projectKey: string, roleId: string) => Promise<T>;
    assignableUsers: <T>(params: {
        projectKey: string;
        query?: string;
    }) => Promise<T>;
    issuePicker: <T>(query: string) => Promise<T>;
    projectTypes: <T>() => Promise<T>;
    projectType: <T>(projectTypeKey: string) => Promise<T>;
    projectCategories: <T>() => Promise<T>;
    projectCategoryGet: <T>(categoryId: string) => Promise<T>;
    filterGet: <T>(filterId: string) => Promise<T>;
    dashboardGet: <T>(dashboardId: string) => Promise<T>;
    attachmentMeta: <T>() => Promise<T>;
    attachmentGet: <T>(attachmentId: string) => Promise<T>;
    jqlAutocomplete: <T>() => Promise<T>;
    jqlSuggestions: <T>(params: {
        fieldName: string;
        predicateValue: string;
    }) => Promise<T>;
    userGet: <T>(username: string) => Promise<T>;
    groupUserPicker: <T>(query: string) => Promise<T>;
    userPicker: <T>(query: string) => Promise<T>;
    userPermissionSearch: <T>(query: string) => Promise<T>;
    createMeta: <T>(params?: {
        projectKey?: string;
        issueTypeId?: string;
    }) => Promise<T>;
    myself: <T>() => Promise<T>;
    linkTypes: <T>() => Promise<T>;
    transitions: <T>(issueKey: string) => Promise<T>;
    filterCreate: <T>(params: {
        name: string;
        jql: string;
        description?: string;
    }) => Promise<T>;
    filterUpdate: <T>(filterId: string, params: {
        name?: string;
        jql?: string;
        description?: string;
    }) => Promise<T>;
    filterDelete: (filterId: string) => Promise<{
        deleted: boolean;
    }>;
    filterColumnsGet: <T>(filterId: string) => Promise<T>;
    filterColumnsSet: (filterId: string, columns: string[]) => Promise<{
        set: boolean;
    }>;
    componentCreate: <T>(params: {
        project: string;
        name: string;
        description?: string;
        lead?: string;
    }) => Promise<T>;
    componentUpdate: <T>(componentId: string, params: {
        name?: string;
        description?: string;
        lead?: string;
    }) => Promise<T>;
    componentDelete: (componentId: string) => Promise<{
        deleted: boolean;
    }>;
    componentIssueCounts: <T>(componentId: string) => Promise<T>;
    versionCreate: <T>(params: {
        project: string;
        name: string;
        description?: string;
    }) => Promise<T>;
    versionUpdate: <T>(versionId: string, params: {
        name?: string;
        description?: string;
        released?: boolean;
    }) => Promise<T>;
    versionDelete: <T>(versionId: string, payload: {
        moveFixIssuesTo: string;
        moveAffectedIssuesTo: string;
        customFieldReplacementList?: unknown;
    }) => Promise<T>;
    versionIssueCounts: <T>(versionId: string) => Promise<T>;
    versionUnresolvedCount: <T>(versionId: string) => Promise<T>;
    projectCreate: <T>(params: {
        key: string;
        name: string;
        lead: string;
        projectTypeKey?: string;
    }) => Promise<T>;
    projectUpdate: <T>(projectKey: string, params: {
        name?: string;
        lead?: string;
        description?: string;
    }) => Promise<T>;
    projectDelete: (projectKey: string) => Promise<{
        deleted: boolean;
    }>;
    projectRoleSetActors: <T>(projectKey: string, roleId: string, payload: unknown) => Promise<T>;
    projectRoleAddActors: <T>(projectKey: string, roleId: string, payload: unknown) => Promise<T>;
    projectRoleRemoveActors: (projectKey: string, roleId: string, user: string) => Promise<{
        removed: boolean;
    }>;
    projectPropertySet: (projectKey: string, propertyKey: string, value: unknown) => Promise<{
        set: boolean;
    }>;
    projectPropertyDelete: (projectKey: string, propertyKey: string) => Promise<{
        deleted: boolean;
    }>;
    projectCategoryCreate: <T>(params: {
        name: string;
        description?: string;
    }) => Promise<T>;
    projectCategoryUpdate: <T>(categoryId: string, params: {
        name?: string;
        description?: string;
    }) => Promise<T>;
    projectCategoryDelete: (categoryId: string) => Promise<{
        deleted: boolean;
    }>;
    groupCreate: <T>(name: string) => Promise<T>;
    groupDelete: (name: string) => Promise<{
        deleted: boolean;
    }>;
    groupAddUser: <T>(groupName: string, username: string) => Promise<T>;
    groupRemoveUser: (groupName: string, username: string) => Promise<{
        removed: boolean;
    }>;
    userCreate: <T>(params: {
        name: string;
        emailAddress: string;
        displayName: string;
        password?: string;
    }) => Promise<T>;
    userUpdate: <T>(params: {
        name: string;
        emailAddress?: string;
        displayName?: string;
    }) => Promise<T>;
    userDelete: (username: string) => Promise<{
        deleted: boolean;
    }>;
    linkTypeGet: <T>(id: string) => Promise<T>;
    linkTypeCreate: <T>(params: {
        name: string;
        inward: string;
        outward: string;
    }) => Promise<T>;
    linkTypeUpdate: <T>(id: string, params: {
        name?: string;
        inward?: string;
        outward?: string;
    }) => Promise<T>;
    linkTypeDelete: (id: string) => Promise<{
        deleted: boolean;
    }>;
    issueTypeCreate: <T>(params: {
        name: string;
        type?: string;
        description?: string;
    }) => Promise<T>;
    issueTypeUpdate: <T>(id: string, params: {
        name?: string;
        description?: string;
    }) => Promise<T>;
    issueTypeDelete: (id: string) => Promise<{
        deleted: boolean;
    }>;
    roleCreate: <T>(params: {
        name: string;
        description?: string;
    }) => Promise<T>;
    roleUpdate: <T>(id: string, params: {
        name: string;
        description?: string;
    }) => Promise<T>;
    roleDelete: (id: string) => Promise<{
        deleted: boolean;
    }>;
    fieldCreate: <T>(params: {
        name: string;
        type: string;
        searcherKey?: string;
    }) => Promise<T>;
    statusCategories: <T>() => Promise<T>;
    statusCategoryGet: <T>(id: string) => Promise<T>;
    issueSecuritySchemes: <T>() => Promise<T>;
    issueSecuritySchemeGet: <T>(id: string) => Promise<T>;
    securityLevelGet: <T>(id: string) => Promise<T>;
    customFieldOption: <T>(id: string) => Promise<T>;
    configuration: <T>() => Promise<T>;
    projectValidateKey: <T>(key: string) => Promise<T>;
    attachmentExpandHuman: <T>(id: string) => Promise<T>;
    attachmentExpandRaw: <T>(id: string) => Promise<T>;
    issueTypeSchemeCreate: <T>(params: {
        name: string;
        description?: string;
    }) => Promise<T>;
    issueTypeSchemeUpdate: <T>(id: string, params: {
        name?: string;
        description?: string;
    }) => Promise<T>;
    issueTypeSchemeDelete: (id: string) => Promise<{
        deleted: boolean;
    }>;
    worklogDeleted: <T>(since?: number) => Promise<T>;
    worklogUpdated: <T>(since?: number) => Promise<T>;
    worklogBulkGet: <T>(ids: number[]) => Promise<T>;
    commentProperties: <T>(commentId: string) => Promise<T>;
    commentPropertyGet: <T>(commentId: string, propertyKey: string) => Promise<T>;
    commentPropertySet: (commentId: string, propertyKey: string, value: unknown) => Promise<{
        set: boolean;
    }>;
    commentPropertyDelete: (commentId: string, propertyKey: string) => Promise<{
        deleted: boolean;
    }>;
    dashboardItemProperties: <T>(dashboardId: string, itemId: string) => Promise<T>;
    dashboardItemPropertyGet: <T>(dashboardId: string, itemId: string, propertyKey: string) => Promise<T>;
    dashboardItemPropertySet: (dashboardId: string, itemId: string, propertyKey: string, value: unknown) => Promise<{
        set: boolean;
    }>;
    dashboardItemPropertyDelete: (dashboardId: string, itemId: string, propertyKey: string) => Promise<{
        deleted: boolean;
    }>;
    userProperties: <T>(username: string) => Promise<T>;
    userPropertyGet: <T>(username: string, propertyKey: string) => Promise<T>;
    userPropertySet: (username: string, propertyKey: string, value: unknown) => Promise<{
        set: boolean;
    }>;
    userPropertyDelete: (username: string, propertyKey: string) => Promise<{
        deleted: boolean;
    }>;
    myPreferences: <T>() => Promise<T>;
    myPreferencesSet: (key: string, value: unknown) => Promise<{
        set: boolean;
    }>;
    filterPermissions: <T>(filterId: string) => Promise<T>;
    filterPermissionAdd: <T>(filterId: string, payload: unknown) => Promise<T>;
    filterPermissionDelete: (filterId: string, permissionId: string) => Promise<{
        deleted: boolean;
    }>;
    issueTypeProperties: <T>(issueTypeId: string) => Promise<T>;
    issueTypePropertyGet: <T>(issueTypeId: string, propertyKey: string) => Promise<T>;
    issueTypePropertySet: (issueTypeId: string, propertyKey: string, value: unknown) => Promise<{
        set: boolean;
    }>;
    issueTypePropertyDelete: (issueTypeId: string, propertyKey: string) => Promise<{
        deleted: boolean;
    }>;
    issueTypeAlternatives: <T>(issueTypeId: string) => Promise<T>;
    projectsPicker: <T>(query: string) => Promise<T>;
    userColumns: <T>(username: string) => Promise<T>;
    userColumnsSet: (username: string, columns: string[]) => Promise<{
        set: boolean;
    }>;
    assignableMultiProject: <T>(projectKeys: string, query?: string) => Promise<T>;
    userViewIssueSearch: <T>(query: string) => Promise<T>;
    myselfUpdate: <T>(payload: unknown) => Promise<T>;
    myselfPassword: (password: string) => Promise<{
        set: boolean;
    }>;
    myPreferencesDelete: (key: string) => Promise<{
        deleted: boolean;
    }>;
    userA11ySettings: <T>(username: string) => Promise<T>;
    versionMerge: <T>(versionId: string, moveIssuesTo: string) => Promise<T>;
    versionMove: <T>(versionId: string, position: unknown) => Promise<T>;
    versionRemoveAndSwap: <T>(versionId: string, payload: unknown) => Promise<T>;
    versionRemoteLinks: <T>(versionId: string) => Promise<T>;
    versionRemoteLinkCreate: <T>(versionId: string, payload: unknown) => Promise<T>;
    versionRemoteLinkDelete: (versionId: string, globalId: string) => Promise<{
        deleted: boolean;
    }>;
    projectArchive: (projectKey: string) => Promise<{
        archived: boolean;
    }>;
    projectRestore: (projectKey: string) => Promise<{
        restored: boolean;
    }>;
    projectChangeType: <T>(projectKey: string, newType: string) => Promise<T>;
    projectPermissionSchemeSet: <T>(projectKey: string, schemeId: string) => Promise<T>;
    projectPrioritySchemeSet: <T>(projectKey: string, schemeId: string) => Promise<T>;
    projectPrioritySchemeDelete: (projectKey: string) => Promise<{
        deleted: boolean;
    }>;
    issueTypeSchemeAssociationsSet: <T>(schemeId: string, projectIds: string[]) => Promise<T>;
    issueTypeSchemeAssociationRemove: (schemeId: string, projectKey: string) => Promise<{
        removed: boolean;
    }>;
    statusesPage: <T>(params?: {
        startAt?: number;
        maxResults?: number;
    }) => Promise<T>;
    prioritiesPage: <T>(params?: {
        startAt?: number;
        maxResults?: number;
    }) => Promise<T>;
    resolutionsPage: <T>(params?: {
        startAt?: number;
        maxResults?: number;
    }) => Promise<T>;
    issueTypesPage: <T>(params?: {
        startAt?: number;
        maxResults?: number;
    }) => Promise<T>;
    componentsPage: <T>(params?: {
        startAt?: number;
        maxResults?: number;
    }) => Promise<T>;
    projectVersionsPage: <T>(projectKey: string, params?: {
        startAt?: number;
        maxResults?: number;
    }) => Promise<T>;
    filterDefaultShareScope: <T>() => Promise<T>;
    filterDefaultShareScopeSet: <T>(scope: string) => Promise<T>;
    filterColumnsReset: (filterId: string) => Promise<{
        reset: boolean;
    }>;
    userColumnsReset: (username: string) => Promise<{
        reset: boolean;
    }>;
    passwordPolicyCreateUser: <T>(payload: unknown) => Promise<T>;
    passwordPolicyUpdateUser: <T>(payload: unknown) => Promise<T>;
};
export {};
