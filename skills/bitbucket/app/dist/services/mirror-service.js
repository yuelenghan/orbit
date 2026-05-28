export function createMirrorService(client) {
    return {
        // ── Mirror-side endpoints ──────────────────────────────────────
        async farmNodes() {
            return client.get('/rest/mirroring/latest/farmNodes');
        },
        async cloneUrls(params) {
            return client.get(`/rest/mirroring/latest/mirrorRepos/${encodeURIComponent(params.repoId)}`);
        },
        async progress() {
            return client.get('/rest/mirroring/latest/progress');
        },
        async outOfSync() {
            return client.get('/rest/mirroring/latest/supportInfo/out-of-sync-repos/content');
        },
        async repoLockOwner(params) {
            return client.get(`/rest/mirroring/latest/supportInfo/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/repo-lock-owner`);
        },
        async repoSyncStatus(params) {
            return client.get(`/rest/mirroring/latest/supportInfo/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/repoSyncStatus`);
        },
        async refQueue() {
            return client.get('/rest/mirroring/latest/supportInfo/refChangesQueue');
        },
        async refQueueCount() {
            return client.get('/rest/mirroring/latest/supportInfo/refChangesQueue/count');
        },
        async lockOwners() {
            return client.get('/rest/mirroring/latest/supportInfo/repo-lock-owners');
        },
        async allSyncStatus() {
            return client.get('/rest/mirroring/latest/supportInfo/repoSyncStatus');
        },
        async syncSettingsGet() {
            return client.get('/rest/mirroring/latest/syncSettings');
        },
        async syncSettingsSet(params) {
            return client.put('/rest/mirroring/latest/syncSettings', params.data);
        },
        async modeGet() {
            return client.get('/rest/mirroring/latest/syncSettings/mode');
        },
        async modeSet(params) {
            return client.put('/rest/mirroring/latest/syncSettings/mode', params.data);
        },
        async mirroredProjects() {
            return client.get('/rest/mirroring/latest/syncSettings/projects');
        },
        async mirrorProjectsAdd(params) {
            return client.post('/rest/mirroring/latest/syncSettings/projects', params.data);
        },
        async mirrorProjectAdd(params) {
            return client.post(`/rest/mirroring/latest/syncSettings/projects/${encodeURIComponent(params.projectId)}`, {});
        },
        async mirrorProjectRemove(params) {
            await client.delete(`/rest/mirroring/latest/syncSettings/projects/${encodeURIComponent(params.projectId)}`);
            return { deleted: true, projectId: params.projectId };
        },
        async upstreamServer() {
            return client.get('/rest/mirroring/latest/upstreamServer');
        },
        async zduEnd() {
            return client.post('/rest/mirroring/latest/zdu/end', {});
        },
        async zduStart() {
            return client.post('/rest/mirroring/latest/zdu/start', {});
        },
        // ── Upstream-side endpoints ────────────────────────────────────
        async preferredMirrorGet() {
            return client.get('/rest/mirroring/latest/account/settings/preferred-mirror');
        },
        async preferredMirrorSet(params) {
            return client.post('/rest/mirroring/latest/account/settings/preferred-mirror', params.data);
        },
        async preferredMirrorDelete() {
            await client.delete('/rest/mirroring/latest/account/settings/preferred-mirror');
            return { deleted: true };
        },
        async analyticsSettings() {
            return client.get('/rest/mirroring/latest/analyticsSettings');
        },
        async upstreamAuthenticate(params) {
            return client.post('/rest/mirroring/latest/authenticate', params.data);
        },
        async serversList() {
            return client.get('/rest/mirroring/latest/mirrorServers');
        },
        async serverGet(params) {
            return client.get(`/rest/mirroring/latest/mirrorServers/${encodeURIComponent(params.mirrorId)}`);
        },
        async serverUpgrade(params) {
            return client.put(`/rest/mirroring/latest/mirrorServers/${encodeURIComponent(params.mirrorId)}`, params.data);
        },
        async serverDelete(params) {
            await client.delete(`/rest/mirroring/latest/mirrorServers/${encodeURIComponent(params.mirrorId)}`);
            return { deleted: true, mirrorId: params.mirrorId };
        },
        async serverEvent(params) {
            return client.post(`/rest/mirroring/latest/mirrorServers/${encodeURIComponent(params.mirrorId)}/events`, params.data);
        },
        async upstreamProject(params) {
            return client.get(`/rest/mirroring/latest/projects/${encodeURIComponent(params.projectId)}`);
        },
        async upstreamProjectRepos(params) {
            return client.get(`/rest/mirroring/latest/projects/${encodeURIComponent(params.projectId)}/repos`);
        },
        async upstreamRepos() {
            return client.get('/rest/mirroring/latest/repos');
        },
        async upstreamRepo(params) {
            return client.get(`/rest/mirroring/latest/repos/${encodeURIComponent(params.repoId)}`);
        },
        async upstreamRepoMirrors(params) {
            return client.get(`/rest/mirroring/latest/repos/${encodeURIComponent(params.repoId)}/mirrors`);
        },
        async requestsList() {
            return client.get('/rest/mirroring/latest/requests');
        },
        async requestCreate(params) {
            return client.post('/rest/mirroring/latest/requests', params.data);
        },
        async requestGet(params) {
            return client.get(`/rest/mirroring/latest/requests/${encodeURIComponent(params.requestId)}`);
        },
        async requestDelete(params) {
            await client.delete(`/rest/mirroring/latest/requests/${encodeURIComponent(params.requestId)}`);
            return { deleted: true, requestId: params.requestId };
        },
        async requestAccept(params) {
            return client.post(`/rest/mirroring/latest/requests/${encodeURIComponent(params.requestId)}/accept`, {});
        },
        async requestReject(params) {
            return client.post(`/rest/mirroring/latest/requests/${encodeURIComponent(params.requestId)}/reject`, {});
        },
    };
}
