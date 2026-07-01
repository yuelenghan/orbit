#!/usr/bin/env node
import { mkdir, open, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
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
const DEFAULT_CONFIG_PATH = join(homedir(), '.config', 'obsidian-cli', 'config.json');
const SUPPORTED_RUNTIME_TARGETS = ['darwin-arm64', 'darwin-x64', 'linux-arm64', 'linux-x64', 'win32-x64'];
const HELP_TOKENS = new Set(['--help', '-h']);

const HELP_OUTPUT = [
  'obsidian-cli',
  '',
  'Usage:',
  '  obsidian <command-group> <command> [options]',
  '',
  'Command groups:',
  '  content  Vault note commands',
  '  config   Local config commands',
  '  version  Runtime version diagnostics',
  '  doctor   Runtime health diagnostics',
].join('\n');

const GROUP_HELP = {
  content: [
    'obsidian content',
    '',
    'Usage:',
    '  obsidian content <action> [options]',
    '',
    'Actions:',
    '  search      Search vault note contents',
    '  get         Read one note',
    '  create      Create one note',
    '  update      Replace note body',
    '  label-add   Add one YAML frontmatter tag',
  ].join('\n'),
  config: [
    'obsidian config',
    '',
    'Usage:',
    '  obsidian config <action> [options]',
    '',
    'Actions:',
    '  set     Store vault path locally',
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

function printSuccess(data) {
  process.stdout.write(`${JSON.stringify({ ok: true, data })}\n`);
}

function printError(error) {
  process.stderr.write(`${JSON.stringify({ ok: false, error: { code: error.code, message: String(error.message) } })}\n`);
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
    vaultPath: ensureRequiredString(parsed.vaultPath, 'stored config is invalid: vaultPath is required'),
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
    return { ok: true, vaultPath: config.vaultPath };
  } catch (error) {
    if (error instanceof CliError) {
      return { ok: false, code: error.code, message: error.message };
    }
    return { ok: false, code: 'CONFIG_ERROR', message: 'stored config is unreadable' };
  }
}

function normalizeRelativeNotePath(notePath) {
  return notePath.split(/[\\/]+/).filter(Boolean).join('/');
}

function toVaultFilePath(vaultPath, notePath) {
  const normalized = normalizeRelativeNotePath(notePath);
  if (!normalized.endsWith('.md')) {
    throw new CliError('VALIDATION_ERROR', 'note path must end with .md');
  }
  return join(vaultPath, ...normalized.split('/'));
}

function splitFrontmatter(content) {
  if (!content.startsWith('---\n')) {
    return { frontmatter: null, body: content };
  }

  const closingIndex = content.indexOf('\n---\n', 4);
  if (closingIndex === -1) {
    return { frontmatter: null, body: content };
  }

  return {
    frontmatter: content.slice(4, closingIndex),
    body: content.slice(closingIndex + 5),
  };
}

function parseTags(frontmatter) {
  if (!frontmatter) return [];
  const match = frontmatter.match(/(^|\n)tags:\n((?:\s+- .+\n?)*)/);
  if (!match) return [];
  return match[2]
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('- '))
    .map((line) => line.slice(2).trim())
    .filter(Boolean);
}

function buildFrontmatter(tags) {
  if (!tags.length) return '';
  return `---\ntags:\n${tags.map((tag) => `  - ${tag}`).join('\n')}\n---\n\n`;
}

async function listMarkdownFiles(rootDir) {
  const entries = await readdir(rootDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(rootDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listMarkdownFiles(path));
      continue;
    }
    if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(path);
    }
  }

  return files;
}

async function ensureVaultPathExists(vaultPath) {
  await mkdir(vaultPath, { recursive: true });
  const info = await stat(vaultPath);
  if (!info.isDirectory()) {
    throw new CliError('CONFIG_ERROR', 'vaultPath is not a directory');
  }
}

async function runConfigCommand(argv, configPath) {
  const [action] = argv;
  if (!action) {
    throw new CliError('VALIDATION_ERROR', 'config command requires an action');
  }

  if (action === 'set') {
    const vaultPath = ensureRequiredString(parseOption(argv, '--vault-path'), 'config set requires --vault-path');
    await ensureVaultPathExists(vaultPath);
    await writeStoredConfig({ configPath, config: { vaultPath } });
    return { vaultPath };
  }

  if (action === 'get') {
    const config = await readStoredConfig(configPath);
    return { vaultPath: config.vaultPath };
  }

  if (action === 'clear') {
    await clearStoredConfig(configPath);
    return { cleared: true };
  }

  throw new CliError('VALIDATION_ERROR', `unsupported config action: ${action}`);
}

