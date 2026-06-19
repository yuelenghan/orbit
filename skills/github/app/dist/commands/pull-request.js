import { CliError } from '../lib/errors.js';
import { createPullRequestService } from '../services/pull-request.js';

export const SUPPORTED_PR_ACTIONS = ['list', 'get', 'changes', 'diff', 'activities', 'create', 'update', 'comment', 'review-comment', 'approve', 'requested-reviewers'];

const PR_ACTION_SUMMARIES = {
  list: 'List pull requests',
  get: 'Get one pull request',
  changes: 'List changed files',
  diff: 'Read pull request diff',
  activities: 'Read pull request activity details',
  create: 'Create a pull request',
  update: 'Update pull request metadata',
  comment: 'Add a pull request comment',
  'review-comment': 'Add an inline review comment',
  approve: 'Approve a pull request',
  'requested-reviewers': 'List requested reviewers',
};

const PR_ACTION_HELP = {
  list: ['github pr list', '', 'Usage:', '  github pr list --namespace <owner-or-org> --repo <name> [--state <open|closed|all>] [--head <ref>] [--base <ref>]'].join('\n'),
  get: ['github pr get', '', 'Usage:', '  github pr get --namespace <owner-or-org> --repo <name> --number <id>'].join('\n'),
  changes: ['github pr changes', '', 'Usage:', '  github pr changes --namespace <owner-or-org> --repo <name> --number <id>'].join('\n'),
  diff: ['github pr diff', '', 'Usage:', '  github pr diff --namespace <owner-or-org> --repo <name> --number <id>'].join('\n'),
  activities: ['github pr activities', '', 'Usage:', '  github pr activities --namespace <owner-or-org> --repo <name> --number <id>'].join('\n'),
  create: ['github pr create', '', 'Usage:', '  github pr create --namespace <owner-or-org> --repo <name> --title <text> --head <ref> --base <ref> [--description <text>]'].join('\n'),
  update: ['github pr update', '', 'Usage:', '  github pr update --namespace <owner-or-org> --repo <name> --number <id> [--title <text>] [--description <text>] [--base <ref>]'].join('\n'),
  comment: ['github pr comment', '', 'Usage:', '  github pr comment --namespace <owner-or-org> --repo <name> --number <id> --text <text>'].join('\n'),
  'review-comment': ['github pr review-comment', '', 'Usage:', '  github pr review-comment --namespace <owner-or-org> --repo <name> --number <id> --commit-id <sha> --path <file> --line <n> --side RIGHT --text <text>'].join('\n'),
  approve: ['github pr approve', '', 'Usage:', '  github pr approve --namespace <owner-or-org> --repo <name> --number <id> [--body <text>]'].join('\n'),
  'requested-reviewers': ['github pr requested-reviewers', '', 'Usage:', '  github pr requested-reviewers --namespace <owner-or-org> --repo <name> --number <id>'].join('\n'),
};

function parseOption(argv, name) {
  const index = argv.indexOf(name);
  if (index === -1) return undefined;
  const value = argv[index + 1];
  return value?.startsWith('--') ? undefined : value;
}

export function getPullRequestHelp(action) {
  if (!action) {
    return [
      'github pr',
      '',
      'Usage:',
      '  github pr <action> [options]',
      '',
      'Actions:',
      ...SUPPORTED_PR_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(18)} ${PR_ACTION_SUMMARIES[supportedAction]}`),
    ].join('\n');
  }
  return PR_ACTION_HELP[action];
}

export async function runPullRequestCommand(argv, client) {
  const [action] = argv;
  if (!action) throw new CliError('VALIDATION_ERROR', 'pr command requires an action');

  const service = createPullRequestService(client);
  const namespace = parseOption(argv, '--namespace');
  const repo = parseOption(argv, '--repo');

  if (!['list'].includes(action) && (!namespace || !repo)) {
    throw new CliError('VALIDATION_ERROR', `pr ${action} requires --namespace and --repo`);
  }

  if (action === 'list') {
    if (!namespace || !repo) throw new CliError('VALIDATION_ERROR', 'pr list requires --namespace and --repo');
    return service.list({ namespace, repo, state: parseOption(argv, '--state') ?? 'open', head: parseOption(argv, '--head'), base: parseOption(argv, '--base') });
  }
  if (action === 'get') return service.get({ namespace, repo, number: parseOption(argv, '--number') });
  if (action === 'changes') return service.changes({ namespace, repo, number: parseOption(argv, '--number') });
  if (action === 'diff') return service.diff({ namespace, repo, number: parseOption(argv, '--number') });
  if (action === 'activities') return service.activities({ namespace, repo, number: parseOption(argv, '--number') });
  if (action === 'create') return service.create({ namespace, repo, title: parseOption(argv, '--title'), head: parseOption(argv, '--head'), base: parseOption(argv, '--base'), description: parseOption(argv, '--description') });
  if (action === 'update') return service.update({ namespace, repo, number: parseOption(argv, '--number'), title: parseOption(argv, '--title'), description: parseOption(argv, '--description'), base: parseOption(argv, '--base') });
  if (action === 'comment') return service.comment({ namespace, repo, number: parseOption(argv, '--number'), text: parseOption(argv, '--text') });
  if (action === 'review-comment') return service.reviewComment({ namespace, repo, number: parseOption(argv, '--number'), commitId: parseOption(argv, '--commit-id'), path: parseOption(argv, '--path'), line: Number.parseInt(parseOption(argv, '--line'), 10), side: parseOption(argv, '--side') ?? 'RIGHT', text: parseOption(argv, '--text') });
  if (action === 'approve') return service.approve({ namespace, repo, number: parseOption(argv, '--number'), body: parseOption(argv, '--body') });
  if (action === 'requested-reviewers') return service.requestedReviewers({ namespace, repo, number: parseOption(argv, '--number') });

  throw new CliError('VALIDATION_ERROR', `unsupported pr action: ${action}`);
}
