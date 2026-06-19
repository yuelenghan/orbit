import { CliError } from '../lib/errors.js';
import { createBranchService } from '../services/branch.js';

export const SUPPORTED_BRANCH_ACTIONS = ['list', 'create'];

const BRANCH_ACTION_SUMMARIES = {
  list: 'List branches in one repository',
  create: 'Create one branch',
};

const BRANCH_ACTION_HELP = {
  list: ['github branch list', '', 'Usage:', '  github branch list --namespace <owner-or-org> --repo <name>'].join('\n'),
  create: ['github branch create', '', 'Usage:', '  github branch create --namespace <owner-or-org> --repo <name> --name <branch> --start-point <sha-or-ref>'].join('\n'),
};

function parseOption(argv, name) {
  const index = argv.indexOf(name);
  if (index === -1) return undefined;
  const value = argv[index + 1];
  return value?.startsWith('--') ? undefined : value;
}

export function getBranchHelp(action) {
  if (!action) {
    return [
      'github branch',
      '',
      'Usage:',
      '  github branch <action> [options]',
      '',
      'Actions:',
      ...SUPPORTED_BRANCH_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(8)} ${BRANCH_ACTION_SUMMARIES[supportedAction]}`),
    ].join('\n');
  }
  return BRANCH_ACTION_HELP[action];
}

export async function runBranchCommand(argv, client) {
  const [action] = argv;
  if (!action) throw new CliError('VALIDATION_ERROR', 'branch command requires an action');

  const service = createBranchService(client);

  if (action === 'list') {
    const namespace = parseOption(argv, '--namespace');
    const repo = parseOption(argv, '--repo');
    if (!namespace || !repo) throw new CliError('VALIDATION_ERROR', 'branch list requires --namespace and --repo');
    return service.list({ namespace, repo });
  }

  if (action === 'create') {
    const namespace = parseOption(argv, '--namespace');
    const repo = parseOption(argv, '--repo');
    const name = parseOption(argv, '--name');
    const startPoint = parseOption(argv, '--start-point');
    if (!namespace || !repo || !name || !startPoint) {
      throw new CliError('VALIDATION_ERROR', 'branch create requires --namespace, --repo, --name and --start-point');
    }
    return service.create({ namespace, repo, name, startPoint });
  }

  throw new CliError('VALIDATION_ERROR', `unsupported branch action: ${action}`);
}
