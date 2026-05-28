import { request, requestJson, requestMultipart, requestPutNoBody, requestText } from './http.js';
export function createJiraClient(config) {
    const get = (path, query) => requestJson(config, { method: 'GET', path, query });
    const getText = (path, query) => requestText(config, { method: 'GET', path, query });
    const post = (path, json) => requestJson(config, { method: 'POST', path, json });
    const put = (path, json) => requestJson(config, { method: 'PUT', path, json });
    const putNoBody = (path, query) => requestPutNoBody(config, { path, query });
    const remove = async (path, query) => {
        await request(config, { method: 'DELETE', path, query });
    };
    return {
        get,
        getText,
        post,
        put,
        putNoBody,
        delete: remove,
        listProjects: () => get('/rest/api/2/project'),
        listIssueTypes: (projectKey) => projectKey
            ? get(`/rest/api/2/project/${projectKey}`)
            : get('/rest/api/2/issuetype'),
        listIssueTypeSchemes: () => get('/rest/api/2/issuetypescheme'),
        getIssueTypeScheme: (schemeId) => get(`/rest/api/2/issuetypescheme/${schemeId}`),
        listIssueTypeSchemeAssociations: (schemeId) => get(`/rest/api/2/issuetypescheme/${schemeId}/associations`),
        getIssueType: (id) => get(`/rest/api/2/issuetype/${id}`),
        listRoles: () => get('/rest/api/2/role'),
        getRole: (id) => get(`/rest/api/2/role/${id}`),
        getRoleActors: (id) => get(`/rest/api/2/role/${id}/actors`),
        listStatuses: () => get('/rest/api/2/status'),
        listPriorities: () => get('/rest/api/2/priority'),
        listResolutions: () => get('/rest/api/2/resolution'),
        getStatus: (idOrName) => get(`/rest/api/2/status/${idOrName}`),
        getPriority: (id) => get(`/rest/api/2/priority/${id}`),
        getResolution: (id) => get(`/rest/api/2/resolution/${id}`),
        listProjectComponents: (projectKey) => get(`/rest/api/2/project/${projectKey}/components`),
        listProjectVersions: (projectKey) => get(`/rest/api/2/project/${projectKey}/versions`),
        listProjectRoles: (projectKey) => get(`/rest/api/2/project/${projectKey}/role`),
        listFields: () => get('/rest/api/2/field'),
        findUsers: (query) => get('/rest/api/2/user/search', { username: query }),
        findGroups: (query) => get('/rest/api/2/groups/picker', { query }),
        listGroupMembers: (groupName) => get('/rest/api/2/group/member', { groupname: groupName }),
        listFavouriteFilters: () => get('/rest/api/2/filter/favourite'),
        listDashboards: () => get('/rest/api/2/dashboard'),
        listWorkflows: () => get('/rest/api/2/workflow'),
        listProjectStatuses: (projectKey) => get(`/rest/api/2/project/${projectKey}/statuses`),
        getProjectIssueSecurityScheme: (projectKey) => get(`/rest/api/2/project/${projectKey}/issuesecurityscheme`),
        getProjectNotificationScheme: (projectKey) => get(`/rest/api/2/project/${projectKey}/notificationscheme`),
        getProjectPermissionScheme: (projectKey) => get(`/rest/api/2/project/${projectKey}/permissionscheme`),
        getProjectPriorityScheme: (projectKey) => get(`/rest/api/2/project/${projectKey}/priorityscheme`),
        listProjectSecurityLevels: (projectKey) => get(`/rest/api/2/project/${projectKey}/securitylevel`),
        getProjectWorkflowScheme: (projectKey) => get(`/rest/api/2/project/${projectKey}/workflowscheme`),
        listProjectProperties: (projectKey) => get(`/rest/api/2/project/${projectKey}/properties`),
        getProjectProperty: (projectKey, propertyKey) => get(`/rest/api/2/project/${projectKey}/properties/${propertyKey}`),
        getProject: (projectKey) => get(`/rest/api/2/project/${projectKey}`),
        getComponent: (componentId) => get(`/rest/api/2/component/${componentId}`),
        getVersion: (versionId) => get(`/rest/api/2/version/${versionId}`),
        getProjectRole: (projectKey, roleId) => get(`/rest/api/2/project/${projectKey}/role/${roleId}`),
        listAssignableUsers: (params) => get('/rest/api/2/user/assignable/search', {
            project: params.projectKey,
            username: params.query,
        }),
        issuePicker: (query) => get('/rest/api/2/issue/picker', { query }),
        listProjectTypes: () => get('/rest/api/2/project/type'),
        getProjectType: (projectTypeKey) => get(`/rest/api/2/project/type/${projectTypeKey}`),
        listProjectCategories: () => get('/rest/api/2/projectCategory'),
        getProjectCategory: (categoryId) => get(`/rest/api/2/projectCategory/${categoryId}`),
        getFilter: (filterId) => get(`/rest/api/2/filter/${filterId}`),
        getDashboard: (dashboardId) => get(`/rest/api/2/dashboard/${dashboardId}`),
        getAttachmentMeta: () => get('/rest/api/2/attachment/meta'),
        getAttachment: (attachmentId) => get(`/rest/api/2/attachment/${attachmentId}`),
        getJqlAutocompleteData: () => get('/rest/api/2/jql/autocompletedata'),
        getJqlAutocompleteSuggestions: (params) => get('/rest/api/2/jql/autocompletedata/suggestions', params),
        getUser: (username) => get('/rest/api/2/user', { username }),
        groupUserPicker: (query) => get('/rest/api/2/groupuserpicker', { query }),
        userPicker: (query) => get('/rest/api/2/user/picker', { query }),
        userPermissionSearch: (query) => get('/rest/api/2/user/permission/search', { query }),
        getCreateMeta: (params) => get('/rest/api/2/issue/createmeta', {
            projectKeys: params?.projectKey,
            issuetypeIds: params?.issueTypeId,
        }),
        getMyself: () => get('/rest/api/2/myself'),
        listLinkTypes: () => get('/rest/api/2/issueLinkType'),
        getIssue: (issueKey) => get(`/rest/api/2/issue/${issueKey}`),
        createIssue: (payload) => post('/rest/api/2/issue', payload),
        updateIssue: async (issueKey, payload) => {
            await request(config, { method: 'PUT', path: `/rest/api/2/issue/${issueKey}`, json: payload });
            return { updated: true };
        },
        listTransitions: (issueKey) => get(`/rest/api/2/issue/${issueKey}/transitions`, { expand: 'transitions.fields' }),
        transitionIssue: async (issueKey, transitionId, payload) => {
            await request(config, {
                method: 'POST',
                path: `/rest/api/2/issue/${issueKey}/transitions`,
                json: {
                    transition: { id: transitionId },
                    ...(payload?.fields ? { fields: payload.fields } : {}),
                },
            });
            return { transitioned: true };
        },
        listComments: (issueKey) => get(`/rest/api/2/issue/${issueKey}/comment`),
        getComment: (issueKey, commentId) => get(`/rest/api/2/issue/${issueKey}/comment/${commentId}`),
        addComment: (issueKey, text) => post(`/rest/api/2/issue/${issueKey}/comment`, { body: text }),
        listProperties: (issueKey) => get(`/rest/api/2/issue/${issueKey}/properties`),
        getProperty: (issueKey, propertyKey) => get(`/rest/api/2/issue/${issueKey}/properties/${propertyKey}`),
        assignIssue: async (issueKey, user) => {
            await request(config, {
                method: 'PUT',
                path: `/rest/api/2/issue/${issueKey}/assignee`,
                json: { name: user },
            });
            return { assigned: true };
        },
        linkIssue: async (issueKey, type, otherIssueKey) => {
            await request(config, {
                method: 'POST',
                path: '/rest/api/2/issueLink',
                json: {
                    type: { name: type },
                    inwardIssue: { key: issueKey },
                    outwardIssue: { key: otherIssueKey },
                },
            });
            return { linked: true };
        },
        listWatchers: (issueKey) => get(`/rest/api/2/issue/${issueKey}/watchers`),
        addWatcher: async (issueKey, user) => {
            await request(config, {
                method: 'POST',
                path: `/rest/api/2/issue/${issueKey}/watchers`,
                json: user,
            });
            return { watching: true };
        },
        removeWatcher: async (issueKey, user) => {
            await request(config, {
                method: 'DELETE',
                path: `/rest/api/2/issue/${issueKey}/watchers`,
                query: { username: user },
            });
            return { watching: false };
        },
        getVotes: (issueKey) => get(`/rest/api/2/issue/${issueKey}/votes`),
        addVote: async (issueKey) => {
            await request(config, {
                method: 'POST',
                path: `/rest/api/2/issue/${issueKey}/votes`,
            });
            return { voted: true };
        },
        removeVote: async (issueKey) => {
            await request(config, {
                method: 'DELETE',
                path: `/rest/api/2/issue/${issueKey}/votes`,
            });
            return { voted: false };
        },
        listWorklogs: (issueKey) => get(`/rest/api/2/issue/${issueKey}/worklog`),
        getWorklog: (issueKey, worklogId) => get(`/rest/api/2/issue/${issueKey}/worklog/${worklogId}`),
        addWorklog: (issueKey, payload) => post(`/rest/api/2/issue/${issueKey}/worklog`, payload),
        searchIssues: (params) => get('/rest/api/2/search', {
            jql: params.jql,
            startAt: params.startAt,
            maxResults: params.maxResults,
        }),
        listBoards: () => get('/rest/agile/1.0/board'),
        getBoard: (boardId) => get(`/rest/agile/1.0/board/${boardId}`),
        getBoardBacklog: (boardId) => get(`/rest/agile/1.0/board/${boardId}/backlog`),
        getBoardConfiguration: (boardId) => get(`/rest/agile/1.0/board/${boardId}/configuration`),
        listBoardEpics: (boardId) => get(`/rest/agile/1.0/board/${boardId}/epic`),
        listEpicIssues: (epicId) => get(`/rest/agile/1.0/epic/${epicId}/issue`),
        getActiveSprintForBoard: (boardId) => get(`/rest/agile/1.0/board/${boardId}/sprint`, { state: 'active' }),
        listBoardSprints: (boardId) => get(`/rest/agile/1.0/board/${boardId}/sprint`),
        getSprint: (sprintId) => get(`/rest/agile/1.0/sprint/${sprintId}`),
        listSprintIssues: (sprintId) => get(`/rest/agile/1.0/sprint/${sprintId}/issue`),
        getServerInfo: () => get('/rest/api/2/serverInfo'),
        listApplicationProperties: () => get('/rest/api/2/application-properties'),
        getApplicationProperty: (key) => get('/rest/api/2/application-properties', { key }),
        getLicense: () => get('/rest/plugins/applications/1.0/installed/jira-software/license'),
        listAuditRecords: () => get('/rest/auditing/1.0/events'),
        listPermissions: () => get('/rest/api/2/permissions'),
        getMyPermissions: (params) => get('/rest/api/2/mypermissions', params),
        listPermissionSchemes: () => get('/rest/api/2/permissionscheme'),
        getPermissionScheme: (id) => get(`/rest/api/2/permissionscheme/${id}`),
        listNotificationSchemes: () => get('/rest/api/2/notificationscheme'),
        getNotificationScheme: (id) => get(`/rest/api/2/notificationscheme/${id}`),
        getWorkflowScheme: (id) => get(`/rest/api/2/workflowscheme/${id}`),
        listPrioritySchemes: () => get('/rest/api/2/priorityschemes'),
        listAttachments: async (issueKey) => {
            const issue = await get(`/rest/api/2/issue/${issueKey}`, { fields: 'attachment' });
            return (issue.fields?.attachment ?? []);
        },
        addAttachment: (issueKey, filePath) => requestMultipart(config, {
            method: 'POST',
            path: `/rest/api/2/issue/${issueKey}/attachments`,
            filePath,
        }),
    };
}
