import { CliError } from '../lib/errors.js';
import { createRepositoryService } from '../services/repository.js';

export const SUPPORTED_REPO_ACTIONS = ['list', 'get', 'search', 'content', 'default-branch-get'];

const REPO_ACTION_SUMMARIES = {
  list: 'List repositories in a namespace',
  get: 'Get one repository',
  search: 'Search repositories',
  content: 'Read repository file content',
  'default-branch-get': 'Read the default branch',
};

const REPO_ACTION_HELP = {
  list: ['github repo list', '', 'Usage:', '  github repo list --namespace <owner-or-org>'].join('\n'),
  get: ['github repo get', '', 'Usage:', '  github repo get --namespace <owner-or-org> --repo <name>'].join('\n'),
  search: ['github repo search', '', 'Usage:', '  github repo search --query <text>'].join('\n'),
  content: ['github repo content', '', 'Usage:', '  github repo content --namespace <owner-or-org> --repo <name> --path <path> [--at <ref>]'].join('\n'),
  'default-branch-get': ['github repo default-branch-get', '', 'Usage:', '  github repo default-branch-get --namespace <owner-or-org> --repo <name>'].join('\n'),
};

function parseOption(argv, name) {
  const index = argv.indexOf(name);
  if (index === -1) return undefined;
  const value = argv[index + 1];
  return value?.startsWith('--') ? undefined : value;
}

export function getRepositoryHelp(action) {
  if (!action) {
    return [
      'github repo',
      '',
      'Usage:',
      '  github repo <action> [options]',
      '',
      'Actions:',
      ...SUPPORTED_REPO_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(18)} ${REPO_ACTION_SUMMARIES[supportedAction]}`),
    ].join('\n');
  }

  return REPO_ACTION_HELP[action];
}

export async function runRepositoryCommand(argv, client) {
  const [action] = argv;
  if (!action) throw new CliError('VALIDATION_ERROR', 'repo command requires an action');

  const service = createRepositoryService(client);

  if (action === 'list') {
    const namespace = parseOption(argv, '--namespace');
    if (!namespace) throw new CliError('VALIDATION_ERROR', 'repo list requires --namespace');
    return service.list({ namespace });
  }

  if (action === 'get') {
    const namespace = parseOption(argv, '--namespace');
    const repo = parseOption(argv, '--repo');
    if (!namespace || !repo) throw new CliError('VALIDATION_ERROR', 'repo get requires --namespace and --repo');
    return service.get({ namespace, repo });
  }

  if (action === 'search') {
    const query = parseOption(argv, '--query');
    if (!query) throw new CliError('VALIDATION_ERROR', 'repo search requires --query');
    return service.search({ query });
  }

  if (action === 'content') {
    const namespace = parseOption(argv, '--namespace');
    const repo = parseOption(argv, '--repo');
    const path = parseOption(argv, '--path');
    const ref = parseOption(argv, '--at');
    if (!namespace || !repo || !path) throw new CliError('VALIDATION_ERROR', 'repo content requires --namespace, --repo and --path');
    return service.content({ namespace, repo, path, ref });
  }

  if (action === 'default-branch-get') {
    const namespace = parseOption(argv, '--namespace');
    const repo = parseOption(argv, '--repo');
    if (!namespace || !repo) throw new CliError('VALIDATION_ERROR', 'repo default-branch-get requires --namespace and --repo');
    return service.defaultBranchGet({ namespace, repo });
  }

  throw new CliError('VALIDATION_ERROR', `unsupported repo action: ${action}`);
}
