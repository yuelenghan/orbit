import { CliError } from '../lib/errors.js';
import { createCommitService } from '../services/commit.js';

export const SUPPORTED_COMMIT_ACTIONS = ['list', 'get', 'changes', 'pull-requests'];

const COMMIT_ACTION_SUMMARIES = {
  list: 'List repository commits',
  get: 'Get one commit',
  changes: 'Read changed files for a commit',
  'pull-requests': 'List pull requests associated with a commit',
};

const COMMIT_ACTION_HELP = {
  list: ['github commit list', '', 'Usage:', '  github commit list --namespace <owner-or-org> --repo <name>'].join('\n'),
  get: ['github commit get', '', 'Usage:', '  github commit get --namespace <owner-or-org> --repo <name> --sha <commit-sha>'].join('\n'),
  changes: ['github commit changes', '', 'Usage:', '  github commit changes --namespace <owner-or-org> --repo <name> --sha <commit-sha>'].join('\n'),
  'pull-requests': ['github commit pull-requests', '', 'Usage:', '  github commit pull-requests --namespace <owner-or-org> --repo <name> --sha <commit-sha>'].join('\n'),
};

function parseOption(argv, name) {
  const index = argv.indexOf(name);
  if (index === -1) return undefined;
  const value = argv[index + 1];
  return value?.startsWith('--') ? undefined : value;
}

export function getCommitHelp(action) {
  if (!action) {
    return [
      'github commit',
      '',
      'Usage:',
      '  github commit <action> [options]',
      '',
      'Actions:',
      ...SUPPORTED_COMMIT_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(18)} ${COMMIT_ACTION_SUMMARIES[supportedAction]}`),
    ].join('\n');
  }
  return COMMIT_ACTION_HELP[action];
}

export async function runCommitCommand(argv, client) {
  const [action] = argv;
  if (!action) throw new CliError('VALIDATION_ERROR', 'commit command requires an action');

  const service = createCommitService(client);
  const namespace = parseOption(argv, '--namespace');
  const repo = parseOption(argv, '--repo');

  if (!namespace || !repo) {
    throw new CliError('VALIDATION_ERROR', `commit ${action} requires --namespace and --repo`);
  }

  if (action === 'list') return service.list({ namespace, repo });
  if (action === 'get') return service.get({ namespace, repo, sha: parseOption(argv, '--sha') });
  if (action === 'changes') return service.changes({ namespace, repo, sha: parseOption(argv, '--sha') });
  if (action === 'pull-requests') return service.pullRequests({ namespace, repo, sha: parseOption(argv, '--sha') });

  throw new CliError('VALIDATION_ERROR', `unsupported commit action: ${action}`);
}
