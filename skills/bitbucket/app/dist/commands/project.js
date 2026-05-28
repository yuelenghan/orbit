import { parseJsonOption, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createProjectService } from '../services/project-service.js';
export const SUPPORTED_PROJECT_ACTIONS = ['list', 'get', 'create', 'update', 'delete', 'reviewer-group-list', 'reviewer-group-create', 'reviewer-group-get', 'reviewer-group-update', 'reviewer-group-delete', 'merge-strategy-get', 'merge-strategy-set', 'auto-decline-get', 'auto-decline-set', 'auto-decline-delete', 'auto-merge-get', 'auto-merge-set', 'auto-merge-delete', 'avatar', 'avatar-update', 'hook-avatar', 'hook-scripts', 'hook-script-set', 'hook-script-remove', 'settings-restriction-get', 'settings-restriction-set', 'settings-restriction-delete', 'settings-restriction-all'];
const PROJECT_ACTION_SUMMARIES = {
    list: 'List projects',
    get: 'Get one project',
    create: 'Create a project',
    update: 'Update a project',
    delete: 'Delete a project',
    'reviewer-group-list': 'List reviewer groups for a project',
    'reviewer-group-create': 'Create a reviewer group for a project',
    'reviewer-group-get': 'Get a project reviewer group by ID',
    'reviewer-group-update': 'Update a project reviewer group by ID',
    'reviewer-group-delete': 'Delete a project reviewer group by ID',
    'merge-strategy-get': 'Get project merge strategy',
    'merge-strategy-set': 'Update project merge strategy',
    'auto-decline-get': 'Get project auto-decline settings',
    'auto-decline-set': 'Update project auto-decline settings',
    'auto-decline-delete': 'Delete project auto-decline settings',
    'auto-merge-get': 'Get project auto-merge settings',
    'auto-merge-set': 'Update project auto-merge settings',
    'auto-merge-delete': 'Delete project auto-merge settings',
    avatar: 'Get project avatar',
    'avatar-update': 'Update project avatar',
    'hook-avatar': 'Get hook avatar',
    'hook-scripts': 'List project hook scripts',
    'hook-script-set': 'Create or update a project hook script',
    'hook-script-remove': 'Remove a project hook script',
    'settings-restriction-get': 'Get project settings restriction',
    'settings-restriction-set': 'Enforce project settings restriction',
    'settings-restriction-delete': 'Stop enforcing project settings restriction',
    'settings-restriction-all': 'Get all project settings restrictions',
};
const PROJECT_ACTION_HELP = {
    list: [
        'bitbucket project list',
        '',
        'Usage:',
        '  bitbucket project list',
        '',
        'Notes:',
        '  returns all visible projects',
    ].join('\n'),
    get: [
        'bitbucket project get',
        '',
        'Usage:',
        '  bitbucket project get --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    create: [
        'bitbucket project create',
        '',
        'Usage:',
        '  bitbucket project create --key <KEY> --name <name> [--description <text>]',
        '',
        'Required options:',
        '  --key <KEY>',
        '  --name <name>',
        '',
        'Optional options:',
        '  --description <text>',
    ].join('\n'),
    update: [
        'bitbucket project update',
        '',
        'Usage:',
        '  bitbucket project update --project <KEY> [--name <name>] [--description <text>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --name <name>',
        '  --description <text>',
    ].join('\n'),
    delete: [
        'bitbucket project delete',
        '',
        'Usage:',
        '  bitbucket project delete --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'reviewer-group-list': [
        'bitbucket project reviewer-group-list',
        '',
        'Usage:',
        '  bitbucket project reviewer-group-list --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'reviewer-group-create': [
        'bitbucket project reviewer-group-create',
        '',
        'Usage:',
        '  bitbucket project reviewer-group-create --project <KEY> --name <name> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --name <name>',
        '',
        'Optional options:',
        '  --description <text>',
        '  --avatar-url <url>',
    ].join('\n'),
    'reviewer-group-get': [
        'bitbucket project reviewer-group-get',
        '',
        'Usage:',
        '  bitbucket project reviewer-group-get --project <KEY> --group-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --group-id <ID>',
    ].join('\n'),
    'reviewer-group-update': [
        'bitbucket project reviewer-group-update',
        '',
        'Usage:',
        '  bitbucket project reviewer-group-update --project <KEY> --group-id <ID> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --group-id <ID>',
        '',
        'Optional options:',
        '  --name <name>',
        '  --description <text>',
        '  --avatar-url <url>',
    ].join('\n'),
    'reviewer-group-delete': [
        'bitbucket project reviewer-group-delete',
        '',
        'Usage:',
        '  bitbucket project reviewer-group-delete --project <KEY> --group-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --group-id <ID>',
    ].join('\n'),
    'merge-strategy-get': [
        'bitbucket project merge-strategy-get',
        '',
        'Usage:',
        '  bitbucket project merge-strategy-get --project <KEY> --scm-id <scmId>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --scm-id <scmId>',
    ].join('\n'),
    'merge-strategy-set': [
        'bitbucket project merge-strategy-set',
        '',
        'Usage:',
        "  bitbucket project merge-strategy-set --project <KEY> --scm-id <scmId> --data '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --scm-id <scmId>',
        "  --data '<json>'",
    ].join('\n'),
    'auto-decline-get': [
        'bitbucket project auto-decline-get',
        '',
        'Usage:',
        '  bitbucket project auto-decline-get --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'auto-decline-set': [
        'bitbucket project auto-decline-set',
        '',
        'Usage:',
        '  bitbucket project auto-decline-set --project <KEY> --enabled <true|false> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --enabled <true|false>',
        '',
        'Optional options:',
        '  --inactivity-weeks <N>',
    ].join('\n'),
    'auto-decline-delete': [
        'bitbucket project auto-decline-delete',
        '',
        'Usage:',
        '  bitbucket project auto-decline-delete --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'auto-merge-get': [
        'bitbucket project auto-merge-get',
        '',
        'Usage:',
        '  bitbucket project auto-merge-get --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'auto-merge-set': [
        'bitbucket project auto-merge-set',
        '',
        'Usage:',
        '  bitbucket project auto-merge-set --project <KEY> --enabled <true|false>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --enabled <true|false>',
    ].join('\n'),
    'auto-merge-delete': [
        'bitbucket project auto-merge-delete',
        '',
        'Usage:',
        '  bitbucket project auto-merge-delete --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    avatar: [
        'bitbucket project avatar',
        '',
        'Usage:',
        '  bitbucket project avatar --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'avatar-update': [
        'bitbucket project avatar-update',
        '',
        'Usage:',
        "  bitbucket project avatar-update --project <KEY> --data '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        "  --data '<json>'",
    ].join('\n'),
    'hook-avatar': [
        'bitbucket project hook-avatar',
        '',
        'Usage:',
        '  bitbucket project hook-avatar --hook-key <KEY>',
        '',
        'Required options:',
        '  --hook-key <KEY>',
    ].join('\n'),
    'hook-scripts': [
        'bitbucket project hook-scripts',
        '',
        'Usage:',
        '  bitbucket project hook-scripts --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'hook-script-set': [
        'bitbucket project hook-script-set',
        '',
        'Usage:',
        "  bitbucket project hook-script-set --project <KEY> --script-id <ID> --data '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --script-id <ID>',
        "  --data '<json>'",
    ].join('\n'),
    'hook-script-remove': [
        'bitbucket project hook-script-remove',
        '',
        'Usage:',
        '  bitbucket project hook-script-remove --project <KEY> --script-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --script-id <ID>',
    ].join('\n'),
    'settings-restriction-get': [
        'bitbucket project settings-restriction-get',
        '',
        'Usage:',
        '  bitbucket project settings-restriction-get --project <KEY> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --feature <feature>',
    ].join('\n'),
    'settings-restriction-set': [
        'bitbucket project settings-restriction-set',
        '',
        'Usage:',
        "  bitbucket project settings-restriction-set --project <KEY> --data '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        "  --data '<json>'",
    ].join('\n'),
    'settings-restriction-delete': [
        'bitbucket project settings-restriction-delete',
        '',
        'Usage:',
        "  bitbucket project settings-restriction-delete --project <KEY> --data '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        "  --data '<json>'",
    ].join('\n'),
    'settings-restriction-all': [
        'bitbucket project settings-restriction-all',
        '',
        'Usage:',
        '  bitbucket project settings-restriction-all --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
};
export function getProjectHelp(action) {
    if (!action) {
        return [
            'bitbucket project',
            '',
            'Usage:',
            '  bitbucket project <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_PROJECT_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(24)} ${PROJECT_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return PROJECT_ACTION_HELP[action];
}
export async function runProjectCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'project command requires an action');
    }
    const service = createProjectService(client);
    if (action === 'list') {
        return service.list();
    }
    if (action === 'get') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project get requires --project');
        }
        return service.get({ projectKey });
    }
    if (action === 'create') {
        const key = parseOption(argv, '--key');
        const name = parseOption(argv, '--name');
        const description = parseOption(argv, '--description');
        if (!key || !name) {
            throw new CliError('VALIDATION_ERROR', 'project create requires --key and --name');
        }
        return service.create({ key, name, description });
    }
    if (action === 'update') {
        const projectKey = parseOption(argv, '--project');
        const name = parseOption(argv, '--name');
        const description = parseOption(argv, '--description');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project update requires --project');
        }
        if (name === undefined && description === undefined) {
            throw new CliError('VALIDATION_ERROR', 'project update requires at least one mutable field (--name or --description)');
        }
        return service.update({ projectKey, name, description });
    }
    if (action === 'delete') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project delete requires --project');
        }
        return service.delete({ projectKey });
    }
    if (action === 'reviewer-group-list') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project reviewer-group-list requires --project');
        }
        return service.reviewerGroupList({ projectKey });
    }
    if (action === 'reviewer-group-create') {
        const projectKey = parseOption(argv, '--project');
        const name = parseOption(argv, '--name');
        const description = parseOption(argv, '--description');
        const avatarUrl = parseOption(argv, '--avatar-url');
        if (!projectKey || !name) {
            throw new CliError('VALIDATION_ERROR', 'project reviewer-group-create requires --project and --name');
        }
        return service.reviewerGroupCreate({ projectKey, name, description, avatarUrl });
    }
    if (action === 'reviewer-group-get') {
        const projectKey = parseOption(argv, '--project');
        const groupId = parseOption(argv, '--group-id');
        if (!projectKey || !groupId) {
            throw new CliError('VALIDATION_ERROR', 'project reviewer-group-get requires --project and --group-id');
        }
        return service.reviewerGroupGet({ projectKey, groupId });
    }
    if (action === 'reviewer-group-update') {
        const projectKey = parseOption(argv, '--project');
        const groupId = parseOption(argv, '--group-id');
        const name = parseOption(argv, '--name');
        const description = parseOption(argv, '--description');
        const avatarUrl = parseOption(argv, '--avatar-url');
        if (!projectKey || !groupId) {
            throw new CliError('VALIDATION_ERROR', 'project reviewer-group-update requires --project and --group-id');
        }
        return service.reviewerGroupUpdate({ projectKey, groupId, name, description, avatarUrl });
    }
    if (action === 'reviewer-group-delete') {
        const projectKey = parseOption(argv, '--project');
        const groupId = parseOption(argv, '--group-id');
        if (!projectKey || !groupId) {
            throw new CliError('VALIDATION_ERROR', 'project reviewer-group-delete requires --project and --group-id');
        }
        return service.reviewerGroupDelete({ projectKey, groupId });
    }
    if (action === 'merge-strategy-get') {
        const projectKey = parseOption(argv, '--project');
        const scmId = parseOption(argv, '--scm-id');
        if (!projectKey || !scmId) {
            throw new CliError('VALIDATION_ERROR', 'project merge-strategy-get requires --project and --scm-id');
        }
        return service.mergeStrategyGet({ projectKey, scmId });
    }
    if (action === 'merge-strategy-set') {
        const projectKey = parseOption(argv, '--project');
        const scmId = parseOption(argv, '--scm-id');
        const data = parseJsonOption(argv, '--data', 'project', 'merge-strategy-set');
        if (!projectKey || !scmId || data === undefined) {
            throw new CliError('VALIDATION_ERROR', 'project merge-strategy-set requires --project, --scm-id and --data');
        }
        return service.mergeStrategySet({ projectKey, scmId, data });
    }
    if (action === 'auto-decline-get') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project auto-decline-get requires --project');
        }
        return service.autoDeclineGet({ projectKey });
    }
    if (action === 'auto-decline-set') {
        const projectKey = parseOption(argv, '--project');
        const enabledRaw = parseOption(argv, '--enabled');
        const inactivityWeeksRaw = parseOption(argv, '--inactivity-weeks');
        if (!projectKey || enabledRaw === undefined) {
            throw new CliError('VALIDATION_ERROR', 'project auto-decline-set requires --project and --enabled');
        }
        if (enabledRaw !== 'true' && enabledRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'project auto-decline-set requires --enabled to be true|false');
        }
        const inactivityWeeks = (() => {
            if (inactivityWeeksRaw === undefined)
                return undefined;
            if (!/^\d+$/.test(inactivityWeeksRaw)) {
                throw new CliError('VALIDATION_ERROR', 'project auto-decline-set requires --inactivity-weeks to be a non-negative integer');
            }
            return Number.parseInt(inactivityWeeksRaw, 10);
        })();
        return service.autoDeclineSet({ projectKey, enabled: enabledRaw === 'true', inactivityWeeks });
    }
    if (action === 'auto-decline-delete') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project auto-decline-delete requires --project');
        }
        return service.autoDeclineDelete({ projectKey });
    }
    if (action === 'auto-merge-get') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project auto-merge-get requires --project');
        }
        return service.autoMergeGet({ projectKey });
    }
    if (action === 'auto-merge-set') {
        const projectKey = parseOption(argv, '--project');
        const enabledRaw = parseOption(argv, '--enabled');
        if (!projectKey || enabledRaw === undefined) {
            throw new CliError('VALIDATION_ERROR', 'project auto-merge-set requires --project and --enabled');
        }
        if (enabledRaw !== 'true' && enabledRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'project auto-merge-set requires --enabled to be true|false');
        }
        return service.autoMergeSet({ projectKey, enabled: enabledRaw === 'true' });
    }
    if (action === 'auto-merge-delete') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project auto-merge-delete requires --project');
        }
        return service.autoMergeDelete({ projectKey });
    }
    if (action === 'avatar') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project avatar requires --project');
        }
        return service.avatar({ projectKey });
    }
    if (action === 'avatar-update') {
        const projectKey = parseOption(argv, '--project');
        const data = parseJsonOption(argv, '--data', 'project', 'avatar-update');
        if (!projectKey || data === undefined) {
            throw new CliError('VALIDATION_ERROR', 'project avatar-update requires --project and --data');
        }
        return service.avatarUpdate({ projectKey, data });
    }
    if (action === 'hook-avatar') {
        const hookKey = parseOption(argv, '--hook-key');
        if (!hookKey) {
            throw new CliError('VALIDATION_ERROR', 'project hook-avatar requires --hook-key');
        }
        return service.hookAvatar({ hookKey });
    }
    if (action === 'hook-scripts') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project hook-scripts requires --project');
        }
        return service.hookScripts({ projectKey });
    }
    if (action === 'hook-script-set') {
        const projectKey = parseOption(argv, '--project');
        const scriptId = parseOption(argv, '--script-id');
        const data = parseJsonOption(argv, '--data', 'project', 'hook-script-set');
        if (!projectKey || !scriptId || data === undefined) {
            throw new CliError('VALIDATION_ERROR', 'project hook-script-set requires --project, --script-id and --data');
        }
        return service.hookScriptSet({ projectKey, scriptId, data });
    }
    if (action === 'hook-script-remove') {
        const projectKey = parseOption(argv, '--project');
        const scriptId = parseOption(argv, '--script-id');
        if (!projectKey || !scriptId) {
            throw new CliError('VALIDATION_ERROR', 'project hook-script-remove requires --project and --script-id');
        }
        return service.hookScriptRemove({ projectKey, scriptId });
    }
    if (action === 'settings-restriction-get') {
        const projectKey = parseOption(argv, '--project');
        const feature = parseOption(argv, '--feature');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project settings-restriction-get requires --project');
        }
        return service.settingsRestrictionGet({ projectKey, feature });
    }
    if (action === 'settings-restriction-set') {
        const projectKey = parseOption(argv, '--project');
        const data = parseJsonOption(argv, '--data', 'project', 'settings-restriction-set');
        if (!projectKey || data === undefined) {
            throw new CliError('VALIDATION_ERROR', 'project settings-restriction-set requires --project and --data');
        }
        return service.settingsRestrictionSet({ projectKey, data });
    }
    if (action === 'settings-restriction-delete') {
        const projectKey = parseOption(argv, '--project');
        const data = parseJsonOption(argv, '--data', 'project', 'settings-restriction-delete');
        if (!projectKey || data === undefined) {
            throw new CliError('VALIDATION_ERROR', 'project settings-restriction-delete requires --project and --data');
        }
        return service.settingsRestrictionDelete({ projectKey, data });
    }
    if (action === 'settings-restriction-all') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'project settings-restriction-all requires --project');
        }
        return service.settingsRestrictionAll({ projectKey });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported project action: ${action}`);
}
