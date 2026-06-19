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
    'github config set',
    '',
    'Usage:',
    '  github config set --base-url <URL> --token <TOKEN>',
  ].join('\n'),
  get: [
    'github config get',
    '',
    'Usage:',
    '  github config get',
  ].join('\n'),
  clear: [
    'github config clear',
    '',
    'Usage:',
    '  github config clear',
  ].join('\n'),
};

function parseOption(argv, name) {
  const index = argv.indexOf(name);
  if (index === -1) {
    return undefined;
  }

  const value = argv[index + 1];
  return value?.startsWith('--') ? undefined : value;
}

function getUnsupportedOptions(argv, supportedOptions) {
  const provided = argv.filter((token) => token.startsWith('--'));
  return provided.filter((option) => !supportedOptions.includes(option));
}

function ensureNoUnsupportedOptions(argv, command, action, supportedOptions) {
  const unsupported = getUnsupportedOptions(argv, supportedOptions);
  if (unsupported.length > 0) {
    throw new CliError('VALIDATION_ERROR', `${command} ${action} does not support ${unsupported.join(', ')}`);
  }
}

export function getConfigHelp(action) {
  if (!action) {
    return [
      'github config',
      '',
      'Usage:',
      '  github config <action> [options]',
      '',
      'Actions:',
      ...SUPPORTED_CONFIG_ACTIONS.map((supportedAction) =>
        `  ${supportedAction.padEnd(5)} ${CONFIG_ACTION_SUMMARIES[supportedAction]}`,
      ),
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
    ensureNoUnsupportedOptions(argv, 'config', 'set', ['--base-url', '--token']);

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
    ensureNoUnsupportedOptions(argv, 'config', 'get', []);
    const stored = await readStoredConfig(deps?.configPath);
    return { baseUrl: stored.baseUrl, hasToken: true };
  }

  if (action === 'clear') {
    ensureNoUnsupportedOptions(argv, 'config', 'clear', []);
    await clearStoredConfig(deps?.configPath);
    return { cleared: true };
  }

  throw new CliError('VALIDATION_ERROR', `unsupported config action: ${action}`);
}
