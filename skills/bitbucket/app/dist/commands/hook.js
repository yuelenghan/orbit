import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createHookService } from '../services/hook-service.js';
import { createHookScriptService } from '../services/hook-script-service.js';
export const SUPPORTED_HOOK_ACTIONS = ['list', 'get', 'enable', 'disable', 'script-create', 'project-list', 'project-enable', 'project-disable', 'script-get', 'script-update', 'script-delete', 'script-content', 'repo-get', 'repo-delete', 'repo-settings-get', 'repo-settings-update', 'project-get', 'project-settings-get', 'project-settings-update'];
const HOOK_ACTION_SUMMARIES = {
    list: 'List repository hooks',
    get: 'Get one repository hook',
    enable: 'Enable one repository hook',
    disable: 'Disable one repository hook',
    'script-create': 'Create a hook script',
    'project-list': 'List project hooks',
    'project-enable': 'Enable a project hook',
    'project-disable': 'Disable a project hook',
    'script-get': 'Get a hook script',
    'script-update': 'Update a hook script',
    'script-delete': 'Delete a hook script',
    'script-content': 'Get hook script content',
    'repo-get': 'Get repo hook details',
    'repo-delete': 'Delete repo hook',
    'repo-settings-get': 'Get repo hook settings',
    'repo-settings-update': 'Update repo hook settings',
    'project-get': 'Get project hook details',
    'project-settings-get': 'Get project hook settings',
    'project-settings-update': 'Update project hook settings',
};
const HOOK_ACTION_HELP = {
    list: [
        'bitbucket hook list',
        '',
        'Usage:',
        '  bitbucket hook list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    get: [
        'bitbucket hook get',
        '',
        'Usage:',
        '  bitbucket hook get --project <KEY> --repo <slug> --key <HOOK_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <HOOK_KEY>',
    ].join('\n'),
    enable: [
        'bitbucket hook enable',
        '',
        'Usage:',
        '  bitbucket hook enable --project <KEY> --repo <slug> --key <HOOK_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <HOOK_KEY>',
    ].join('\n'),
    disable: [
        'bitbucket hook disable',
        '',
        'Usage:',
        '  bitbucket hook disable --project <KEY> --repo <slug> --key <HOOK_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <HOOK_KEY>',
    ].join('\n'),
    'script-create': [
        'bitbucket hook script-create',
        '',
        'Usage:',
        '  bitbucket hook script-create --name <name> --type <PRE|POST> --content <text> [--description <text>]',
        '',
        'Required options:',
        '  --name <name>',
        '  --type <PRE|POST>',
        '  --content <text>',
        '',
        'Optional options:',
        '  --description <text>',
    ].join('\n'),
    'project-list': [
        'bitbucket hook project-list',
        '',
        'Usage:',
        '  bitbucket hook project-list --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-enable': [
        'bitbucket hook project-enable',
        '',
        'Usage:',
        '  bitbucket hook project-enable --project <KEY> --key <HOOK_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --key <HOOK_KEY>',
    ].join('\n'),
    'project-disable': [
        'bitbucket hook project-disable',
        '',
        'Usage:',
        '  bitbucket hook project-disable --project <KEY> --key <HOOK_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --key <HOOK_KEY>',
    ].join('\n'),
    'script-get': [
        'bitbucket hook script-get',
        '',
        'Usage:',
        '  bitbucket hook script-get --script-id <ID>',
        '',
        'Required options:',
        '  --script-id <ID>',
    ].join('\n'),
    'script-update': [
        'bitbucket hook script-update',
        '',
        'Usage:',
        '  bitbucket hook script-update --script-id <ID> --name <name> --content <text> [options]',
        '',
        'Required options:',
        '  --script-id <ID>',
        '  --name <name>',
        '  --content <text>',
        '',
        'Optional options:',
        '  --description <text>',
        '  --type <PRE|POST>',
    ].join('\n'),
    'script-delete': [
        'bitbucket hook script-delete',
        '',
        'Usage:',
        '  bitbucket hook script-delete --script-id <ID>',
        '',
        'Required options:',
        '  --script-id <ID>',
    ].join('\n'),
    'script-content': [
        'bitbucket hook script-content',
        '',
        'Usage:',
        '  bitbucket hook script-content --script-id <ID>',
        '',
        'Required options:',
        '  --script-id <ID>',
    ].join('\n'),
    'repo-get': [
        'bitbucket hook repo-get',
        '',
        'Usage:',
        '  bitbucket hook repo-get --project <KEY> --repo <slug> --key <HOOK_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <HOOK_KEY>',
    ].join('\n'),
    'repo-delete': [
        'bitbucket hook repo-delete',
        '',
        'Usage:',
        '  bitbucket hook repo-delete --project <KEY> --repo <slug> --key <HOOK_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <HOOK_KEY>',
    ].join('\n'),
    'repo-settings-get': [
        'bitbucket hook repo-settings-get',
        '',
        'Usage:',
        '  bitbucket hook repo-settings-get --project <KEY> --repo <slug> --key <HOOK_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <HOOK_KEY>',
    ].join('\n'),
    'repo-settings-update': [
        'bitbucket hook repo-settings-update',
        '',
        'Usage:',
        "  bitbucket hook repo-settings-update --project <KEY> --repo <slug> --key <HOOK_KEY> --data '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <HOOK_KEY>',
        "  --data '<json>'",
    ].join('\n'),
    'project-get': [
        'bitbucket hook project-get',
        '',
        'Usage:',
        '  bitbucket hook project-get --project <KEY> --key <HOOK_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --key <HOOK_KEY>',
    ].join('\n'),
    'project-settings-get': [
        'bitbucket hook project-settings-get',
        '',
        'Usage:',
        '  bitbucket hook project-settings-get --project <KEY> --key <HOOK_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --key <HOOK_KEY>',
    ].join('\n'),
    'project-settings-update': [
        'bitbucket hook project-settings-update',
        '',
        'Usage:',
        "  bitbucket hook project-settings-update --project <KEY> --key <HOOK_KEY> --data '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --key <HOOK_KEY>',
        "  --data '<json>'",
    ].join('\n'),
};
export function getHookHelp(action) {
    if (!action) {
        return [
            'bitbucket hook',
            '',
            'Usage:',
            '  bitbucket hook <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_HOOK_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(6)} ${HOOK_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return HOOK_ACTION_HELP[action];
}
export async function runHookCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'hook command requires an action');
    }
    const service = createHookService(client);
    const hookScriptService = createHookScriptService(client);
    if (action === 'list') {
        assertNoUnsupportedOptions(argv, 'hook', 'list', ['--project', '--repo']);
        assertNoStrayArgs(argv, 'hook', 'list', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'hook list requires --project and --repo');
        }
        return service.list({ projectKey, repoSlug });
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'hook', 'get', ['--project', '--repo', '--key']);
        assertNoStrayArgs(argv, 'hook', 'get', ['--project', '--repo', '--key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const hookKey = parseOption(argv, '--key');
        if (!projectKey || !repoSlug || !hookKey) {
            throw new CliError('VALIDATION_ERROR', 'hook get requires --project, --repo and --key');
        }
        return service.get({ projectKey, repoSlug, hookKey });
    }
    if (action === 'enable' || action === 'disable') {
        assertNoUnsupportedOptions(argv, 'hook', action, ['--project', '--repo', '--key']);
        assertNoStrayArgs(argv, 'hook', action, ['--project', '--repo', '--key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const hookKey = parseOption(argv, '--key');
        if (!projectKey || !repoSlug || !hookKey) {
            throw new CliError('VALIDATION_ERROR', `hook ${action} requires --project, --repo and --key`);
        }
        return action === 'enable'
            ? service.enable({ projectKey, repoSlug, hookKey })
            : service.disable({ projectKey, repoSlug, hookKey });
    }
    if (action === 'script-create') {
        assertNoUnsupportedOptions(argv, 'hook', 'script-create', ['--name', '--description', '--type', '--content']);
        assertNoStrayArgs(argv, 'hook', 'script-create', ['--name', '--description', '--type', '--content']);
        const name = parseOption(argv, '--name');
        const description = parseOption(argv, '--description');
        const type = parseOption(argv, '--type');
        const content = parseOption(argv, '--content');
        if (!name || !type || !content) {
            throw new CliError('VALIDATION_ERROR', 'hook script-create requires --name, --type and --content');
        }
        if (type !== 'PRE' && type !== 'POST') {
            throw new CliError('VALIDATION_ERROR', 'hook script-create requires --type to be PRE|POST');
        }
        return hookScriptService.create({ name, description, type, content });
    }
    if (action === 'project-list') {
        assertNoUnsupportedOptions(argv, 'hook', 'project-list', ['--project']);
        assertNoStrayArgs(argv, 'hook', 'project-list', ['--project']);
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'hook project-list requires --project');
        }
        return service.projectList({ projectKey });
    }
    if (action === 'project-enable') {
        assertNoUnsupportedOptions(argv, 'hook', 'project-enable', ['--project', '--key']);
        assertNoStrayArgs(argv, 'hook', 'project-enable', ['--project', '--key']);
        const projectKey = parseOption(argv, '--project');
        const hookKey = parseOption(argv, '--key');
        if (!projectKey || !hookKey) {
            throw new CliError('VALIDATION_ERROR', 'hook project-enable requires --project and --key');
        }
        return service.projectEnable({ projectKey, hookKey });
    }
    if (action === 'project-disable') {
        assertNoUnsupportedOptions(argv, 'hook', 'project-disable', ['--project', '--key']);
        assertNoStrayArgs(argv, 'hook', 'project-disable', ['--project', '--key']);
        const projectKey = parseOption(argv, '--project');
        const hookKey = parseOption(argv, '--key');
        if (!projectKey || !hookKey) {
            throw new CliError('VALIDATION_ERROR', 'hook project-disable requires --project and --key');
        }
        return service.projectDisable({ projectKey, hookKey });
    }
    if (action === 'script-get') {
        assertNoUnsupportedOptions(argv, 'hook', 'script-get', ['--script-id']);
        assertNoStrayArgs(argv, 'hook', 'script-get', ['--script-id']);
        const scriptId = parseOption(argv, '--script-id');
        if (!scriptId) {
            throw new CliError('VALIDATION_ERROR', 'hook script-get requires --script-id');
        }
        return hookScriptService.get({ scriptId });
    }
    if (action === 'script-update') {
        assertNoUnsupportedOptions(argv, 'hook', 'script-update', ['--script-id', '--name', '--content', '--description', '--type']);
        assertNoStrayArgs(argv, 'hook', 'script-update', ['--script-id', '--name', '--content', '--description', '--type']);
        const scriptId = parseOption(argv, '--script-id');
        const name = parseOption(argv, '--name');
        const content = parseOption(argv, '--content');
        const description = parseOption(argv, '--description');
        const type = parseOption(argv, '--type');
        if (!scriptId || !name || !content) {
            throw new CliError('VALIDATION_ERROR', 'hook script-update requires --script-id, --name and --content');
        }
        return hookScriptService.update({ scriptId, name, content, description, type });
    }
    if (action === 'script-delete') {
        assertNoUnsupportedOptions(argv, 'hook', 'script-delete', ['--script-id']);
        assertNoStrayArgs(argv, 'hook', 'script-delete', ['--script-id']);
        const scriptId = parseOption(argv, '--script-id');
        if (!scriptId) {
            throw new CliError('VALIDATION_ERROR', 'hook script-delete requires --script-id');
        }
        return hookScriptService.delete({ scriptId });
    }
    if (action === 'script-content') {
        assertNoUnsupportedOptions(argv, 'hook', 'script-content', ['--script-id']);
        assertNoStrayArgs(argv, 'hook', 'script-content', ['--script-id']);
        const scriptId = parseOption(argv, '--script-id');
        if (!scriptId) {
            throw new CliError('VALIDATION_ERROR', 'hook script-content requires --script-id');
        }
        return hookScriptService.content({ scriptId });
    }
    if (action === 'repo-get') {
        assertNoUnsupportedOptions(argv, 'hook', 'repo-get', ['--project', '--repo', '--key']);
        assertNoStrayArgs(argv, 'hook', 'repo-get', ['--project', '--repo', '--key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const hookKey = parseOption(argv, '--key');
        if (!projectKey || !repoSlug || !hookKey) {
            throw new CliError('VALIDATION_ERROR', 'hook repo-get requires --project, --repo and --key');
        }
        return service.repoGet({ projectKey, repoSlug, hookKey });
    }
    if (action === 'repo-delete') {
        assertNoUnsupportedOptions(argv, 'hook', 'repo-delete', ['--project', '--repo', '--key']);
        assertNoStrayArgs(argv, 'hook', 'repo-delete', ['--project', '--repo', '--key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const hookKey = parseOption(argv, '--key');
        if (!projectKey || !repoSlug || !hookKey) {
            throw new CliError('VALIDATION_ERROR', 'hook repo-delete requires --project, --repo and --key');
        }
        return service.repoDelete({ projectKey, repoSlug, hookKey });
    }
    if (action === 'repo-settings-get') {
        assertNoUnsupportedOptions(argv, 'hook', 'repo-settings-get', ['--project', '--repo', '--key']);
        assertNoStrayArgs(argv, 'hook', 'repo-settings-get', ['--project', '--repo', '--key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const hookKey = parseOption(argv, '--key');
        if (!projectKey || !repoSlug || !hookKey) {
            throw new CliError('VALIDATION_ERROR', 'hook repo-settings-get requires --project, --repo and --key');
        }
        return service.repoSettingsGet({ projectKey, repoSlug, hookKey });
    }
    if (action === 'repo-settings-update') {
        assertNoUnsupportedOptions(argv, 'hook', 'repo-settings-update', ['--project', '--repo', '--key', '--data']);
        assertNoStrayArgs(argv, 'hook', 'repo-settings-update', ['--project', '--repo', '--key', '--data']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const hookKey = parseOption(argv, '--key');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !repoSlug || !hookKey || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'hook repo-settings-update requires --project, --repo, --key and --data');
        }
        let data;
        try {
            data = JSON.parse(dataRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'hook repo-settings-update requires --data to be valid JSON');
        }
        return service.repoSettingsUpdate({ projectKey, repoSlug, hookKey, data });
    }
    if (action === 'project-get') {
        assertNoUnsupportedOptions(argv, 'hook', 'project-get', ['--project', '--key']);
        assertNoStrayArgs(argv, 'hook', 'project-get', ['--project', '--key']);
        const projectKey = parseOption(argv, '--project');
        const hookKey = parseOption(argv, '--key');
        if (!projectKey || !hookKey) {
            throw new CliError('VALIDATION_ERROR', 'hook project-get requires --project and --key');
        }
        return service.projectGet({ projectKey, hookKey });
    }
    if (action === 'project-settings-get') {
        assertNoUnsupportedOptions(argv, 'hook', 'project-settings-get', ['--project', '--key']);
        assertNoStrayArgs(argv, 'hook', 'project-settings-get', ['--project', '--key']);
        const projectKey = parseOption(argv, '--project');
        const hookKey = parseOption(argv, '--key');
        if (!projectKey || !hookKey) {
            throw new CliError('VALIDATION_ERROR', 'hook project-settings-get requires --project and --key');
        }
        return service.projectSettingsGet({ projectKey, hookKey });
    }
    if (action === 'project-settings-update') {
        assertNoUnsupportedOptions(argv, 'hook', 'project-settings-update', ['--project', '--key', '--data']);
        assertNoStrayArgs(argv, 'hook', 'project-settings-update', ['--project', '--key', '--data']);
        const projectKey = parseOption(argv, '--project');
        const hookKey = parseOption(argv, '--key');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !hookKey || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'hook project-settings-update requires --project, --key and --data');
        }
        let data;
        try {
            data = JSON.parse(dataRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'hook project-settings-update requires --data to be valid JSON');
        }
        return service.projectSettingsUpdate({ projectKey, hookKey, data });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported hook action: ${action}`);
}
