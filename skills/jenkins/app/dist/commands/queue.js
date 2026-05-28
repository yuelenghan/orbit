import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
export const SUPPORTED_QUEUE_ACTIONS = ['list', 'get', 'cancel'];
const QUEUE_ACTION_SUMMARIES = {
    list: 'List queue items',
    get: 'Read one queue item',
    cancel: 'Cancel one queue item',
};
const QUEUE_ACTION_HELP = {
    list: [
        'jenkins queue list',
        '',
        'Usage:',
        '  jenkins queue list',
    ].join('\n'),
    get: [
        'jenkins queue get',
        '',
        'Usage:',
        '  jenkins queue get --id <queue-id>',
    ].join('\n'),
    cancel: [
        'jenkins queue cancel',
        '',
        'Usage:',
        '  jenkins queue cancel --id <queue-id>',
    ].join('\n'),
};
function requireQueueId(argv, action) {
    const id = parseOption(argv, '--id')?.trim();
    if (!id) {
        throw new CliError('VALIDATION_ERROR', `queue ${action} requires --id`);
    }
    return id;
}
export function getQueueHelp(action) {
    if (!action) {
        return [
            'jenkins queue',
            '',
            'Usage:',
            '  jenkins queue <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_QUEUE_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(6)} ${QUEUE_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return QUEUE_ACTION_HELP[action];
}
export async function runQueueCommand(argv, deps) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'queue command requires an action');
    }
    if (action === 'list') {
        assertNoUnsupportedOptions(argv, 'queue', 'list', []);
        assertNoStrayArgs(argv, 'queue', 'list', []);
        return deps.queueService.list();
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'queue', 'get', ['--id']);
        assertNoStrayArgs(argv, 'queue', 'get', ['--id']);
        return deps.queueService.get({ id: requireQueueId(argv, 'get') });
    }
    if (action === 'cancel') {
        assertNoUnsupportedOptions(argv, 'queue', 'cancel', ['--id']);
        assertNoStrayArgs(argv, 'queue', 'cancel', ['--id']);
        return deps.queueService.cancel({ id: requireQueueId(argv, 'cancel') });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported queue action: ${action}`);
}
