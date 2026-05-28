import { parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createPermissionService } from '../services/permission-service.js';
export const SUPPORTED_PERM_ACTIONS = ['global-user-list', 'global-user-grant', 'global-user-revoke', 'global-group-list', 'global-group-grant', 'global-group-revoke', 'global-group-none', 'global-user-none', 'project-user-list', 'project-user-grant', 'project-user-revoke', 'project-group-list', 'project-group-grant', 'project-group-revoke', 'repo-user-list', 'repo-user-grant', 'repo-user-revoke', 'repo-group-list', 'repo-group-grant', 'repo-group-revoke', 'repo-user-none', 'repo-group-none', 'repo-delete-all', 'repo-search', 'project-user-none', 'project-group-none', 'project-search', 'project-delete-all', 'project-permission-check', 'project-permission-grant'];
const PERM_ACTION_SUMMARIES = {
    'global-user-list': 'List users with explicit global permissions',
    'global-user-grant': 'Grant a global user permission',
    'global-user-revoke': 'Revoke a global user permission',
    'global-group-list': 'List groups with explicit global permissions',
    'global-group-grant': 'Grant a global group permission',
    'global-group-revoke': 'Revoke a global group permission',
    'global-group-none': 'List groups with no global permission',
    'global-user-none': 'List users with no global permission',
    'project-user-list': 'List users with explicit project permissions',
    'project-user-grant': 'Grant a project user permission',
    'project-user-revoke': 'Revoke a project user permission',
    'project-group-list': 'List groups with explicit project permissions',
    'project-group-grant': 'Grant a project group permission',
    'project-group-revoke': 'Revoke a project group permission',
    'repo-user-list': 'List users with explicit repository permissions',
    'repo-user-grant': 'Grant a repository user permission',
    'repo-user-revoke': 'Revoke a repository user permission',
    'repo-group-list': 'List groups with explicit repository permissions',
    'repo-group-grant': 'Grant a repository group permission',
    'repo-group-revoke': 'Revoke a repository group permission',
    'repo-user-none': 'List users without repository permission',
    'repo-group-none': 'List groups without repository permission',
    'repo-delete-all': 'Revoke ALL repository permissions',
    'repo-search': 'Search repository permissions',
    'project-user-none': 'List users without project permission',
    'project-group-none': 'List groups without project permission',
    'project-search': 'Search project permissions',
    'project-delete-all': 'Revoke ALL project permissions',
    'project-permission-check': 'Check default project permission',
    'project-permission-grant': 'Grant default project permission to all',
};
const PERM_ACTION_HELP = {
    'global-user-list': [
        'bitbucket perm global-user-list',
        '',
        'Usage:',
        '  bitbucket perm global-user-list',
    ].join('\n'),
    'global-user-grant': [
        'bitbucket perm global-user-grant',
        '',
        'Usage:',
        '  bitbucket perm global-user-grant --user <slug> --permission <PERM>',
        '',
        'Required options:',
        '  --user <slug>',
        '  --permission <PERM>',
    ].join('\n'),
    'global-user-revoke': [
        'bitbucket perm global-user-revoke',
        '',
        'Usage:',
        '  bitbucket perm global-user-revoke --user <slug> --permission <PERM>',
        '',
        'Required options:',
        '  --user <slug>',
        '  --permission <PERM>',
    ].join('\n'),
    'project-user-list': [
        'bitbucket perm project-user-list',
        '',
        'Usage:',
        '  bitbucket perm project-user-list --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'global-group-list': [
        'bitbucket perm global-group-list',
        '',
        'Usage:',
        '  bitbucket perm global-group-list',
    ].join('\n'),
    'global-group-grant': [
        'bitbucket perm global-group-grant',
        '',
        'Usage:',
        '  bitbucket perm global-group-grant --group <name> --permission <PERM>',
        '',
        'Required options:',
        '  --group <name>',
        '  --permission <PERM>',
    ].join('\n'),
    'global-group-revoke': [
        'bitbucket perm global-group-revoke',
        '',
        'Usage:',
        '  bitbucket perm global-group-revoke --group <name>',
        '',
        'Required options:',
        '  --group <name>',
    ].join('\n'),
    'project-user-grant': [
        'bitbucket perm project-user-grant',
        '',
        'Usage:',
        '  bitbucket perm project-user-grant --project <KEY> --user <slug> --permission <PERM>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --user <slug>',
        '  --permission <PERM>',
    ].join('\n'),
    'project-user-revoke': [
        'bitbucket perm project-user-revoke',
        '',
        'Usage:',
        '  bitbucket perm project-user-revoke --project <KEY> --user <slug> --permission <PERM>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --user <slug>',
        '  --permission <PERM>',
    ].join('\n'),
    'repo-user-list': [
        'bitbucket perm repo-user-list',
        '',
        'Usage:',
        '  bitbucket perm repo-user-list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'project-group-list': [
        'bitbucket perm project-group-list',
        '',
        'Usage:',
        '  bitbucket perm project-group-list --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-group-grant': [
        'bitbucket perm project-group-grant',
        '',
        'Usage:',
        '  bitbucket perm project-group-grant --project <KEY> --group <name> --permission <PERM>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --group <name>',
        '  --permission <PERM>',
    ].join('\n'),
    'project-group-revoke': [
        'bitbucket perm project-group-revoke',
        '',
        'Usage:',
        '  bitbucket perm project-group-revoke --project <KEY> --group <name>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --group <name>',
    ].join('\n'),
    'repo-user-grant': [
        'bitbucket perm repo-user-grant',
        '',
        'Usage:',
        '  bitbucket perm repo-user-grant --project <KEY> --repo <slug> --user <slug> --permission <PERM>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --user <slug>',
        '  --permission <PERM>',
    ].join('\n'),
    'repo-user-revoke': [
        'bitbucket perm repo-user-revoke',
        '',
        'Usage:',
        '  bitbucket perm repo-user-revoke --project <KEY> --repo <slug> --user <slug> --permission <PERM>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --user <slug>',
        '  --permission <PERM>',
    ].join('\n'),
    'repo-group-list': [
        'bitbucket perm repo-group-list',
        '',
        'Usage:',
        '  bitbucket perm repo-group-list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'repo-group-grant': [
        'bitbucket perm repo-group-grant',
        '',
        'Usage:',
        '  bitbucket perm repo-group-grant --project <KEY> --repo <slug> --group <name> --permission <PERM>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --group <name>',
        '  --permission <PERM>',
    ].join('\n'),
    'repo-group-revoke': [
        'bitbucket perm repo-group-revoke',
        '',
        'Usage:',
        '  bitbucket perm repo-group-revoke --project <KEY> --repo <slug> --group <name>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --group <name>',
    ].join('\n'),
    'global-group-none': [
        'bitbucket perm global-group-none',
        '',
        'Usage:',
        '  bitbucket perm global-group-none [options]',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'global-user-none': [
        'bitbucket perm global-user-none',
        '',
        'Usage:',
        '  bitbucket perm global-user-none [options]',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'repo-user-none': [
        'bitbucket perm repo-user-none',
        '',
        'Usage:',
        '  bitbucket perm repo-user-none --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'repo-group-none': [
        'bitbucket perm repo-group-none',
        '',
        'Usage:',
        '  bitbucket perm repo-group-none --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'repo-delete-all': [
        'bitbucket perm repo-delete-all',
        '',
        'Usage:',
        '  bitbucket perm repo-delete-all --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'repo-search': [
        'bitbucket perm repo-search',
        '',
        'Usage:',
        '  bitbucket perm repo-search --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --filter <text>',
        '  --permission <PERM>',
    ].join('\n'),
    'project-user-none': [
        'bitbucket perm project-user-none',
        '',
        'Usage:',
        '  bitbucket perm project-user-none --project <KEY> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'project-group-none': [
        'bitbucket perm project-group-none',
        '',
        'Usage:',
        '  bitbucket perm project-group-none --project <KEY> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'project-search': [
        'bitbucket perm project-search',
        '',
        'Usage:',
        '  bitbucket perm project-search --project <KEY> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --filter <text>',
        '  --permission <PERM>',
    ].join('\n'),
    'project-delete-all': [
        'bitbucket perm project-delete-all',
        '',
        'Usage:',
        '  bitbucket perm project-delete-all --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-permission-check': [
        'bitbucket perm project-permission-check',
        '',
        'Usage:',
        '  bitbucket perm project-permission-check --project <KEY> --permission <PERM>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --permission <PERM>',
    ].join('\n'),
    'project-permission-grant': [
        'bitbucket perm project-permission-grant',
        '',
        'Usage:',
        '  bitbucket perm project-permission-grant --project <KEY> --permission <PERM>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --permission <PERM>',
    ].join('\n'),
};
export function getPermissionHelp(action) {
    if (!action) {
        return [
            'bitbucket perm',
            '',
            'Usage:',
            '  bitbucket perm <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_PERM_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(18)} ${PERM_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return PERM_ACTION_HELP[action];
}
export async function runPermissionCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'perm command requires an action');
    }
    const service = createPermissionService(client);
    if (action === 'global-user-list') {
        return service.globalUserList();
    }
    if (action === 'global-user-grant' || action === 'global-user-revoke') {
        const user = parseOption(argv, '--user');
        const permission = parseOption(argv, '--permission');
        if (!user || !permission) {
            throw new CliError('VALIDATION_ERROR', `perm ${action} requires --user and --permission`);
        }
        return action === 'global-user-grant'
            ? service.globalUserGrant({ user, permission })
            : service.globalUserRevoke({ user, permission });
    }
    if (action === 'global-group-list') {
        return service.globalGroupList();
    }
    if (action === 'global-group-grant') {
        const group = parseOption(argv, '--group');
        const permission = parseOption(argv, '--permission');
        if (!group || !permission) {
            throw new CliError('VALIDATION_ERROR', 'perm global-group-grant requires --group and --permission');
        }
        return service.globalGroupGrant({ group, permission });
    }
    if (action === 'global-group-revoke') {
        const group = parseOption(argv, '--group');
        if (!group) {
            throw new CliError('VALIDATION_ERROR', 'perm global-group-revoke requires --group');
        }
        return service.globalGroupRevoke({ group });
    }
    if (action === 'project-user-list') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'perm project-user-list requires --project');
        }
        return service.projectUserList({ projectKey });
    }
    if (action === 'project-group-list') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'perm project-group-list requires --project');
        }
        return service.projectGroupList({ projectKey });
    }
    if (action === 'project-group-grant') {
        const projectKey = parseOption(argv, '--project');
        const group = parseOption(argv, '--group');
        const permission = parseOption(argv, '--permission');
        if (!projectKey || !group || !permission) {
            throw new CliError('VALIDATION_ERROR', 'perm project-group-grant requires --project, --group and --permission');
        }
        return service.projectGroupGrant({ projectKey, group, permission });
    }
    if (action === 'project-group-revoke') {
        const projectKey = parseOption(argv, '--project');
        const group = parseOption(argv, '--group');
        if (!projectKey || !group) {
            throw new CliError('VALIDATION_ERROR', 'perm project-group-revoke requires --project and --group');
        }
        return service.projectGroupRevoke({ projectKey, group });
    }
    if (action === 'project-user-grant' || action === 'project-user-revoke') {
        const projectKey = parseOption(argv, '--project');
        const user = parseOption(argv, '--user');
        const permission = parseOption(argv, '--permission');
        if (!projectKey || !user || !permission) {
            throw new CliError('VALIDATION_ERROR', `perm ${action} requires --project, --user and --permission`);
        }
        return action === 'project-user-grant'
            ? service.projectUserGrant({ projectKey, user, permission })
            : service.projectUserRevoke({ projectKey, user, permission });
    }
    if (action === 'repo-user-list') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'perm repo-user-list requires --project and --repo');
        }
        return service.repoUserList({ projectKey, repoSlug });
    }
    if (action === 'repo-group-list') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'perm repo-group-list requires --project and --repo');
        }
        return service.repoGroupList({ projectKey, repoSlug });
    }
    if (action === 'repo-group-grant') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const group = parseOption(argv, '--group');
        const permission = parseOption(argv, '--permission');
        if (!projectKey || !repoSlug || !group || !permission) {
            throw new CliError('VALIDATION_ERROR', 'perm repo-group-grant requires --project, --repo, --group and --permission');
        }
        return service.repoGroupGrant({ projectKey, repoSlug, group, permission });
    }
    if (action === 'repo-group-revoke') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const group = parseOption(argv, '--group');
        if (!projectKey || !repoSlug || !group) {
            throw new CliError('VALIDATION_ERROR', 'perm repo-group-revoke requires --project, --repo and --group');
        }
        return service.repoGroupRevoke({ projectKey, repoSlug, group });
    }
    if (action === 'repo-user-grant' || action === 'repo-user-revoke') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const user = parseOption(argv, '--user');
        const permission = parseOption(argv, '--permission');
        if (!projectKey || !repoSlug || !user || !permission) {
            throw new CliError('VALIDATION_ERROR', `perm ${action} requires --project, --repo, --user and --permission`);
        }
        return action === 'repo-user-grant'
            ? service.repoUserGrant({ projectKey, repoSlug, user, permission })
            : service.repoUserRevoke({ projectKey, repoSlug, user, permission });
    }
    if (action === 'global-group-none') {
        const filter = parseOption(argv, '--filter');
        return service.globalGroupNone({ filter });
    }
    if (action === 'global-user-none') {
        const filter = parseOption(argv, '--filter');
        return service.globalUserNone({ filter });
    }
    if (action === 'repo-user-none') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const filter = parseOption(argv, '--filter');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'perm repo-user-none requires --project and --repo');
        }
        return service.repoUserNone({ projectKey, repoSlug, filter });
    }
    if (action === 'repo-group-none') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const filter = parseOption(argv, '--filter');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'perm repo-group-none requires --project and --repo');
        }
        return service.repoGroupNone({ projectKey, repoSlug, filter });
    }
    if (action === 'repo-delete-all') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'perm repo-delete-all requires --project and --repo');
        }
        return service.repoDeleteAll({ projectKey, repoSlug });
    }
    if (action === 'repo-search') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const filter = parseOption(argv, '--filter');
        const permission = parseOption(argv, '--permission');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'perm repo-search requires --project and --repo');
        }
        return service.repoSearch({ projectKey, repoSlug, filter, permission });
    }
    if (action === 'project-user-none') {
        const projectKey = parseOption(argv, '--project');
        const filter = parseOption(argv, '--filter');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'perm project-user-none requires --project');
        }
        return service.projectUserNone({ projectKey, filter });
    }
    if (action === 'project-group-none') {
        const projectKey = parseOption(argv, '--project');
        const filter = parseOption(argv, '--filter');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'perm project-group-none requires --project');
        }
        return service.projectGroupNone({ projectKey, filter });
    }
    if (action === 'project-search') {
        const projectKey = parseOption(argv, '--project');
        const filter = parseOption(argv, '--filter');
        const permission = parseOption(argv, '--permission');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'perm project-search requires --project');
        }
        return service.projectSearch({ projectKey, filter, permission });
    }
    if (action === 'project-delete-all') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'perm project-delete-all requires --project');
        }
        return service.projectDeleteAll({ projectKey });
    }
    if (action === 'project-permission-check') {
        const projectKey = parseOption(argv, '--project');
        const permission = parseOption(argv, '--permission');
        if (!projectKey || !permission) {
            throw new CliError('VALIDATION_ERROR', 'perm project-permission-check requires --project and --permission');
        }
        return service.projectPermissionCheck({ projectKey, permission });
    }
    if (action === 'project-permission-grant') {
        const projectKey = parseOption(argv, '--project');
        const permission = parseOption(argv, '--permission');
        if (!projectKey || !permission) {
            throw new CliError('VALIDATION_ERROR', 'perm project-permission-grant requires --project and --permission');
        }
        return service.projectPermissionGrant({ projectKey, permission });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported perm action: ${action}`);
}
