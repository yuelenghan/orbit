import { loadConfig } from '../config/env.js';
import { CliError } from '../lib/errors.js';
import { createJiraClient } from '../jira/client.js';
import { createIssueService } from '../services/issue-service.js';
export const SUPPORTED_ISSUE_ACTIONS = ['get', 'search', 'create', 'update', 'delete', 'bulk-create', 'transition', 'comment', 'assign', 'link', 'watcher', 'vote', 'worklog', 'attachment', 'property', 'remote-link', 'link-get', 'link-delete', 'notify', 'subtasks', 'edit-meta', 'archive', 'restore', 'pinned-comments', 'subtask-move', 'bulk-archive'];
const ISSUE_ACTION_ALIASES = {
    edit: 'update',
};
const ISSUE_ACTION_SUMMARIES = {
    get: 'Get one issue by key',
    search: 'Search issues with JQL',
    create: 'Create an issue',
    update: 'Update an existing issue',
    delete: 'Delete an issue',
    'bulk-create': 'Bulk-create issues from a JSON payload file',
    transition: 'List/apply workflow transitions',
    comment: 'List/add/update/delete issue comments',
    assign: 'Assign an issue to a Jira DC user',
    link: 'Create an issue link to another issue',
    watcher: 'Manage issue watchers',
    vote: 'Manage issue votes',
    worklog: 'Manage issue worklogs',
    attachment: 'Manage issue attachments',
    property: 'Manage issue properties',
    'remote-link': 'Manage issue remote links',
    'link-get': 'Get an issue link by ID',
    'link-delete': 'Delete an issue link by ID',
    notify: 'Send a notification for an issue',
    subtasks: 'List subtasks of an issue',
    'edit-meta': 'Get edit metadata for an issue',
    archive: 'Archive an issue',
    restore: 'Restore an archived issue',
    'pinned-comments': 'List pinned comments on an issue',
    'subtask-move': 'Move subtasks of an issue',
    'bulk-archive': 'Bulk-archive issues',
};
const ISSUE_ALIAS_SUMMARIES = {
    edit: 'Alias for update',
};
const ISSUE_ACTION_HELP = {
    get: [
        'jira issue get',
        '',
        'Usage:',
        '  jira issue get --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    search: [
        'jira issue search',
        '',
        'Usage:',
        '  jira issue search --jql <JQL> [--start-at <N>] [--max-results <N>]',
        '',
        'Required options:',
        '  --jql <JQL>',
    ].join('\n'),
    create: [
        'jira issue create',
        '',
        'Usage:',
        '  jira issue create [--project <KEY>] [--type <TYPE>] [--summary <TEXT>] [--description <TEXT>] [--fields-json <JSON>] [--fields-file <FILE>]',
        '',
        'Notes:',
        '  explicit field options override values from fields-json and fields-file',
    ].join('\n'),
    update: [
        'jira issue update',
        '',
        'Usage:',
        '  jira issue update --key <ISSUE_KEY> [--summary <TEXT>] [--description <TEXT>] [--project <KEY>] [--type <TYPE>] [--fields-json <JSON>] [--fields-file <FILE>]',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    delete: [
        'jira issue delete',
        '',
        'Usage:',
        '  jira issue delete --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'bulk-create': [
        'jira issue bulk-create',
        '',
        'Usage:',
        '  jira issue bulk-create --payload-file <FILE>',
        '',
        'Required options:',
        '  --payload-file <FILE>',
    ].join('\n'),
    transition: [
        'jira issue transition',
        '',
        'Usage:',
        '  jira issue transition <list|apply> [options]',
    ].join('\n'),
    comment: [
        'jira issue comment',
        '',
        'Usage:',
        '  jira issue comment <list|get|add|update|delete|pin> [options]',
    ].join('\n'),
    assign: [
        'jira issue assign',
        '',
        'Usage:',
        '  jira issue assign --key <ISSUE_KEY> --user <USER>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --user <USER>',
    ].join('\n'),
    link: [
        'jira issue link',
        '',
        'Usage:',
        '  jira issue link --key <ISSUE_KEY> --type <LINK_TYPE> --to <OTHER_ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --type <LINK_TYPE>',
        '  --to <OTHER_ISSUE_KEY>',
    ].join('\n'),
    watcher: [
        'jira issue watcher',
        '',
        'Usage:',
        '  jira issue watcher <add|remove> [options]',
    ].join('\n'),
    vote: [
        'jira issue vote',
        '',
        'Usage:',
        '  jira issue vote <get|add|remove> [options]',
    ].join('\n'),
    worklog: [
        'jira issue worklog',
        '',
        'Usage:',
        '  jira issue worklog <list|get|add|update|delete> [options]',
    ].join('\n'),
    attachment: [
        'jira issue attachment',
        '',
        'Usage:',
        '  jira issue attachment <list|add|delete> [options]',
    ].join('\n'),
    property: [
        'jira issue property',
        '',
        'Usage:',
        '  jira issue property <list|get|set|delete> [options]',
    ].join('\n'),
    'remote-link': [
        'jira issue remote-link',
        '',
        'Usage:',
        '  jira issue remote-link <list|get|add|update|delete> [options]',
    ].join('\n'),
    'link-get': [
        'jira issue link-get',
        '',
        'Usage:',
        '  jira issue link-get --id <LINK_ID>',
        '',
        'Required options:',
        '  --id <LINK_ID>',
    ].join('\n'),
    'link-delete': [
        'jira issue link-delete',
        '',
        'Usage:',
        '  jira issue link-delete --id <LINK_ID>',
        '',
        'Required options:',
        '  --id <LINK_ID>',
    ].join('\n'),
    notify: [
        'jira issue notify',
        '',
        'Usage:',
        '  jira issue notify --key <ISSUE_KEY> --subject <SUBJECT> --body <BODY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --subject <SUBJECT>',
        '  --body <BODY>',
    ].join('\n'),
    subtasks: [
        'jira issue subtasks',
        '',
        'Usage:',
        '  jira issue subtasks --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'edit-meta': [
        'jira issue edit-meta',
        '',
        'Usage:',
        '  jira issue edit-meta --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    archive: [
        'jira issue archive',
        '',
        'Usage:',
        '  jira issue archive --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    restore: [
        'jira issue restore',
        '',
        'Usage:',
        '  jira issue restore --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'pinned-comments': [
        'jira issue pinned-comments',
        '',
        'Usage:',
        '  jira issue pinned-comments --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'subtask-move': [
        'jira issue subtask-move',
        '',
        'Usage:',
        '  jira issue subtask-move --key <ISSUE_KEY> --payload-json <JSON>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'bulk-archive': [
        'jira issue bulk-archive',
        '',
        'Usage:',
        '  jira issue bulk-archive --payload-json <JSON>',
        '',
        'Required options:',
        '  --payload-json <JSON>',
    ].join('\n'),
};
const ISSUE_SUBACTION_HELP = {
    'transition:list': [
        'jira issue transition list',
        '',
        'Usage:',
        '  jira issue transition list --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'transition:apply': [
        'jira issue transition apply',
        '',
        'Usage:',
        '  jira issue transition apply --key <ISSUE_KEY> --transition <ID_OR_NAME> [--resolution <ID_OR_NAME>]',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --transition <ID_OR_NAME>',
        '',
        'Optional options:',
        '  --resolution <ID_OR_NAME>  Set resolution during the transition when the workflow requires it',
    ].join('\n'),
    'comment:list': [
        'jira issue comment list',
        '',
        'Usage:',
        '  jira issue comment list --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'comment:get': [
        'jira issue comment get',
        '',
        'Usage:',
        '  jira issue comment get --key <ISSUE_KEY> --id <COMMENT_ID>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --id <COMMENT_ID>',
    ].join('\n'),
    'comment:add': [
        'jira issue comment add',
        '',
        'Usage:',
        '  jira issue comment add --key <ISSUE_KEY> --text <TEXT>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --text <TEXT>',
    ].join('\n'),
    'watcher:list': [
        'jira issue watcher list',
        '',
        'Usage:',
        '  jira issue watcher list --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'watcher:add': [
        'jira issue watcher add',
        '',
        'Usage:',
        '  jira issue watcher add --key <ISSUE_KEY> --user <USER>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --user <USER>',
    ].join('\n'),
    'watcher:remove': [
        'jira issue watcher remove',
        '',
        'Usage:',
        '  jira issue watcher remove --key <ISSUE_KEY> --user <USER>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --user <USER>',
    ].join('\n'),
    'vote:get': [
        'jira issue vote get',
        '',
        'Usage:',
        '  jira issue vote get --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'vote:add': [
        'jira issue vote add',
        '',
        'Usage:',
        '  jira issue vote add --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'vote:remove': [
        'jira issue vote remove',
        '',
        'Usage:',
        '  jira issue vote remove --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'worklog:list': [
        'jira issue worklog list',
        '',
        'Usage:',
        '  jira issue worklog list --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'worklog:get': [
        'jira issue worklog get',
        '',
        'Usage:',
        '  jira issue worklog get --key <ISSUE_KEY> --id <WORKLOG_ID>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --id <WORKLOG_ID>',
    ].join('\n'),
    'worklog:add': [
        'jira issue worklog add',
        '',
        'Usage:',
        '  jira issue worklog add --key <ISSUE_KEY> --time-spent <DURATION> [--comment <TEXT>]',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --time-spent <DURATION>',
    ].join('\n'),
    'attachment:list': [
        'jira issue attachment list',
        '',
        'Usage:',
        '  jira issue attachment list --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'attachment:add': [
        'jira issue attachment add',
        '',
        'Usage:',
        '  jira issue attachment add --key <ISSUE_KEY> --file <PATH>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --file <PATH>',
    ].join('\n'),
    'property:list': [
        'jira issue property list',
        '',
        'Usage:',
        '  jira issue property list --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'property:get': [
        'jira issue property get',
        '',
        'Usage:',
        '  jira issue property get --key <ISSUE_KEY> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'property:set': [
        'jira issue property set',
        '',
        'Usage:',
        '  jira issue property set --key <ISSUE_KEY> --property <PROPERTY_KEY> --value <VALUE>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --property <PROPERTY_KEY>',
        '  --value <VALUE>',
    ].join('\n'),
    'property:delete': [
        'jira issue property delete',
        '',
        'Usage:',
        '  jira issue property delete --key <ISSUE_KEY> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'comment:update': [
        'jira issue comment update',
        '',
        'Usage:',
        '  jira issue comment update --key <ISSUE_KEY> --id <COMMENT_ID> --text <TEXT>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --id <COMMENT_ID>',
        '  --text <TEXT>',
    ].join('\n'),
    'comment:delete': [
        'jira issue comment delete',
        '',
        'Usage:',
        '  jira issue comment delete --key <ISSUE_KEY> --id <COMMENT_ID>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --id <COMMENT_ID>',
    ].join('\n'),
    'comment:pin': [
        'jira issue comment pin',
        '',
        'Usage:',
        '  jira issue comment pin --key <ISSUE_KEY> --id <COMMENT_ID>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --id <COMMENT_ID>',
    ].join('\n'),
    'worklog:update': [
        'jira issue worklog update',
        '',
        'Usage:',
        '  jira issue worklog update --key <ISSUE_KEY> --id <WORKLOG_ID> --time-spent <DURATION> [--comment <TEXT>]',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --id <WORKLOG_ID>',
        '  --time-spent <DURATION>',
    ].join('\n'),
    'worklog:delete': [
        'jira issue worklog delete',
        '',
        'Usage:',
        '  jira issue worklog delete --key <ISSUE_KEY> --id <WORKLOG_ID>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --id <WORKLOG_ID>',
    ].join('\n'),
    'attachment:delete': [
        'jira issue attachment delete',
        '',
        'Usage:',
        '  jira issue attachment delete --id <ATTACHMENT_ID>',
        '',
        'Required options:',
        '  --id <ATTACHMENT_ID>',
    ].join('\n'),
    'remote-link:list': [
        'jira issue remote-link list',
        '',
        'Usage:',
        '  jira issue remote-link list --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'remote-link:get': [
        'jira issue remote-link get',
        '',
        'Usage:',
        '  jira issue remote-link get --key <ISSUE_KEY> --id <REMOTE_LINK_ID>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --id <REMOTE_LINK_ID>',
    ].join('\n'),
    'remote-link:add': [
        'jira issue remote-link add',
        '',
        'Usage:',
        '  jira issue remote-link add --key <ISSUE_KEY> --url <URL> --title <TITLE>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --url <URL>',
        '  --title <TITLE>',
    ].join('\n'),
    'remote-link:update': [
        'jira issue remote-link update',
        '',
        'Usage:',
        '  jira issue remote-link update --key <ISSUE_KEY> --id <REMOTE_LINK_ID> --url <URL> --title <TITLE>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --id <REMOTE_LINK_ID>',
        '  --url <URL>',
        '  --title <TITLE>',
    ].join('\n'),
    'remote-link:delete': [
        'jira issue remote-link delete',
        '',
        'Usage:',
        '  jira issue remote-link delete --key <ISSUE_KEY> --id <REMOTE_LINK_ID>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
        '  --id <REMOTE_LINK_ID>',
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
function parseOptionalInteger(argv, name) {
    const value = parseOption(argv, name);
    if (value === undefined) {
        return undefined;
    }
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed) || Number.isNaN(parsed) || String(parsed) !== value) {
        throw new CliError('VALIDATION_ERROR', `${name} must be an integer`);
    }
    if (parsed < 0) {
        throw new CliError('VALIDATION_ERROR', `${name} must be >= 0`);
    }
    return parsed;
}
function assertNoUnsupportedOptions(argv, context, allowedOptions) {
    const allowedSet = new Set(allowedOptions);
    const unsupported = argv.filter((token) => token.startsWith('--') && !allowedSet.has(token));
    if (unsupported.length > 0) {
        throw new CliError('VALIDATION_ERROR', `${context} received unsupported option(s): ${unsupported.join(', ')}`);
    }
}
function assertNoStrayArgs(argv, context, allowedOptions) {
    const allowedSet = new Set(allowedOptions);
    const strayArgs = [];
    for (let index = 0; index < argv.length; index += 1) {
        const token = argv[index];
        if (token.startsWith('--')) {
            if (allowedSet.has(token)) {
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
function requireTrimmedOption(argv, name, message) {
    const value = parseOption(argv, name)?.trim();
    if (!value) {
        throw new CliError('VALIDATION_ERROR', message);
    }
    return value;
}
function assertOptionalIssueFieldValues(argv, context) {
    for (const option of ['--project', '--type', '--summary', '--description', '--fields-json', '--fields-file']) {
        assertOptionValueProvided(argv, option, context);
    }
}
function normalizeIssueAction(action) {
    if (!action) {
        return action;
    }
    return ISSUE_ACTION_ALIASES[action] ?? action;
}
export function getIssueHelp(action, subaction) {
    if (!action) {
        return [
            'jira issue',
            '',
            'Usage:',
            '  jira issue <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_ISSUE_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(17)} ${ISSUE_ACTION_SUMMARIES[supportedAction]}`),
            ...Object.keys(ISSUE_ACTION_ALIASES).map((alias) => `  ${alias.padEnd(17)} ${ISSUE_ALIAS_SUMMARIES[alias]}`),
        ].join('\n');
    }
    const normalizedAction = normalizeIssueAction(action);
    if (subaction) {
        return ISSUE_SUBACTION_HELP[`${normalizedAction}:${subaction}`];
    }
    return ISSUE_ACTION_HELP[normalizedAction];
}
export async function runIssueCommand(argv, deps) {
    const [rawAction, ...rest] = argv;
    const action = normalizeIssueAction(rawAction);
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'issue command requires an action');
    }
    const config = await loadConfig({ configPath: deps?.configPath });
    const client = createJiraClient(config);
    const service = createIssueService(client);
    if (action === 'get') {
        assertNoUnsupportedOptions(rest, 'issue get', ['--key']);
        assertNoStrayArgs(rest, 'issue get', ['--key']);
        const key = requireTrimmedOption(rest, '--key', 'issue get requires --key');
        return service.getIssue({ key });
    }
    if (action === 'search') {
        assertNoUnsupportedOptions(rest, 'issue search', ['--jql', '--start-at', '--max-results']);
        assertNoStrayArgs(rest, 'issue search', ['--jql', '--start-at', '--max-results']);
        assertOptionValueProvided(rest, '--jql', 'issue search');
        assertOptionValueProvided(rest, '--start-at', 'issue search');
        assertOptionValueProvided(rest, '--max-results', 'issue search');
        const jql = requireTrimmedOption(rest, '--jql', 'issue search requires --jql');
        const startAt = parseOptionalInteger(rest, '--start-at');
        const maxResults = parseOptionalInteger(rest, '--max-results');
        return service.searchIssues({
            jql,
            ...(startAt !== undefined ? { startAt } : {}),
            ...(maxResults !== undefined ? { maxResults } : {}),
        });
    }
    if (action === 'create') {
        assertNoUnsupportedOptions(rest, 'issue create', ['--project', '--type', '--summary', '--description', '--fields-json', '--fields-file']);
        assertNoStrayArgs(rest, 'issue create', ['--project', '--type', '--summary', '--description', '--fields-json', '--fields-file']);
        assertOptionalIssueFieldValues(rest, 'issue create');
        return service.createIssue({
            project: parseOption(rest, '--project'),
            type: parseOption(rest, '--type'),
            summary: parseOption(rest, '--summary'),
            description: parseOption(rest, '--description'),
            fieldsJson: parseOption(rest, '--fields-json'),
            fieldsFile: parseOption(rest, '--fields-file'),
        });
    }
    if (action === 'update') {
        assertNoUnsupportedOptions(rest, 'issue update', ['--key', '--project', '--type', '--summary', '--description', '--fields-json', '--fields-file']);
        assertNoStrayArgs(rest, 'issue update', ['--key', '--project', '--type', '--summary', '--description', '--fields-json', '--fields-file']);
        assertOptionValueProvided(rest, '--key', 'issue update');
        assertOptionalIssueFieldValues(rest, 'issue update');
        const key = requireTrimmedOption(rest, '--key', 'issue update requires --key');
        return service.updateIssue({
            key,
            project: parseOption(rest, '--project'),
            type: parseOption(rest, '--type'),
            summary: parseOption(rest, '--summary'),
            description: parseOption(rest, '--description'),
            fieldsJson: parseOption(rest, '--fields-json'),
            fieldsFile: parseOption(rest, '--fields-file'),
        });
    }
    if (action === 'delete') {
        assertNoUnsupportedOptions(rest, 'issue delete', ['--key']);
        assertNoStrayArgs(rest, 'issue delete', ['--key']);
        assertOptionValueProvided(rest, '--key', 'issue delete');
        const key = requireTrimmedOption(rest, '--key', 'issue delete requires --key');
        return service.deleteIssue({ key });
    }
    if (action === 'bulk-create') {
        assertNoUnsupportedOptions(rest, 'issue bulk-create', ['--payload-file']);
        assertNoStrayArgs(rest, 'issue bulk-create', ['--payload-file']);
        assertOptionValueProvided(rest, '--payload-file', 'issue bulk-create');
        const payloadFile = requireTrimmedOption(rest, '--payload-file', 'issue bulk-create requires --payload-file');
        return service.bulkCreateIssues({ payloadFile });
    }
    if (action === 'transition') {
        const [subaction, ...subArgs] = rest;
        if (!subaction) {
            throw new CliError('VALIDATION_ERROR', 'issue transition requires a subaction: list|apply');
        }
        if (subaction === 'list') {
            assertNoUnsupportedOptions(subArgs, 'issue transition list', ['--key']);
            assertNoStrayArgs(subArgs, 'issue transition list', ['--key']);
            assertOptionValueProvided(subArgs, '--key', 'issue transition list');
            const key = requireTrimmedOption(subArgs, '--key', 'issue transition list requires --key');
            return service.listTransitions({ key });
        }
        if (subaction === 'apply') {
            assertNoUnsupportedOptions(subArgs, 'issue transition apply', ['--key', '--transition', '--resolution']);
            assertNoStrayArgs(subArgs, 'issue transition apply', ['--key', '--transition', '--resolution']);
            assertOptionValueProvided(subArgs, '--key', 'issue transition apply');
            assertOptionValueProvided(subArgs, '--transition', 'issue transition apply');
            assertOptionValueProvided(subArgs, '--resolution', 'issue transition apply');
            const key = requireTrimmedOption(subArgs, '--key', 'issue transition apply requires --key');
            const transition = requireTrimmedOption(subArgs, '--transition', 'issue transition apply requires --transition');
            const resolution = subArgs.includes('--resolution')
                ? requireTrimmedOption(subArgs, '--resolution', 'issue transition apply requires --resolution')
                : undefined;
            return service.applyTransition({ key, transition, resolution });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported issue transition subaction: ${subaction}`);
    }
    if (action === 'comment') {
        const [subaction, ...subArgs] = rest;
        if (!subaction) {
            throw new CliError('VALIDATION_ERROR', 'issue comment requires a subaction: list|get|add|update|delete|pin');
        }
        if (subaction === 'list') {
            assertNoUnsupportedOptions(subArgs, 'issue comment list', ['--key']);
            assertNoStrayArgs(subArgs, 'issue comment list', ['--key']);
            assertOptionValueProvided(subArgs, '--key', 'issue comment list');
            const key = requireTrimmedOption(subArgs, '--key', 'issue comment list requires --key');
            return service.listComments({ key });
        }
        if (subaction === 'get') {
            assertNoUnsupportedOptions(subArgs, 'issue comment get', ['--key', '--id']);
            assertNoStrayArgs(subArgs, 'issue comment get', ['--key', '--id']);
            assertOptionValueProvided(subArgs, '--key', 'issue comment get');
            assertOptionValueProvided(subArgs, '--id', 'issue comment get');
            const key = requireTrimmedOption(subArgs, '--key', 'issue comment get requires --key');
            const id = requireTrimmedOption(subArgs, '--id', 'issue comment get requires --id');
            return service.getComment({ key, id });
        }
        if (subaction === 'add') {
            assertNoUnsupportedOptions(subArgs, 'issue comment add', ['--key', '--text']);
            assertNoStrayArgs(subArgs, 'issue comment add', ['--key', '--text']);
            assertOptionValueProvided(subArgs, '--key', 'issue comment add');
            assertOptionValueProvided(subArgs, '--text', 'issue comment add');
            const key = requireTrimmedOption(subArgs, '--key', 'issue comment add requires --key');
            const text = requireTrimmedOption(subArgs, '--text', 'issue comment add requires --text');
            return service.addComment({ key, text });
        }
        if (subaction === 'update') {
            assertNoUnsupportedOptions(subArgs, 'issue comment update', ['--key', '--id', '--text']);
            assertNoStrayArgs(subArgs, 'issue comment update', ['--key', '--id', '--text']);
            assertOptionValueProvided(subArgs, '--key', 'issue comment update');
            assertOptionValueProvided(subArgs, '--id', 'issue comment update');
            assertOptionValueProvided(subArgs, '--text', 'issue comment update');
            const key = requireTrimmedOption(subArgs, '--key', 'issue comment update requires --key');
            const id = requireTrimmedOption(subArgs, '--id', 'issue comment update requires --id');
            const text = requireTrimmedOption(subArgs, '--text', 'issue comment update requires --text');
            return service.updateComment({ key, id, text });
        }
        if (subaction === 'delete') {
            assertNoUnsupportedOptions(subArgs, 'issue comment delete', ['--key', '--id']);
            assertNoStrayArgs(subArgs, 'issue comment delete', ['--key', '--id']);
            assertOptionValueProvided(subArgs, '--key', 'issue comment delete');
            assertOptionValueProvided(subArgs, '--id', 'issue comment delete');
            const key = requireTrimmedOption(subArgs, '--key', 'issue comment delete requires --key');
            const id = requireTrimmedOption(subArgs, '--id', 'issue comment delete requires --id');
            return service.deleteComment({ key, id });
        }
        if (subaction === 'pin') {
            assertNoUnsupportedOptions(subArgs, 'issue comment pin', ['--key', '--id']);
            assertNoStrayArgs(subArgs, 'issue comment pin', ['--key', '--id']);
            assertOptionValueProvided(subArgs, '--key', 'issue comment pin');
            assertOptionValueProvided(subArgs, '--id', 'issue comment pin');
            const key = requireTrimmedOption(subArgs, '--key', 'issue comment pin requires --key');
            const id = requireTrimmedOption(subArgs, '--id', 'issue comment pin requires --id');
            return service.pinComment({ key, id });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported issue comment subaction: ${subaction}`);
    }
    if (action === 'assign') {
        assertNoUnsupportedOptions(rest, 'issue assign', ['--key', '--user']);
        assertNoStrayArgs(rest, 'issue assign', ['--key', '--user']);
        assertOptionValueProvided(rest, '--key', 'issue assign');
        assertOptionValueProvided(rest, '--user', 'issue assign');
        const key = requireTrimmedOption(rest, '--key', 'issue assign requires --key');
        const user = requireTrimmedOption(rest, '--user', 'issue assign requires --user');
        return service.assignIssue({ key, user });
    }
    if (action === 'link') {
        assertNoUnsupportedOptions(rest, 'issue link', ['--key', '--type', '--to']);
        assertNoStrayArgs(rest, 'issue link', ['--key', '--type', '--to']);
        assertOptionValueProvided(rest, '--key', 'issue link');
        assertOptionValueProvided(rest, '--type', 'issue link');
        assertOptionValueProvided(rest, '--to', 'issue link');
        const key = requireTrimmedOption(rest, '--key', 'issue link requires --key');
        const type = requireTrimmedOption(rest, '--type', 'issue link requires --type');
        const to = requireTrimmedOption(rest, '--to', 'issue link requires --to');
        return service.linkIssue({ key, type, to });
    }
    if (action === 'watcher') {
        const [subaction, ...subArgs] = rest;
        if (!subaction) {
            throw new CliError('VALIDATION_ERROR', 'issue watcher requires a subaction: add|remove');
        }
        if (subaction === 'list') {
            assertNoUnsupportedOptions(subArgs, 'issue watcher list', ['--key']);
            assertNoStrayArgs(subArgs, 'issue watcher list', ['--key']);
            assertOptionValueProvided(subArgs, '--key', 'issue watcher list');
            const key = requireTrimmedOption(subArgs, '--key', 'issue watcher list requires --key');
            return service.listWatchers({ key });
        }
        if (subaction === 'add') {
            assertNoUnsupportedOptions(subArgs, 'issue watcher add', ['--key', '--user']);
            assertNoStrayArgs(subArgs, 'issue watcher add', ['--key', '--user']);
            assertOptionValueProvided(subArgs, '--key', 'issue watcher add');
            assertOptionValueProvided(subArgs, '--user', 'issue watcher add');
            const key = requireTrimmedOption(subArgs, '--key', 'issue watcher add requires --key');
            const user = requireTrimmedOption(subArgs, '--user', 'issue watcher add requires --user');
            return service.addWatcher({ key, user });
        }
        if (subaction === 'remove') {
            assertNoUnsupportedOptions(subArgs, 'issue watcher remove', ['--key', '--user']);
            assertNoStrayArgs(subArgs, 'issue watcher remove', ['--key', '--user']);
            assertOptionValueProvided(subArgs, '--key', 'issue watcher remove');
            assertOptionValueProvided(subArgs, '--user', 'issue watcher remove');
            const key = requireTrimmedOption(subArgs, '--key', 'issue watcher remove requires --key');
            const user = requireTrimmedOption(subArgs, '--user', 'issue watcher remove requires --user');
            return service.removeWatcher({ key, user });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported issue watcher subaction: ${subaction}`);
    }
    if (action === 'vote') {
        const [subaction, ...subArgs] = rest;
        if (!subaction) {
            throw new CliError('VALIDATION_ERROR', 'issue vote requires a subaction: get|add|remove');
        }
        if (subaction === 'get') {
            assertNoUnsupportedOptions(subArgs, 'issue vote get', ['--key']);
            assertNoStrayArgs(subArgs, 'issue vote get', ['--key']);
            assertOptionValueProvided(subArgs, '--key', 'issue vote get');
            const key = requireTrimmedOption(subArgs, '--key', 'issue vote get requires --key');
            return service.getVotes({ key });
        }
        if (subaction === 'add') {
            assertNoUnsupportedOptions(subArgs, 'issue vote add', ['--key']);
            assertNoStrayArgs(subArgs, 'issue vote add', ['--key']);
            assertOptionValueProvided(subArgs, '--key', 'issue vote add');
            const key = requireTrimmedOption(subArgs, '--key', 'issue vote add requires --key');
            return service.addVote({ key });
        }
        if (subaction === 'remove') {
            assertNoUnsupportedOptions(subArgs, 'issue vote remove', ['--key']);
            assertNoStrayArgs(subArgs, 'issue vote remove', ['--key']);
            assertOptionValueProvided(subArgs, '--key', 'issue vote remove');
            const key = requireTrimmedOption(subArgs, '--key', 'issue vote remove requires --key');
            return service.removeVote({ key });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported issue vote subaction: ${subaction}`);
    }
    if (action === 'worklog') {
        const [subaction, ...subArgs] = rest;
        if (!subaction) {
            throw new CliError('VALIDATION_ERROR', 'issue worklog requires a subaction: list|get|add|update|delete');
        }
        if (subaction === 'list') {
            assertNoUnsupportedOptions(subArgs, 'issue worklog list', ['--key']);
            assertNoStrayArgs(subArgs, 'issue worklog list', ['--key']);
            assertOptionValueProvided(subArgs, '--key', 'issue worklog list');
            const key = requireTrimmedOption(subArgs, '--key', 'issue worklog list requires --key');
            return service.listWorklogs({ key });
        }
        if (subaction === 'get') {
            assertNoUnsupportedOptions(subArgs, 'issue worklog get', ['--key', '--id']);
            assertNoStrayArgs(subArgs, 'issue worklog get', ['--key', '--id']);
            assertOptionValueProvided(subArgs, '--key', 'issue worklog get');
            assertOptionValueProvided(subArgs, '--id', 'issue worklog get');
            const key = requireTrimmedOption(subArgs, '--key', 'issue worklog get requires --key');
            const id = requireTrimmedOption(subArgs, '--id', 'issue worklog get requires --id');
            return service.getWorklog({ key, id });
        }
        if (subaction === 'add') {
            assertNoUnsupportedOptions(subArgs, 'issue worklog add', ['--key', '--time-spent', '--comment']);
            assertNoStrayArgs(subArgs, 'issue worklog add', ['--key', '--time-spent', '--comment']);
            assertOptionValueProvided(subArgs, '--key', 'issue worklog add');
            assertOptionValueProvided(subArgs, '--time-spent', 'issue worklog add');
            assertOptionValueProvided(subArgs, '--comment', 'issue worklog add');
            const key = requireTrimmedOption(subArgs, '--key', 'issue worklog add requires --key');
            const timeSpent = requireTrimmedOption(subArgs, '--time-spent', 'issue worklog add requires --time-spent');
            const comment = parseOption(subArgs, '--comment');
            return service.addWorklog({ key, timeSpent, comment });
        }
        if (subaction === 'update') {
            assertNoUnsupportedOptions(subArgs, 'issue worklog update', ['--key', '--id', '--time-spent', '--comment']);
            assertNoStrayArgs(subArgs, 'issue worklog update', ['--key', '--id', '--time-spent', '--comment']);
            assertOptionValueProvided(subArgs, '--key', 'issue worklog update');
            assertOptionValueProvided(subArgs, '--id', 'issue worklog update');
            assertOptionValueProvided(subArgs, '--time-spent', 'issue worklog update');
            assertOptionValueProvided(subArgs, '--comment', 'issue worklog update');
            const key = requireTrimmedOption(subArgs, '--key', 'issue worklog update requires --key');
            const id = requireTrimmedOption(subArgs, '--id', 'issue worklog update requires --id');
            const timeSpent = requireTrimmedOption(subArgs, '--time-spent', 'issue worklog update requires --time-spent');
            const comment = parseOption(subArgs, '--comment');
            return service.updateWorklog({ key, id, timeSpent, comment });
        }
        if (subaction === 'delete') {
            assertNoUnsupportedOptions(subArgs, 'issue worklog delete', ['--key', '--id']);
            assertNoStrayArgs(subArgs, 'issue worklog delete', ['--key', '--id']);
            assertOptionValueProvided(subArgs, '--key', 'issue worklog delete');
            assertOptionValueProvided(subArgs, '--id', 'issue worklog delete');
            const key = requireTrimmedOption(subArgs, '--key', 'issue worklog delete requires --key');
            const id = requireTrimmedOption(subArgs, '--id', 'issue worklog delete requires --id');
            return service.deleteWorklog({ key, id });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported issue worklog subaction: ${subaction}`);
    }
    if (action === 'attachment') {
        const [subaction, ...subArgs] = rest;
        if (!subaction) {
            throw new CliError('VALIDATION_ERROR', 'issue attachment requires a subaction: list|add|delete');
        }
        if (subaction === 'list') {
            assertNoUnsupportedOptions(subArgs, 'issue attachment list', ['--key']);
            assertNoStrayArgs(subArgs, 'issue attachment list', ['--key']);
            assertOptionValueProvided(subArgs, '--key', 'issue attachment list');
            const key = requireTrimmedOption(subArgs, '--key', 'issue attachment list requires --key');
            return service.listAttachments({ key });
        }
        if (subaction === 'add') {
            assertNoUnsupportedOptions(subArgs, 'issue attachment add', ['--key', '--file']);
            assertNoStrayArgs(subArgs, 'issue attachment add', ['--key', '--file']);
            assertOptionValueProvided(subArgs, '--key', 'issue attachment add');
            assertOptionValueProvided(subArgs, '--file', 'issue attachment add');
            const key = requireTrimmedOption(subArgs, '--key', 'issue attachment add requires --key');
            const file = requireTrimmedOption(subArgs, '--file', 'issue attachment add requires --file');
            return service.addAttachment({ key, file });
        }
        if (subaction === 'delete') {
            assertNoUnsupportedOptions(subArgs, 'issue attachment delete', ['--id']);
            assertNoStrayArgs(subArgs, 'issue attachment delete', ['--id']);
            assertOptionValueProvided(subArgs, '--id', 'issue attachment delete');
            const id = requireTrimmedOption(subArgs, '--id', 'issue attachment delete requires --id');
            return service.deleteAttachment({ id });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported issue attachment subaction: ${subaction}`);
    }
    if (action === 'property') {
        const [subaction, ...subArgs] = rest;
        if (!subaction) {
            throw new CliError('VALIDATION_ERROR', 'issue property requires a subaction: list|get|set|delete');
        }
        if (subaction === 'list') {
            assertNoUnsupportedOptions(subArgs, 'issue property list', ['--key']);
            assertNoStrayArgs(subArgs, 'issue property list', ['--key']);
            assertOptionValueProvided(subArgs, '--key', 'issue property list');
            const key = requireTrimmedOption(subArgs, '--key', 'issue property list requires --key');
            return service.listProperties({ key });
        }
        if (subaction === 'get') {
            assertNoUnsupportedOptions(subArgs, 'issue property get', ['--key', '--property']);
            assertNoStrayArgs(subArgs, 'issue property get', ['--key', '--property']);
            assertOptionValueProvided(subArgs, '--key', 'issue property get');
            assertOptionValueProvided(subArgs, '--property', 'issue property get');
            const key = requireTrimmedOption(subArgs, '--key', 'issue property get requires --key');
            const propertyKey = requireTrimmedOption(subArgs, '--property', 'issue property get requires --property');
            return service.getProperty({ key, propertyKey });
        }
        if (subaction === 'set') {
            assertNoUnsupportedOptions(subArgs, 'issue property set', ['--key', '--property', '--value']);
            assertNoStrayArgs(subArgs, 'issue property set', ['--key', '--property', '--value']);
            assertOptionValueProvided(subArgs, '--key', 'issue property set');
            assertOptionValueProvided(subArgs, '--property', 'issue property set');
            assertOptionValueProvided(subArgs, '--value', 'issue property set');
            const key = requireTrimmedOption(subArgs, '--key', 'issue property set requires --key');
            const propertyKey = requireTrimmedOption(subArgs, '--property', 'issue property set requires --property');
            const value = requireTrimmedOption(subArgs, '--value', 'issue property set requires --value');
            return service.setProperty({ key, propertyKey, value });
        }
        if (subaction === 'delete') {
            assertNoUnsupportedOptions(subArgs, 'issue property delete', ['--key', '--property']);
            assertNoStrayArgs(subArgs, 'issue property delete', ['--key', '--property']);
            assertOptionValueProvided(subArgs, '--key', 'issue property delete');
            assertOptionValueProvided(subArgs, '--property', 'issue property delete');
            const key = requireTrimmedOption(subArgs, '--key', 'issue property delete requires --key');
            const propertyKey = requireTrimmedOption(subArgs, '--property', 'issue property delete requires --property');
            return service.deleteProperty({ key, propertyKey });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported issue property subaction: ${subaction}`);
    }
    if (action === 'remote-link') {
        const [subaction, ...subArgs] = rest;
        if (!subaction) {
            throw new CliError('VALIDATION_ERROR', 'issue remote-link requires a subaction: list|get|add|update|delete');
        }
        if (subaction === 'list') {
            assertNoUnsupportedOptions(subArgs, 'issue remote-link list', ['--key']);
            assertNoStrayArgs(subArgs, 'issue remote-link list', ['--key']);
            assertOptionValueProvided(subArgs, '--key', 'issue remote-link list');
            const key = requireTrimmedOption(subArgs, '--key', 'issue remote-link list requires --key');
            return service.listRemoteLinks({ key });
        }
        if (subaction === 'get') {
            assertNoUnsupportedOptions(subArgs, 'issue remote-link get', ['--key', '--id']);
            assertNoStrayArgs(subArgs, 'issue remote-link get', ['--key', '--id']);
            assertOptionValueProvided(subArgs, '--key', 'issue remote-link get');
            assertOptionValueProvided(subArgs, '--id', 'issue remote-link get');
            const key = requireTrimmedOption(subArgs, '--key', 'issue remote-link get requires --key');
            const id = requireTrimmedOption(subArgs, '--id', 'issue remote-link get requires --id');
            return service.getRemoteLink({ key, id });
        }
        if (subaction === 'add') {
            assertNoUnsupportedOptions(subArgs, 'issue remote-link add', ['--key', '--url', '--title']);
            assertNoStrayArgs(subArgs, 'issue remote-link add', ['--key', '--url', '--title']);
            assertOptionValueProvided(subArgs, '--key', 'issue remote-link add');
            assertOptionValueProvided(subArgs, '--url', 'issue remote-link add');
            assertOptionValueProvided(subArgs, '--title', 'issue remote-link add');
            const key = requireTrimmedOption(subArgs, '--key', 'issue remote-link add requires --key');
            const url = requireTrimmedOption(subArgs, '--url', 'issue remote-link add requires --url');
            const title = requireTrimmedOption(subArgs, '--title', 'issue remote-link add requires --title');
            return service.addRemoteLink({ key, url, title });
        }
        if (subaction === 'update') {
            assertNoUnsupportedOptions(subArgs, 'issue remote-link update', ['--key', '--id', '--url', '--title']);
            assertNoStrayArgs(subArgs, 'issue remote-link update', ['--key', '--id', '--url', '--title']);
            assertOptionValueProvided(subArgs, '--key', 'issue remote-link update');
            assertOptionValueProvided(subArgs, '--id', 'issue remote-link update');
            assertOptionValueProvided(subArgs, '--url', 'issue remote-link update');
            assertOptionValueProvided(subArgs, '--title', 'issue remote-link update');
            const key = requireTrimmedOption(subArgs, '--key', 'issue remote-link update requires --key');
            const id = requireTrimmedOption(subArgs, '--id', 'issue remote-link update requires --id');
            const url = requireTrimmedOption(subArgs, '--url', 'issue remote-link update requires --url');
            const title = requireTrimmedOption(subArgs, '--title', 'issue remote-link update requires --title');
            return service.updateRemoteLink({ key, id, url, title });
        }
        if (subaction === 'delete') {
            assertNoUnsupportedOptions(subArgs, 'issue remote-link delete', ['--key', '--id']);
            assertNoStrayArgs(subArgs, 'issue remote-link delete', ['--key', '--id']);
            assertOptionValueProvided(subArgs, '--key', 'issue remote-link delete');
            assertOptionValueProvided(subArgs, '--id', 'issue remote-link delete');
            const key = requireTrimmedOption(subArgs, '--key', 'issue remote-link delete requires --key');
            const id = requireTrimmedOption(subArgs, '--id', 'issue remote-link delete requires --id');
            return service.deleteRemoteLink({ key, id });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported issue remote-link subaction: ${subaction}`);
    }
    if (action === 'link-get') {
        assertNoUnsupportedOptions(rest, 'issue link-get', ['--id']);
        assertNoStrayArgs(rest, 'issue link-get', ['--id']);
        assertOptionValueProvided(rest, '--id', 'issue link-get');
        const id = requireTrimmedOption(rest, '--id', 'issue link-get requires --id');
        return service.getLink({ id });
    }
    if (action === 'link-delete') {
        assertNoUnsupportedOptions(rest, 'issue link-delete', ['--id']);
        assertNoStrayArgs(rest, 'issue link-delete', ['--id']);
        assertOptionValueProvided(rest, '--id', 'issue link-delete');
        const id = requireTrimmedOption(rest, '--id', 'issue link-delete requires --id');
        return service.deleteLink({ id });
    }
    if (action === 'notify') {
        assertNoUnsupportedOptions(rest, 'issue notify', ['--key', '--subject', '--body']);
        assertNoStrayArgs(rest, 'issue notify', ['--key', '--subject', '--body']);
        assertOptionValueProvided(rest, '--key', 'issue notify');
        assertOptionValueProvided(rest, '--subject', 'issue notify');
        assertOptionValueProvided(rest, '--body', 'issue notify');
        const key = requireTrimmedOption(rest, '--key', 'issue notify requires --key');
        const subject = requireTrimmedOption(rest, '--subject', 'issue notify requires --subject');
        const body = requireTrimmedOption(rest, '--body', 'issue notify requires --body');
        return service.notifyIssue({ key, subject, body });
    }
    if (action === 'subtasks') {
        assertNoUnsupportedOptions(rest, 'issue subtasks', ['--key']);
        assertNoStrayArgs(rest, 'issue subtasks', ['--key']);
        assertOptionValueProvided(rest, '--key', 'issue subtasks');
        const key = requireTrimmedOption(rest, '--key', 'issue subtasks requires --key');
        return service.listSubtasks({ key });
    }
    if (action === 'edit-meta') {
        assertNoUnsupportedOptions(rest, 'issue edit-meta', ['--key']);
        assertNoStrayArgs(rest, 'issue edit-meta', ['--key']);
        assertOptionValueProvided(rest, '--key', 'issue edit-meta');
        const key = requireTrimmedOption(rest, '--key', 'issue edit-meta requires --key');
        return service.getEditMeta({ key });
    }
    if (action === 'archive') {
        assertNoUnsupportedOptions(rest, 'issue archive', ['--key']);
        assertNoStrayArgs(rest, 'issue archive', ['--key']);
        assertOptionValueProvided(rest, '--key', 'issue archive');
        const key = requireTrimmedOption(rest, '--key', 'issue archive requires --key');
        return service.archiveIssue({ key });
    }
    if (action === 'restore') {
        assertNoUnsupportedOptions(rest, 'issue restore', ['--key']);
        assertNoStrayArgs(rest, 'issue restore', ['--key']);
        assertOptionValueProvided(rest, '--key', 'issue restore');
        const key = requireTrimmedOption(rest, '--key', 'issue restore requires --key');
        return service.restoreIssue({ key });
    }
    if (action === 'pinned-comments') {
        assertNoUnsupportedOptions(rest, 'issue pinned-comments', ['--key']);
        assertNoStrayArgs(rest, 'issue pinned-comments', ['--key']);
        assertOptionValueProvided(rest, '--key', 'issue pinned-comments');
        const key = requireTrimmedOption(rest, '--key', 'issue pinned-comments requires --key');
        return service.listPinnedComments({ key });
    }
    if (action === 'subtask-move') {
        assertNoUnsupportedOptions(rest, 'issue subtask-move', ['--key', '--payload-json']);
        assertNoStrayArgs(rest, 'issue subtask-move', ['--key', '--payload-json']);
        assertOptionValueProvided(rest, '--key', 'issue subtask-move');
        assertOptionValueProvided(rest, '--payload-json', 'issue subtask-move');
        const key = requireTrimmedOption(rest, '--key', 'issue subtask-move requires --key');
        const payloadJson = requireTrimmedOption(rest, '--payload-json', 'issue subtask-move requires --payload-json');
        return service.subtaskMove({ key, payloadJson });
    }
    if (action === 'bulk-archive') {
        assertNoUnsupportedOptions(rest, 'issue bulk-archive', ['--payload-json']);
        assertNoStrayArgs(rest, 'issue bulk-archive', ['--payload-json']);
        assertOptionValueProvided(rest, '--payload-json', 'issue bulk-archive');
        const payloadJson = requireTrimmedOption(rest, '--payload-json', 'issue bulk-archive requires --payload-json');
        return service.bulkArchive({ payloadJson });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported issue action: ${action}`);
}
