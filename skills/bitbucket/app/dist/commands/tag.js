import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createTagService } from '../services/tag-service.js';
export const SUPPORTED_TAG_ACTIONS = ['list', 'get', 'create', 'delete'];
const TAG_ACTION_SUMMARIES = {
    list: 'List tags in a repository',
    get: 'Get one tag',
    create: 'Create one tag',
    delete: 'Delete one tag',
};
const TAG_ACTION_HELP = {
    list: [
        'bitbucket tag list',
        '',
        'Usage:',
        '  bitbucket tag list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    get: [
        'bitbucket tag get',
        '',
        'Usage:',
        '  bitbucket tag get --project <KEY> --repo <slug> --name <tag>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --name <tag>',
    ].join('\n'),
    create: [
        'bitbucket tag create',
        '',
        'Usage:',
        '  bitbucket tag create --project <KEY> --repo <slug> --name <tag> --start-point <ref> [--message <text>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --name <tag>',
        '  --start-point <ref>',
        '',
        'Optional options:',
        '  --message <text>',
    ].join('\n'),
    delete: [
        'bitbucket tag delete',
        '',
        'Usage:',
        '  bitbucket tag delete --project <KEY> --repo <slug> --name <tag>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --name <tag>',
    ].join('\n'),
};
export function getTagHelp(action) {
    if (!action) {
        return [
            'bitbucket tag',
            '',
            'Usage:',
            '  bitbucket tag <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_TAG_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(6)} ${TAG_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return TAG_ACTION_HELP[action];
}
export async function runTagCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'tag command requires an action');
    }
    const service = createTagService(client);
    if (action === 'list') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'tag list requires --project and --repo');
        }
        return service.list({ projectKey, repoSlug });
    }
    if (action === 'get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        if (!projectKey || !repoSlug || !name) {
            throw new CliError('VALIDATION_ERROR', 'tag get requires --project, --repo and --name');
        }
        return service.get({ projectKey, repoSlug, name });
    }
    if (action === 'create') {
        assertNoUnsupportedOptions(argv, 'tag', 'create', ['--project', '--repo', '--name', '--start-point', '--message']);
        assertNoStrayArgs(argv, 'tag', 'create', ['--project', '--repo', '--name', '--start-point', '--message']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        const startPoint = parseOption(argv, '--start-point');
        const message = parseOption(argv, '--message');
        if (!projectKey || !repoSlug || !name || !startPoint) {
            throw new CliError('VALIDATION_ERROR', 'tag create requires --project, --repo, --name and --start-point');
        }
        return service.create({ projectKey, repoSlug, name, startPoint, message });
    }
    if (action === 'delete') {
        assertNoUnsupportedOptions(argv, 'tag', 'delete', ['--project', '--repo', '--name']);
        assertNoStrayArgs(argv, 'tag', 'delete', ['--project', '--repo', '--name']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        if (!projectKey || !repoSlug || !name) {
            throw new CliError('VALIDATION_ERROR', 'tag delete requires --project, --repo and --name');
        }
        return service.delete({ projectKey, repoSlug, name });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported tag action: ${action}`);
}
