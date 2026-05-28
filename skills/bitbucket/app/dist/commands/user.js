import { assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createUserService } from '../services/user-service.js';
export const SUPPORTED_USER_ACTIONS = ['list', 'get', 'admin-list', 'admin-create', 'admin-update', 'admin-delete', 'admin-add-group', 'admin-remove-group', 'admin-add-groups', 'admin-clear-captcha', 'admin-set-credentials', 'admin-erasure-get', 'admin-erasure-create', 'admin-more-members', 'admin-more-non-members', 'admin-rename', 'admin-directories', 'update', 'set-credentials', 'avatar-update', 'avatar-delete', 'settings-get', 'settings-update', 'admin-add-group-deprecated'];
const USER_ACTION_SUMMARIES = {
    list: 'List users',
    get: 'Get one user',
    'admin-list': 'List admin users',
    'admin-create': 'Create an admin user',
    'admin-update': 'Update an admin user',
    'admin-delete': 'Delete an admin user',
    'admin-add-group': 'Add an admin user to a group',
    'admin-remove-group': 'Remove an admin user from a group',
    'admin-add-groups': 'Add a user to multiple groups',
    'admin-clear-captcha': 'Clear CAPTCHA for a user',
    'admin-set-credentials': 'Set password for a user',
    'admin-erasure-get': 'Check user removal status',
    'admin-erasure-create': 'Erase user information',
    'admin-more-members': 'Get groups for a user',
    'admin-more-non-members': 'Find groups a user is NOT in',
    'admin-rename': 'Rename a user',
    'admin-directories': 'List user directories',
    update: 'Update current user profile',
    'set-credentials': 'Set current user credentials',
    'avatar-update': 'Update user avatar',
    'avatar-delete': 'Delete user avatar',
    'settings-get': 'Get user settings',
    'settings-update': 'Update user settings',
    'admin-add-group-deprecated': 'Add user to group (deprecated)',
};
const USER_ACTION_HELP = {
    list: [
        'bitbucket user list',
        '',
        'Usage:',
        '  bitbucket user list [options]',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    get: [
        'bitbucket user get',
        '',
        'Usage:',
        '  bitbucket user get --user <slug>',
        '',
        'Required options:',
        '  --user <slug>',
    ].join('\n'),
    'admin-list': [
        'bitbucket user admin-list',
        '',
        'Usage:',
        '  bitbucket user admin-list [options]',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'admin-create': [
        'bitbucket user admin-create',
        '',
        'Usage:',
        '  bitbucket user admin-create --user <slug> --display-name <text> --email <email> [options]',
        '',
        'Required options:',
        '  --user <slug>',
        '  --display-name <text>',
        '  --email <email>',
        '',
        'Optional options:',
        '  --password <text>',
        '  --notify <true|false>',
        '  --add-to-default-group <true|false>',
    ].join('\n'),
    'admin-update': [
        'bitbucket user admin-update',
        '',
        'Usage:',
        '  bitbucket user admin-update --user <slug> [--display-name <text>] [--email <email>]',
        '',
        'Required options:',
        '  --user <slug>',
        '',
        'Optional options (at least one required):',
        '  --display-name <text>',
        '  --email <email>',
    ].join('\n'),
    'admin-delete': [
        'bitbucket user admin-delete',
        '',
        'Usage:',
        '  bitbucket user admin-delete --user <slug>',
        '',
        'Required options:',
        '  --user <slug>',
    ].join('\n'),
    'admin-add-group': [
        'bitbucket user admin-add-group',
        '',
        'Usage:',
        '  bitbucket user admin-add-group --user <slug> --group <name>',
        '',
        'Required options:',
        '  --user <slug>',
        '  --group <name>',
    ].join('\n'),
    'admin-remove-group': [
        'bitbucket user admin-remove-group',
        '',
        'Usage:',
        '  bitbucket user admin-remove-group --user <slug> --group <name>',
        '',
        'Required options:',
        '  --user <slug>',
        '  --group <name>',
    ].join('\n'),
    'admin-add-groups': [
        'bitbucket user admin-add-groups',
        '',
        'Usage:',
        '  bitbucket user admin-add-groups --name <slug> --groups <g1,g2,...>',
        '',
        'Required options:',
        '  --name <slug>',
        '  --groups <g1,g2,...>',
    ].join('\n'),
    'admin-clear-captcha': [
        'bitbucket user admin-clear-captcha',
        '',
        'Usage:',
        '  bitbucket user admin-clear-captcha --name <slug>',
        '',
        'Required options:',
        '  --name <slug>',
    ].join('\n'),
    'admin-set-credentials': [
        'bitbucket user admin-set-credentials',
        '',
        'Usage:',
        '  bitbucket user admin-set-credentials --name <slug> --password <text> --password-confirm <text>',
        '',
        'Required options:',
        '  --name <slug>',
        '  --password <text>',
        '  --password-confirm <text>',
    ].join('\n'),
    'admin-erasure-get': [
        'bitbucket user admin-erasure-get',
        '',
        'Usage:',
        '  bitbucket user admin-erasure-get --name <slug>',
        '',
        'Required options:',
        '  --name <slug>',
    ].join('\n'),
    'admin-erasure-create': [
        'bitbucket user admin-erasure-create',
        '',
        'Usage:',
        '  bitbucket user admin-erasure-create --name <slug>',
        '',
        'Required options:',
        '  --name <slug>',
    ].join('\n'),
    'admin-more-members': [
        'bitbucket user admin-more-members',
        '',
        'Usage:',
        '  bitbucket user admin-more-members --context <slug>',
        '',
        'Required options:',
        '  --context <slug>',
    ].join('\n'),
    'admin-more-non-members': [
        'bitbucket user admin-more-non-members',
        '',
        'Usage:',
        '  bitbucket user admin-more-non-members --context <slug>',
        '',
        'Required options:',
        '  --context <slug>',
    ].join('\n'),
    'admin-rename': [
        'bitbucket user admin-rename',
        '',
        'Usage:',
        '  bitbucket user admin-rename --name <slug> --new-name <slug>',
        '',
        'Required options:',
        '  --name <slug>',
        '  --new-name <slug>',
    ].join('\n'),
    'admin-directories': [
        'bitbucket user admin-directories',
        '',
        'Usage:',
        '  bitbucket user admin-directories',
    ].join('\n'),
    update: [
        'bitbucket user update',
        '',
        'Usage:',
        "  bitbucket user update --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'set-credentials': [
        'bitbucket user set-credentials',
        '',
        'Usage:',
        "  bitbucket user set-credentials --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'avatar-update': [
        'bitbucket user avatar-update',
        '',
        'Usage:',
        '  bitbucket user avatar-update --user <slug>',
        '',
        'Required options:',
        '  --user <slug>',
    ].join('\n'),
    'avatar-delete': [
        'bitbucket user avatar-delete',
        '',
        'Usage:',
        '  bitbucket user avatar-delete --user <slug>',
        '',
        'Required options:',
        '  --user <slug>',
    ].join('\n'),
    'settings-get': [
        'bitbucket user settings-get',
        '',
        'Usage:',
        '  bitbucket user settings-get --user <slug>',
        '',
        'Required options:',
        '  --user <slug>',
    ].join('\n'),
    'settings-update': [
        'bitbucket user settings-update',
        '',
        'Usage:',
        "  bitbucket user settings-update --user <slug> --data '<json>'",
        '',
        'Required options:',
        '  --user <slug>',
        "  --data '<json>'",
    ].join('\n'),
    'admin-add-group-deprecated': [
        'bitbucket user admin-add-group-deprecated',
        '',
        'Usage:',
        '  bitbucket user admin-add-group-deprecated --name <slug> --group <name>',
        '',
        'Required options:',
        '  --name <slug>',
        '  --group <name>',
    ].join('\n'),
};
export function getUserHelp(action) {
    if (!action) {
        return [
            'bitbucket user',
            '',
            'Usage:',
            '  bitbucket user <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_USER_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(6)} ${USER_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return USER_ACTION_HELP[action];
}
export async function runUserCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'user command requires an action');
    }
    const service = createUserService(client);
    if (action === 'list') {
        assertNoUnsupportedOptions(argv, 'user', 'list', ['--filter']);
        const filterOptionIndex = argv.findIndex((token) => token === '--filter');
        const filter = parseOption(argv, '--filter');
        if (filterOptionIndex !== -1 && !filter) {
            throw new CliError('VALIDATION_ERROR', 'user list requires --filter to be non-empty');
        }
        return service.list({ filter });
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'user', 'get', ['--user']);
        const userSlug = parseOption(argv, '--user');
        if (!userSlug) {
            throw new CliError('VALIDATION_ERROR', 'user get requires --user');
        }
        return service.get({ userSlug });
    }
    if (action === 'admin-list') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-list', ['--filter']);
        const filterOptionIndex = argv.findIndex((token) => token === '--filter');
        const filter = parseOption(argv, '--filter');
        if (filterOptionIndex !== -1 && !filter) {
            throw new CliError('VALIDATION_ERROR', 'user admin-list requires --filter to be non-empty');
        }
        return service.adminList({ filter });
    }
    if (action === 'admin-create') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-create', ['--user', '--display-name', '--email', '--password', '--notify', '--add-to-default-group']);
        const userSlug = parseOption(argv, '--user');
        const displayName = parseOption(argv, '--display-name');
        const emailAddress = parseOption(argv, '--email');
        const password = parseOption(argv, '--password');
        const notifyRaw = parseOption(argv, '--notify');
        const addToDefaultGroupRaw = parseOption(argv, '--add-to-default-group');
        if (!userSlug || !displayName || !emailAddress) {
            throw new CliError('VALIDATION_ERROR', 'user admin-create requires --user, --display-name and --email');
        }
        if (notifyRaw !== undefined && notifyRaw !== 'true' && notifyRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'user admin-create requires --notify to be true|false');
        }
        if (addToDefaultGroupRaw !== undefined && addToDefaultGroupRaw !== 'true' && addToDefaultGroupRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'user admin-create requires --add-to-default-group to be true|false');
        }
        return service.adminCreate({
            userSlug,
            displayName,
            emailAddress,
            password,
            notify: notifyRaw === undefined ? undefined : notifyRaw === 'true',
            addToDefaultGroup: addToDefaultGroupRaw === undefined ? undefined : addToDefaultGroupRaw === 'true',
        });
    }
    if (action === 'admin-update') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-update', ['--user', '--display-name', '--email']);
        const userSlug = parseOption(argv, '--user');
        const displayName = parseOption(argv, '--display-name');
        const email = parseOption(argv, '--email');
        if (!userSlug) {
            throw new CliError('VALIDATION_ERROR', 'user admin-update requires --user');
        }
        if (displayName === undefined && email === undefined) {
            throw new CliError('VALIDATION_ERROR', 'user admin-update requires at least one of --display-name or --email');
        }
        return service.adminUpdate({ userSlug, displayName, email });
    }
    if (action === 'admin-delete') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-delete', ['--user']);
        const userSlug = parseOption(argv, '--user');
        if (!userSlug) {
            throw new CliError('VALIDATION_ERROR', 'user admin-delete requires --user');
        }
        return service.adminDelete({ userSlug });
    }
    if (action === 'admin-add-group' || action === 'admin-remove-group') {
        assertNoUnsupportedOptions(argv, 'user', action, ['--user', '--group']);
        const userSlug = parseOption(argv, '--user');
        const groupName = parseOption(argv, '--group');
        if (!userSlug || !groupName) {
            throw new CliError('VALIDATION_ERROR', `user ${action} requires --user and --group`);
        }
        return action === 'admin-add-group'
            ? service.adminAddGroup({ userSlug, groupName })
            : service.adminRemoveGroup({ userSlug, groupName });
    }
    if (action === 'admin-add-groups') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-add-groups', ['--name', '--groups']);
        const name = parseOption(argv, '--name');
        const groupsRaw = parseOption(argv, '--groups');
        if (!name || !groupsRaw) {
            throw new CliError('VALIDATION_ERROR', 'user admin-add-groups requires --name and --groups');
        }
        const groups = groupsRaw.split(',').map((g) => g.trim()).filter(Boolean);
        return service.adminAddGroups({ name, groups });
    }
    if (action === 'admin-clear-captcha') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-clear-captcha', ['--name']);
        const name = parseOption(argv, '--name');
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'user admin-clear-captcha requires --name');
        }
        return service.adminClearCaptcha({ name });
    }
    if (action === 'admin-set-credentials') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-set-credentials', ['--name', '--password', '--password-confirm']);
        const name = parseOption(argv, '--name');
        const password = parseOption(argv, '--password');
        const passwordConfirm = parseOption(argv, '--password-confirm');
        if (!name || !password || !passwordConfirm) {
            throw new CliError('VALIDATION_ERROR', 'user admin-set-credentials requires --name, --password and --password-confirm');
        }
        return service.adminSetCredentials({ name, password, passwordConfirm });
    }
    if (action === 'admin-erasure-get') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-erasure-get', ['--name']);
        const name = parseOption(argv, '--name');
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'user admin-erasure-get requires --name');
        }
        return service.adminErasureGet({ name });
    }
    if (action === 'admin-erasure-create') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-erasure-create', ['--name']);
        const name = parseOption(argv, '--name');
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'user admin-erasure-create requires --name');
        }
        return service.adminErasureCreate({ name });
    }
    if (action === 'admin-more-members') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-more-members', ['--context']);
        const context = parseOption(argv, '--context');
        if (!context) {
            throw new CliError('VALIDATION_ERROR', 'user admin-more-members requires --context');
        }
        return service.adminMoreMembers({ context });
    }
    if (action === 'admin-more-non-members') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-more-non-members', ['--context']);
        const context = parseOption(argv, '--context');
        if (!context) {
            throw new CliError('VALIDATION_ERROR', 'user admin-more-non-members requires --context');
        }
        return service.adminMoreNonMembers({ context });
    }
    if (action === 'admin-rename') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-rename', ['--name', '--new-name']);
        const name = parseOption(argv, '--name');
        const newName = parseOption(argv, '--new-name');
        if (!name || !newName) {
            throw new CliError('VALIDATION_ERROR', 'user admin-rename requires --name and --new-name');
        }
        return service.adminRename({ name, newName });
    }
    if (action === 'admin-directories') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-directories', []);
        return service.adminDirectories();
    }
    if (action === 'update') {
        assertNoUnsupportedOptions(argv, 'user', 'update', ['--data']);
        const dataRaw = parseOption(argv, '--data');
        if (!dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'user update requires --data');
        }
        let data;
        try {
            data = JSON.parse(dataRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'user update requires --data to be valid JSON');
        }
        return service.update({ data });
    }
    if (action === 'set-credentials') {
        assertNoUnsupportedOptions(argv, 'user', 'set-credentials', ['--data']);
        const dataRaw = parseOption(argv, '--data');
        if (!dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'user set-credentials requires --data');
        }
        let data;
        try {
            data = JSON.parse(dataRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'user set-credentials requires --data to be valid JSON');
        }
        return service.setCredentials({ data });
    }
    if (action === 'avatar-update') {
        assertNoUnsupportedOptions(argv, 'user', 'avatar-update', ['--user']);
        const userSlug = parseOption(argv, '--user');
        if (!userSlug) {
            throw new CliError('VALIDATION_ERROR', 'user avatar-update requires --user');
        }
        return service.avatarUpdate({ userSlug });
    }
    if (action === 'avatar-delete') {
        assertNoUnsupportedOptions(argv, 'user', 'avatar-delete', ['--user']);
        const userSlug = parseOption(argv, '--user');
        if (!userSlug) {
            throw new CliError('VALIDATION_ERROR', 'user avatar-delete requires --user');
        }
        return service.avatarDelete({ userSlug });
    }
    if (action === 'settings-get') {
        assertNoUnsupportedOptions(argv, 'user', 'settings-get', ['--user']);
        const userSlug = parseOption(argv, '--user');
        if (!userSlug) {
            throw new CliError('VALIDATION_ERROR', 'user settings-get requires --user');
        }
        return service.settingsGet({ userSlug });
    }
    if (action === 'settings-update') {
        assertNoUnsupportedOptions(argv, 'user', 'settings-update', ['--user', '--data']);
        const userSlug = parseOption(argv, '--user');
        const dataRaw = parseOption(argv, '--data');
        if (!userSlug) {
            throw new CliError('VALIDATION_ERROR', 'user settings-update requires --user');
        }
        if (!dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'user settings-update requires --data');
        }
        let data;
        try {
            data = JSON.parse(dataRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'user settings-update requires --data to be valid JSON');
        }
        return service.settingsUpdate({ userSlug, data });
    }
    if (action === 'admin-add-group-deprecated') {
        assertNoUnsupportedOptions(argv, 'user', 'admin-add-group-deprecated', ['--name', '--group']);
        const name = parseOption(argv, '--name');
        const group = parseOption(argv, '--group');
        if (!name || !group) {
            throw new CliError('VALIDATION_ERROR', 'user admin-add-group-deprecated requires --name and --group');
        }
        return service.adminAddGroupDeprecated({ name, group });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported user action: ${action}`);
}
