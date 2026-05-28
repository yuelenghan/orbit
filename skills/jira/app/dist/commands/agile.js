import { CliError } from '../lib/errors.js';
export const SUPPORTED_AGILE_RESOURCES = ['board', 'sprint', 'epic', 'backlog', 'issue'];
const SUPPORTED_BOARD_ACTIONS = ['list', 'get', 'backlog', 'configuration', 'epics', 'active-sprint', 'create', 'delete', 'issues', 'versions', 'projects', 'properties', 'property-get', 'property-set', 'property-delete', 'settings', 'settings-set'];
const SUPPORTED_SPRINT_ACTIONS = ['list', 'get', 'issues', 'create', 'update', 'delete', 'move-issues', 'swap', 'properties', 'property-get', 'property-set', 'property-delete'];
const SUPPORTED_EPIC_ACTIONS = ['issues', 'get', 'update', 'move-issues', 'remove-issues', 'no-epic-issues', 'rank'];
const SUPPORTED_BACKLOG_ACTIONS = ['move-issues'];
const SUPPORTED_ISSUE_ACTIONS = ['get', 'rank', 'estimation', 'set-estimation'];
const AGILE_HELP = [
    'jira agile',
    '',
    'Usage:',
    '  jira agile <resource> <action> [options]',
    '',
    'Resources:',
    '  board    Jira board commands',
    '  sprint   Jira sprint commands',
    '  epic     Jira epic commands',
    '  backlog  Jira backlog commands',
    '  issue    Jira agile issue commands',
].join('\n');
const BOARD_HELP = [
    'jira agile board',
    '',
    'Usage:',
    '  jira agile board <action> [options]',
    '',
    'Actions:',
    '  list                           List boards',
    '  get --id <BOARD_ID>           Get board by id',
    '  backlog --board <BOARD_ID>    List board backlog issues',
    '  configuration --board <BOARD_ID>  Get board configuration',
    '  epics --board <BOARD_ID>      List board epics',
    '  active-sprint --board <BOARD_ID>  Get active sprint for board',
    '  create --name <NAME> --type <TYPE> --filter-id <FILTER_ID>  Create a board',
    '  delete --id <BOARD_ID>        Delete a board',
    '  issues --board <BOARD_ID>     List board issues',
    '  versions --board <BOARD_ID>   List board versions',
    '  projects --board <BOARD_ID>   List board projects',
    '  properties --board <BOARD_ID>  List board properties',
    '  property-get --board <BOARD_ID> --property <KEY>  Get a board property',
    '  property-set --board <BOARD_ID> --property <KEY> --value <JSON>  Set a board property',
    '  property-delete --board <BOARD_ID> --property <KEY>  Delete a board property',
    '  settings --board <BOARD_ID>   Get board refined-velocity settings',
    '  settings-set --board <BOARD_ID> --payload-json <JSON>  Set board refined-velocity settings',
].join('\n');
const SPRINT_HELP = [
    'jira agile sprint',
    '',
    'Usage:',
    '  jira agile sprint <action> [options]',
    '',
    'Actions:',
    '  list --board <BOARD_ID>                       List board sprints',
    '  get --id <SPRINT_ID>                          Get sprint by id',
    '  issues --id <SPRINT_ID>                       List sprint issues',
    '  create --board <BOARD_ID> --name <NAME>       Create a sprint',
    '  update --id <SPRINT_ID> [--name] [--state]    Update a sprint',
    '  delete --id <SPRINT_ID>                       Delete a sprint',
    '  move-issues --id <SPRINT_ID> --issues <KEYS>  Move issues to sprint',
    '  swap --id <SPRINT_ID> --swap-with <ID>        Swap sprint position',
    '  properties --id <SPRINT_ID>                   List sprint properties',
    '  property-get --id <SPRINT_ID> --property <KEY>  Get a sprint property',
    '  property-set --id <SPRINT_ID> --property <KEY> --value <JSON>  Set a sprint property',
    '  property-delete --id <SPRINT_ID> --property <KEY>  Delete a sprint property',
].join('\n');
const EPIC_HELP = [
    'jira agile epic',
    '',
    'Usage:',
    '  jira agile epic <action> [options]',
    '',
    'Actions:',
    '  issues --id <EPIC_ID>                     List epic issues',
    '  get --id <EPIC_ID>                        Get epic by id',
    '  update --id <EPIC_ID> [--name] [--done]   Update an epic',
    '  move-issues --id <EPIC_ID> --issues <KEYS>  Move issues to epic',
    '  remove-issues --issues <KEYS>             Remove issues from their epic',
    '  no-epic-issues                            List issues without an epic',
    '  rank --id <EPIC_ID> [--before <ID>] [--after <ID>]  Rank an epic',
].join('\n');
const BACKLOG_HELP = [
    'jira agile backlog',
    '',
    'Usage:',
    '  jira agile backlog <action> [options]',
    '',
    'Actions:',
    '  move-issues --issues <KEYS>   Move issues to backlog',
].join('\n');
const ISSUE_HELP = [
    'jira agile issue',
    '',
    'Usage:',
    '  jira agile issue <action> [options]',
    '',
    'Actions:',
    '  get --key <ISSUE_KEY>                                      Get agile issue details',
    '  rank --issues <KEYS> [--before <KEY>] [--after <KEY>]      Rank issues',
    '  estimation --key <ISSUE_KEY> --board <BOARD_ID>            Get issue estimation',
    '  set-estimation --key <ISSUE_KEY> --board <BOARD_ID> --value <VALUE>  Set issue estimation',
].join('\n');
const BOARD_ACTION_HELP = {
    list: [
        'jira agile board list',
        '',
        'Usage:',
        '  jira agile board list',
    ].join('\n'),
    get: [
        'jira agile board get',
        '',
        'Usage:',
        '  jira agile board get --id <BOARD_ID>',
    ].join('\n'),
    backlog: [
        'jira agile board backlog',
        '',
        'Usage:',
        '  jira agile board backlog --board <BOARD_ID>',
    ].join('\n'),
    configuration: [
        'jira agile board configuration',
        '',
        'Usage:',
        '  jira agile board configuration --board <BOARD_ID>',
    ].join('\n'),
    epics: [
        'jira agile board epics',
        '',
        'Usage:',
        '  jira agile board epics --board <BOARD_ID>',
    ].join('\n'),
    'active-sprint': [
        'jira agile board active-sprint',
        '',
        'Usage:',
        '  jira agile board active-sprint --board <BOARD_ID>',
    ].join('\n'),
    create: [
        'jira agile board create',
        '',
        'Usage:',
        '  jira agile board create --name <NAME> --type <TYPE> --filter-id <FILTER_ID>',
    ].join('\n'),
    delete: [
        'jira agile board delete',
        '',
        'Usage:',
        '  jira agile board delete --id <BOARD_ID>',
    ].join('\n'),
    issues: [
        'jira agile board issues',
        '',
        'Usage:',
        '  jira agile board issues --board <BOARD_ID>',
    ].join('\n'),
    versions: [
        'jira agile board versions',
        '',
        'Usage:',
        '  jira agile board versions --board <BOARD_ID>',
    ].join('\n'),
    projects: [
        'jira agile board projects',
        '',
        'Usage:',
        '  jira agile board projects --board <BOARD_ID>',
    ].join('\n'),
    properties: [
        'jira agile board properties',
        '',
        'Usage:',
        '  jira agile board properties --board <BOARD_ID>',
    ].join('\n'),
    'property-get': [
        'jira agile board property-get',
        '',
        'Usage:',
        '  jira agile board property-get --board <BOARD_ID> --property <KEY>',
    ].join('\n'),
    'property-set': [
        'jira agile board property-set',
        '',
        'Usage:',
        '  jira agile board property-set --board <BOARD_ID> --property <KEY> --value <JSON>',
    ].join('\n'),
    'property-delete': [
        'jira agile board property-delete',
        '',
        'Usage:',
        '  jira agile board property-delete --board <BOARD_ID> --property <KEY>',
    ].join('\n'),
    settings: [
        'jira agile board settings',
        '',
        'Usage:',
        '  jira agile board settings --board <BOARD_ID>',
    ].join('\n'),
    'settings-set': [
        'jira agile board settings-set',
        '',
        'Usage:',
        '  jira agile board settings-set --board <BOARD_ID> --payload-json <JSON>',
    ].join('\n'),
};
const SPRINT_ACTION_HELP = {
    list: [
        'jira agile sprint list',
        '',
        'Usage:',
        '  jira agile sprint list --board <BOARD_ID>',
    ].join('\n'),
    get: [
        'jira agile sprint get',
        '',
        'Usage:',
        '  jira agile sprint get --id <SPRINT_ID>',
    ].join('\n'),
    issues: [
        'jira agile sprint issues',
        '',
        'Usage:',
        '  jira agile sprint issues --id <SPRINT_ID>',
    ].join('\n'),
    create: [
        'jira agile sprint create',
        '',
        'Usage:',
        '  jira agile sprint create --board <BOARD_ID> --name <NAME>',
    ].join('\n'),
    update: [
        'jira agile sprint update',
        '',
        'Usage:',
        '  jira agile sprint update --id <SPRINT_ID> [--name <NAME>] [--state <STATE>]',
    ].join('\n'),
    delete: [
        'jira agile sprint delete',
        '',
        'Usage:',
        '  jira agile sprint delete --id <SPRINT_ID>',
    ].join('\n'),
    'move-issues': [
        'jira agile sprint move-issues',
        '',
        'Usage:',
        '  jira agile sprint move-issues --id <SPRINT_ID> --issues <KEY1,KEY2,...>',
    ].join('\n'),
    swap: [
        'jira agile sprint swap',
        '',
        'Usage:',
        '  jira agile sprint swap --id <SPRINT_ID> --swap-with <SPRINT_ID>',
    ].join('\n'),
    properties: [
        'jira agile sprint properties',
        '',
        'Usage:',
        '  jira agile sprint properties --id <SPRINT_ID>',
    ].join('\n'),
    'property-get': [
        'jira agile sprint property-get',
        '',
        'Usage:',
        '  jira agile sprint property-get --id <SPRINT_ID> --property <KEY>',
    ].join('\n'),
    'property-set': [
        'jira agile sprint property-set',
        '',
        'Usage:',
        '  jira agile sprint property-set --id <SPRINT_ID> --property <KEY> --value <JSON>',
    ].join('\n'),
    'property-delete': [
        'jira agile sprint property-delete',
        '',
        'Usage:',
        '  jira agile sprint property-delete --id <SPRINT_ID> --property <KEY>',
    ].join('\n'),
};
const EPIC_ACTION_HELP = {
    issues: [
        'jira agile epic issues',
        '',
        'Usage:',
        '  jira agile epic issues --id <EPIC_ID>',
    ].join('\n'),
    get: [
        'jira agile epic get',
        '',
        'Usage:',
        '  jira agile epic get --id <EPIC_ID>',
    ].join('\n'),
    update: [
        'jira agile epic update',
        '',
        'Usage:',
        '  jira agile epic update --id <EPIC_ID> [--name <NAME>] [--done]',
    ].join('\n'),
    'move-issues': [
        'jira agile epic move-issues',
        '',
        'Usage:',
        '  jira agile epic move-issues --id <EPIC_ID> --issues <KEY1,KEY2,...>',
    ].join('\n'),
    'remove-issues': [
        'jira agile epic remove-issues',
        '',
        'Usage:',
        '  jira agile epic remove-issues --issues <KEY1,KEY2,...>',
    ].join('\n'),
    'no-epic-issues': [
        'jira agile epic no-epic-issues',
        '',
        'Usage:',
        '  jira agile epic no-epic-issues',
    ].join('\n'),
    rank: [
        'jira agile epic rank',
        '',
        'Usage:',
        '  jira agile epic rank --id <EPIC_ID> [--before <EPIC_ID>] [--after <EPIC_ID>]',
    ].join('\n'),
};
const BACKLOG_ACTION_HELP = {
    'move-issues': [
        'jira agile backlog move-issues',
        '',
        'Usage:',
        '  jira agile backlog move-issues --issues <KEY1,KEY2,...>',
    ].join('\n'),
};
const ISSUE_ACTION_HELP = {
    get: [
        'jira agile issue get',
        '',
        'Usage:',
        '  jira agile issue get --key <ISSUE_KEY>',
    ].join('\n'),
    rank: [
        'jira agile issue rank',
        '',
        'Usage:',
        '  jira agile issue rank --issues <KEY1,KEY2,...> [--before <KEY>] [--after <KEY>]',
    ].join('\n'),
    estimation: [
        'jira agile issue estimation',
        '',
        'Usage:',
        '  jira agile issue estimation --key <ISSUE_KEY> --board <BOARD_ID>',
    ].join('\n'),
    'set-estimation': [
        'jira agile issue set-estimation',
        '',
        'Usage:',
        '  jira agile issue set-estimation --key <ISSUE_KEY> --board <BOARD_ID> --value <VALUE>',
    ].join('\n'),
};
function parseOption(argv, name) {
    const index = argv.indexOf(name);
    if (index === -1)
        return undefined;
    const value = argv[index + 1];
    return value?.startsWith('--') ? undefined : value;
}
function assertOptionValueProvided(argv, name, context) {
    const index = argv.indexOf(name);
    if (index === -1)
        return;
    const value = argv[index + 1];
    if (!value || value.startsWith('--')) {
        throw new CliError('VALIDATION_ERROR', `${context} requires a value for ${name}`);
    }
}
function assertNoUnsupportedOptions(argv, context, allowedOptions) {
    const allowed = new Set(allowedOptions);
    const unsupported = argv.filter((token) => token.startsWith('--') && !allowed.has(token));
    if (unsupported.length > 0) {
        throw new CliError('VALIDATION_ERROR', `${context} received unsupported option(s): ${unsupported.join(', ')}`);
    }
}
function assertNoStrayArgs(argv, context, allowedOptions) {
    const allowed = new Set(allowedOptions);
    const strayArgs = [];
    for (let index = 0; index < argv.length; index += 1) {
        const token = argv[index];
        if (token.startsWith('--')) {
            if (allowed.has(token)) {
                const value = argv[index + 1];
                if (value && !value.startsWith('--')) {
                    index += 1;
                }
            }
            continue;
        }
        strayArgs.push(token);
    }
    if (strayArgs.length > 0) {
        throw new CliError('VALIDATION_ERROR', `${context} received stray argument(s): ${strayArgs.join(', ')}`);
    }
}
function parseRequiredPositiveInteger(argv, optionName, context) {
    assertOptionValueProvided(argv, optionName, context);
    const rawValue = parseOption(argv, optionName)?.trim();
    if (!rawValue) {
        throw new CliError('VALIDATION_ERROR', `${context} requires ${optionName}`);
    }
    const parsed = Number(rawValue);
    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        throw new CliError('VALIDATION_ERROR', `${context} requires ${optionName} to be a positive integer`);
    }
    return parsed;
}
export function getAgileHelp(resource, action) {
    if (!resource) {
        return AGILE_HELP;
    }
    if (resource === 'board') {
        if (!action) {
            return BOARD_HELP;
        }
        return BOARD_ACTION_HELP[action];
    }
    if (resource === 'sprint') {
        if (!action) {
            return SPRINT_HELP;
        }
        return SPRINT_ACTION_HELP[action];
    }
    if (resource === 'epic') {
        if (!action) {
            return EPIC_HELP;
        }
        return EPIC_ACTION_HELP[action];
    }
    if (resource === 'backlog') {
        if (!action) {
            return BACKLOG_HELP;
        }
        return BACKLOG_ACTION_HELP[action];
    }
    if (resource === 'issue') {
        if (!action) {
            return ISSUE_HELP;
        }
        return ISSUE_ACTION_HELP[action];
    }
    return undefined;
}
async function runBoardAction(action, argv, deps) {
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'agile board requires an action');
    }
    if (action === 'list') {
        assertNoUnsupportedOptions(argv, 'agile board list', []);
        assertNoStrayArgs(argv, 'agile board list', []);
        return deps.agileService.listBoards();
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'agile board get', ['--id']);
        assertNoStrayArgs(argv, 'agile board get', ['--id']);
        const boardId = parseRequiredPositiveInteger(argv, '--id', 'agile board get');
        return deps.agileService.getBoard(boardId);
    }
    if (action === 'backlog') {
        assertNoUnsupportedOptions(argv, 'agile board backlog', ['--board']);
        assertNoStrayArgs(argv, 'agile board backlog', ['--board']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board backlog');
        return deps.agileService.getBoardBacklog(boardId);
    }
    if (action === 'configuration') {
        assertNoUnsupportedOptions(argv, 'agile board configuration', ['--board']);
        assertNoStrayArgs(argv, 'agile board configuration', ['--board']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board configuration');
        return deps.agileService.getBoardConfiguration(boardId);
    }
    if (action === 'epics') {
        assertNoUnsupportedOptions(argv, 'agile board epics', ['--board']);
        assertNoStrayArgs(argv, 'agile board epics', ['--board']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board epics');
        return deps.agileService.listBoardEpics(boardId);
    }
    if (action === 'active-sprint') {
        assertNoUnsupportedOptions(argv, 'agile board active-sprint', ['--board']);
        assertNoStrayArgs(argv, 'agile board active-sprint', ['--board']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board active-sprint');
        return deps.agileService.getActiveSprintForBoard(boardId);
    }
    if (action === 'create') {
        assertNoUnsupportedOptions(argv, 'agile board create', ['--name', '--type', '--filter-id']);
        assertNoStrayArgs(argv, 'agile board create', ['--name', '--type', '--filter-id']);
        assertOptionValueProvided(argv, '--name', 'agile board create');
        assertOptionValueProvided(argv, '--type', 'agile board create');
        const name = parseOption(argv, '--name');
        if (!name)
            throw new CliError('VALIDATION_ERROR', 'agile board create requires --name');
        const type = parseOption(argv, '--type');
        if (!type)
            throw new CliError('VALIDATION_ERROR', 'agile board create requires --type');
        const filterId = parseRequiredPositiveInteger(argv, '--filter-id', 'agile board create');
        return deps.agileService.createBoard({ name, type, filterId });
    }
    if (action === 'delete') {
        assertNoUnsupportedOptions(argv, 'agile board delete', ['--id']);
        assertNoStrayArgs(argv, 'agile board delete', ['--id']);
        const boardId = parseRequiredPositiveInteger(argv, '--id', 'agile board delete');
        return deps.agileService.deleteBoard(boardId);
    }
    if (action === 'issues') {
        assertNoUnsupportedOptions(argv, 'agile board issues', ['--board']);
        assertNoStrayArgs(argv, 'agile board issues', ['--board']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board issues');
        return deps.agileService.listBoardIssues(boardId);
    }
    if (action === 'versions') {
        assertNoUnsupportedOptions(argv, 'agile board versions', ['--board']);
        assertNoStrayArgs(argv, 'agile board versions', ['--board']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board versions');
        return deps.agileService.listBoardVersions(boardId);
    }
    if (action === 'projects') {
        assertNoUnsupportedOptions(argv, 'agile board projects', ['--board']);
        assertNoStrayArgs(argv, 'agile board projects', ['--board']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board projects');
        return deps.agileService.listBoardProjects(boardId);
    }
    if (action === 'properties') {
        assertNoUnsupportedOptions(argv, 'agile board properties', ['--board']);
        assertNoStrayArgs(argv, 'agile board properties', ['--board']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board properties');
        return deps.agileService.listBoardProperties(boardId);
    }
    if (action === 'property-get') {
        assertNoUnsupportedOptions(argv, 'agile board property-get', ['--board', '--property']);
        assertNoStrayArgs(argv, 'agile board property-get', ['--board', '--property']);
        assertOptionValueProvided(argv, '--property', 'agile board property-get');
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board property-get');
        const property = parseOption(argv, '--property');
        if (!property)
            throw new CliError('VALIDATION_ERROR', 'agile board property-get requires --property');
        return deps.agileService.getBoardProperty(boardId, property);
    }
    if (action === 'property-set') {
        assertNoUnsupportedOptions(argv, 'agile board property-set', ['--board', '--property', '--value']);
        assertNoStrayArgs(argv, 'agile board property-set', ['--board', '--property', '--value']);
        assertOptionValueProvided(argv, '--property', 'agile board property-set');
        assertOptionValueProvided(argv, '--value', 'agile board property-set');
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board property-set');
        const property = parseOption(argv, '--property');
        if (!property)
            throw new CliError('VALIDATION_ERROR', 'agile board property-set requires --property');
        const valueRaw = parseOption(argv, '--value');
        if (!valueRaw)
            throw new CliError('VALIDATION_ERROR', 'agile board property-set requires --value');
        let value;
        try {
            value = JSON.parse(valueRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'agile board property-set --value must be valid JSON');
        }
        return deps.agileService.setBoardProperty(boardId, property, value);
    }
    if (action === 'property-delete') {
        assertNoUnsupportedOptions(argv, 'agile board property-delete', ['--board', '--property']);
        assertNoStrayArgs(argv, 'agile board property-delete', ['--board', '--property']);
        assertOptionValueProvided(argv, '--property', 'agile board property-delete');
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board property-delete');
        const property = parseOption(argv, '--property');
        if (!property)
            throw new CliError('VALIDATION_ERROR', 'agile board property-delete requires --property');
        return deps.agileService.deleteBoardProperty(boardId, property);
    }
    if (action === 'settings') {
        assertNoUnsupportedOptions(argv, 'agile board settings', ['--board']);
        assertNoStrayArgs(argv, 'agile board settings', ['--board']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board settings');
        return deps.agileService.getBoardSettings(boardId);
    }
    if (action === 'settings-set') {
        assertNoUnsupportedOptions(argv, 'agile board settings-set', ['--board', '--payload-json']);
        assertNoStrayArgs(argv, 'agile board settings-set', ['--board', '--payload-json']);
        assertOptionValueProvided(argv, '--payload-json', 'agile board settings-set');
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile board settings-set');
        const payloadJson = parseOption(argv, '--payload-json');
        if (!payloadJson)
            throw new CliError('VALIDATION_ERROR', 'agile board settings-set requires --payload-json');
        let parsed;
        try {
            parsed = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'agile board settings-set --payload-json must be valid JSON');
        }
        return deps.agileService.setBoardSettings(boardId, parsed);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported agile board action: ${action}`);
}
async function runSprintAction(action, argv, deps) {
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'agile sprint requires an action');
    }
    if (action === 'list') {
        assertNoUnsupportedOptions(argv, 'agile sprint list', ['--board']);
        assertNoStrayArgs(argv, 'agile sprint list', ['--board']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile sprint list');
        return deps.agileService.listBoardSprints(boardId);
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'agile sprint get', ['--id']);
        assertNoStrayArgs(argv, 'agile sprint get', ['--id']);
        const sprintId = parseRequiredPositiveInteger(argv, '--id', 'agile sprint get');
        return deps.agileService.getSprint(sprintId);
    }
    if (action === 'issues') {
        assertNoUnsupportedOptions(argv, 'agile sprint issues', ['--id']);
        assertNoStrayArgs(argv, 'agile sprint issues', ['--id']);
        const sprintId = parseRequiredPositiveInteger(argv, '--id', 'agile sprint issues');
        return deps.agileService.listSprintIssues(sprintId);
    }
    if (action === 'create') {
        assertNoUnsupportedOptions(argv, 'agile sprint create', ['--board', '--name']);
        assertNoStrayArgs(argv, 'agile sprint create', ['--board', '--name']);
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile sprint create');
        assertOptionValueProvided(argv, '--name', 'agile sprint create');
        const name = parseOption(argv, '--name');
        if (!name)
            throw new CliError('VALIDATION_ERROR', 'agile sprint create requires --name');
        return deps.agileService.createSprint({ boardId, name });
    }
    if (action === 'update') {
        assertNoUnsupportedOptions(argv, 'agile sprint update', ['--id', '--name', '--state']);
        assertNoStrayArgs(argv, 'agile sprint update', ['--id', '--name', '--state']);
        const sprintId = parseRequiredPositiveInteger(argv, '--id', 'agile sprint update');
        assertOptionValueProvided(argv, '--name', 'agile sprint update');
        assertOptionValueProvided(argv, '--state', 'agile sprint update');
        const name = parseOption(argv, '--name');
        const state = parseOption(argv, '--state');
        const payload = {};
        if (name)
            payload.name = name;
        if (state)
            payload.state = state;
        if (Object.keys(payload).length === 0) {
            throw new CliError('VALIDATION_ERROR', 'agile sprint update requires at least one updatable field: --name or --state');
        }
        return deps.agileService.updateSprint(sprintId, payload);
    }
    if (action === 'delete') {
        assertNoUnsupportedOptions(argv, 'agile sprint delete', ['--id']);
        assertNoStrayArgs(argv, 'agile sprint delete', ['--id']);
        const sprintId = parseRequiredPositiveInteger(argv, '--id', 'agile sprint delete');
        return deps.agileService.deleteSprint(sprintId);
    }
    if (action === 'move-issues') {
        assertNoUnsupportedOptions(argv, 'agile sprint move-issues', ['--id', '--issues']);
        assertNoStrayArgs(argv, 'agile sprint move-issues', ['--id', '--issues']);
        const sprintId = parseRequiredPositiveInteger(argv, '--id', 'agile sprint move-issues');
        assertOptionValueProvided(argv, '--issues', 'agile sprint move-issues');
        const issuesRaw = parseOption(argv, '--issues');
        if (!issuesRaw)
            throw new CliError('VALIDATION_ERROR', 'agile sprint move-issues requires --issues');
        const issues = issuesRaw.split(',').map(s => s.trim()).filter(Boolean);
        if (issues.length === 0)
            throw new CliError('VALIDATION_ERROR', 'agile sprint move-issues requires at least one issue key in --issues');
        return deps.agileService.moveIssuesToSprint(sprintId, issues);
    }
    if (action === 'swap') {
        assertNoUnsupportedOptions(argv, 'agile sprint swap', ['--id', '--swap-with']);
        assertNoStrayArgs(argv, 'agile sprint swap', ['--id', '--swap-with']);
        const sprintId = parseRequiredPositiveInteger(argv, '--id', 'agile sprint swap');
        const swapWithId = parseRequiredPositiveInteger(argv, '--swap-with', 'agile sprint swap');
        return deps.agileService.swapSprint(sprintId, swapWithId);
    }
    if (action === 'properties') {
        assertNoUnsupportedOptions(argv, 'agile sprint properties', ['--id']);
        assertNoStrayArgs(argv, 'agile sprint properties', ['--id']);
        const sprintId = parseRequiredPositiveInteger(argv, '--id', 'agile sprint properties');
        return deps.agileService.listSprintProperties(sprintId);
    }
    if (action === 'property-get') {
        assertNoUnsupportedOptions(argv, 'agile sprint property-get', ['--id', '--property']);
        assertNoStrayArgs(argv, 'agile sprint property-get', ['--id', '--property']);
        assertOptionValueProvided(argv, '--property', 'agile sprint property-get');
        const sprintId = parseRequiredPositiveInteger(argv, '--id', 'agile sprint property-get');
        const property = parseOption(argv, '--property');
        if (!property)
            throw new CliError('VALIDATION_ERROR', 'agile sprint property-get requires --property');
        return deps.agileService.getSprintProperty(sprintId, property);
    }
    if (action === 'property-set') {
        assertNoUnsupportedOptions(argv, 'agile sprint property-set', ['--id', '--property', '--value']);
        assertNoStrayArgs(argv, 'agile sprint property-set', ['--id', '--property', '--value']);
        assertOptionValueProvided(argv, '--property', 'agile sprint property-set');
        assertOptionValueProvided(argv, '--value', 'agile sprint property-set');
        const sprintId = parseRequiredPositiveInteger(argv, '--id', 'agile sprint property-set');
        const property = parseOption(argv, '--property');
        if (!property)
            throw new CliError('VALIDATION_ERROR', 'agile sprint property-set requires --property');
        const valueRaw = parseOption(argv, '--value');
        if (!valueRaw)
            throw new CliError('VALIDATION_ERROR', 'agile sprint property-set requires --value');
        let value;
        try {
            value = JSON.parse(valueRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'agile sprint property-set --value must be valid JSON');
        }
        return deps.agileService.setSprintProperty(sprintId, property, value);
    }
    if (action === 'property-delete') {
        assertNoUnsupportedOptions(argv, 'agile sprint property-delete', ['--id', '--property']);
        assertNoStrayArgs(argv, 'agile sprint property-delete', ['--id', '--property']);
        assertOptionValueProvided(argv, '--property', 'agile sprint property-delete');
        const sprintId = parseRequiredPositiveInteger(argv, '--id', 'agile sprint property-delete');
        const property = parseOption(argv, '--property');
        if (!property)
            throw new CliError('VALIDATION_ERROR', 'agile sprint property-delete requires --property');
        return deps.agileService.deleteSprintProperty(sprintId, property);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported agile sprint action: ${action}`);
}
async function runEpicAction(action, argv, deps) {
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'agile epic requires an action');
    }
    if (action === 'issues') {
        assertNoUnsupportedOptions(argv, 'agile epic issues', ['--id']);
        assertNoStrayArgs(argv, 'agile epic issues', ['--id']);
        const epicId = parseRequiredPositiveInteger(argv, '--id', 'agile epic issues');
        return deps.agileService.listEpicIssues(epicId);
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'agile epic get', ['--id']);
        assertNoStrayArgs(argv, 'agile epic get', ['--id']);
        const epicId = parseRequiredPositiveInteger(argv, '--id', 'agile epic get');
        return deps.agileService.getEpic(epicId);
    }
    if (action === 'update') {
        assertNoUnsupportedOptions(argv, 'agile epic update', ['--id', '--name', '--done']);
        const doneOptionIndex = argv.indexOf('--done');
        if (doneOptionIndex !== -1) {
            const doneOptionValue = argv[doneOptionIndex + 1];
            if (doneOptionValue && !doneOptionValue.startsWith('--')) {
                throw new CliError('VALIDATION_ERROR', 'agile epic update does not accept a value for --done');
            }
        }
        assertNoStrayArgs(argv, 'agile epic update', ['--id', '--name', '--done']);
        const epicId = parseRequiredPositiveInteger(argv, '--id', 'agile epic update');
        assertOptionValueProvided(argv, '--name', 'agile epic update');
        const name = parseOption(argv, '--name');
        const done = argv.includes('--done');
        const payload = {};
        if (name)
            payload.name = name;
        if (done)
            payload.done = true;
        if (Object.keys(payload).length === 0) {
            throw new CliError('VALIDATION_ERROR', 'agile epic update requires at least one updatable field: --name or --done');
        }
        return deps.agileService.updateEpic(epicId, payload);
    }
    if (action === 'move-issues') {
        assertNoUnsupportedOptions(argv, 'agile epic move-issues', ['--id', '--issues']);
        assertNoStrayArgs(argv, 'agile epic move-issues', ['--id', '--issues']);
        const epicId = parseRequiredPositiveInteger(argv, '--id', 'agile epic move-issues');
        assertOptionValueProvided(argv, '--issues', 'agile epic move-issues');
        const issuesRaw = parseOption(argv, '--issues');
        if (!issuesRaw)
            throw new CliError('VALIDATION_ERROR', 'agile epic move-issues requires --issues');
        const issues = issuesRaw.split(',').map(s => s.trim()).filter(Boolean);
        if (issues.length === 0)
            throw new CliError('VALIDATION_ERROR', 'agile epic move-issues requires at least one issue key in --issues');
        return deps.agileService.moveIssuesToEpic(epicId, issues);
    }
    if (action === 'remove-issues') {
        assertNoUnsupportedOptions(argv, 'agile epic remove-issues', ['--issues']);
        assertNoStrayArgs(argv, 'agile epic remove-issues', ['--issues']);
        assertOptionValueProvided(argv, '--issues', 'agile epic remove-issues');
        const issuesRaw = parseOption(argv, '--issues');
        if (!issuesRaw)
            throw new CliError('VALIDATION_ERROR', 'agile epic remove-issues requires --issues');
        const issues = issuesRaw.split(',').map(s => s.trim()).filter(Boolean);
        if (issues.length === 0)
            throw new CliError('VALIDATION_ERROR', 'agile epic remove-issues requires at least one issue key in --issues');
        return deps.agileService.removeIssuesFromEpic(issues);
    }
    if (action === 'no-epic-issues') {
        assertNoUnsupportedOptions(argv, 'agile epic no-epic-issues', []);
        assertNoStrayArgs(argv, 'agile epic no-epic-issues', []);
        return deps.agileService.listNoEpicIssues();
    }
    if (action === 'rank') {
        assertNoUnsupportedOptions(argv, 'agile epic rank', ['--id', '--before', '--after']);
        assertNoStrayArgs(argv, 'agile epic rank', ['--id', '--before', '--after']);
        assertOptionValueProvided(argv, '--before', 'agile epic rank');
        assertOptionValueProvided(argv, '--after', 'agile epic rank');
        const epicId = parseRequiredPositiveInteger(argv, '--id', 'agile epic rank');
        const beforeRaw = parseOption(argv, '--before')?.trim();
        const afterRaw = parseOption(argv, '--after')?.trim();
        let before;
        let after;
        if (beforeRaw !== undefined) {
            before = Number(beforeRaw);
            if (!Number.isSafeInteger(before) || before <= 0)
                throw new CliError('VALIDATION_ERROR', 'agile epic rank requires --before to be a positive integer');
        }
        if (afterRaw !== undefined) {
            after = Number(afterRaw);
            if (!Number.isSafeInteger(after) || after <= 0)
                throw new CliError('VALIDATION_ERROR', 'agile epic rank requires --after to be a positive integer');
        }
        if (before === undefined && after === undefined) {
            throw new CliError('VALIDATION_ERROR', 'agile epic rank requires at least one positioning option: --before or --after');
        }
        return deps.agileService.rankEpic(epicId, before, after);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported agile epic action: ${action}`);
}
async function runBacklogAction(action, argv, deps) {
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'agile backlog requires an action');
    }
    if (action === 'move-issues') {
        assertNoUnsupportedOptions(argv, 'agile backlog move-issues', ['--issues']);
        assertNoStrayArgs(argv, 'agile backlog move-issues', ['--issues']);
        assertOptionValueProvided(argv, '--issues', 'agile backlog move-issues');
        const issuesRaw = parseOption(argv, '--issues');
        if (!issuesRaw)
            throw new CliError('VALIDATION_ERROR', 'agile backlog move-issues requires --issues');
        const issues = issuesRaw.split(',').map(s => s.trim()).filter(Boolean);
        if (issues.length === 0)
            throw new CliError('VALIDATION_ERROR', 'agile backlog move-issues requires at least one issue key in --issues');
        return deps.agileService.moveIssuesToBacklog(issues);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported agile backlog action: ${action}`);
}
async function runIssueAction(action, argv, deps) {
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'agile issue requires an action');
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'agile issue get', ['--key']);
        assertNoStrayArgs(argv, 'agile issue get', ['--key']);
        assertOptionValueProvided(argv, '--key', 'agile issue get');
        const key = parseOption(argv, '--key');
        if (!key)
            throw new CliError('VALIDATION_ERROR', 'agile issue get requires --key');
        return deps.agileService.getAgileIssue(key);
    }
    if (action === 'rank') {
        assertNoUnsupportedOptions(argv, 'agile issue rank', ['--issues', '--before', '--after']);
        assertNoStrayArgs(argv, 'agile issue rank', ['--issues', '--before', '--after']);
        assertOptionValueProvided(argv, '--issues', 'agile issue rank');
        assertOptionValueProvided(argv, '--before', 'agile issue rank');
        assertOptionValueProvided(argv, '--after', 'agile issue rank');
        const issuesRaw = parseOption(argv, '--issues');
        if (!issuesRaw)
            throw new CliError('VALIDATION_ERROR', 'agile issue rank requires --issues');
        const issues = issuesRaw.split(',').map(s => s.trim()).filter(Boolean);
        if (issues.length === 0)
            throw new CliError('VALIDATION_ERROR', 'agile issue rank requires at least one issue key in --issues');
        const before = parseOption(argv, '--before');
        const after = parseOption(argv, '--after');
        if (!before && !after) {
            throw new CliError('VALIDATION_ERROR', 'agile issue rank requires at least one positioning option: --before or --after');
        }
        return deps.agileService.rankIssues(issues, before, after);
    }
    if (action === 'estimation') {
        assertNoUnsupportedOptions(argv, 'agile issue estimation', ['--key', '--board']);
        assertNoStrayArgs(argv, 'agile issue estimation', ['--key', '--board']);
        assertOptionValueProvided(argv, '--key', 'agile issue estimation');
        const key = parseOption(argv, '--key');
        if (!key)
            throw new CliError('VALIDATION_ERROR', 'agile issue estimation requires --key');
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile issue estimation');
        return deps.agileService.getEstimation(key, boardId);
    }
    if (action === 'set-estimation') {
        assertNoUnsupportedOptions(argv, 'agile issue set-estimation', ['--key', '--board', '--value']);
        assertNoStrayArgs(argv, 'agile issue set-estimation', ['--key', '--board', '--value']);
        assertOptionValueProvided(argv, '--key', 'agile issue set-estimation');
        assertOptionValueProvided(argv, '--value', 'agile issue set-estimation');
        const key = parseOption(argv, '--key');
        if (!key)
            throw new CliError('VALIDATION_ERROR', 'agile issue set-estimation requires --key');
        const boardId = parseRequiredPositiveInteger(argv, '--board', 'agile issue set-estimation');
        const value = parseOption(argv, '--value');
        if (!value)
            throw new CliError('VALIDATION_ERROR', 'agile issue set-estimation requires --value');
        return deps.agileService.setEstimation(key, boardId, value);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported agile issue action: ${action}`);
}
export async function runAgileCommand(argv, deps) {
    const [resource, action, ...rest] = argv;
    if (!resource) {
        throw new CliError('VALIDATION_ERROR', 'agile command requires a resource');
    }
    if (resource === 'board') {
        return runBoardAction(action, rest, deps);
    }
    if (resource === 'sprint') {
        return runSprintAction(action, rest, deps);
    }
    if (resource === 'epic') {
        return runEpicAction(action, rest, deps);
    }
    if (resource === 'backlog') {
        return runBacklogAction(action, rest, deps);
    }
    if (resource === 'issue') {
        return runIssueAction(action, rest, deps);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported agile resource: ${resource}`);
}
