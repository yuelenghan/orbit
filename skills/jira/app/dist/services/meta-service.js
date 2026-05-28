import { CliError } from '../lib/errors.js';
function normalizeField(field) {
    return {
        id: field.id,
        name: field.name,
        schema: field.schema,
        custom: field.custom,
        orderable: field.orderable,
        navigable: field.navigable,
        searchable: field.searchable,
    };
}
function isAttachmentExpandRawResponse(value) {
    return typeof value === 'object' && value !== null && Array.isArray(value.entries);
}
export function createMetaService(client) {
    return {
        projects: async () => client.listProjects(),
        issueTypes: async (projectKey) => client.listIssueTypes(projectKey),
        issueTypeSchemes: async () => client.listIssueTypeSchemes(),
        issueTypeSchemeGet: async (schemeId) => client.getIssueTypeScheme(schemeId),
        issueTypeSchemeAssociations: async (schemeId) => client.listIssueTypeSchemeAssociations(schemeId),
        issueTypeGet: async (id) => client.getIssueType(id),
        roles: async () => client.listRoles(),
        roleGet: async (id) => client.getRole(id),
        roleActorsGet: async (id) => client.getRoleActors(id),
        statuses: async () => client.listStatuses(),
        priorities: async () => client.listPriorities(),
        resolutions: async () => client.listResolutions(),
        statusGet: async (idOrName) => client.getStatus(idOrName),
        priorityGet: async (id) => client.getPriority(id),
        resolutionGet: async (id) => client.getResolution(id),
        projectComponents: async (projectKey) => client.listProjectComponents(projectKey),
        projectVersions: async (projectKey) => client.listProjectVersions(projectKey),
        projectRoles: async (projectKey) => client.listProjectRoles(projectKey),
        fields: async () => {
            const fields = await client.listFields();
            return fields.map((field) => normalizeField(field));
        },
        users: async (query) => client.findUsers(query),
        groups: async (query) => client.findGroups(query),
        groupMembers: async (groupName) => client.listGroupMembers(groupName),
        favouriteFilters: async () => client.listFavouriteFilters(),
        dashboards: async () => client.listDashboards(),
        workflows: async () => client.listWorkflows(),
        statusesByProject: async (projectKey) => client.listProjectStatuses(projectKey),
        projectIssueSecurityScheme: async (projectKey) => client.getProjectIssueSecurityScheme(projectKey),
        projectNotificationScheme: async (projectKey) => client.getProjectNotificationScheme(projectKey),
        projectPermissionScheme: async (projectKey) => client.getProjectPermissionScheme(projectKey),
        projectPriorityScheme: async (projectKey) => client.getProjectPriorityScheme(projectKey),
        projectSecurityLevels: async (projectKey) => client.listProjectSecurityLevels(projectKey),
        projectWorkflowScheme: async (projectKey) => client.getProjectWorkflowScheme(projectKey),
        projectProperties: async (projectKey) => client.listProjectProperties(projectKey),
        projectPropertyGet: async (projectKey, propertyKey) => client.getProjectProperty(projectKey, propertyKey),
        projectGet: async (projectKey) => client.getProject(projectKey),
        componentGet: async (componentId) => client.getComponent(componentId),
        versionGet: async (versionId) => client.getVersion(versionId),
        projectRoleGet: async (projectKey, roleId) => client.getProjectRole(projectKey, roleId),
        assignableUsers: async (params) => client.listAssignableUsers(params),
        issuePicker: async (query) => client.issuePicker(query),
        projectTypes: async () => client.listProjectTypes(),
        projectType: async (projectTypeKey) => client.getProjectType(projectTypeKey),
        projectCategories: async () => client.listProjectCategories(),
        projectCategoryGet: async (categoryId) => client.getProjectCategory(categoryId),
        filterGet: async (filterId) => client.getFilter(filterId),
        dashboardGet: async (dashboardId) => client.getDashboard(dashboardId),
        attachmentMeta: async () => client.getAttachmentMeta(),
        attachmentGet: async (attachmentId) => client.getAttachment(attachmentId),
        jqlAutocomplete: async () => client.getJqlAutocompleteData(),
        jqlSuggestions: async (params) => client.getJqlAutocompleteSuggestions(params),
        userGet: async (username) => client.getUser(username),
        groupUserPicker: async (query) => client.groupUserPicker(query),
        userPicker: async (query) => client.userPicker(query),
        userPermissionSearch: async (query) => client.userPermissionSearch(query),
        createMeta: async (params) => client.getCreateMeta(params),
        myself: async () => client.getMyself(),
        linkTypes: async () => client.listLinkTypes(),
        transitions: async (issueKey) => client.listTransitions(issueKey),
        // Filter CRUD
        filterCreate: async (params) => client.post('/rest/api/2/filter', { name: params.name, jql: params.jql, ...(params.description ? { description: params.description } : {}) }),
        filterUpdate: async (filterId, params) => client.put(`/rest/api/2/filter/${filterId}`, params),
        filterDelete: async (filterId) => { await client.delete(`/rest/api/2/filter/${filterId}`); return { deleted: true }; },
        filterColumnsGet: async (filterId) => client.get(`/rest/api/2/filter/${filterId}/columns`),
        filterColumnsSet: async (filterId, columns) => {
            await client.put(`/rest/api/2/filter/${filterId}/columns`, { columns });
            return { set: true };
        },
        // Component CRUD
        componentCreate: async (params) => client.post('/rest/api/2/component', { project: params.project, name: params.name, ...(params.description ? { description: params.description } : {}), ...(params.lead ? { leadUserName: params.lead } : {}) }),
        componentUpdate: async (componentId, params) => client.put(`/rest/api/2/component/${componentId}`, { ...(params.name ? { name: params.name } : {}), ...(params.description ? { description: params.description } : {}), ...(params.lead ? { leadUserName: params.lead } : {}) }),
        componentDelete: async (componentId) => { await client.delete(`/rest/api/2/component/${componentId}`); return { deleted: true }; },
        componentIssueCounts: async (componentId) => client.get(`/rest/api/2/component/${componentId}/relatedIssueCounts`),
        // Version CRUD
        versionCreate: async (params) => client.post('/rest/api/2/version', { project: params.project, name: params.name, ...(params.description ? { description: params.description } : {}) }),
        versionUpdate: async (versionId, params) => client.put(`/rest/api/2/version/${versionId}`, params),
        versionDelete: async (versionId, payload) => client.post(`/rest/api/2/version/${versionId}/removeAndSwap`, payload),
        versionIssueCounts: async (versionId) => client.get(`/rest/api/2/version/${versionId}/relatedIssueCounts`),
        versionUnresolvedCount: async (versionId) => client.get(`/rest/api/2/version/${versionId}/unresolvedIssueCount`),
        // Project CRUD
        projectCreate: async (params) => client.post('/rest/api/2/project', params),
        projectUpdate: async (projectKey, params) => client.put(`/rest/api/2/project/${projectKey}`, params),
        projectDelete: async (projectKey) => { await client.delete(`/rest/api/2/project/${projectKey}`); return { deleted: true }; },
        projectRoleSetActors: async (projectKey, roleId, payload) => client.put(`/rest/api/2/project/${projectKey}/role/${roleId}`, payload),
        projectRoleAddActors: async (projectKey, roleId, payload) => client.post(`/rest/api/2/project/${projectKey}/role/${roleId}`, payload),
        projectRoleRemoveActors: async (projectKey, roleId, user) => {
            await client.delete(`/rest/api/2/project/${projectKey}/role/${roleId}`, { user });
            return { removed: true };
        },
        projectPropertySet: async (projectKey, propertyKey, value) => {
            await client.put(`/rest/api/2/project/${projectKey}/properties/${propertyKey}`, value);
            return { set: true };
        },
        projectPropertyDelete: async (projectKey, propertyKey) => {
            await client.delete(`/rest/api/2/project/${projectKey}/properties/${propertyKey}`);
            return { deleted: true };
        },
        // Project Category CRUD
        projectCategoryCreate: async (params) => client.post('/rest/api/2/projectCategory', params),
        projectCategoryUpdate: async (categoryId, params) => client.put(`/rest/api/2/projectCategory/${categoryId}`, params),
        projectCategoryDelete: async (categoryId) => {
            await client.delete(`/rest/api/2/projectCategory/${categoryId}`);
            return { deleted: true };
        },
        // Group CRUD
        groupCreate: async (name) => client.post('/rest/api/2/group', { name }),
        groupDelete: async (name) => { await client.delete('/rest/api/2/group', { groupname: name }); return { deleted: true }; },
        groupAddUser: async (groupName, username) => client.post(`/rest/api/2/group/user?groupname=${encodeURIComponent(groupName)}`, { name: username }),
        groupRemoveUser: async (groupName, username) => {
            await client.delete('/rest/api/2/group/user', { groupname: groupName, username });
            return { removed: true };
        },
        // User CRUD
        userCreate: async (params) => client.post('/rest/api/2/user', params),
        userUpdate: async (params) => client.put('/rest/api/2/user', params),
        userDelete: async (username) => { await client.delete('/rest/api/2/user', { username }); return { deleted: true }; },
        // Issue Link Type CRUD
        linkTypeGet: async (id) => client.get(`/rest/api/2/issueLinkType/${id}`),
        linkTypeCreate: async (params) => client.post('/rest/api/2/issueLinkType', params),
        linkTypeUpdate: async (id, params) => client.put(`/rest/api/2/issueLinkType/${id}`, params),
        linkTypeDelete: async (id) => { await client.delete(`/rest/api/2/issueLinkType/${id}`); return { deleted: true }; },
        // Issue Type CRUD
        issueTypeCreate: async (params) => client.post('/rest/api/2/issuetype', params),
        issueTypeUpdate: async (id, params) => client.put(`/rest/api/2/issuetype/${id}`, params),
        issueTypeDelete: async (id) => { await client.delete(`/rest/api/2/issuetype/${id}`); return { deleted: true }; },
        // Role CRUD
        roleCreate: async (params) => client.post('/rest/api/2/role', params),
        roleUpdate: async (id, params) => client.put(`/rest/api/2/role/${id}`, params),
        roleDelete: async (id) => { await client.delete(`/rest/api/2/role/${id}`); return { deleted: true }; },
        // Field Create
        fieldCreate: async (params) => client.post('/rest/api/2/field', params),
        // Additional read ops
        statusCategories: async () => client.get('/rest/api/2/statuscategory'),
        statusCategoryGet: async (id) => client.get(`/rest/api/2/statuscategory/${id}`),
        issueSecuritySchemes: async () => client.get('/rest/api/2/issuesecurityschemes'),
        issueSecuritySchemeGet: async (id) => client.get(`/rest/api/2/issuesecurityschemes/${id}`),
        securityLevelGet: async (id) => client.get(`/rest/api/2/securitylevel/${id}`),
        customFieldOption: async (id) => client.get(`/rest/api/2/customFieldOption/${id}`),
        configuration: async () => client.get('/rest/api/2/configuration'),
        projectValidateKey: async (key) => client.get('/rest/api/2/projectvalidate/key', { key }),
        attachmentExpandHuman: async (id) => {
            const raw = await client.get(`/rest/api/2/attachment/${id}/expand/raw`);
            if (!isAttachmentExpandRawResponse(raw)) {
                throw new CliError('JIRA_API_ERROR', 'meta attachment-expand-human received malformed raw response');
            }
            if (raw.entries.length === 0) {
                return {
                    entries: [],
                    totalEntryCount: 0,
                };
            }
            return client.get(`/rest/api/2/attachment/${id}/expand/human`);
        },
        attachmentExpandRaw: async (id) => client.get(`/rest/api/2/attachment/${id}/expand/raw`),
        // Issue Type Scheme CRUD
        issueTypeSchemeCreate: async (params) => client.post('/rest/api/2/issuetypescheme', params),
        issueTypeSchemeUpdate: async (id, params) => client.put(`/rest/api/2/issuetypescheme/${id}`, params),
        issueTypeSchemeDelete: async (id) => { await client.delete(`/rest/api/2/issuetypescheme/${id}`); return { deleted: true }; },
        // Worklog bulk operations
        worklogDeleted: async (since) => client.get('/rest/api/2/worklog/deleted', since !== undefined ? { since } : {}),
        worklogUpdated: async (since) => client.get('/rest/api/2/worklog/updated', since !== undefined ? { since } : {}),
        worklogBulkGet: async (ids) => client.post('/rest/api/2/worklog/list', { ids }),
        // Comment properties
        commentProperties: async (commentId) => client.get(`/rest/api/2/comment/${commentId}/properties`),
        commentPropertyGet: async (commentId, propertyKey) => client.get(`/rest/api/2/comment/${commentId}/properties/${propertyKey}`),
        commentPropertySet: async (commentId, propertyKey, value) => {
            await client.put(`/rest/api/2/comment/${commentId}/properties/${propertyKey}`, value);
            return { set: true };
        },
        commentPropertyDelete: async (commentId, propertyKey) => {
            await client.delete(`/rest/api/2/comment/${commentId}/properties/${propertyKey}`);
            return { deleted: true };
        },
        // Dashboard item properties
        dashboardItemProperties: async (dashboardId, itemId) => client.get(`/rest/api/2/dashboard/${dashboardId}/items/${itemId}/properties`),
        dashboardItemPropertyGet: async (dashboardId, itemId, propertyKey) => client.get(`/rest/api/2/dashboard/${dashboardId}/items/${itemId}/properties/${propertyKey}`),
        dashboardItemPropertySet: async (dashboardId, itemId, propertyKey, value) => {
            await client.put(`/rest/api/2/dashboard/${dashboardId}/items/${itemId}/properties/${propertyKey}`, value);
            return { set: true };
        },
        dashboardItemPropertyDelete: async (dashboardId, itemId, propertyKey) => {
            await client.delete(`/rest/api/2/dashboard/${dashboardId}/items/${itemId}/properties/${propertyKey}`);
            return { deleted: true };
        },
        // User properties
        userProperties: async (username) => client.get('/rest/api/2/user/properties', { username }),
        userPropertyGet: async (username, propertyKey) => client.get(`/rest/api/2/user/properties/${propertyKey}`, { username }),
        userPropertySet: async (username, propertyKey, value) => {
            await client.put(`/rest/api/2/user/properties/${propertyKey}?username=${encodeURIComponent(username)}`, value);
            return { set: true };
        },
        userPropertyDelete: async (username, propertyKey) => {
            await client.delete(`/rest/api/2/user/properties/${propertyKey}`, { username });
            return { deleted: true };
        },
        // My preferences
        myPreferences: async () => client.get('/rest/api/2/mypreferences'),
        myPreferencesSet: async (key, value) => {
            await client.put(`/rest/api/2/mypreferences?key=${encodeURIComponent(key)}`, value);
            return { set: true };
        },
        // Filter share permissions
        filterPermissions: async (filterId) => client.get(`/rest/api/2/filter/${filterId}/permission`),
        filterPermissionAdd: async (filterId, payload) => client.post(`/rest/api/2/filter/${filterId}/permission`, payload),
        filterPermissionDelete: async (filterId, permissionId) => {
            await client.delete(`/rest/api/2/filter/${filterId}/permission/${permissionId}`);
            return { deleted: true };
        },
        // Issue type properties
        issueTypeProperties: async (issueTypeId) => client.get(`/rest/api/2/issuetype/${issueTypeId}/properties`),
        issueTypePropertyGet: async (issueTypeId, propertyKey) => client.get(`/rest/api/2/issuetype/${issueTypeId}/properties/${propertyKey}`),
        issueTypePropertySet: async (issueTypeId, propertyKey, value) => {
            await client.put(`/rest/api/2/issuetype/${issueTypeId}/properties/${propertyKey}`, value);
            return { set: true };
        },
        issueTypePropertyDelete: async (issueTypeId, propertyKey) => {
            await client.delete(`/rest/api/2/issuetype/${issueTypeId}/properties/${propertyKey}`);
            return { deleted: true };
        },
        issueTypeAlternatives: async (issueTypeId) => client.get(`/rest/api/2/issuetype/${issueTypeId}/alternatives`),
        // Other search/picker ops
        projectsPicker: async (query) => client.get('/rest/api/2/projects/picker', { query }),
        userColumns: async (username) => client.get('/rest/api/2/user/columns', { username }),
        userColumnsSet: async (username, columns) => {
            await client.put(`/rest/api/2/user/columns?username=${encodeURIComponent(username)}`, columns);
            return { set: true };
        },
        assignableMultiProject: async (projectKeys, query) => client.get('/rest/api/2/user/assignable/multiProjectSearch', { projectKeys, username: query }),
        userViewIssueSearch: async (query) => client.get('/rest/api/2/user/viewissue/search', { username: query }),
        // My account
        myselfUpdate: async (payload) => client.put('/rest/api/2/myself', payload),
        myselfPassword: async (password) => {
            await client.put('/rest/api/2/myself/password', { password });
            return { set: true };
        },
        myPreferencesDelete: async (key) => {
            await client.delete('/rest/api/2/mypreferences', { key });
            return { deleted: true };
        },
        userA11ySettings: async (username) => client.get('/rest/api/2/user/a11y/personal-settings', { username }),
        // Version advanced
        versionMerge: async (versionId, moveIssuesTo) => client.put(`/rest/api/2/version/${versionId}/mergeto/${moveIssuesTo}`, {}),
        versionMove: async (versionId, position) => client.post(`/rest/api/2/version/${versionId}/move`, position),
        versionRemoveAndSwap: async (versionId, payload) => client.post(`/rest/api/2/version/${versionId}/removeAndSwap`, payload),
        versionRemoteLinks: async (versionId) => client.get(`/rest/api/2/version/${versionId}/remotelink`),
        versionRemoteLinkCreate: async (versionId, payload) => client.post(`/rest/api/2/version/${versionId}/remotelink`, payload),
        versionRemoteLinkDelete: async (versionId, globalId) => {
            await client.delete(`/rest/api/2/version/${versionId}/remotelink/${globalId}`);
            return { deleted: true };
        },
        // Project advanced
        projectArchive: async (projectKey) => {
            await client.put(`/rest/api/2/project/${projectKey}/archive`, {});
            return { archived: true };
        },
        projectRestore: async (projectKey) => {
            await client.put(`/rest/api/2/project/${projectKey}/restore`, {});
            return { restored: true };
        },
        projectChangeType: async (projectKey, newType) => client.put(`/rest/api/2/project/${projectKey}/type/${newType}`, {}),
        projectPermissionSchemeSet: async (projectKey, schemeId) => client.put(`/rest/api/2/project/${projectKey}/permissionscheme`, { id: schemeId }),
        projectPrioritySchemeSet: async (projectKey, schemeId) => client.put(`/rest/api/2/project/${projectKey}/priorityscheme`, { id: schemeId }),
        projectPrioritySchemeDelete: async (projectKey) => {
            await client.delete(`/rest/api/2/project/${projectKey}/priorityscheme`);
            return { deleted: true };
        },
        // Issue type scheme associations
        issueTypeSchemeAssociationsSet: async (schemeId, projectIds) => client.put(`/rest/api/2/issuetypescheme/${schemeId}/associations`, { idsOrKeys: projectIds }),
        issueTypeSchemeAssociationRemove: async (schemeId, projectKey) => {
            await client.delete(`/rest/api/2/issuetypescheme/${schemeId}/associations/${projectKey}`);
            return { removed: true };
        },
        // Paginated endpoints
        statusesPage: async (params) => client.get('/rest/api/2/status/page', params),
        prioritiesPage: async (params) => client.get('/rest/api/2/priority/page', params),
        resolutionsPage: async (params) => client.get('/rest/api/2/resolution/page', params),
        issueTypesPage: async (params) => client.get('/rest/api/2/issuetype/page', params),
        componentsPage: async (params) => client.get('/rest/api/2/component/page', params),
        projectVersionsPage: async (projectKey, params) => client.get(`/rest/api/2/project/${projectKey}/version`, params),
        // Filter/user resets
        filterDefaultShareScope: async () => client.get('/rest/api/2/filter/defaultShareScope'),
        filterDefaultShareScopeSet: async (scope) => client.put('/rest/api/2/filter/defaultShareScope', { scope }),
        filterColumnsReset: async (filterId) => {
            await client.delete(`/rest/api/2/filter/${filterId}/columns`);
            return { reset: true };
        },
        userColumnsReset: async (username) => {
            await client.delete('/rest/api/2/user/columns', { username });
            return { reset: true };
        },
        // Password policy
        passwordPolicyCreateUser: async (payload) => client.post('/rest/api/2/password/policy/createUser', payload),
        passwordPolicyUpdateUser: async (payload) => client.post('/rest/api/2/password/policy/updateUser', payload),
    };
}
