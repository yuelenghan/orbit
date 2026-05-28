import { assertNoStrayArgs, assertNoUnsupportedOptions } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
export const SUPPORTED_SYSTEM_ACTIONS = ['info'];
const SYSTEM_ACTION_HELP = {
    info: [
        'jenkins system info',
        '',
        'Usage:',
        '  jenkins system info',
    ].join('\n'),
};
export function getSystemHelp(action) {
    if (!action) {
        return [
            'jenkins system',
            '',
            'Usage:',
            '  jenkins system <action> [options]',
            '',
            'Actions:',
            '  info  Read controller summary information',
        ].join('\n');
    }
    return SYSTEM_ACTION_HELP[action];
}
export async function runSystemCommand(argv, deps) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'system command requires an action');
    }
    if (action === 'info') {
        assertNoUnsupportedOptions(argv, 'system', 'info', []);
        assertNoStrayArgs(argv, 'system', 'info', []);
        return deps.systemService.info();
    }
    throw new CliError('VALIDATION_ERROR', `unsupported system action: ${action}`);
}
