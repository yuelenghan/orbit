export function createPlatformService(client) {
    return {
        serverInfo: async () => client.getServerInfo(),
        applicationPropertiesList: async () => client.listApplicationProperties(),
        applicationPropertiesGet: async (key) => client.getApplicationProperty(key),
        license: async () => client.getLicense(),
        auditRecords: async () => client.listAuditRecords(),
        permissions: async () => client.listPermissions(),
        myPermissions: async (params) => client.getMyPermissions(params),
        permissionSchemes: async () => client.listPermissionSchemes(),
        permissionSchemeGet: async (id) => client.getPermissionScheme(id),
        notificationSchemes: async () => client.listNotificationSchemes(),
        notificationSchemeGet: async (id) => client.getNotificationScheme(id),
        workflowSchemeGet: async (id) => client.getWorkflowScheme(id),
        prioritySchemes: async () => client.listPrioritySchemes(),
        // Webhook CRUD
        webhookList: async () => client.get('/rest/jira-webhook/1.0/webhooks'),
        webhookGet: async (id) => client.get(`/rest/jira-webhook/1.0/webhooks/${id}`),
        webhookCreate: async (params) => client.post('/rest/jira-webhook/1.0/webhooks', { name: params.name, url: params.url, events: params.events, ...(params.filters ? { FILTERS: params.filters } : {}) }),
        webhookUpdate: async (id, params) => client.put(`/rest/jira-webhook/1.0/webhooks/${id}`, params),
        webhookDelete: async (id) => { await client.delete(`/rest/jira-webhook/1.0/webhooks/${id}`); return { deleted: true }; },
        // Screen management
        screens: async () => client.get('/rest/api/2/screens'),
        screenTabs: async (screenId) => client.get(`/rest/api/2/screens/${screenId}/tabs`),
        screenTabCreate: async (screenId, name) => client.post(`/rest/api/2/screens/${screenId}/tabs`, { name }),
        screenTabUpdate: async (screenId, tabId, name) => client.put(`/rest/api/2/screens/${screenId}/tabs/${tabId}`, { name }),
        screenTabDelete: async (screenId, tabId) => {
            await client.delete(`/rest/api/2/screens/${screenId}/tabs/${tabId}`);
            return { deleted: true };
        },
        screenTabFields: async (screenId, tabId) => client.get(`/rest/api/2/screens/${screenId}/tabs/${tabId}/fields`),
        screenTabAddField: async (screenId, tabId, fieldId) => client.post(`/rest/api/2/screens/${screenId}/tabs/${tabId}/fields`, { fieldId }),
        screenTabRemoveField: async (screenId, tabId, fieldId) => {
            await client.delete(`/rest/api/2/screens/${screenId}/tabs/${tabId}/fields/${fieldId}`);
            return { removed: true };
        },
        screenAvailableFields: async (screenId) => client.get(`/rest/api/2/screens/${screenId}/availableFields`),
        // Workflow properties
        workflowProperties: async (workflowId) => client.get(`/rest/api/2/workflow/${workflowId}/properties`),
        workflowPropertySet: async (workflowId, key, value) => {
            await client.put(`/rest/api/2/workflow/${workflowId}/properties`, { key, value });
            return { set: true };
        },
        workflowPropertyDelete: async (workflowId, key) => {
            await client.delete(`/rest/api/2/workflow/${workflowId}/properties`, { key });
            return { deleted: true };
        },
        // Workflow scheme CRUD
        workflowSchemeCreate: async (params) => client.post('/rest/api/2/workflowscheme', params),
        workflowSchemeUpdate: async (id, params) => client.put(`/rest/api/2/workflowscheme/${id}`, params),
        workflowSchemeDelete: async (id) => { await client.delete(`/rest/api/2/workflowscheme/${id}`); return { deleted: true }; },
        // Workflow scheme list
        workflowSchemes: async () => client.get('/rest/api/2/workflowscheme/search'),
        // Draft management
        workflowSchemeCreateDraft: async (id) => client.post(`/rest/api/2/workflowscheme/${id}/createdraft`, {}),
        workflowSchemeDraftGet: async (id) => client.get(`/rest/api/2/workflowscheme/${id}/draft`),
        workflowSchemeDraftUpdate: async (id, payload) => client.put(`/rest/api/2/workflowscheme/${id}/draft`, payload),
        workflowSchemeDraftDelete: async (id) => { await client.delete(`/rest/api/2/workflowscheme/${id}/draft`); return { deleted: true }; },
        // Default workflow
        workflowSchemeDefaultGet: async (id) => client.get(`/rest/api/2/workflowscheme/${id}/default`),
        workflowSchemeDefaultSet: async (id, workflow) => client.put(`/rest/api/2/workflowscheme/${id}/default`, { workflow }),
        workflowSchemeDefaultDelete: async (id) => { await client.delete(`/rest/api/2/workflowscheme/${id}/default`); return { deleted: true }; },
        // Issue type mapping
        workflowSchemeIssuetypeGet: async (id, issueType) => client.get(`/rest/api/2/workflowscheme/${id}/issuetype/${issueType}`),
        workflowSchemeIssuetypeSet: async (id, issueType, workflow) => client.put(`/rest/api/2/workflowscheme/${id}/issuetype/${issueType}`, { workflow }),
        workflowSchemeIssuetypeDelete: async (id, issueType) => { await client.delete(`/rest/api/2/workflowscheme/${id}/issuetype/${issueType}`); return { deleted: true }; },
        // Workflow mapping
        workflowSchemeWorkflowGet: async (id) => client.get(`/rest/api/2/workflowscheme/${id}/workflow`),
        workflowSchemeWorkflowSet: async (id, payload) => client.put(`/rest/api/2/workflowscheme/${id}/workflow`, payload),
        workflowSchemeWorkflowDelete: async (id, workflowName) => { await client.delete(`/rest/api/2/workflowscheme/${id}/workflow`, { workflowName }); return { deleted: true }; },
        // Permission scheme CRUD
        permissionSchemeCreate: async (params) => client.post('/rest/api/2/permissionscheme', params),
        permissionSchemeUpdate: async (id, params) => client.put(`/rest/api/2/permissionscheme/${id}`, params),
        permissionSchemeDelete: async (id) => { await client.delete(`/rest/api/2/permissionscheme/${id}`); return { deleted: true }; },
        permissionSchemeGrants: async (id) => client.get(`/rest/api/2/permissionscheme/${id}/permission`),
        permissionSchemeGrantAdd: async (id, payload) => client.post(`/rest/api/2/permissionscheme/${id}/permission`, payload),
        permissionSchemeGrantDelete: async (schemeId, grantId) => {
            await client.delete(`/rest/api/2/permissionscheme/${schemeId}/permission/${grantId}`);
            return { deleted: true };
        },
        // Priority scheme CRUD
        prioritySchemeGet: async (id) => client.get(`/rest/api/2/priorityschemes/${id}`),
        prioritySchemeCreate: async (params) => client.post('/rest/api/2/priorityschemes', params),
        prioritySchemeUpdate: async (id, params) => client.put(`/rest/api/2/priorityschemes/${id}`, params),
        prioritySchemeDelete: async (id) => { await client.delete(`/rest/api/2/priorityschemes/${id}`); return { deleted: true }; },
        // App properties, audit, license
        appPropertySet: async (key, value) => {
            await client.put(`/rest/api/2/application-properties/${key}`, { id: key, value });
            return { set: true };
        },
        advancedSettings: async () => client.get('/rest/api/2/application-properties/advanced-settings'),
        auditCreate: async (params) => client.post('/rest/api/2/auditing/record', params),
        licenseValidate: async (license) => client.post('/rest/api/2/licenseValidator', { rawLicense: license }),
        // Screen supplemental operations
        screenAddToDefault: async (fieldId) => client.post(`/rest/api/2/screens/addToDefault/${fieldId}`, {}),
        screenTabMoveField: async (screenId, tabId, fieldId, position) => {
            await client.post(`/rest/api/2/screens/${screenId}/tabs/${tabId}/fields/${fieldId}/move`, { position });
            return { moved: true };
        },
        screenTabMove: async (screenId, tabId, position) => {
            await client.post(`/rest/api/2/screens/${screenId}/tabs/${tabId}/move/${position}`, {});
            return { moved: true };
        },
        // System avatars
        avatarSystem: async (type) => client.get(`/rest/api/2/avatar/${type}/system`),
        avatarTemporary: async (type, payload) => client.post(`/rest/api/2/avatar/${type}/temporary`, payload),
        avatarCrop: async (type, payload) => client.post(`/rest/api/2/avatar/${type}/temporaryCrop`, payload),
        // Universal avatars
        universalAvatarList: async (type, ownerId) => client.get(`/rest/api/2/universal_avatar/type/${type}/owner/${ownerId}`),
        universalAvatarCreate: async (type, ownerId, payload) => client.post(`/rest/api/2/universal_avatar/type/${type}/owner/${ownerId}/avatar`, payload),
        universalAvatarDelete: async (type, ownerId, avatarId) => {
            await client.delete(`/rest/api/2/universal_avatar/type/${type}/owner/${ownerId}/avatar/${avatarId}`);
            return { deleted: true };
        },
        // Project avatars
        projectAvatars: async (projectKey) => client.get(`/rest/api/2/project/${projectKey}/avatars`),
        projectAvatarSet: async (projectKey, avatarId) => {
            await client.put(`/rest/api/2/project/${projectKey}/avatar`, { id: avatarId });
            return { set: true };
        },
        projectAvatarDelete: async (projectKey, avatarId) => {
            await client.delete(`/rest/api/2/project/${projectKey}/avatar/${avatarId}`);
            return { deleted: true };
        },
        // User avatar
        userAvatarSet: async (username, payload) => {
            await client.put(`/rest/api/2/user/avatar?username=${encodeURIComponent(username)}`, payload);
            return { set: true };
        },
        // Issue type avatar
        issueTypeAvatarSet: async (issueTypeId, payload) => {
            await client.put(`/rest/api/2/issuetype/${issueTypeId}/avatar`, payload);
            return { set: true };
        },
        // Permission scheme attributes
        permissionSchemeAttributeGet: async (schemeId, attributeKey) => client.get(`/rest/api/2/permissionscheme/${schemeId}/attribute/${attributeKey}`),
        permissionSchemeAttributeSet: async (schemeId, attributeKey, value) => {
            await client.put(`/rest/api/2/permissionscheme/${schemeId}/attribute/${attributeKey}`, { value });
            return { set: true };
        },
    };
}
