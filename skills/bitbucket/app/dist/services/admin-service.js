export function createAdminService(client) {
    return {
        // ── Mail config ────────────────────────────────────────────────
        async mailGet() {
            return client.get('/rest/api/latest/admin/mail-server');
        },
        async mailSet(params) {
            return client.put('/rest/api/latest/admin/mail-server', params.data);
        },
        async mailDelete() {
            await client.delete('/rest/api/latest/admin/mail-server');
            return { deleted: true };
        },
        async mailSenderGet() {
            return client.get('/rest/api/latest/admin/mail-server/sender-address');
        },
        async mailSenderSet(params) {
            return client.put('/rest/api/latest/admin/mail-server/sender-address', params.data);
        },
        async mailSenderDelete() {
            await client.delete('/rest/api/latest/admin/mail-server/sender-address');
            return { deleted: true };
        },
        // ── Rate limiting ──────────────────────────────────────────────
        async rateLimitHistory() {
            return client.get('/rest/api/latest/admin/rate-limit/history');
        },
        async rateLimitGet() {
            return client.get('/rest/api/latest/admin/rate-limit/settings');
        },
        async rateLimitSet(params) {
            return client.put('/rest/api/latest/admin/rate-limit/settings', params.data);
        },
        async rateLimitUsersList() {
            return client.get('/rest/api/latest/admin/rate-limit/settings/users');
        },
        async rateLimitUsersSet(params) {
            return client.post('/rest/api/latest/admin/rate-limit/settings/users', params.data);
        },
        async rateLimitUserGet(params) {
            return client.get(`/rest/api/latest/admin/rate-limit/settings/users/${encodeURIComponent(params.userSlug)}`);
        },
        async rateLimitUserSet(params) {
            return client.put(`/rest/api/latest/admin/rate-limit/settings/users/${encodeURIComponent(params.userSlug)}`, params.data);
        },
        async rateLimitUserDelete(params) {
            await client.delete(`/rest/api/latest/admin/rate-limit/settings/users/${encodeURIComponent(params.userSlug)}`);
            return { deleted: true, userSlug: params.userSlug };
        },
        // ── Labels ─────────────────────────────────────────────────────
        async labelList() {
            return client.get('/rest/api/latest/labels');
        },
        async labelGet(params) {
            return client.get(`/rest/api/latest/labels/${encodeURIComponent(params.label)}`);
        },
        async labelRepos(params) {
            return client.get(`/rest/api/latest/labels/${encodeURIComponent(params.label)}/labeled`);
        },
        // ── Logging ────────────────────────────────────────────────────
        async logGet(params) {
            return client.get(`/rest/api/latest/logs/logger/${encodeURIComponent(params.logger)}`);
        },
        async logSet(params) {
            return client.put(`/rest/api/latest/logs/logger/${encodeURIComponent(params.logger)}/${encodeURIComponent(params.level)}`, {});
        },
        async rootLogGet() {
            return client.get('/rest/api/latest/logs/rootLogger');
        },
        async rootLogSet(params) {
            return client.put(`/rest/api/latest/logs/rootLogger/${encodeURIComponent(params.level)}`, {});
        },
        // ── Migration export ───────────────────────────────────────────
        async exportStart(params) {
            return client.post('/rest/api/latest/migration/exports', params.data);
        },
        async exportPreview(params) {
            return client.post('/rest/api/latest/migration/exports/preview', params.data);
        },
        async exportGet(params) {
            return client.get(`/rest/api/latest/migration/exports/${encodeURIComponent(params.jobId)}`);
        },
        async exportCancel(params) {
            return client.post(`/rest/api/latest/migration/exports/${encodeURIComponent(params.jobId)}/cancel`, {});
        },
        async exportMessages(params) {
            return client.get(`/rest/api/latest/migration/exports/${encodeURIComponent(params.jobId)}/messages`);
        },
        // ── Migration import ───────────────────────────────────────────
        async importStart(params) {
            return client.post('/rest/api/latest/migration/imports', params.data);
        },
        async importGet(params) {
            return client.get(`/rest/api/latest/migration/imports/${encodeURIComponent(params.jobId)}`);
        },
        async importCancel(params) {
            return client.post(`/rest/api/latest/migration/imports/${encodeURIComponent(params.jobId)}/cancel`, {});
        },
        async importMessages(params) {
            return client.get(`/rest/api/latest/migration/imports/${encodeURIComponent(params.jobId)}/messages`);
        },
        // ── Migration mesh ─────────────────────────────────────────────
        async meshStart(params) {
            return client.post('/rest/api/latest/migration/mesh', params.data);
        },
        async meshPreview(params) {
            return client.post('/rest/api/latest/migration/mesh/preview', params.data);
        },
        async meshRepos() {
            return client.get('/rest/api/latest/migration/mesh/repos');
        },
        async meshSummaries() {
            return client.get('/rest/api/latest/migration/mesh/summaries');
        },
        async meshSummary() {
            return client.get('/rest/api/latest/migration/mesh/summary');
        },
        async meshGet(params) {
            return client.get(`/rest/api/latest/migration/mesh/${encodeURIComponent(params.jobId)}`);
        },
        async meshCancel(params) {
            return client.post(`/rest/api/latest/migration/mesh/${encodeURIComponent(params.jobId)}/cancel`, {});
        },
        async meshMessages(params) {
            return client.get(`/rest/api/latest/migration/mesh/${encodeURIComponent(params.jobId)}/messages`);
        },
        async meshJobSummary(params) {
            return client.get(`/rest/api/latest/migration/mesh/${encodeURIComponent(params.jobId)}/summary`);
        },
        // ── Policies ───────────────────────────────────────────────────
        async archivePolicyGet() {
            return client.get('/rest/policies/latest/admin/repos/archive');
        },
        async archivePolicySet(params) {
            return client.put('/rest/policies/latest/admin/repos/archive', params.data);
        },
        async deletePolicyGet() {
            return client.get('/rest/policies/latest/admin/repos/delete');
        },
        async deletePolicySet(params) {
            return client.put('/rest/policies/latest/admin/repos/delete', params.data);
        },
        // ── Audit ──────────────────────────────────────────────────────
        async dismissRetention() {
            await client.delete('/rest/audit/latest/notification-settings/retention-config-review');
            return { dismissed: true };
        },
    };
}
