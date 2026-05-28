import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runUserCommand(argv, deps) {
    return runConfiguredCommand(argv, 'user', {
        search: {
            options: [
                { flag: '--query', key: 'query' },
                { flag: '--deactivated', key: 'deactivated' },
                { flag: '--external-identity', key: 'externalIdentity' },
                { flag: '--managed', key: 'managed' },
                { flag: '--last-connected-after', key: 'lastConnectedAfter' },
                { flag: '--last-connected-before', key: 'lastConnectedBefore' },
                { flag: '--sl-last-connected-after', key: 'slLastConnectedAfter' },
                { flag: '--sl-last-connected-before', key: 'slLastConnectedBefore' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.searchUsers({
                query: input.query,
                deactivated: input.deactivated,
                externalIdentity: input.externalIdentity,
                managed: input.managed,
                lastConnectedAfter: input.lastConnectedAfter,
                lastConnectedBefore: input.lastConnectedBefore,
                slLastConnectedAfter: input.slLastConnectedAfter,
                slLastConnectedBefore: input.slLastConnectedBefore,
                page: input.page,
                pageSize: input.pageSize,
            }),
        },
        create: {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--name', key: 'name', required: true },
                { flag: '--email', key: 'email' },
                { flag: '--local', key: 'local' },
                { flag: '--password', key: 'password' },
                { flag: '--scm-account', key: 'scmAccount' },
            ],
            run: (service, input) => service.createUser({
                login: input.login,
                name: input.name,
                email: input.email,
                local: input.local,
                password: input.password,
                scmAccount: input.scmAccount,
            }),
        },
        update: {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--name', key: 'name' },
                { flag: '--email', key: 'email' },
                { flag: '--scm-account', key: 'scmAccount' },
            ],
            run: (service, input) => service.updateUser({
                login: input.login,
                name: input.name,
                email: input.email,
                scmAccount: input.scmAccount,
            }),
        },
        deactivate: {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--anonymize', key: 'anonymize' },
            ],
            run: (service, input) => service.deactivateUser({ login: input.login, anonymize: input.anonymize }),
        },
        anonymize: {
            options: [{ flag: '--login', key: 'login', required: true }],
            run: (service, input) => service.anonymizeUser({ login: input.login }),
        },
        groups: {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--query', key: 'query' },
                { flag: '--selected', key: 'selected' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.listUserGroups({
                login: input.login,
                query: input.query,
                selected: input.selected,
                page: input.page,
                pageSize: input.pageSize,
            }),
        },
        'change-password': {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--password', key: 'password', required: true },
                { flag: '--previous-password', key: 'previousPassword' },
            ],
            run: (service, input) => service.changePassword({
                login: input.login,
                password: input.password,
                previousPassword: input.previousPassword,
            }),
        },
        'update-login': {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--new-login', key: 'newLogin', required: true },
            ],
            run: (service, input) => service.updateLogin({ login: input.login, newLogin: input.newLogin }),
        },
        'update-idp': {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--provider', key: 'provider', required: true },
                { flag: '--external-identity', key: 'externalIdentity' },
            ],
            run: (service, input) => service.updateIdentityProvider({
                login: input.login,
                provider: input.provider,
                externalIdentity: input.externalIdentity,
            }),
        },
    }, deps.userService);
}
