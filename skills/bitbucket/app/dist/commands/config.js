import { clearStoredConfig, readStoredConfig, writeStoredConfig } from '../config/store.js';
import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
export const SUPPORTED_CONFIG_ACTIONS = ['set', 'get', 'clear'];
const CONFIG_ACTION_SUMMARIES = {
    set: 'Store base URL and token locally',
    get: 'Read stored config metadata',
    clear: 'Remove stored config',
};
const CONFIG_ACTION_HELP = {
    set: [
        'bitbucket config set',
        '',
        'Usage:',
        '  bitbucket config set --base-url <URL> --token <TOKEN>',
        '',
        'Required options:',
        '  --base-url <URL>',
        '  --token <TOKEN>',
        '',
        'Notes:',
        '  stores config locally and does not print the token back',
    ].join('\n'),
    get: [
        'bitbucket config get',
        '',
        'Usage:',
        '  bitbucket config get',
    ].join('\n'),
    clear: [
        'bitbucket config clear',
        '',
        'Usage:',
        '  bitbucket config clear',
    ].join('\n'),
};
export function getConfigHelp(action) {
    if (!action) {
        return [
            'bitbucket config',
            '',
            'Usage:',
            '  bitbucket config <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_CONFIG_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(5)} ${CONFIG_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return CONFIG_ACTION_HELP[action];
}
export async function runConfigCommand(argv, deps) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'config command requires an action');
    }
    if (action === 'set') {
        assertNoUnsupportedOptions(argv, 'config', 'set', ['--base-url', '--token']);
        assertNoStrayArgs(argv, 'config', 'set', ['--base-url', '--token']);
        const baseUrl = parseOption(argv, '--base-url')?.trim();
        const token = parseOption(argv, '--token')?.trim();
        if (!baseUrl || !token) {
            throw new CliError('VALIDATION_ERROR', 'config set requires --base-url and --token');
        }
        await writeStoredConfig({
            configPath: deps?.configPath,
            config: { baseUrl, token },
        });
        return { baseUrl, hasToken: true };
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'config', 'get', []);
        assertNoStrayArgs(argv, 'config', 'get', []);
        const stored = await readStoredConfig(deps?.configPath);
        return { baseUrl: stored.baseUrl, hasToken: true };
    }
    if (action === 'clear') {
        assertNoUnsupportedOptions(argv, 'config', 'clear', []);
        assertNoStrayArgs(argv, 'config', 'clear', []);
        await clearStoredConfig(deps?.configPath);
        return { cleared: true };
    }
    throw new CliError('VALIDATION_ERROR', `unsupported config action: ${action}`);
}
