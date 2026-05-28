import { parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createBranchService } from '../services/branch-service.js';
export const SUPPORTED_BRANCH_ACTIONS = ['list', 'create', 'delete', 'default-get', 'default-set'];
const BRANCH_ACTION_SUMMARIES = {
    list: 'List branches in a repository',
    create: 'Create a branch',
    delete: 'Delete a branch',
    'default-get': 'Get repository default branch',
    'default-set': 'Set repository default branch',
};
const BRANCH_ACTION_HELP = {
    list: [
        'bitbucket branch list',
        '',
        'Usage:',
        '  bitbucket branch list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    create: [
        'bitbucket branch create',
        '',
        'Usage:',
        '  bitbucket branch create --project <KEY> --repo <slug> --name <branch> --start-point <ref>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --name <branch>',
        '  --start-point <ref>',
    ].join('\n'),
    delete: [
        'bitbucket branch delete',
        '',
        'Usage:',
        '  bitbucket branch delete --project <KEY> --repo <slug> --name <branch> [--dry-run <true|false>] [--end-point <ref>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --name <branch>',
        '',
        'Optional options:',
        '  --dry-run <true|false>',
        '  --end-point <ref>',
    ].join('\n'),
    'default-get': [
        'bitbucket branch default-get',
        '',
        'Usage:',
        '  bitbucket branch default-get --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'default-set': [
        'bitbucket branch default-set',
        '',
        'Usage:',
        '  bitbucket branch default-set --project <KEY> --repo <slug> --id <ref>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ref>',
    ].join('\n'),
};
export function getBranchHelp(action) {
    if (!action) {
        return [
            'bitbucket branch',
            '',
            'Usage:',
            '  bitbucket branch <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_BRANCH_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(6)} ${BRANCH_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return BRANCH_ACTION_HELP[action];
}
export async function runBranchCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'branch command requires an action');
    }
    const service = createBranchService(client);
    if (action === 'list') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'branch list requires --project and --repo');
        }
        return service.list({ projectKey, repoSlug });
    }
    if (action === 'create') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        const startPoint = parseOption(argv, '--start-point');
        if (!projectKey || !repoSlug || !name || !startPoint) {
            throw new CliError('VALIDATION_ERROR', 'branch create requires --project, --repo, --name and --start-point');
        }
        return service.create({
            projectKey,
            repoSlug,
            name,
            startPoint,
        });
    }
    if (action === 'delete') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        const dryRunValue = parseOption(argv, '--dry-run');
        const endPoint = parseOption(argv, '--end-point');
        if (!projectKey || !repoSlug || !name) {
            throw new CliError('VALIDATION_ERROR', 'branch delete requires --project, --repo and --name');
        }
        if (dryRunValue !== undefined && dryRunValue !== 'true' && dryRunValue !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'branch delete requires --dry-run to be true|false');
        }
        return service.delete({
            projectKey,
            repoSlug,
            name,
            dryRun: dryRunValue === undefined ? undefined : dryRunValue === 'true',
            endPoint,
        });
    }
    if (action === 'default-get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'branch default-get requires --project and --repo');
        }
        return service.defaultGet({
            projectKey,
            repoSlug,
        });
    }
    if (action === 'default-set') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'branch default-set requires --project, --repo and --id');
        }
        return service.defaultSet({
            projectKey,
            repoSlug,
            id,
        });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported branch action: ${action}`);
}
