#!/usr/bin/env node
import { mkdir, open, readFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

class CliError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'CliError';
    this.code = code;
  }
}

const SKILL_ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const DEFAULT_CONFIG_PATH = join(homedir(), '.config', 'github-workflow-cli', 'config.json');
const SUPPORTED_RUNTIME_TARGETS = ['darwin-arm64', 'darwin-x64', 'linux-arm64', 'linux-x64', 'win32-x64'];
const HELP_TOKENS = new Set(['--help', '-h']);

const HELP_OUTPUT = [
  'github-workflow-cli',
  '',
  'Usage:',
  '  github-workflow <command-group> <command> [options]',
  '',
  'Command groups:',
  '  job      Workflow job commands',
  '  build    Workflow run commands',
  '  queue    Queued run commands',
  '  config   Local config commands',
  '  version  Runtime version diagnostics',
  '  doctor   Runtime health diagnostics',
].join('\n');

const GROUP_HELP = {
  job: [
    'github-workflow job',
    '',
    'Usage:',
    '  github-workflow job <action> [options]',
    '',
    'Actions:',
    '  get     Get one workflow definition',
    '  build   Trigger one workflow run',
  ].join('\n'),
  build: [
    'github-workflow build',
    '',
    'Usage:',
    '  github-workflow build <action> [options]',
    '',
    'Actions:',
    '  get       Get one workflow run',
    '  console   Read workflow run log metadata',
  ].join('\n'),
  queue: [
    'github-workflow queue',
    '',
    'Usage:',
    '  github-workflow queue <action> [options]',
    '',
    'Actions:',
    '  get     Get queue-facing workflow run status',
  ].join('\n'),
  config: [
    'github-workflow config',
    '',
    'Usage:',
    '  github-workflow config <action> [options]',
    '',
    'Actions:',
    '  set     Store base URL and token locally',
    '  get     Read stored config metadata',
    '  clear   Remove stored config',
  ].join('\n'),
};

function isHelpToken(token) {
  return token !== undefined && HELP_TOKENS.has(token);
}

function parseOption(argv, name) {
  const index = argv.indexOf(name);
  if (index === -1) return undefined;
  const value = argv[index + 1];
  return value?.startsWith('--') ? undefined : value;
}

function ensureRequiredString(value, message) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new CliError('VALIDATION_ERROR', message);
  }
  return value.trim();
}

function sanitizeMessage(message, token) {
  if (!token) return String(message);
  return String(message).split(token).join('[REDACTED]');
}

function printSuccess(data) {
  process.stdout.write(`${JSON.stringify({ ok: true, data })}\n`);
}

function printError(error, token) {
  process.stderr.write(`${JSON.stringify({ ok: false, error: { code: error.code, message: sanitizeMessage(error.message, token) } })}\n`);
}

function getCurrentTargetId() {
  return `${process.platform}-${process.arch}`;
}

async function readPackageVersion() {
  const content = await readFile(join(SKILL_ROOT, 'package.json'), 'utf8');
  return JSON.parse(content).version ?? 'unknown';
}

async function readStoredConfig(configPath = DEFAULT_CONFIG_PATH) {
  let raw;
  try {
    raw = await readFile(configPath, 'utf8');
  } catch (error) {
    if (error?.code === 'ENOENT') {
      throw new CliError('CONFIG_ERROR', 'stored config was not found');
    }
    throw new CliError('CONFIG_ERROR', 'stored config is unreadable');
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new CliError('CONFIG_ERROR', 'stored config is invalid: malformed JSON');
  }

  return {
    baseUrl: ensureRequiredString(parsed.baseUrl, 'stored config is invalid: baseUrl is required'),
    token: ensureRequiredString(parsed.token, 'stored config is invalid: token is required'),
  };
}

async function writeStoredConfig({ configPath = DEFAULT_CONFIG_PATH, config }) {
  try {
    await mkdir(dirname(configPath), { recursive: true });
    const file = await open(configPath, 'w', process.platform === 'win32' ? undefined : 0o600);
    try {
      await file.writeFile(`${JSON.stringify(config, null, 2)}\n`, 'utf8');
    } finally {
      await file.close();
    }
  } catch {
    throw new CliError('CONFIG_ERROR', 'stored config could not be written');
  }
}