async function runContentCommand(argv, config) {
  const [action] = argv;

  if (action === 'search') {
    const query = ensureRequiredString(parseOption(argv, '--query'), 'content search requires --query');
    const files = await listMarkdownFiles(config.vaultPath);
    const normalized = query.toLowerCase();
    const matches = [];
    for (const file of files) {
      const content = await readFile(file, 'utf8');
      if (!content.toLowerCase().includes(normalized)) {
        continue;
      }
      matches.push({ path: normalizeRelativeNotePath(relative(config.vaultPath, file)), title: file.split(sep).at(-1)?.replace(/\.md$/, '') ?? '' });
    }
    return matches;
  }

  if (action === 'get') {
    const notePath = ensureRequiredString(parseOption(argv, '--path'), 'content get requires --path');
    const fullPath = toVaultFilePath(config.vaultPath, notePath);
    const content = await readFile(fullPath, 'utf8');
    const parsed = splitFrontmatter(content);
    return {
      path: normalizeRelativeNotePath(notePath),
      body: parsed.body,
      labels: parseTags(parsed.frontmatter),
      raw: content,
    };
  }

  if (action === 'create') {
    const space = ensureRequiredString(parseOption(argv, '--space'), 'content create requires --space, --title and --body');
    const title = ensureRequiredString(parseOption(argv, '--title'), 'content create requires --space, --title and --body');
    const body = ensureRequiredString(parseOption(argv, '--body'), 'content create requires --space, --title and --body');
    const parentRef = parseOption(argv, '--parent-ref');
    const relativePath = normalizeRelativeNotePath(parentRef ? `${space}/${parentRef}/${title}.md` : `${space}/${title}.md`);
    const fullPath = toVaultFilePath(config.vaultPath, relativePath);
    await mkdir(dirname(fullPath), { recursive: true });
    await writeFile(fullPath, body, 'utf8');
    return { path: relativePath, title, created: true };
  }

  if (action === 'update') {
    const notePath = ensureRequiredString(parseOption(argv, '--path'), 'content update requires --path and --body');
    const body = ensureRequiredString(parseOption(argv, '--body'), 'content update requires --path and --body');
    const fullPath = toVaultFilePath(config.vaultPath, notePath);
    const existing = await readFile(fullPath, 'utf8');
    const parsed = splitFrontmatter(existing);
    const tags = parseTags(parsed.frontmatter);
    const nextContent = `${buildFrontmatter(tags)}${body}`;
    await writeFile(fullPath, nextContent, 'utf8');
    return { path: normalizeRelativeNotePath(notePath), updated: true };
  }

  if (action === 'label-add') {
    const notePath = ensureRequiredString(parseOption(argv, '--path'), 'content label-add requires --path and --label');
    const label = ensureRequiredString(parseOption(argv, '--label'), 'content label-add requires --path and --label');
    const fullPath = toVaultFilePath(config.vaultPath, notePath);
    const existing = await readFile(fullPath, 'utf8');
    const parsed = splitFrontmatter(existing);
    const tags = [...new Set([...parseTags(parsed.frontmatter), label])];
    const nextContent = `${buildFrontmatter(tags)}${parsed.body}`;
    await writeFile(fullPath, nextContent, 'utf8');
    return { path: normalizeRelativeNotePath(notePath), labels: tags };
  }

  throw new CliError('VALIDATION_ERROR', `unsupported content action: ${action}`);
}

async function runRuntimeCommand(action, configPath) {
  if (action === 'version') {
    return {
      command: 'version',
      packageName: 'obsidian',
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
        { name: 'config-readable', ok: storedConfigStatus.ok, ...(storedConfigStatus.ok ? { vaultPath: storedConfigStatus.vaultPath } : { code: storedConfigStatus.code, message: storedConfigStatus.message }) },
      ],
    };
  }

  throw new CliError('VALIDATION_ERROR', `unsupported runtime action: ${action}`);
}

export async function runCli(argv, deps) {
  try {
    const [group, ...commandArgv] = argv;

    if (!group || isHelpToken(group)) {
      process.stdout.write(`${HELP_OUTPUT}\n`);
      return;
    }

    if (['content', 'config'].includes(group) && (commandArgv.length === 0 || isHelpToken(commandArgv[0]))) {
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

    if (group === 'content') {
      printSuccess(await runContentCommand(commandArgv, config));
      return;
    }

    throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group}`);
  } catch (error) {
    process.exitCode = 1;
    if (error instanceof CliError) {
      printError(error);
      return;
    }

    printError(new CliError('REQUEST_FAILED', error instanceof Error ? error.message : 'Unknown error'));
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  void runCli(process.argv.slice(2)).then(() => {
    if (process.exitCode === undefined) {
      process.exitCode = 0;
    }
  });
}
