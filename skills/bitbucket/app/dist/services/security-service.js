import { getPaginatedValues } from '../lib/pagination.js';
export function createSecurityService(client) {
    return {
        // --- Secret Scanning: repo-level rules ---
        async repoRuleList(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/rules`);
        },
        async repoRuleCreate(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/rules`, params.data);
        },
        async repoRuleGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/rules/${encodeURIComponent(params.ruleId)}`);
        },
        async repoRuleUpdate(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/rules/${encodeURIComponent(params.ruleId)}`, params.data);
        },
        async repoRuleDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/rules/${encodeURIComponent(params.ruleId)}`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug, ruleId: params.ruleId };
        },
        // --- Secret Scanning: repo-level allowlist ---
        async repoAllowlistList(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/allowlist`);
        },
        async repoAllowlistCreate(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/allowlist`, params.data);
        },
        async repoAllowlistGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/allowlist/${encodeURIComponent(params.allowlistId)}`);
        },
        async repoAllowlistUpdate(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/allowlist/${encodeURIComponent(params.allowlistId)}`, params.data);
        },
        async repoAllowlistDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/allowlist/${encodeURIComponent(params.allowlistId)}`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug, allowlistId: params.allowlistId };
        },
        // --- Secret Scanning: repo-level exempt ---
        async repoExemptGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/exempt`);
        },
        async repoExemptSet(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/exempt`, {});
        },
        async repoExemptDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/secret-scanning/exempt`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug };
        },
        // --- Secret Scanning: project-level rules ---
        async projectRuleList(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/rules`);
        },
        async projectRuleCreate(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/rules`, params.data);
        },
        async projectRuleGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/rules/${encodeURIComponent(params.ruleId)}`);
        },
        async projectRuleUpdate(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/rules/${encodeURIComponent(params.ruleId)}`, params.data);
        },
        async projectRuleDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/rules/${encodeURIComponent(params.ruleId)}`);
            return { deleted: true, projectKey: params.projectKey, ruleId: params.ruleId };
        },
        // --- Secret Scanning: project-level allowlist ---
        async projectAllowlistList(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/allowlist`);
        },
        async projectAllowlistCreate(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/allowlist`, params.data);
        },
        async projectAllowlistGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/allowlist/${encodeURIComponent(params.allowlistId)}`);
        },
        async projectAllowlistUpdate(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/allowlist/${encodeURIComponent(params.allowlistId)}`, params.data);
        },
        async projectAllowlistDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/allowlist/${encodeURIComponent(params.allowlistId)}`);
            return { deleted: true, projectKey: params.projectKey, allowlistId: params.allowlistId };
        },
        // --- Secret Scanning: project-level exempt ---
        async projectExemptList(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/exempt`);
        },
        async projectExemptSet(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/secret-scanning/exempt`, params.data);
        },
        // --- Secret Scanning: global rules ---
        async globalRuleList() {
            return getPaginatedValues(client, `/rest/api/latest/secret-scanning/rules`);
        },
        async globalRuleCreate(params) {
            return client.post(`/rest/api/latest/secret-scanning/rules`, params.data);
        },
        async globalRuleGet(params) {
            return client.get(`/rest/api/latest/secret-scanning/rules/${encodeURIComponent(params.ruleId)}`);
        },
        async globalRuleUpdate(params) {
            return client.put(`/rest/api/latest/secret-scanning/rules/${encodeURIComponent(params.ruleId)}`, params.data);
        },
        async globalRuleDelete(params) {
            await client.delete(`/rest/api/latest/secret-scanning/rules/${encodeURIComponent(params.ruleId)}`);
            return { deleted: true, ruleId: params.ruleId };
        },
        // --- Secret Scanning: global exempt ---
        async globalExemptList() {
            return getPaginatedValues(client, `/rest/api/latest/secret-scanning/exempt`);
        },
        async globalExemptSet(params) {
            return client.post(`/rest/api/latest/secret-scanning/exempt`, params.data);
        },
        // --- X.509 Certificates ---
        async x509List() {
            return getPaginatedValues(client, `/rest/api/latest/signing/x509-certificates`);
        },
        async x509Create(params) {
            return client.post(`/rest/api/latest/signing/x509-certificates`, params.data);
        },
        async x509CrlUpdate(params) {
            return client.put(`/rest/api/latest/signing/x509-certificates/crl/${encodeURIComponent(params.id)}`, params.data);
        },
        async x509Delete(params) {
            await client.delete(`/rest/api/latest/signing/x509-certificates/${encodeURIComponent(params.id)}`);
            return { deleted: true, id: params.id };
        },
        // --- System Signing Config ---
        async signingConfigGet() {
            return client.get(`/rest/api/latest/system-signing/configuration`);
        },
        async signingConfigSet(params) {
            return client.post(`/rest/api/latest/system-signing/configuration`, params.data);
        },
        // --- GPG Keys ---
        async gpgList() {
            return getPaginatedValues(client, `/rest/gpg/latest/keys`);
        },
        async gpgCreate(params) {
            return client.post(`/rest/gpg/latest/keys`, params.data);
        },
        async gpgDeleteAll() {
            await client.delete(`/rest/gpg/latest/keys`);
            return { deleted: true };
        },
        async gpgDelete(params) {
            await client.delete(`/rest/gpg/latest/keys/${encodeURIComponent(params.fingerprint)}`);
            return { deleted: true, fingerprint: params.fingerprint };
        },
    };
}