async function clearStoredConfig(configPath = DEFAULT_CONFIG_PATH) {
  try {
    await rm(configPath, { force: true });
  } catch {
    throw new CliError('CONFIG_ERROR', 'stored config could not be cleared');
  }
}

async function getStoredConfigStatus(configPath = DEFAULT_CONFIG_PATH) {
  try {
    const config = await readStoredConfig(configPath);
    return { ok: true, baseUrl: config.baseUrl, hasToken: config.token.length > 0 };
  } catch (error) {
    if (error instanceof CliError) {
      return { ok: false, code: error.code, message: error.message };
    }
    return { ok: false, code: 'CONFIG_ERROR', message: 'stored config is unreadable' };
  }
}

function normalizeBaseUrl(baseUrl) {
  return baseUrl.replace(/\/$/, '');
}

async function requestGithub({ method, baseUrl, token, path, body, redirect = 'follow' }) {
  const response = await fetch(`${normalizeBaseUrl(baseUrl)}${path}`, {
    method,
    redirect,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 302) {
    return { location: response.headers.get('location') };
  }

  if (!response.ok) {
    let details;
    try {
      const payload = await response.json();
      if (typeof payload?.message === 'string') {
        details = payload.message;
      }
    } catch {
      details = undefined;
    }

    const reason = response.status === 401 || response.status === 403
      ? 'permission denied'
      : response.status === 404
        ? 'resource not found'
        : response.status === 409
          ? 'request conflict'
          : 'request failed';

    throw new CliError('REQUEST_FAILED', details ? `${reason} (status ${response.status}): ${details}` : `${reason} (status ${response.status})`);
  }

  if (response.status === 204) {
    return undefined;
  }

  return response.json();
}

function buildRepoPath(namespace, repo) {
  return `/repos/${encodeURIComponent(namespace)}/${encodeURIComponent(repo)}`;
}

async function runConfigCommand(argv, configPath) {
  const [action] = argv;
  if (!action) {
    throw new CliError('VALIDATION_ERROR', 'config command requires an action');
  }

  if (action === 'set') {
    const baseUrl = ensureRequiredString(parseOption(argv, '--base-url'), 'config set requires --base-url and --token');
    const token = ensureRequiredString(parseOption(argv, '--token'), 'config set requires --base-url and --token');
    await writeStoredConfig({ configPath, config: { baseUrl, token } });
    return { baseUrl, hasToken: true };
  }

  if (action === 'get') {
    const config = await readStoredConfig(configPath);
    return { baseUrl: config.baseUrl, hasToken: true };
  }

  if (action === 'clear') {
    await clearStoredConfig(configPath);
    return { cleared: true };
  }

  throw new CliError('VALIDATION_ERROR', `unsupported config action: ${action}`);
}

async function runJobCommand(argv, config) {
  const [action] = argv;
  const namespace = ensureRequiredString(parseOption(argv, '--namespace'), `job ${action ?? 'command'} requires --namespace, --repo and --workflow`);
  const repo = ensureRequiredString(parseOption(argv, '--repo'), `job ${action ?? 'command'} requires --namespace, --repo and --workflow`);
  const workflow = ensureRequiredString(parseOption(argv, '--workflow'), `job ${action ?? 'command'} requires --namespace, --repo and --workflow`);
  const basePath = buildRepoPath(namespace, repo);

  if (action === 'get') {
    return requestGithub({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `${basePath}/actions/workflows/${encodeURIComponent(workflow)}` });
  }

  if (action === 'build') {
    const ref = parseOption(argv, '--ref') ?? 'main';
    await requestGithub({
      method: 'POST',
      baseUrl: config.baseUrl,
      token: config.token,
      path: `${basePath}/actions/workflows/${encodeURIComponent(workflow)}/dispatches`,
      body: { ref },
    });
    return { triggered: true, workflow, ref };
  }

  throw new CliError('VALIDATION_ERROR', `unsupported job action: ${action}`);
}

async function runBuildCommand(argv, config) {
  const [action] = argv;
  const namespace = ensureRequiredString(parseOption(argv, '--namespace'), `build ${action ?? 'command'} requires --namespace, --repo and --number`);
  const repo = ensureRequiredString(parseOption(argv, '--repo'), `build ${action ?? 'command'} requires --namespace, --repo and --number`);
  const number = ensureRequiredString(parseOption(argv, '--number'), `build ${action ?? 'command'} requires --namespace, --repo and --number`);
  const basePath = buildRepoPath(namespace, repo);

  if (action === 'get') {
    return requestGithub({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `${basePath}/actions/runs/${encodeURIComponent(number)}` });
  }

  if (action === 'console') {
    const run = await requestGithub({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `${basePath}/actions/runs/${encodeURIComponent(number)}` });
    const logResource = await requestGithub({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `${basePath}/actions/runs/${encodeURIComponent(number)}/logs`, redirect: 'manual' });
    return {
      id: run.id,
      status: run.status,
      conclusion: run.conclusion,
      logsUrl: logResource?.location ?? null,
    };
  }

  throw new CliError('VALIDATION_ERROR', `unsupported build action: ${action}`);
}

async function runQueueCommand(argv, config) {
  const [action] = argv;
  if (action !== 'get') {
    throw new CliError('VALIDATION_ERROR', `unsupported queue action: ${action}`);
  }

  const namespace = ensureRequiredString(parseOption(argv, '--namespace'), 'queue get requires --namespace, --repo and --number');
  const repo = ensureRequiredString(parseOption(argv, '--repo'), 'queue get requires --namespace, --repo and --number');
  const number = ensureRequiredString(parseOption(argv, '--number'), 'queue get requires --namespace, --repo and --number');
  const basePath = buildRepoPath(namespace, repo);
  const run = await requestGithub({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `${basePath}/actions/runs/${encodeURIComponent(number)}` });
  return {
    id: run.id,
    status: run.status,
    conclusion: run.conclusion,
    runNumber: run.run_number,
    workflowId: run.workflow_id,
  };
}

async function runRuntimeCommand(action, configPath) {
  if (action === 'version') {
    return {
      command: 'version',
      packageName: 'github-workflow',
      version: await readPackageVersion(),
      currentTarget: getCurrentTargetId(),
      supportedTargets: [...SUPPORTED_RUNTIME_TARGETS],
    };
  }

  if (action === 'doctor') {
    const storedConfigStatus = await getStoredConfigStatus(configPath);
    return {
      command: 'doctor',
      checks: [
        { name: 'runtime-target', ok: SUPPORTED_RUNTIME_TARGETS.includes(getCurrentTargetId()), target: getCurrentTargetId() },
        { name: 'config-readable', ok: storedConfigStatus.ok, ...(storedConfigStatus.ok ? { baseUrl: storedConfigStatus.baseUrl, hasToken: storedConfigStatus.hasToken } : { code: storedConfigStatus.code, message: storedConfigStatus.message }) },
      ],
    };
  }

  throw new CliError('VALIDATION_ERROR', `unsupported runtime action: ${action}`);
}

export async function runCli(argv, deps) {
  let token = deps?.env?.GITHUB_TOKEN?.trim() || process.env.GITHUB_TOKEN?.trim();

  try {
    const [group, ...commandArgv] = argv;

    if (!group || isHelpToken(group)) {
      process.stdout.write(`${HELP_OUTPUT}\n`);
      return;
    }

    if (['job', 'build', 'queue', 'config'].includes(group) && (commandArgv.length === 0 || isHelpToken(commandArgv[0]))) {
      process.stdout.write(`${GROUP_HELP[group]}\n`);
      return;
    }

    if (group === 'config') {
      printSuccess(await runConfigCommand(commandArgv, deps?.configPath));
      return;
    }

    if (group === 'version' || group === 'doctor') {
      printSuccess(await runRuntimeCommand(group, deps?.configPath));
      return;
    }

    const config = await readStoredConfig(deps?.configPath);
    token = config.token;

    if (group === 'job') {
      printSuccess(await runJobCommand(commandArgv, config));
      return;
    }

    if (group === 'build') {
      printSuccess(await runBuildCommand(commandArgv, config));
      return;
    }

    if (group === 'queue') {
      printSuccess(await runQueueCommand(commandArgv, config));
      return;
    }

    throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group}`);
  } catch (error) {
    process.exitCode = 1;
    if (error instanceof CliError) {
      printError(error, token);
      return;
    }

    printError(new CliError('REQUEST_FAILED', error instanceof Error ? error.message : 'Unknown error'), token);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  void runCli(process.argv.slice(2)).then(() => {
    if (process.exitCode === undefined) {
      process.exitCode = 0;
    }
  });
}
