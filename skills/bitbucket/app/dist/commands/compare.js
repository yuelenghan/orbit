import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createCompareService } from '../services/compare-service.js';
export const SUPPORTED_COMPARE_ACTIONS = ['changes', 'commits', 'diff', 'diff-stats-summary'];
const COMPARE_ACTION_SUMMARIES = {
    changes: 'List file changes between two refs',
    commits: 'List commits between two refs',
    diff: 'Read compare diff for one path',
    'diff-stats-summary': 'Read compare diff statistics summary',
};
const COMPARE_ACTION_HELP = {
    changes: [
        'bitbucket compare changes',
        '',
        'Usage:',
        '  bitbucket compare changes --project <KEY> --repo <slug> --from <ref> --to <ref>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --from <ref>',
        '  --to <ref>',
    ].join('\n'),
    commits: [
        'bitbucket compare commits',
        '',
        'Usage:',
        '  bitbucket compare commits --project <KEY> --repo <slug> --from <ref> --to <ref>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --from <ref>',
        '  --to <ref>',
    ].join('\n'),
    diff: [
        'bitbucket compare diff',
        '',
        'Usage:',
        '  bitbucket compare diff --project <KEY> --repo <slug> --from <ref> --to <ref> --path <path>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --from <ref>',
        '  --to <ref>',
        '  --path <path>',
    ].join('\n'),
    'diff-stats-summary': [
        'bitbucket compare diff-stats-summary',
        '',
        'Usage:',
        '  bitbucket compare diff-stats-summary --project <KEY> --repo <slug> --from <ref> --to <ref> [--path <path>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --from <ref>',
        '  --to <ref>',
        '',
        'Optional options:',
        '  --path <path>',
    ].join('\n'),
};
export function getCompareHelp(action) {
    if (!action) {
        return [
            'bitbucket compare',
            '',
            'Usage:',
            '  bitbucket compare <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_COMPARE_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(18)} ${COMPARE_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return COMPARE_ACTION_HELP[action];
}
export async function runCompareCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'compare command requires an action');
    }
    const service = createCompareService(client);
    if (action === 'changes' || action === 'commits') {
        assertNoUnsupportedOptions(argv, 'compare', action, ['--project', '--repo', '--from', '--to']);
        assertNoStrayArgs(argv, 'compare', action, ['--project', '--repo', '--from', '--to']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const from = parseOption(argv, '--from');
        const to = parseOption(argv, '--to');
        if (!projectKey || !repoSlug || !from || !to) {
            throw new CliError('VALIDATION_ERROR', `compare ${action} requires --project, --repo, --from and --to`);
        }
        return action === 'changes'
            ? service.changes({ projectKey, repoSlug, from, to })
            : service.commits({ projectKey, repoSlug, from, to });
    }
    if (action === 'diff') {
        assertNoUnsupportedOptions(argv, 'compare', action, ['--project', '--repo', '--from', '--to', '--path']);
        assertNoStrayArgs(argv, 'compare', action, ['--project', '--repo', '--from', '--to', '--path']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const from = parseOption(argv, '--from');
        const to = parseOption(argv, '--to');
        const path = parseOption(argv, '--path');
        if (!projectKey || !repoSlug || !from || !to || !path) {
            throw new CliError('VALIDATION_ERROR', 'compare diff requires --project, --repo, --from, --to and --path');
        }
        return service.diff({ projectKey, repoSlug, from, to, path });
    }
    if (action === 'diff-stats-summary') {
        assertNoUnsupportedOptions(argv, 'compare', action, ['--project', '--repo', '--from', '--to', '--path']);
        assertNoStrayArgs(argv, 'compare', action, ['--project', '--repo', '--from', '--to', '--path']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const from = parseOption(argv, '--from');
        const to = parseOption(argv, '--to');
        const path = parseOption(argv, '--path');
        if (!projectKey || !repoSlug || !from || !to) {
            throw new CliError('VALIDATION_ERROR', 'compare diff-stats-summary requires --project, --repo, --from and --to');
        }
        return service.diffStatsSummary({ projectKey, repoSlug, from, to, path });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported compare action: ${action}`);
}
