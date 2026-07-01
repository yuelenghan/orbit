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
const DEFAULT_CONFIG_PATH = join(homedir(), '.config', 'gitlab-cli', 'config.json');
const SUPPORTED_RUNTIME_TARGETS = ['darwin-arm64', 'darwin-x64', 'linux-arm64', 'linux-x64', 'win32-x64'];
const HELP_TOKENS = new Set(['--help', '-h']);

const HELP_OUTPUT = [
  'gitlab-cli',
  '',
  'Usage:',
  '  gitlab <command-group> <command> [options]',
  '',
  'Command groups:',
  '  repo     Repository commands',
  '  branch   Branch commands',
  '  pr       Merge request commands',
  '  commit   Commit commands',
  '  config   Local config commands',
  '  version  Runtime version diagnostics',
  '  doctor   Runtime health diagnostics',
].join('\n');

const GROUP_HELP = {
  repo: [
    'gitlab repo',
    '',
    'Usage:',
    '  gitlab repo <action> [options]',
    '',
    'Actions:',
    '  list                List repositories in a namespace',
    '  get                 Get one repository',
    '  search              Search repositories',
    '  content             Read repository file content',
    '  default-branch-get  Read the default branch',
  ].join('\n'),
  branch: [
    'gitlab branch',
    '',
    'Usage:',
    '  gitlab branch <action> [options]',
    '',
    'Actions:',
    '  list     List branches',
    '  create   Create one branch',
  ].join('\n'),
  pr: [
    'gitlab pr',
    '',
    'Usage:',
    '  gitlab pr <action> [options]',
    '',
    'Actions:',
    '  list                List merge requests',
    '  get                 Get one merge request',
    '  changes             List changed files',
    '  diff                Read merge request diff',
    '  activities          Read merge request notes',
    '  create              Create a merge request',
    '  update              Update merge request metadata',
    '  comment             Add a merge request note',
    '  review-comment      Add a review note',
    '  approve             Approve a merge request',
  ].join('\n'),
  commit: [
    'gitlab commit',
    '',
    'Usage:',
    '  gitlab commit <action> [options]',
    '',
    'Actions:',
    '  list             List repository commits',
    '  get              Get one commit',
    '  changes          Read changed files for a commit',
    '  pull-requests    List merge requests associated with a commit',
  ].join('\n'),
  config: [
    'gitlab config',
    '',
    'Usage:',
    '  gitlab config <action> [options]',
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
  if (index === -1) {
    return undefined;
  }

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
  if (!token) {
    return message;
  }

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

async function requestGitlab({ method, baseUrl, token, path, body, parse = 'json', headers }) {
  const requestHeaders = {
    'PRIVATE-TOKEN': token,
    Accept: 'application/json',
    ...(headers ?? {}),
  };

  const requestBody = body === undefined ? undefined : JSON.stringify(body);
  if (requestBody) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${normalizeBaseUrl(baseUrl)}${path}`, {
    method,
    headers: requestHeaders,
    body: requestBody,
  });

  if (!response.ok) {
    let details;
    try {
      const payload = await response.json();
      if (typeof payload?.message === 'string') {
        details = payload.message;
      } else if (Array.isArray(payload?.message)) {
        details = payload.message.join(', ');
      } else if (payload?.error) {
        details = String(payload.error);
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

    throw new CliError(
      'REQUEST_FAILED',
      details ? `${reason} (status ${response.status}): ${details}` : `${reason} (status ${response.status})`,
    );
  }

  if (parse === 'text') {
    return { data: await response.text(), headers: response.headers };
  }

  if (response.status === 204) {
    return { data: undefined, headers: response.headers };
  }

  return { data: await response.json(), headers: response.headers };
}

function buildProjectId(namespace, repo) {
  return encodeURIComponent(`${namespace}/${repo}`);
}

function encodePath(path) {
  return encodeURIComponent(path);
}

async function getGitlabArray({ baseUrl, token, path }) {
  const items = [];
  let nextPath = path;

  while (nextPath) {
    const response = await requestGitlab({ method: 'GET', baseUrl, token, path: nextPath });
    items.push(...(Array.isArray(response.data) ? response.data : []));
    const nextPage = response.headers.get('x-next-page');
    if (!nextPage) {
      nextPath = undefined;
      continue;
    }

    const separator = nextPath.includes('?') ? '&' : '?';
    nextPath = `${path}${separator}page=${encodeURIComponent(nextPage)}`;
  }

  return items;
}

async function listNamespaceProjects(baseUrl, token, namespace) {
  const groupPath = `/groups/${encodeURIComponent(namespace)}/projects?per_page=100&simple=true`;
  try {
    return await getGitlabArray({ baseUrl, token, path: groupPath });
  } catch (error) {
    if (!(error instanceof CliError) || !error.message.includes('status 404')) {
      throw error;
    }
  }

  const users = await requestGitlab({
    method: 'GET',
    baseUrl,
    token,
    path: `/users?username=${encodeURIComponent(namespace)}`,
  });
  const user = Array.isArray(users.data) ? users.data[0] : undefined;
  if (!user?.id) {
    throw new CliError('REQUEST_FAILED', `resource not found (status 404): namespace ${namespace}`);
  }

  return getGitlabArray({ baseUrl, token, path: `/users/${encodeURIComponent(String(user.id))}/projects?per_page=100&simple=true` });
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

async function runRepoCommand(argv, config) {
  const [action] = argv;
  const namespace = parseOption(argv, '--namespace');
  const repo = parseOption(argv, '--repo');

  if (action === 'list') {
    return listNamespaceProjects(config.baseUrl, config.token, ensureRequiredString(namespace, 'repo list requires --namespace'));
  }

  if (action === 'get') {
    return (await requestGitlab({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `/projects/${buildProjectId(ensureRequiredString(namespace, 'repo get requires --namespace and --repo'), ensureRequiredString(repo, 'repo get requires --namespace and --repo'))}` })).data;
  }

  if (action === 'search') {
    const query = ensureRequiredString(parseOption(argv, '--query'), 'repo search requires --query');
    return (await requestGitlab({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `/projects?simple=true&search=${encodeURIComponent(query)}` })).data;
  }

  if (action === 'content') {
    const path = ensureRequiredString(parseOption(argv, '--path'), 'repo content requires --namespace, --repo and --path');
    const ref = parseOption(argv, '--at') ?? 'HEAD';
    const response = await requestGitlab({
      method: 'GET',
      baseUrl: config.baseUrl,
      token: config.token,
      path: `/projects/${buildProjectId(ensureRequiredString(namespace, 'repo content requires --namespace, --repo and --path'), ensureRequiredString(repo, 'repo content requires --namespace, --repo and --path'))}/repository/files/${encodePath(path)}?ref=${encodeURIComponent(ref)}`,
    });
    return {
      path: response.data.file_path,
      encoding: response.data.encoding,
      content: response.data.content,
      decoded: response.data.encoding === 'base64' ? Buffer.from(response.data.content, 'base64').toString('utf8') : response.data.content,
    };
  }

  if (action === 'default-branch-get') {
    const repository = await requestGitlab({
      method: 'GET',
      baseUrl: config.baseUrl,
      token: config.token,
      path: `/projects/${buildProjectId(ensureRequiredString(namespace, 'repo default-branch-get requires --namespace and --repo'), ensureRequiredString(repo, 'repo default-branch-get requires --namespace and --repo'))}`,
    });
    return { name: repository.data.default_branch };
  }

  throw new CliError('VALIDATION_ERROR', `unsupported repo action: ${action}`);
}

async function runBranchCommand(argv, config) {
  const [action] = argv;
  const namespace = ensureRequiredString(parseOption(argv, '--namespace'), `branch ${action ?? 'command'} requires --namespace and --repo`);
  const repo = ensureRequiredString(parseOption(argv, '--repo'), `branch ${action ?? 'command'} requires --namespace and --repo`);
  const projectId = buildProjectId(namespace, repo);

  if (action === 'list') {
    return getGitlabArray({ baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/repository/branches?per_page=100` });
  }

  if (action === 'create') {
    const name = ensureRequiredString(parseOption(argv, '--name'), 'branch create requires --namespace, --repo, --name and --start-point');
    const startPoint = ensureRequiredString(parseOption(argv, '--start-point'), 'branch create requires --namespace, --repo, --name and --start-point');
    return (await requestGitlab({
      method: 'POST',
      baseUrl: config.baseUrl,
      token: config.token,
      path: `/projects/${projectId}/repository/branches`,
      body: { branch: name, ref: startPoint },
    })).data;
  }

  throw new CliError('VALIDATION_ERROR', `unsupported branch action: ${action}`);
}

