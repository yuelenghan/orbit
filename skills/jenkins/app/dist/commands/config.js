import { clearStoredConfig, getDefaultConfigPath, readStoredConfig, writeStoredConfig } from '../config/store.js';
import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
export const SUPPORTED_CONFIG_ACTIONS = ['set', 'get', 'clear'];
function resolveConfigPath(configPath) {
    return configPath ?? getDefaultConfigPath();
}
const CONFIG_ACTION_SUMMARIES = {
    set: 'Store base URL, user, and API token locally',
    get: 'Read stored config metadata',
    clear: 'Remove stored config',
};
const CONFIG_ACTION_HELP = {
    set: [
        'jenkins config set',
        '',
        'Usage:',
        '  jenkins config set --base-url <URL> --user <USER> --token <TOKEN>',
        '',
        'Required options:',
        '  --base-url <URL>',
        '  --user <USER>',
        '  --token <TOKEN>',
        '',
        'Notes:',
        '  stores config locally and does not print the token back',
        `  persisted path: ${getDefaultConfigPath()}`,
    ].join('\n'),
    get: [
        'jenkins config get',
        '',
        'Usage:',
        '  jenkins config get',
        '',
        'Notes:',
        `  reads metadata from ${getDefaultConfigPath()}`,
    ].join('\n'),
    clear: [
        'jenkins config clear',
        '',
        'Usage:',
        '  jenkins config clear',
        '',
        'Notes:',
        `  removes ${getDefaultConfigPath()}`,
    ].join('\n'),
};
export function getConfigHelp(action) {
    if (!action) {
        return [
            'jenkins config',
            '',
            'Usage:',
            '  jenkins config <action> [options]',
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
        assertNoUnsupportedOptions(argv, 'config', 'set', ['--base-url', '--user', '--token']);
        assertNoStrayArgs(argv, 'config', 'set', ['--base-url', '--user', '--token']);
        const baseUrl = parseOption(argv, '--base-url')?.trim();
        const user = parseOption(argv, '--user')?.trim();
        const token = parseOption(argv, '--token')?.trim();
        if (!baseUrl || !user || !token) {
            throw new CliError('VALIDATION_ERROR', 'config set requires --base-url, --user and --token');
        }
        await writeStoredConfig({
            configPath: deps?.configPath,
            config: { baseUrl, user, token },
        });
        return {
            baseUrl: baseUrl.replace(/\/+$/, ''),
            user,
            hasToken: true,
            configPath: resolveConfigPath(deps?.configPath),
        };
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'config', 'get', []);
        assertNoStrayArgs(argv, 'config', 'get', []);
        const stored = await readStoredConfig(deps?.configPath);
        return {
            baseUrl: stored.baseUrl,
            user: stored.user,
            hasToken: true,
            configPath: resolveConfigPath(deps?.configPath),
        };
    }
    if (action === 'clear') {
        assertNoUnsupportedOptions(argv, 'config', 'clear', []);
        assertNoStrayArgs(argv, 'config', 'clear', []);
        await clearStoredConfig(deps?.configPath);
        return { cleared: true, configPath: resolveConfigPath(deps?.configPath) };
    }
    throw new CliError('VALIDATION_ERROR', `unsupported config action: ${action}`);
}
