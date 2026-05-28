import { clearStoredConfig, readStoredConfig, writeStoredConfig } from '../config/store.js';
import { CliError } from '../lib/errors.js';
export const SUPPORTED_CONFIG_ACTIONS = ['set', 'get', 'clear'];
const CONFIG_ACTION_SUMMARIES = {
    set: 'Store base URL and token locally',
    get: 'Read stored config metadata',
    clear: 'Remove stored config',
};
const CONFIG_ACTION_HELP = {
    set: [
        'jira config set',
        '',
        'Usage:',
        '  jira config set --base-url <URL> --token <TOKEN>',
        '',
        'Required options:',
        '  --base-url <URL>',
        '  --token <TOKEN>',
        '',
        'Notes:',
        '  stores config locally and does not print the token back',
    ].join('\n'),
    get: [
        'jira config get',
        '',
        'Usage:',
        '  jira config get',
    ].join('\n'),
    clear: [
        'jira config clear',
        '',
        'Usage:',
        '  jira config clear',
    ].join('\n'),
};
export function getConfigHelp(action) {
    if (!action) {
        return [
            'jira config',
            '',
            'Usage:',
            '  jira config <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_CONFIG_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(5)} ${CONFIG_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return CONFIG_ACTION_HELP[action];
}
function parseOption(argv, name) {
    const index = argv.indexOf(name);
    if (index === -1)
        return undefined;
    const value = argv[index + 1];
    return value?.startsWith('--') ? undefined : value;
}
function assertNoUnsupportedOptions(argv, action, allowedOptions) {
    const allowedSet = new Set(allowedOptions);
    const unsupportedOptions = argv.slice(1).filter((token) => token.startsWith('--') && !allowedSet.has(token));
    if (unsupportedOptions.length > 0) {
        const formatted = unsupportedOptions.join(', ');
        throw new CliError('VALIDATION_ERROR', `config ${action} received unsupported option(s): ${formatted}`);
    }
}
function assertNoStrayArgs(argv, action, allowedOptions) {
    const allowedSet = new Set(allowedOptions);
    const strayArgs = [];
    for (let index = 1; index < argv.length; index += 1) {
        const token = argv[index];
        if (token.startsWith('--')) {
            if (allowedSet.has(token)) {
                const value = argv[index + 1];
                if (value && !value.startsWith('--')) {
                    index += 1;
                }
            }
            continue;
        }
        strayArgs.push(token);
    }
    if (strayArgs.length > 0) {
        throw new CliError('VALIDATION_ERROR', `config ${action} received stray argument(s): ${strayArgs.join(', ')}`);
    }
}
export async function runConfigCommand(argv, deps) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'config command requires an action');
    }
    if (action === 'set') {
        assertNoUnsupportedOptions(argv, 'set', ['--base-url', '--token']);
        assertNoStrayArgs(argv, 'set', ['--base-url', '--token']);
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
        assertNoUnsupportedOptions(argv, 'get', []);
        assertNoStrayArgs(argv, 'get', []);
        const stored = await readStoredConfig(deps?.configPath);
        return { baseUrl: stored.baseUrl, hasToken: true };
    }
    if (action === 'clear') {
        assertNoUnsupportedOptions(argv, 'clear', []);
        assertNoStrayArgs(argv, 'clear', []);
        await clearStoredConfig(deps?.configPath);
        return { cleared: true };
    }
    throw new CliError('VALIDATION_ERROR', `unsupported config action: ${action}`);
}
