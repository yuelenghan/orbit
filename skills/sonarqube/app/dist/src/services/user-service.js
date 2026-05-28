import { compactRecord } from '../lib/object.js';
export function createUserService(client) {
    return {
        async searchUsers(input) {
            return client.get('/api/users/search', compactRecord({
                q: input.query,
                p: input.page,
                ps: input.pageSize,
                deactivated: input.deactivated,
                externalIdentity: input.externalIdentity,
                managed: input.managed,
                lastConnectedAfter: input.lastConnectedAfter,
                lastConnectedBefore: input.lastConnectedBefore,
                slLastConnectedAfter: input.slLastConnectedAfter,
                slLastConnectedBefore: input.slLastConnectedBefore,
            }));
        },
        async createUser(input) {
            await client.post('/api/users/create', undefined, compactRecord({
                login: input.login,
                name: input.name,
                email: input.email,
                local: input.local,
                password: input.password,
                scmAccount: input.scmAccount,
            }));
            return {
                action: 'create',
                login: input.login,
            };
        },
        async updateUser(input) {
            await client.post('/api/users/update', undefined, compactRecord({
                login: input.login,
                name: input.name,
                email: input.email,
                scmAccount: input.scmAccount,
            }));
            return {
                action: 'update',
                login: input.login,
            };
        },
        async deactivateUser(input) {
            await client.post('/api/users/deactivate', undefined, compactRecord({
                login: input.login,
                anonymize: input.anonymize,
            }));
            return {
                action: 'deactivate',
                login: input.login,
            };
        },
        async anonymizeUser(input) {
            await client.post('/api/users/anonymize', undefined, {
                login: input.login,
            });
            return {
                action: 'anonymize',
                login: input.login,
            };
        },
        async listUserGroups(input) {
            return client.get('/api/users/groups', compactRecord({
                login: input.login,
                p: input.page,
                ps: input.pageSize,
                q: input.query,
                selected: input.selected,
            }));
        },
        async changePassword(input) {
            await client.post('/api/users/change_password', undefined, compactRecord({
                login: input.login,
                password: input.password,
                previousPassword: input.previousPassword,
            }));
            return {
                action: 'change-password',
                login: input.login,
            };
        },
        async updateLogin(input) {
            await client.post('/api/users/update_login', undefined, {
                login: input.login,
                newLogin: input.newLogin,
            });
            return {
                action: 'update-login',
                login: input.login,
                newLogin: input.newLogin,
            };
        },
        async updateIdentityProvider(input) {
            await client.post('/api/users/update_identity_provider', undefined, compactRecord({
                login: input.login,
                newExternalProvider: input.provider,
                newExternalIdentity: input.externalIdentity,
            }));
            return {
                action: 'update-idp',
                login: input.login,
                provider: input.provider,
            };
        },
    };
}
