import { clearStoredConfig, readStoredConfig, writeStoredConfig } from '../config/store.js';
import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
export const SUPPORTED_CONFIG_ACTIONS = ['set', 'get', 'clear'];
export async function runConfigCommand(argv, deps) {
    const [action] = argv;
    if (!action)
        throw new CliError('VALIDATION_ERROR', 'config command requires an action');
    if (action === 'set') {
        assertNoUnsupportedOptions(argv, 'config', 'set', ['--base-url', '--token']);
        assertNoStrayArgs(argv, 'config', 'set', ['--base-url', '--token']);
        const baseUrl = parseOption(argv, '--base-url')?.trim();
        const token = parseOption(argv, '--token')?.trim();
        if (!baseUrl || !token)
            throw new CliError('VALIDATION_ERROR', 'config set requires --base-url and --token');
        await writeStoredConfig({ config: { baseUrl, token }, configPath: deps?.configPath });
        return { baseUrl, hasToken: true };
    }
    if (action === 'get') {
        const stored = await readStoredConfig(deps?.configPath);
        return { baseUrl: stored.baseUrl, hasToken: true };
    }
    if (action === 'clear') {
        await clearStoredConfig(deps?.configPath);
        return { cleared: true };
    }
    throw new CliError('VALIDATION_ERROR', `unsupported config action: ${action}`);
}
