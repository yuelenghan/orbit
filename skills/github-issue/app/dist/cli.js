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
const DEFAULT_CONFIG_PATH = join(homedir(), '.config', 'github-issue-cli', 'config.json');
const SUPPORTED_RUNTIME_TARGETS = ['darwin-arm64', 'darwin-x64', 'linux-arm64', 'linux-x64', 'win32-x64'];
const HELP_TOKENS = new Set(['--help', '-h']);

const HELP_OUTPUT = [
  'github-issue-cli',
  '',
  'Usage:',
  '  github-issue <command-group> <command> [options]',
  '',
  'Command groups:',
  '  issue    Issue commands',
  '  sprint   Sprint commands',
  '  config   Local config commands',
  '  version  Runtime version diagnostics',
  '  doctor   Runtime health diagnostics',
].join('\n');

const GROUP_HELP = {
  issue: [
    'github-issue issue',
    '',
    'Usage:',
    '  github-issue issue <action> [options]',
    '',
    'Actions:',
    '  get      Get one issue',
    '  search   Search issues in one repository',
    '  create   Create one issue',
    '  update   Update one issue',
    '  assign   Assign one issue',
  ].join('\n'),
  sprint: [
    'github-issue sprint',
    '',
    'Usage:',
    '  github-issue sprint <action> [options]',
    '',
    'Actions:',
    '  get      Get one milestone-backed sprint',
    '  issues   List issues in one milestone-backed sprint',
  ].join('\n'),
  config: [
    'github-issue config',
    '',
    'Usage:',
    '  github-issue config <action> [options]',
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

async function requestGithub({ method, baseUrl, token, path, body }) {
  const response = await fetch(`${normalizeBaseUrl(baseUrl)}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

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

async function requestGithubArray({ baseUrl, token, path }) {
  const items = [];
  let nextUrl = `${normalizeBaseUrl(baseUrl)}${path}`;

  while (nextUrl) {
    const response = await fetch(nextUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });

    if (!response.ok) {
      const details = await response.text();
      throw new CliError('REQUEST_FAILED', `request failed (status ${response.status})${details ? `: ${details}` : ''}`);
    }

    const payload = await response.json();
    items.push(...(Array.isArray(payload) ? payload : []));

    const link = response.headers.get('link');
    const nextMatch = link?.split(',').map((entry) => entry.trim()).find((entry) => entry.endsWith('rel="next"'));
    nextUrl = nextMatch ? nextMatch.match(/^<([^>]+)>/)?.[1] : undefined;
  }

  return items;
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

async function runIssueCommand(argv, config) {
  const [action] = argv;
  const namespace = ensureRequiredString(parseOption(argv, '--namespace'), `issue ${action ?? 'command'} requires --namespace and --repo`);
  const repo = ensureRequiredString(parseOption(argv, '--repo'), `issue ${action ?? 'command'} requires --namespace and --repo`);
  const basePath = buildRepoPath(namespace, repo);

  if (action === 'get') {
    const number = ensureRequiredString(parseOption(argv, '--number'), 'issue get requires --number');
    return requestGithub({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `${basePath}/issues/${encodeURIComponent(number)}` });
  }

  if (action === 'search') {
    const query = ensureRequiredString(parseOption(argv, '--query'), 'issue search requires --query');
    const issues = await requestGithubArray({ baseUrl: config.baseUrl, token: config.token, path: `${basePath}/issues?state=all&per_page=100` });
    const normalized = query.toLowerCase();
    return issues.filter((issue) => `${issue.title ?? ''}\n${issue.body ?? ''}`.toLowerCase().includes(normalized));
  }

  if (action === 'create') {
    const title = ensureRequiredString(parseOption(argv, '--title'), 'issue create requires --title');
    const description = parseOption(argv, '--description');
    const labels = parseOption(argv, '--labels')?.split(',').map((value) => value.trim()).filter(Boolean);
    const project = parseOption(argv, '--project');
    return requestGithub({
      method: 'POST',
      baseUrl: config.baseUrl,
      token: config.token,
      path: `${basePath}/issues`,
      body: {
        title,
        ...(description ? { body: description } : {}),
        ...(labels?.length ? { labels } : {}),
        ...(project && /^\d+$/.test(project) ? { milestone: Number(project) } : {}),
      },
    });
  }

  if (action === 'update') {
    const number = ensureRequiredString(parseOption(argv, '--number'), 'issue update requires --number');
    const title = parseOption(argv, '--title');
    const description = parseOption(argv, '--description');
    const state = parseOption(argv, '--state');
    return requestGithub({
      method: 'PATCH',
      baseUrl: config.baseUrl,
      token: config.token,
      path: `${basePath}/issues/${encodeURIComponent(number)}`,
      body: {
        ...(title ? { title } : {}),
        ...(description ? { body: description } : {}),
        ...(state ? { state } : {}),
      },
    });
  }

  if (action === 'assign') {
    const number = ensureRequiredString(parseOption(argv, '--number'), 'issue assign requires --number and --user');
    const user = ensureRequiredString(parseOption(argv, '--user'), 'issue assign requires --number and --user');
    return requestGithub({
      method: 'POST',
      baseUrl: config.baseUrl,
      token: config.token,
      path: `${basePath}/issues/${encodeURIComponent(number)}/assignees`,
      body: { assignees: [user] },
    });
  }

  throw new CliError('VALIDATION_ERROR', `unsupported issue action: ${action}`);
}

async function runSprintCommand(argv, config) {
  const [action] = argv;
  const namespace = ensureRequiredString(parseOption(argv, '--namespace'), `sprint ${action ?? 'command'} requires --namespace, --repo and --id`);
  const repo = ensureRequiredString(parseOption(argv, '--repo'), `sprint ${action ?? 'command'} requires --namespace, --repo and --id`);
  const id = ensureRequiredString(parseOption(argv, '--id'), `sprint ${action ?? 'command'} requires --namespace, --repo and --id`);
  const basePath = buildRepoPath(namespace, repo);

  if (action === 'get') {
    return requestGithub({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `${basePath}/milestones/${encodeURIComponent(id)}` });
  }

  if (action === 'issues') {
    return requestGithubArray({ baseUrl: config.baseUrl, token: config.token, path: `${basePath}/issues?state=all&milestone=${encodeURIComponent(id)}&per_page=100` });
  }

  throw new CliError('VALIDATION_ERROR', `unsupported sprint action: ${action}`);
}

async function runRuntimeCommand(action, configPath) {
  if (action === 'version') {
    return {
      command: 'version',
      packageName: 'github-issue',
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

    if (['issue', 'sprint', 'config'].includes(group) && (commandArgv.length === 0 || isHelpToken(commandArgv[0]))) {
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

    if (group === 'issue') {
      printSuccess(await runIssueCommand(commandArgv, config));
      return;
    }

    if (group === 'sprint') {
      printSuccess(await runSprintCommand(commandArgv, config));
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
