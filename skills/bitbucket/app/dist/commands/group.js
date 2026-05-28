import { assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createGroupService } from '../services/group-service.js';
export const SUPPORTED_GROUP_ACTIONS = ['list', 'members', 'admin-list', 'admin-create', 'admin-delete', 'admin-add-user', 'admin-remove-user', 'admin-add-users', 'more-non-members', 'admin-add-user-deprecated', 'admin-remove-user-deprecated'];
const GROUP_ACTION_SUMMARIES = {
    list: 'List groups',
    members: 'List members in a group',
    'admin-list': 'List admin groups',
    'admin-create': 'Create an admin group',
    'admin-delete': 'Delete an admin group',
    'admin-add-user': 'Add a user to an admin group',
    'admin-remove-user': 'Remove a user from an admin group',
    'admin-add-users': 'Add multiple users to a group',
    'more-non-members': 'Get users NOT in a group',
    'admin-add-user-deprecated': 'Add a user to a group (deprecated)',
    'admin-remove-user-deprecated': 'Remove a user from a group (deprecated)',
};
const GROUP_ACTION_HELP = {
    list: [
        'bitbucket group list',
        '',
        'Usage:',
        '  bitbucket group list [options]',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    members: [
        'bitbucket group members',
        '',
        'Usage:',
        '  bitbucket group members --group <name> [options]',
        '',
        'Required options:',
        '  --group <name>',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'admin-list': [
        'bitbucket group admin-list',
        '',
        'Usage:',
        '  bitbucket group admin-list [options]',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'admin-create': [
        'bitbucket group admin-create',
        '',
        'Usage:',
        '  bitbucket group admin-create --group <name>',
        '',
        'Required options:',
        '  --group <name>',
    ].join('\n'),
    'admin-delete': [
        'bitbucket group admin-delete',
        '',
        'Usage:',
        '  bitbucket group admin-delete --group <name>',
        '',
        'Required options:',
        '  --group <name>',
    ].join('\n'),
    'admin-add-user': [
        'bitbucket group admin-add-user',
        '',
        'Usage:',
        '  bitbucket group admin-add-user --group <name> --user <slug>',
        '',
        'Required options:',
        '  --group <name>',
        '  --user <slug>',
    ].join('\n'),
    'admin-remove-user': [
        'bitbucket group admin-remove-user',
        '',
        'Usage:',
        '  bitbucket group admin-remove-user --group <name> --user <slug>',
        '',
        'Required options:',
        '  --group <name>',
        '  --user <slug>',
    ].join('\n'),
    'admin-add-users': [
        'bitbucket group admin-add-users',
        '',
        'Usage:',
        '  bitbucket group admin-add-users --group <name> --users <u1,u2,...>',
        '',
        'Required options:',
        '  --group <name>',
        '  --users <u1,u2,...>',
    ].join('\n'),
    'more-non-members': [
        'bitbucket group more-non-members',
        '',
        'Usage:',
        '  bitbucket group more-non-members --context <name> [options]',
        '',
        'Required options:',
        '  --context <name>',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'admin-add-user-deprecated': [
        'bitbucket group admin-add-user-deprecated',
        '',
        'Usage:',
        '  bitbucket group admin-add-user-deprecated --group <name> --user <slug>',
        '',
        'Required options:',
        '  --group <name>',
        '  --user <slug>',
    ].join('\n'),
    'admin-remove-user-deprecated': [
        'bitbucket group admin-remove-user-deprecated',
        '',
        'Usage:',
        '  bitbucket group admin-remove-user-deprecated --group <name> --user <slug>',
        '',
        'Required options:',
        '  --group <name>',
        '  --user <slug>',
    ].join('\n'),
};
export function getGroupHelp(action) {
    if (!action) {
        return [
            'bitbucket group',
            '',
            'Usage:',
            '  bitbucket group <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_GROUP_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(8)} ${GROUP_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return GROUP_ACTION_HELP[action];
}
export async function runGroupCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'group command requires an action');
    }
    const service = createGroupService(client);
    if (action === 'list') {
        assertNoUnsupportedOptions(argv, 'group', 'list', ['--filter']);
        const filterOptionIndex = argv.findIndex((token) => token === '--filter');
        const filter = parseOption(argv, '--filter');
        if (filterOptionIndex !== -1 && !filter) {
            throw new CliError('VALIDATION_ERROR', 'group list requires --filter to be non-empty');
        }
        return service.list({ filter });
    }
    if (action === 'members') {
        assertNoUnsupportedOptions(argv, 'group', 'members', ['--group', '--filter']);
        const groupName = parseOption(argv, '--group');
        const filterOptionIndex = argv.findIndex((token) => token === '--filter');
        const filter = parseOption(argv, '--filter');
        if (!groupName) {
            throw new CliError('VALIDATION_ERROR', 'group members requires --group');
        }
        if (filterOptionIndex !== -1 && !filter) {
            throw new CliError('VALIDATION_ERROR', 'group members requires --filter to be non-empty');
        }
        return service.members({ groupName, filter });
    }
    if (action === 'admin-list') {
        assertNoUnsupportedOptions(argv, 'group', 'admin-list', ['--filter']);
        const filterOptionIndex = argv.findIndex((token) => token === '--filter');
        const filter = parseOption(argv, '--filter');
        if (filterOptionIndex !== -1 && !filter) {
            throw new CliError('VALIDATION_ERROR', 'group admin-list requires --filter to be non-empty');
        }
        return service.adminList({ filter });
    }
    if (action === 'admin-create') {
        assertNoUnsupportedOptions(argv, 'group', 'admin-create', ['--group']);
        const groupName = parseOption(argv, '--group');
        if (!groupName) {
            throw new CliError('VALIDATION_ERROR', 'group admin-create requires --group');
        }
        return service.adminCreate({ groupName });
    }
    if (action === 'admin-delete') {
        assertNoUnsupportedOptions(argv, 'group', 'admin-delete', ['--group']);
        const groupName = parseOption(argv, '--group');
        if (!groupName) {
            throw new CliError('VALIDATION_ERROR', 'group admin-delete requires --group');
        }
        return service.adminDelete({ groupName });
    }
    if (action === 'admin-add-user' || action === 'admin-remove-user') {
        assertNoUnsupportedOptions(argv, 'group', action, ['--group', '--user']);
        const groupName = parseOption(argv, '--group');
        const userSlug = parseOption(argv, '--user');
        if (!groupName || !userSlug) {
            throw new CliError('VALIDATION_ERROR', `group ${action} requires --group and --user`);
        }
        return action === 'admin-add-user'
            ? service.adminAddUser({ groupName, userSlug })
            : service.adminRemoveUser({ groupName, userSlug });
    }
    if (action === 'admin-add-users') {
        assertNoUnsupportedOptions(argv, 'group', 'admin-add-users', ['--group', '--users']);
        const group = parseOption(argv, '--group');
        const usersRaw = parseOption(argv, '--users');
        if (!group || !usersRaw) {
            throw new CliError('VALIDATION_ERROR', 'group admin-add-users requires --group and --users');
        }
        const users = usersRaw.split(',').map((u) => u.trim()).filter(Boolean);
        return service.adminAddUsers({ group, users });
    }
    if (action === 'more-non-members') {
        assertNoUnsupportedOptions(argv, 'group', 'more-non-members', ['--context', '--filter']);
        const context = parseOption(argv, '--context');
        const filter = parseOption(argv, '--filter');
        if (!context) {
            throw new CliError('VALIDATION_ERROR', 'group more-non-members requires --context');
        }
        return service.moreNonMembers({ context, filter });
    }
    if (action === 'admin-add-user-deprecated' || action === 'admin-remove-user-deprecated') {
        assertNoUnsupportedOptions(argv, 'group', action, ['--group', '--user']);
        const group = parseOption(argv, '--group');
        const user = parseOption(argv, '--user');
        if (!group || !user) {
            throw new CliError('VALIDATION_ERROR', `group ${action} requires --group and --user`);
        }
        return action === 'admin-add-user-deprecated'
            ? service.adminAddUserDeprecated({ group, user })
            : service.adminRemoveUserDeprecated({ group, user });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported group action: ${action}`);
}
