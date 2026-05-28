import { assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createWebhookService } from '../services/webhook-service.js';
export const SUPPORTED_WEBHOOK_ACTIONS = ['list', 'get', 'create', 'update', 'delete', 'test', 'latest-event', 'statistics', 'summary', 'repo-list', 'repo-create', 'repo-get', 'repo-update', 'repo-delete', 'repo-search', 'repo-test', 'repo-latest-event', 'repo-statistics', 'repo-summary'];
const WEBHOOK_ACTION_SUMMARIES = {
    list: 'List project or repository webhooks',
    get: 'Get one project or repository webhook',
    create: 'Create one project or repository webhook',
    update: 'Update one project or repository webhook',
    delete: 'Delete one project or repository webhook',
    test: 'Test a project webhook',
    'latest-event': 'Get last webhook invocation details',
    statistics: 'Get webhook statistics',
    summary: 'Get webhook statistics summary',
    'repo-list': 'List repository webhooks',
    'repo-create': 'Create a repository webhook',
    'repo-get': 'Get one repository webhook',
    'repo-update': 'Update a repository webhook',
    'repo-delete': 'Delete a repository webhook',
    'repo-search': 'Search repository webhooks',
    'repo-test': 'Test a repository webhook',
    'repo-latest-event': 'Get last repository webhook invocation details',
    'repo-statistics': 'Get repository webhook statistics',
    'repo-summary': 'Get repository webhook statistics summary',
};
const WEBHOOK_ACTION_HELP = {
    list: [
        'bitbucket webhook list',
        '',
        'Usage:',
        '  bitbucket webhook list --project <KEY> [--repo <slug>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --repo <slug>',
    ].join('\n'),
    get: [
        'bitbucket webhook get',
        '',
        'Usage:',
        '  bitbucket webhook get --project <KEY> --id <ID> [--repo <slug>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --id <ID>',
        '',
        'Optional options:',
        '  --repo <slug>',
    ].join('\n'),
    create: [
        'bitbucket webhook create',
        '',
        'Usage:',
        '  bitbucket webhook create --project <KEY> --name <name> --url <URL> --events <event1,event2> [--active <true|false>] [--repo <slug>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --name <name>',
        '  --url <URL>',
        '  --events <event1,event2>',
        '',
        'Optional options:',
        '  --active <true|false>',
        '  --repo <slug>',
    ].join('\n'),
    update: [
        'bitbucket webhook update',
        '',
        'Usage:',
        '  bitbucket webhook update --project <KEY> --id <ID> --name <name> --url <URL> --events <event1,event2> [--active <true|false>] [--repo <slug>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --id <ID>',
        '  --name <name>',
        '  --url <URL>',
        '  --events <event1,event2>',
        '',
        'Optional options:',
        '  --active <true|false>',
        '  --repo <slug>',
    ].join('\n'),
    delete: [
        'bitbucket webhook delete',
        '',
        'Usage:',
        '  bitbucket webhook delete --project <KEY> --id <ID> [--repo <slug>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --id <ID>',
        '',
        'Optional options:',
        '  --repo <slug>',
    ].join('\n'),
    test: [
        'bitbucket webhook test',
        '',
        'Usage:',
        '  bitbucket webhook test --project <KEY> --url <URL> [--secret <secret>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --url <URL>',
        '',
        'Optional options:',
        '  --secret <secret>',
    ].join('\n'),
    'latest-event': [
        'bitbucket webhook latest-event',
        '',
        'Usage:',
        '  bitbucket webhook latest-event --project <KEY> --webhook-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --webhook-id <ID>',
    ].join('\n'),
    statistics: [
        'bitbucket webhook statistics',
        '',
        'Usage:',
        '  bitbucket webhook statistics --project <KEY> --webhook-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --webhook-id <ID>',
    ].join('\n'),
    summary: [
        'bitbucket webhook summary',
        '',
        'Usage:',
        '  bitbucket webhook summary --project <KEY> --webhook-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --webhook-id <ID>',
    ].join('\n'),
    'repo-list': [
        'bitbucket webhook repo-list',
        '',
        'Usage:',
        '  bitbucket webhook repo-list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'repo-create': [
        'bitbucket webhook repo-create',
        '',
        'Usage:',
        '  bitbucket webhook repo-create --project <KEY> --repo <slug> --name <name> --url <URL> --events <event1,event2> [--secret <secret>] [--active <true|false>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --name <name>',
        '  --url <URL>',
        '  --events <event1,event2>',
        '',
        'Optional options:',
        '  --secret <secret>',
        '  --active <true|false>',
    ].join('\n'),
    'repo-get': [
        'bitbucket webhook repo-get',
        '',
        'Usage:',
        '  bitbucket webhook repo-get --project <KEY> --repo <slug> --webhook-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --webhook-id <ID>',
    ].join('\n'),
    'repo-update': [
        'bitbucket webhook repo-update',
        '',
        'Usage:',
        '  bitbucket webhook repo-update --project <KEY> --repo <slug> --webhook-id <ID> --name <name> --url <URL> --events <event1,event2> [--secret <secret>] [--active <true|false>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --webhook-id <ID>',
        '  --name <name>',
        '  --url <URL>',
        '  --events <event1,event2>',
        '',
        'Optional options:',
        '  --secret <secret>',
        '  --active <true|false>',
    ].join('\n'),
    'repo-delete': [
        'bitbucket webhook repo-delete',
        '',
        'Usage:',
        '  bitbucket webhook repo-delete --project <KEY> --repo <slug> --webhook-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --webhook-id <ID>',
    ].join('\n'),
    'repo-search': [
        'bitbucket webhook repo-search',
        '',
        'Usage:',
        '  bitbucket webhook repo-search --project <KEY> --repo <slug> [--event <event>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --event <event>',
    ].join('\n'),
    'repo-test': [
        'bitbucket webhook repo-test',
        '',
        'Usage:',
        '  bitbucket webhook repo-test --project <KEY> --repo <slug> --url <URL> [--secret <secret>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --url <URL>',
        '',
        'Optional options:',
        '  --secret <secret>',
    ].join('\n'),
    'repo-latest-event': [
        'bitbucket webhook repo-latest-event',
        '',
        'Usage:',
        '  bitbucket webhook repo-latest-event --project <KEY> --repo <slug> --webhook-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --webhook-id <ID>',
    ].join('\n'),
    'repo-statistics': [
        'bitbucket webhook repo-statistics',
        '',
        'Usage:',
        '  bitbucket webhook repo-statistics --project <KEY> --repo <slug> --webhook-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --webhook-id <ID>',
    ].join('\n'),
    'repo-summary': [
        'bitbucket webhook repo-summary',
        '',
        'Usage:',
        '  bitbucket webhook repo-summary --project <KEY> --repo <slug> --webhook-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --webhook-id <ID>',
    ].join('\n'),
};
export function getWebhookHelp(action) {
    if (!action) {
        return [
            'bitbucket webhook',
            '',
            'Usage:',
            '  bitbucket webhook <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_WEBHOOK_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(6)} ${WEBHOOK_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return WEBHOOK_ACTION_HELP[action];
}
export async function runWebhookCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'webhook command requires an action');
    }
    const service = createWebhookService(client);
    if (action === 'list') {
        assertNoUnsupportedOptions(argv, 'webhook', 'list', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const projectIndex = argv.findIndex((token) => token === '--project');
        if (!projectKey || projectIndex === -1) {
            throw new CliError('VALIDATION_ERROR', 'webhook list requires --project');
        }
        const repoIndex = argv.findIndex((token) => token === '--repo');
        const repoSlug = parseOption(argv, '--repo');
        if (repoIndex !== -1 && !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'webhook list requires --repo to be non-empty when provided');
        }
        return service.list({ projectKey, repoSlug });
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'webhook', 'get', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const webhookId = parseOption(argv, '--id');
        const repoSlug = parseOption(argv, '--repo');
        const projectIndex = argv.findIndex((token) => token === '--project');
        const idIndex = argv.findIndex((token) => token === '--id');
        const repoIndex = argv.findIndex((token) => token === '--repo');
        if (!projectKey || projectIndex === -1 || !webhookId || idIndex === -1) {
            throw new CliError('VALIDATION_ERROR', 'webhook get requires --project and --id');
        }
        if (repoIndex !== -1 && !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'webhook get requires --repo to be non-empty when provided');
        }
        return service.get({
            projectKey,
            repoSlug,
            webhookId,
        });
    }
    if (action === 'create' || action === 'update') {
        assertNoUnsupportedOptions(argv, 'webhook', action, ['--project', '--repo', '--id', '--name', '--url', '--events', '--active']);
        const projectKey = parseOption(argv, '--project');
        const webhookId = parseOption(argv, '--id');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        const url = parseOption(argv, '--url');
        const eventsRaw = parseOption(argv, '--events');
        const activeRaw = parseOption(argv, '--active');
        const projectIndex = argv.findIndex((token) => token === '--project');
        const repoIndex = argv.findIndex((token) => token === '--repo');
        const idIndex = argv.findIndex((token) => token === '--id');
        const events = eventsRaw?.split(',').map((event) => event.trim()).filter((event) => event.length > 0) ?? [];
        if (!projectKey || projectIndex === -1 || !name || !url || events.length === 0) {
            throw new CliError('VALIDATION_ERROR', `webhook ${action} requires --project, --name, --url and --events`);
        }
        if (action === 'update' && (!webhookId || idIndex === -1)) {
            throw new CliError('VALIDATION_ERROR', 'webhook update requires --id');
        }
        if (repoIndex !== -1 && !repoSlug) {
            throw new CliError('VALIDATION_ERROR', `webhook ${action} requires --repo to be non-empty when provided`);
        }
        if (activeRaw !== undefined && activeRaw !== 'true' && activeRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', `webhook ${action} requires --active to be true|false`);
        }
        const active = activeRaw === undefined ? undefined : activeRaw === 'true';
        return action === 'create'
            ? service.create({ projectKey, repoSlug, name, url, events, active })
            : service.update({ projectKey, repoSlug, webhookId: webhookId, name, url, events, active });
    }
    if (action === 'delete') {
        assertNoUnsupportedOptions(argv, 'webhook', 'delete', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const webhookId = parseOption(argv, '--id');
        const repoSlug = parseOption(argv, '--repo');
        const projectIndex = argv.findIndex((token) => token === '--project');
        const idIndex = argv.findIndex((token) => token === '--id');
        const repoIndex = argv.findIndex((token) => token === '--repo');
        if (!projectKey || projectIndex === -1 || !webhookId || idIndex === -1) {
            throw new CliError('VALIDATION_ERROR', 'webhook delete requires --project and --id');
        }
        if (repoIndex !== -1 && !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'webhook delete requires --repo to be non-empty when provided');
        }
        return service.delete({ projectKey, repoSlug, webhookId });
    }
    if (action === 'test') {
        assertNoUnsupportedOptions(argv, 'webhook', 'test', ['--project', '--url', '--secret']);
        const projectKey = parseOption(argv, '--project');
        const url = parseOption(argv, '--url');
        const secret = parseOption(argv, '--secret');
        if (!projectKey || !url) {
            throw new CliError('VALIDATION_ERROR', 'webhook test requires --project and --url');
        }
        return service.test({ projectKey, url, secret });
    }
    if (action === 'latest-event') {
        assertNoUnsupportedOptions(argv, 'webhook', 'latest-event', ['--project', '--webhook-id']);
        const projectKey = parseOption(argv, '--project');
        const webhookId = parseOption(argv, '--webhook-id');
        if (!projectKey || !webhookId) {
            throw new CliError('VALIDATION_ERROR', 'webhook latest-event requires --project and --webhook-id');
        }
        return service.latestEvent({ projectKey, webhookId });
    }
    if (action === 'statistics') {
        assertNoUnsupportedOptions(argv, 'webhook', 'statistics', ['--project', '--webhook-id']);
        const projectKey = parseOption(argv, '--project');
        const webhookId = parseOption(argv, '--webhook-id');
        if (!projectKey || !webhookId) {
            throw new CliError('VALIDATION_ERROR', 'webhook statistics requires --project and --webhook-id');
        }
        return service.statistics({ projectKey, webhookId });
    }
    if (action === 'summary') {
        assertNoUnsupportedOptions(argv, 'webhook', 'summary', ['--project', '--webhook-id']);
        const projectKey = parseOption(argv, '--project');
        const webhookId = parseOption(argv, '--webhook-id');
        if (!projectKey || !webhookId) {
            throw new CliError('VALIDATION_ERROR', 'webhook summary requires --project and --webhook-id');
        }
        return service.summary({ projectKey, webhookId });
    }
    if (action === 'repo-list') {
        assertNoUnsupportedOptions(argv, 'webhook', 'repo-list', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-list requires --project and --repo');
        }
        return service.list({ projectKey, repoSlug });
    }
    if (action === 'repo-get') {
        assertNoUnsupportedOptions(argv, 'webhook', 'repo-get', ['--project', '--repo', '--webhook-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const webhookId = parseOption(argv, '--webhook-id');
        if (!projectKey || !repoSlug || !webhookId) {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-get requires --project, --repo and --webhook-id');
        }
        return service.get({ projectKey, repoSlug, webhookId });
    }
    if (action === 'repo-create') {
        assertNoUnsupportedOptions(argv, 'webhook', 'repo-create', ['--project', '--repo', '--name', '--url', '--events', '--secret', '--active']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        const url = parseOption(argv, '--url');
        const eventsRaw = parseOption(argv, '--events');
        const secret = parseOption(argv, '--secret');
        const activeRaw = parseOption(argv, '--active');
        const events = eventsRaw?.split(',').map((event) => event.trim()).filter((event) => event.length > 0) ?? [];
        if (!projectKey || !repoSlug || !name || !url || events.length === 0) {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-create requires --project, --repo, --name, --url and --events');
        }
        if (activeRaw !== undefined && activeRaw !== 'true' && activeRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-create requires --active to be true|false');
        }
        const active = activeRaw === undefined ? undefined : activeRaw === 'true';
        return service.create({ projectKey, repoSlug, name, url, events, active });
    }
    if (action === 'repo-update') {
        assertNoUnsupportedOptions(argv, 'webhook', 'repo-update', ['--project', '--repo', '--webhook-id', '--name', '--url', '--events', '--secret', '--active']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const webhookId = parseOption(argv, '--webhook-id');
        const name = parseOption(argv, '--name');
        const url = parseOption(argv, '--url');
        const eventsRaw = parseOption(argv, '--events');
        const secret = parseOption(argv, '--secret');
        const activeRaw = parseOption(argv, '--active');
        const events = eventsRaw?.split(',').map((event) => event.trim()).filter((event) => event.length > 0) ?? [];
        if (!projectKey || !repoSlug || !webhookId || !name || !url || events.length === 0) {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-update requires --project, --repo, --webhook-id, --name, --url and --events');
        }
        if (activeRaw !== undefined && activeRaw !== 'true' && activeRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-update requires --active to be true|false');
        }
        const active = activeRaw === undefined ? undefined : activeRaw === 'true';
        return service.update({ projectKey, repoSlug, webhookId, name, url, events, active });
    }
    if (action === 'repo-delete') {
        assertNoUnsupportedOptions(argv, 'webhook', 'repo-delete', ['--project', '--repo', '--webhook-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const webhookId = parseOption(argv, '--webhook-id');
        if (!projectKey || !repoSlug || !webhookId) {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-delete requires --project, --repo and --webhook-id');
        }
        return service.delete({ projectKey, repoSlug, webhookId });
    }
    if (action === 'repo-search') {
        assertNoUnsupportedOptions(argv, 'webhook', 'repo-search', ['--project', '--repo', '--event']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const event = parseOption(argv, '--event');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-search requires --project and --repo');
        }
        return service.repoSearch({ projectKey, repoSlug, event });
    }
    if (action === 'repo-test') {
        assertNoUnsupportedOptions(argv, 'webhook', 'repo-test', ['--project', '--repo', '--url', '--secret']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const url = parseOption(argv, '--url');
        const secret = parseOption(argv, '--secret');
        if (!projectKey || !repoSlug || !url) {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-test requires --project, --repo and --url');
        }
        return service.repoTest({ projectKey, repoSlug, url, secret });
    }
    if (action === 'repo-latest-event') {
        assertNoUnsupportedOptions(argv, 'webhook', 'repo-latest-event', ['--project', '--repo', '--webhook-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const webhookId = parseOption(argv, '--webhook-id');
        if (!projectKey || !repoSlug || !webhookId) {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-latest-event requires --project, --repo and --webhook-id');
        }
        return service.repoLatestEvent({ projectKey, repoSlug, webhookId });
    }
    if (action === 'repo-statistics') {
        assertNoUnsupportedOptions(argv, 'webhook', 'repo-statistics', ['--project', '--repo', '--webhook-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const webhookId = parseOption(argv, '--webhook-id');
        if (!projectKey || !repoSlug || !webhookId) {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-statistics requires --project, --repo and --webhook-id');
        }
        return service.repoStatistics({ projectKey, repoSlug, webhookId });
    }
    if (action === 'repo-summary') {
        assertNoUnsupportedOptions(argv, 'webhook', 'repo-summary', ['--project', '--repo', '--webhook-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const webhookId = parseOption(argv, '--webhook-id');
        if (!projectKey || !repoSlug || !webhookId) {
            throw new CliError('VALIDATION_ERROR', 'webhook repo-summary requires --project, --repo and --webhook-id');
        }
        return service.repoSummary({ projectKey, repoSlug, webhookId });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported webhook action: ${action}`);
}
