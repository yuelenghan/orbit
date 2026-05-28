import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
export const SUPPORTED_BUILD_ACTIONS = ['get', 'console'];
const BUILD_ACTION_SUMMARIES = {
    get: 'Read one build summary',
    console: 'Read build console output',
};
const BUILD_ACTION_HELP = {
    get: [
        'jenkins build get',
        '',
        'Usage:',
        '  jenkins build get --job <path> --number <number-or-alias>',
    ].join('\n'),
    console: [
        'jenkins build console',
        '',
        'Usage:',
        '  jenkins build console --job <path> --number <number-or-alias> [--tail <lines>]',
    ].join('\n'),
};
export function getBuildHelp(action) {
    if (!action) {
        return [
            'jenkins build',
            '',
            'Usage:',
            '  jenkins build <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_BUILD_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(7)} ${BUILD_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return BUILD_ACTION_HELP[action];
}
function requireJobAndNumber(argv, action) {
    const job = parseOption(argv, '--job')?.trim();
    const number = parseOption(argv, '--number')?.trim();
    if (!job || !number) {
        throw new CliError('VALIDATION_ERROR', `build ${action} requires --job and --number`);
    }
    return { job, number };
}
export async function runBuildCommand(argv, deps) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'build command requires an action');
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'build', 'get', ['--job', '--number']);
        assertNoStrayArgs(argv, 'build', 'get', ['--job', '--number']);
        return deps.buildService.get(requireJobAndNumber(argv, 'get'));
    }
    if (action === 'console') {
        assertNoUnsupportedOptions(argv, 'build', 'console', ['--job', '--number', '--tail']);
        assertNoStrayArgs(argv, 'build', 'console', ['--job', '--number', '--tail']);
        const { job, number } = requireJobAndNumber(argv, 'console');
        const tailRaw = parseOption(argv, '--tail');
        let tail;
        if (tailRaw !== undefined) {
            tail = Number(tailRaw);
            if (!Number.isInteger(tail) || tail <= 0) {
                throw new CliError('VALIDATION_ERROR', 'build console requires --tail to be a positive integer');
            }
        }
        return deps.buildService.console({ job, number, tail });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported build action: ${action}`);
}
