import { getPaginatedValues } from '../lib/pagination.js';
function stripTokenSecret(raw) {
    return {
        id: raw.id,
        name: raw.name,
        permissions: Array.isArray(raw.permissions) ? raw.permissions : [],
        createdDate: raw.createdDate,
        expiryDays: raw.expiryDays,
    };
}
export function createAuthService(client) {
    // --- Project scope ---
    function projectCollectionPath(params) {
        return `/rest/access-tokens/latest/projects/${encodeURIComponent(params.projectKey)}`;
    }
    function projectItemPath(params) {
        return `${projectCollectionPath(params)}/${encodeURIComponent(params.tokenId)}`;
    }
    // --- Repo scope ---
    function repoCollectionPath(params) {
        return `/rest/access-tokens/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}`;
    }
    function repoItemPath(params) {
        return `${repoCollectionPath(params)}/${encodeURIComponent(params.tokenId)}`;
    }
    // --- User scope ---
    function userCollectionPath(params) {
        return `/rest/access-tokens/latest/users/${encodeURIComponent(params.userSlug)}`;
    }
    function userItemPath(params) {
        return `${userCollectionPath(params)}/${encodeURIComponent(params.tokenId)}`;
    }
    return {
        // --- Project tokens ---
        async projectTokenList(params) {
            const values = await getPaginatedValues(client, projectCollectionPath(params));
            return values.map(stripTokenSecret);
        },
        async projectTokenCreate(params) {
            const response = await client.put(projectCollectionPath(params), {
                name: params.name,
                permissions: params.permissions,
                ...(params.expiryDays !== undefined ? { expiryDays: params.expiryDays } : {}),
            });
            return stripTokenSecret(response);
        },
        async projectTokenGet(params) {
            const response = await client.get(projectItemPath(params));
            return stripTokenSecret(response);
        },
        async projectTokenUpdate(params) {
            const body = {};
            if (params.name !== undefined)
                body.name = params.name;
            if (params.permissions !== undefined)
                body.permissions = params.permissions;
            if (params.expiryDays !== undefined)
                body.expiryDays = params.expiryDays;
            const response = await client.post(projectItemPath(params), body);
            return stripTokenSecret(response);
        },
        async projectTokenDelete(params) {
            await client.delete(projectItemPath(params));
            return {
                deleted: true,
                projectKey: params.projectKey,
                tokenId: params.tokenId,
            };
        },
        // --- Repo tokens ---
        async repoTokenList(params) {
            const values = await getPaginatedValues(client, repoCollectionPath(params));
            return values.map(stripTokenSecret);
        },
        async repoTokenCreate(params) {
            const response = await client.put(repoCollectionPath(params), {
                name: params.name,
                permissions: params.permissions,
                ...(params.expiryDays !== undefined ? { expiryDays: params.expiryDays } : {}),
            });
            return stripTokenSecret(response);
        },
        async repoTokenGet(params) {
            const response = await client.get(repoItemPath(params));
            return stripTokenSecret(response);
        },
        async repoTokenUpdate(params) {
            const body = {};
            if (params.name !== undefined)
                body.name = params.name;
            if (params.permissions !== undefined)
                body.permissions = params.permissions;
            if (params.expiryDays !== undefined)
                body.expiryDays = params.expiryDays;
            const response = await client.post(repoItemPath(params), body);
            return stripTokenSecret(response);
        },
        async repoTokenDelete(params) {
            await client.delete(repoItemPath(params));
            return {
                deleted: true,
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                tokenId: params.tokenId,
            };
        },
        // --- User tokens ---
        async userTokenList(params) {
            const values = await getPaginatedValues(client, userCollectionPath(params));
            return values.map(stripTokenSecret);
        },
        async userTokenCreate(params) {
            const response = await client.put(userCollectionPath(params), {
                name: params.name,
                permissions: params.permissions,
                ...(params.expiryDays !== undefined ? { expiryDays: params.expiryDays } : {}),
            });
            return stripTokenSecret(response);
        },
        async userTokenGet(params) {
            const response = await client.get(userItemPath(params));
            return stripTokenSecret(response);
        },
        async userTokenUpdate(params) {
            const body = {};
            if (params.name !== undefined)
                body.name = params.name;
            if (params.permissions !== undefined)
                body.permissions = params.permissions;
            if (params.expiryDays !== undefined)
                body.expiryDays = params.expiryDays;
            const response = await client.post(userItemPath(params), body);
            return stripTokenSecret(response);
        },
        async userTokenDelete(params) {
            await client.delete(userItemPath(params));
            return {
                deleted: true,
                userSlug: params.userSlug,
                tokenId: params.tokenId,
            };
        },
        // --- Repo SSH keys ---
        async repoSshList(params) {
            return getPaginatedValues(client, `/rest/keys/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/ssh`);
        },
        async repoSshAdd(params) {
            return client.post(`/rest/keys/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/ssh`, {
                key: { text: params.keyText },
                ...(params.label !== undefined ? { label: params.label } : {}),
            });
        },
        async repoSshGet(params) {
            return client.get(`/rest/keys/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/ssh/${encodeURIComponent(params.keyId)}`);
        },
        async repoSshDelete(params) {
            await client.delete(`/rest/keys/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/ssh/${encodeURIComponent(params.keyId)}`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug, keyId: params.keyId };
        },
        async repoSshPermission(params) {
            return client.put(`/rest/keys/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/ssh/${encodeURIComponent(params.keyId)}/permission/${encodeURIComponent(params.permission)}`, {});
        },
        // --- Project SSH keys ---
        async projectSshList(params) {
            return getPaginatedValues(client, `/rest/keys/latest/projects/${encodeURIComponent(params.projectKey)}/ssh`);
        },
        async projectSshAdd(params) {
            return client.post(`/rest/keys/latest/projects/${encodeURIComponent(params.projectKey)}/ssh`, {
                key: { text: params.keyText },
                ...(params.label !== undefined ? { label: params.label } : {}),
            });
        },
        async projectSshGet(params) {
            return client.get(`/rest/keys/latest/projects/${encodeURIComponent(params.projectKey)}/ssh/${encodeURIComponent(params.keyId)}`);
        },
        async projectSshDelete(params) {
            await client.delete(`/rest/keys/latest/projects/${encodeURIComponent(params.projectKey)}/ssh/${encodeURIComponent(params.keyId)}`);
            return { deleted: true, projectKey: params.projectKey, keyId: params.keyId };
        },
        async projectSshPermission(params) {
            return client.put(`/rest/keys/latest/projects/${encodeURIComponent(params.projectKey)}/ssh/${encodeURIComponent(params.keyId)}/permission/${encodeURIComponent(params.permission)}`, {});
        },
        // --- Cross-key SSH queries ---
        async sshRevoke(params) {
            await client.delete(`/rest/keys/latest/ssh/${encodeURIComponent(params.keyId)}`);
            return { deleted: true, keyId: params.keyId };
        },
        async sshProjects(params) {
            return getPaginatedValues(client, `/rest/keys/latest/ssh/${encodeURIComponent(params.keyId)}/projects`);
        },
        async sshRepos(params) {
            return getPaginatedValues(client, `/rest/keys/latest/ssh/${encodeURIComponent(params.keyId)}/repos`);
        },
        // --- User personal SSH keys ---
        async userSshList() {
            return getPaginatedValues(client, '/rest/ssh/latest/keys');
        },
        async userSshAdd(params) {
            return client.post('/rest/ssh/latest/keys', {
                text: params.keyText,
                ...(params.label !== undefined ? { label: params.label } : {}),
            });
        },
        async userSshDeleteAll() {
            await client.delete('/rest/ssh/latest/keys');
            return { deleted: true };
        },
        async userSshGet(params) {
            return client.get(`/rest/ssh/latest/keys/${encodeURIComponent(params.keyId)}`);
        },
        async userSshDelete(params) {
            await client.delete(`/rest/ssh/latest/keys/${encodeURIComponent(params.keyId)}`);
            return { deleted: true, keyId: params.keyId };
        },
        // --- SSH settings ---
        async sshSettings() {
            return client.get('/rest/ssh/latest/settings');
        },
        // --- SSO/IdP ---
        async idpList() {
            return getPaginatedValues(client, '/rest/authconfig/latest/idps');
        },
        async idpCreate(params) {
            return client.post('/rest/authconfig/latest/idps', params.data);
        },
        async idpGet(params) {
            return client.get(`/rest/authconfig/latest/idps/${encodeURIComponent(params.id)}`);
        },
        async idpDelete(params) {
            await client.delete(`/rest/authconfig/latest/idps/${encodeURIComponent(params.id)}`);
            return { deleted: true, id: params.id };
        },
        async idpUpdate(params) {
            return client.patch(`/rest/authconfig/latest/idps/${encodeURIComponent(params.id)}`, params.data);
        },
        async jitUsers() {
            return client.get('/rest/authconfig/latest/jit-users');
        },
        async loginOptions() {
            return client.get('/rest/authconfig/latest/login-options');
        },
        // --- SSO config ---
        async ssoGet() {
            return client.get('/rest/authconfig/latest/sso');
        },
        async ssoUpdate(params) {
            return client.patch('/rest/authconfig/latest/sso', params.data);
        },
        // --- Basic auth ---
        async basicauthGet() {
            return client.get('/rest/basicauth/latest/config');
        },
        async basicauthUpdate(params) {
            return client.put('/rest/basicauth/latest/config', params.data);
        },
        // --- 2SV/TOTP ---
        async tsvAuthenticate(params) {
            return client.post('/rest/tsv/latest/authenticate', params.data);
        },
        async tsvCaptcha() {
            return client.get('/rest/tsv/latest/authenticate/captcha');
        },
        async tsvRecoveryCode(params) {
            return client.post('/rest/tsv/latest/authenticate/recovery-code', params.data);
        },
        async tsvTotpCode(params) {
            return client.post('/rest/tsv/latest/authenticate/totp-code', params.data);
        },
        async tsvElevateStatus() {
            return client.get('/rest/tsv/latest/elevate-permissions');
        },
        async tsvElevatePassword(params) {
            return client.post('/rest/tsv/latest/elevate-permissions/password', params.data);
        },
        async tsvElevateRecovery(params) {
            return client.post('/rest/tsv/latest/elevate-permissions/recovery-code', params.data);
        },
        async tsvElevateTotp(params) {
            return client.post('/rest/tsv/latest/elevate-permissions/totp', params.data);
        },
        async tsvSsoStatus() {
            return client.get('/rest/tsv/latest/sso-management-status');
        },
        async tsvStatus() {
            return client.get('/rest/tsv/latest/status');
        },
        async tsvCompleteEnforced(params) {
            return client.post('/rest/tsv/latest/totp/complete-enforced-enrollment', params.data);
        },
        async tsvCompleteUpdate(params) {
            return client.post('/rest/tsv/latest/totp/complete-enrollment-update', params.data);
        },
        async tsvCompleteVoluntary(params) {
            return client.post('/rest/tsv/latest/totp/complete-voluntary-enrollment', params.data);
        },
        async tsvRotateRecovery(params) {
            return client.post('/rest/tsv/latest/totp/recovery-code/rotate', params.data);
        },
        async tsvStartEnforced(params) {
            return client.post('/rest/tsv/latest/totp/start-enforced-enrollment', params.data);
        },
        async tsvStartUpdate(params) {
            return client.post('/rest/tsv/latest/totp/start-enrollment-update', params.data);
        },
        async tsvStartVoluntary(params) {
            return client.post('/rest/tsv/latest/totp/start-voluntary-enrollment', params.data);
        },
        async tsvUnenroll() {
            await client.delete('/rest/tsv/latest/totp/unenroll');
            return { deleted: true };
        },
        async tsvUnenrollUser(params) {
            await client.delete(`/rest/tsv/latest/totp/unenroll/user/${encodeURIComponent(params.userName)}`);
            return { deleted: true, userName: params.userName };
        },
    };
}
