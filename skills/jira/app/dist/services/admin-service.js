export function createAdminService(client) {
    return {
        // Cluster
        clusterNodes: async () => client.get('/rest/api/2/cluster/nodes'),
        clusterNodeOffline: async (nodeId) => {
            await client.put('/rest/api/2/cluster/node/' + nodeId + '/offline', {});
            return { offline: true };
        },
        clusterNodeDelete: async (nodeId) => {
            await client.delete('/rest/api/2/cluster/node/' + nodeId);
            return { deleted: true };
        },
        // ZDU
        zduState: async () => client.get('/rest/api/2/cluster/zdu/state'),
        zduStart: async () => client.post('/rest/api/2/cluster/zdu/start', {}),
        zduApprove: async () => client.post('/rest/api/2/cluster/zdu/approve', {}),
        zduCancel: async () => client.post('/rest/api/2/cluster/zdu/cancel', {}),
        // Reindex
        reindexStatus: async () => client.get('/rest/api/2/reindex'),
        reindexTrigger: async () => client.post('/rest/api/2/reindex', {}),
        reindexProgress: async () => client.get('/rest/api/2/reindex/progress'),
        reindexIssues: async (issueKeys) => client.post('/rest/api/2/reindex/issue', { issueKeys }),
        // Index
        indexSnapshot: async () => client.post('/rest/api/2/index-snapshot', {}),
        indexSummary: async () => client.get('/rest/api/2/index/summary'),
        // Settings
        settingsSetBaseUrl: async (url) => {
            await client.put('/rest/api/2/settings/baseUrl', url);
            return { set: true };
        },
        settingsColumns: async () => client.get('/rest/api/2/settings/columns'),
        settingsColumnsSet: async (columns) => {
            await client.put('/rest/api/2/settings/columns', columns);
            return { set: true };
        },
        // Email templates
        emailTemplatesGet: async () => client.get('/rest/api/2/email-templates'),
        emailTemplatesUpload: async (content) => client.post('/rest/api/2/email-templates', content),
        emailTemplatesApply: async () => client.post('/rest/api/2/email-templates/apply', {}),
        emailTemplatesRevert: async () => client.post('/rest/api/2/email-templates/revert', {}),
        emailTemplateTypes: async () => client.get('/rest/api/2/email-templates/types'),
        // Monitoring
        monitoringApp: async () => client.get('/rest/api/2/monitoring/app'),
        monitoringAppSet: async (enabled) => {
            await client.put('/rest/api/2/monitoring/app', { enabled });
            return { set: true };
        },
        monitoringIpd: async () => client.get('/rest/api/2/monitoring/ipd'),
        monitoringJmxExposed: async () => client.get('/rest/api/2/monitoring/jmx/areMetricsExposed'),
        monitoringJmxMetrics: async () => client.get('/rest/api/2/monitoring/jmx/getAvailableMetrics'),
        monitoringJmxStart: async () => client.post('/rest/api/2/monitoring/jmx/startExposing', {}),
        monitoringJmxStop: async () => client.post('/rest/api/2/monitoring/jmx/stopExposing', {}),
        // App roles
        appRoles: async () => client.get('/rest/api/2/applicationrole'),
        appRoleGet: async (key) => client.get(`/rest/api/2/applicationrole/${key}`),
        appRoleUpdate: async (key, payload) => client.put(`/rest/api/2/applicationrole/${key}`, payload),
        // Terminology
        terminology: async () => client.get('/rest/api/2/terminology/entries'),
        terminologySet: async (payload) => client.put('/rest/api/2/terminology/entries', payload),
        // Password policy
        passwordPolicy: async () => client.get('/rest/api/2/password/policy'),
        // Upgrade
        upgradeStatus: async () => client.get('/rest/api/2/upgrade'),
        upgradeTrigger: async () => client.post('/rest/api/2/upgrade', {}),
        // User password
        userPasswordSet: async (username, password) => {
            await client.put('/rest/api/2/user/password', { password, name: username });
            return { set: true };
        },
        // User application access
        userAppAdd: async (username, applicationKey) => {
            await client.post('/rest/api/2/user/application', { name: username, applicationKey });
            return { added: true };
        },
        userAppRemove: async (username, applicationKey) => {
            await client.delete('/rest/api/2/user/application', { username, applicationKey });
            return { removed: true };
        },
        // User session
        userSessionDelete: async (username) => {
            await client.delete(`/rest/api/2/user/session/${username}`);
            return { deleted: true };
        },
        // User anonymization
        userAnonymize: async (username) => client.post('/rest/api/2/user/anonymization', { userKey: username }),
        userAnonymizeValidate: async (username) => client.post('/rest/api/2/user/anonymization', { userKey: username, validate: true }),
        userAnonymizeProgress: async () => client.get('/rest/api/2/user/anonymization/progress'),
        userAnonymizeRerun: async (username) => client.post('/rest/api/2/user/anonymization/rerun', { userKey: username }),
        userAnonymizeUnlock: async (username) => client.post('/rest/api/2/user/anonymization/unlock', { userKey: username }),
        // User duplicated
        userDuplicatedCount: async () => client.get('/rest/api/2/user/duplicated/count'),
        userDuplicatedList: async () => client.get('/rest/api/2/user/duplicated/list'),
        // Auth API
        sessionGet: async () => client.get('/rest/auth/1/session'),
        sessionCreate: async (username, password) => client.post('/rest/auth/1/session', { username, password }),
        sessionDelete: async () => {
            await client.delete('/rest/auth/1/session');
            return { deleted: true };
        },
        websudoAcquire: async () => client.post('/rest/auth/1/websudo', {}),
        websudoRelease: async () => {
            await client.delete('/rest/auth/1/websudo');
            return { released: true };
        },
        // ZDU retry
        zduRetry: async () => client.post('/rest/api/2/cluster/zdu/retryUpgrade', {}),
        // Cluster index snapshot
        clusterIndexSnapshot: async (nodeId) => {
            await client.put(`/rest/api/2/cluster/index-snapshot/${nodeId}`, {});
            return { triggered: true };
        },
        // Index snapshot running
        indexSnapshotRunning: async () => client.get('/rest/api/2/index-snapshot/isRunning'),
        // Reindex request
        reindexRequest: async (payload) => client.post('/rest/api/2/reindex/request', payload),
        reindexRequestGet: async (requestId) => client.get(`/rest/api/2/reindex/request/${requestId}`),
        reindexRequestBulk: async () => client.get('/rest/api/2/reindex/request/bulk'),
        // Monitoring IPD set
        monitoringIpdSet: async (payload) => {
            await client.put('/rest/api/2/monitoring/ipd', payload);
            return { set: true };
        },
        // App roles bulk update
        appRolesBulkUpdate: async (payload) => client.put('/rest/api/2/applicationrole', payload),
    };
}
