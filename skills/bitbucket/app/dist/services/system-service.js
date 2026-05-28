export function createSystemService(client) {
    return {
        async applicationProperties(_params) {
            return client.get('/rest/api/latest/application-properties');
        },
        async license(_params) {
            return client.get('/rest/api/latest/admin/license');
        },
        async licenseUpdate(params) {
            return client.post('/rest/api/latest/admin/license', { license: params.license });
        },
        async defaultBranchGet() {
            return client.get('/rest/api/latest/admin/default-branch');
        },
        async defaultBranchSet(params) {
            return client.put('/rest/api/latest/admin/default-branch', { id: params.id });
        },
        async defaultBranchClear() {
            await client.delete('/rest/api/latest/admin/default-branch');
            return { cleared: true };
        },
        async bannerGet() {
            return client.get('/rest/api/latest/admin/banner');
        },
        async bannerSet(params) {
            return client.put('/rest/api/latest/admin/banner', {
                message: params.message,
                active: params.active,
            });
        },
        async bannerClear() {
            await client.delete('/rest/api/latest/admin/banner');
            return { cleared: true };
        },
        async cluster() {
            return client.get('/rest/api/latest/admin/cluster');
        },
        async meshNodes() {
            return client.get('/rest/api/latest/admin/git/mesh/nodes');
        },
        async meshNodeRegister(params) {
            return client.post('/rest/api/latest/admin/git/mesh/nodes', {
                name: params.name,
                rpcUrl: params.rpcUrl,
                ...(params.rpcId !== undefined ? { rpcId: params.rpcId } : {}),
                ...(params.state !== undefined ? { state: params.state } : {}),
                ...(params.offline !== undefined ? { offline: params.offline } : {}),
                ...(params.availabilityZone !== undefined ? { availabilityZone: params.availabilityZone } : {}),
            });
        },
        async meshNodeGet(params) {
            return client.get(`/rest/api/latest/admin/git/mesh/nodes/${encodeURIComponent(params.id)}`);
        },
        async meshNodeUpdate(params) {
            return client.put(`/rest/api/latest/admin/git/mesh/nodes/${encodeURIComponent(params.id)}`, {
                name: params.name,
                rpcUrl: params.rpcUrl,
                ...(params.rpcId !== undefined ? { rpcId: params.rpcId } : {}),
                ...(params.state !== undefined ? { state: params.state } : {}),
                ...(params.offline !== undefined ? { offline: params.offline } : {}),
                ...(params.availabilityZone !== undefined ? { availabilityZone: params.availabilityZone } : {}),
            });
        },
        async meshNodeDelete(params) {
            const query = params.force === undefined ? '' : `?force=${encodeURIComponent(String(params.force))}`;
            await client.delete(`/rest/api/latest/admin/git/mesh/nodes/${encodeURIComponent(params.id)}${query}`);
            return { deleted: true, id: params.id, ...(params.force !== undefined ? { force: params.force } : {}) };
        },
        async markupPreview(params) {
            const content = await client.post('/rest/api/latest/markup/preview', {
                text: params.text,
                ...(params.urlMode !== undefined ? { urlMode: params.urlMode } : {}),
                ...(params.hardwrap !== undefined ? { hardwrap: params.hardwrap } : {}),
            });
            return content;
        },
        async mergeStrategiesGet(params) {
            return client.get(`/rest/api/latest/admin/pull-requests/${encodeURIComponent(params.scmId)}`);
        },
        async mergeStrategiesSet(params) {
            return client.post(`/rest/api/latest/admin/pull-requests/${encodeURIComponent(params.scmId)}`, params.data);
        },
        async sshAdminGet() {
            return client.get('/rest/admin');
        },
        async sshAdminSet(params) {
            return client.put('/rest/admin', params.data);
        },
        async sshKeyTypes() {
            return client.get('/rest/admin/supported-key-types');
        },
        async meshPem() {
            return client.getText('/rest/api/latest/admin/git/mesh/config/control-plane.pem');
        },
        async meshConnectivity() {
            return client.get('/rest/api/latest/admin/git/mesh/diagnostics/connectivity');
        },
        async meshSupportZips() {
            return client.get('/rest/api/latest/admin/git/mesh/support-zips');
        },
        async meshSupportZip(params) {
            return client.get(`/rest/api/latest/admin/git/mesh/support-zips/${encodeURIComponent(params.nodeId)}`);
        },
        async buildCapabilities() {
            return client.get('/rest/api/latest/build/capabilities');
        },
        async deploymentCapabilities() {
            return client.get('/rest/api/latest/deployment/capabilities');
        },
    };
}