async function runPrCommand(argv, config) {
  const [action] = argv;
  const namespace = ensureRequiredString(parseOption(argv, '--namespace'), `pr ${action ?? 'command'} requires --namespace and --repo`);
  const repo = ensureRequiredString(parseOption(argv, '--repo'), `pr ${action ?? 'command'} requires --namespace and --repo`);
  const projectId = buildProjectId(namespace, repo);
  const number = parseOption(argv, '--number');

  if (action === 'list') {
    const state = parseOption(argv, '--state') ?? 'opened';
    return getGitlabArray({ baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/merge_requests?scope=all&state=${encodeURIComponent(state)}&per_page=100` });
  }

  if (action === 'get') {
    return (await requestGitlab({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/merge_requests/${encodeURIComponent(ensureRequiredString(number, 'pr get requires --number'))}` })).data;
  }

  if (action === 'changes') {
    const response = await requestGitlab({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/merge_requests/${encodeURIComponent(ensureRequiredString(number, 'pr changes requires --number'))}/changes` });
    return response.data.changes ?? [];
  }

  if (action === 'diff') {
    const response = await requestGitlab({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/merge_requests/${encodeURIComponent(ensureRequiredString(number, 'pr diff requires --number'))}/changes` });
    return (response.data.changes ?? []).map((item) => item.diff ?? '').join('\n');
  }

  if (action === 'activities') {
    return getGitlabArray({ baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/merge_requests/${encodeURIComponent(ensureRequiredString(number, 'pr activities requires --number'))}/notes?per_page=100` });
  }

  if (action === 'create') {
    const title = ensureRequiredString(parseOption(argv, '--title'), 'pr create requires --title, --head and --base');
    const head = ensureRequiredString(parseOption(argv, '--head'), 'pr create requires --title, --head and --base');
    const base = ensureRequiredString(parseOption(argv, '--base'), 'pr create requires --title, --head and --base');
    const description = parseOption(argv, '--description');
    return (await requestGitlab({ method: 'POST', baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/merge_requests`, body: { title, source_branch: head, target_branch: base, ...(description ? { description } : {}) } })).data;
  }

  if (action === 'update') {
    const body = {};
    const title = parseOption(argv, '--title');
    const description = parseOption(argv, '--description');
    const base = parseOption(argv, '--base');
    if (title) body.title = title;
    if (description) body.description = description;
    if (base) body.target_branch = base;
    return (await requestGitlab({ method: 'PUT', baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/merge_requests/${encodeURIComponent(ensureRequiredString(number, 'pr update requires --number'))}`, body })).data;
  }

  if (action === 'comment') {
    const text = ensureRequiredString(parseOption(argv, '--text'), 'pr comment requires --number and --text');
    return (await requestGitlab({ method: 'POST', baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/merge_requests/${encodeURIComponent(ensureRequiredString(number, 'pr comment requires --number and --text'))}/notes`, body: { body: text } })).data;
  }

  if (action === 'review-comment') {
    const text = ensureRequiredString(parseOption(argv, '--text'), 'pr review-comment requires --number, --path, --line and --text');
    const path = ensureRequiredString(parseOption(argv, '--path'), 'pr review-comment requires --number, --path, --line and --text');
    const line = ensureRequiredString(parseOption(argv, '--line'), 'pr review-comment requires --number, --path, --line and --text');
    return (await requestGitlab({
      method: 'POST',
      baseUrl: config.baseUrl,
      token: config.token,
      path: `/projects/${projectId}/merge_requests/${encodeURIComponent(ensureRequiredString(number, 'pr review-comment requires --number, --path, --line and --text'))}/notes`,
      body: { body: `${text}\n\n${path}:${line}` },
    })).data;
  }

  if (action === 'approve') {
    return (await requestGitlab({ method: 'POST', baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/merge_requests/${encodeURIComponent(ensureRequiredString(number, 'pr approve requires --number'))}/approve` })).data;
  }

  throw new CliError('VALIDATION_ERROR', `unsupported pr action: ${action}`);
}

async function runCommitCommand(argv, config) {
  const [action] = argv;
  const namespace = ensureRequiredString(parseOption(argv, '--namespace'), `commit ${action ?? 'command'} requires --namespace and --repo`);
  const repo = ensureRequiredString(parseOption(argv, '--repo'), `commit ${action ?? 'command'} requires --namespace and --repo`);
  const projectId = buildProjectId(namespace, repo);
  const sha = parseOption(argv, '--sha');

  if (action === 'list') {
    return getGitlabArray({ baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/repository/commits?per_page=100` });
  }

  if (action === 'get') {
    return (await requestGitlab({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/repository/commits/${encodeURIComponent(ensureRequiredString(sha, 'commit get requires --sha'))}` })).data;
  }

  if (action === 'changes') {
    return (await requestGitlab({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/repository/commits/${encodeURIComponent(ensureRequiredString(sha, 'commit changes requires --sha'))}/diff` })).data;
  }

  if (action === 'pull-requests') {
    return (await requestGitlab({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path: `/projects/${projectId}/repository/commits/${encodeURIComponent(ensureRequiredString(sha, 'commit pull-requests requires --sha'))}/merge_requests` })).data;
  }

  throw new CliError('VALIDATION_ERROR', `unsupported commit action: ${action}`);
}

async function runRuntimeCommand(action, configPath) {
  if (action === 'version') {
    return {
      command: 'version',
      packageName: 'gitlab',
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
  let token = deps?.env?.GITLAB_TOKEN?.trim() || process.env.GITLAB_TOKEN?.trim();

  try {
    const [group, ...commandArgv] = argv;

    if (!group || isHelpToken(group)) {
      process.stdout.write(`${HELP_OUTPUT}\n`);
      return;
    }

    if (['repo', 'branch', 'pr', 'commit', 'config'].includes(group) && (commandArgv.length === 0 || isHelpToken(commandArgv[0]))) {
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

    if (group === 'repo') {
      printSuccess(await runRepoCommand(commandArgv, config));
      return;
    }

    if (group === 'branch') {
      printSuccess(await runBranchCommand(commandArgv, config));
      return;
    }

    if (group === 'pr') {
      printSuccess(await runPrCommand(commandArgv, config));
      return;
    }

    if (group === 'commit') {
      printSuccess(await runCommitCommand(commandArgv, config));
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
