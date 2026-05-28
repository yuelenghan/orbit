import { parseOption, requireJsonOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createAdminService } from '../services/admin-service.js';
export const SUPPORTED_ADMIN_ACTIONS = [
    'mail-get',
    'mail-set',
    'mail-delete',
    'mail-sender-get',
    'mail-sender-set',
    'mail-sender-delete',
    'rate-limit-history',
    'rate-limit-get',
    'rate-limit-set',
    'rate-limit-users-list',
    'rate-limit-users-set',
    'rate-limit-user-get',
    'rate-limit-user-set',
    'rate-limit-user-delete',
    'label-list',
    'label-get',
    'label-repos',
    'log-get',
    'log-set',
    'root-log-get',
    'root-log-set',
    'export-start',
    'export-preview',
    'export-get',
    'export-cancel',
    'export-messages',
    'import-start',
    'import-get',
    'import-cancel',
    'import-messages',
    'mesh-start',
    'mesh-preview',
    'mesh-repos',
    'mesh-summaries',
    'mesh-summary',
    'mesh-get',
    'mesh-cancel',
    'mesh-messages',
    'mesh-job-summary',
    'archive-policy-get',
    'archive-policy-set',
    'delete-policy-get',
    'delete-policy-set',
    'dismiss-retention',
];
const ADMIN_ACTION_SUMMARIES = {
    'mail-get': 'Get mail server config',
    'mail-set': 'Set mail server config',
    'mail-delete': 'Delete mail server config',
    'mail-sender-get': 'Get mail sender address',
    'mail-sender-set': 'Set mail sender address',
    'mail-sender-delete': 'Delete mail sender address',
    'rate-limit-history': 'Get rate limit history',
    'rate-limit-get': 'Get rate limit settings',
    'rate-limit-set': 'Set rate limit settings',
    'rate-limit-users-list': 'List rate-limited users',
    'rate-limit-users-set': 'Set rate limits for users',
    'rate-limit-user-get': 'Get rate limit for a user',
    'rate-limit-user-set': 'Set rate limit for a user',
    'rate-limit-user-delete': 'Delete rate limit for a user',
    'label-list': 'List labels',
    'label-get': 'Get a label',
    'label-repos': 'List repos for a label',
    'log-get': 'Get logger level',
    'log-set': 'Set logger level',
    'root-log-get': 'Get root logger level',
    'root-log-set': 'Set root logger level',
    'export-start': 'Start migration export',
    'export-preview': 'Preview migration export',
    'export-get': 'Get migration export status',
    'export-cancel': 'Cancel migration export',
    'export-messages': 'Get migration export messages',
    'import-start': 'Start migration import',
    'import-get': 'Get migration import status',
    'import-cancel': 'Cancel migration import',
    'import-messages': 'Get migration import messages',
    'mesh-start': 'Start mesh migration',
    'mesh-preview': 'Preview mesh migration',
    'mesh-repos': 'List mesh migration repos',
    'mesh-summaries': 'List mesh migration summaries',
    'mesh-summary': 'Get mesh migration summary',
    'mesh-get': 'Get mesh migration status',
    'mesh-cancel': 'Cancel mesh migration',
    'mesh-messages': 'Get mesh migration messages',
    'mesh-job-summary': 'Get mesh migration job summary',
    'archive-policy-get': 'Get repo archive policy',
    'archive-policy-set': 'Set repo archive policy',
    'delete-policy-get': 'Get repo delete policy',
    'delete-policy-set': 'Set repo delete policy',
    'dismiss-retention': 'Dismiss retention config review',
};
const ADMIN_ACTION_HELP = {
    'mail-get': [
        'bitbucket admin mail-get',
        '',
        'Usage:',
        '  bitbucket admin mail-get',
    ].join('\n'),
    'mail-set': [
        'bitbucket admin mail-set',
        '',
        'Usage:',
        "  bitbucket admin mail-set --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'mail-delete': [
        'bitbucket admin mail-delete',
        '',
        'Usage:',
        '  bitbucket admin mail-delete',
    ].join('\n'),
    'mail-sender-get': [
        'bitbucket admin mail-sender-get',
        '',
        'Usage:',
        '  bitbucket admin mail-sender-get',
    ].join('\n'),
    'mail-sender-set': [
        'bitbucket admin mail-sender-set',
        '',
        'Usage:',
        "  bitbucket admin mail-sender-set --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'mail-sender-delete': [
        'bitbucket admin mail-sender-delete',
        '',
        'Usage:',
        '  bitbucket admin mail-sender-delete',
    ].join('\n'),
    'rate-limit-history': [
        'bitbucket admin rate-limit-history',
        '',
        'Usage:',
        '  bitbucket admin rate-limit-history',
    ].join('\n'),
    'rate-limit-get': [
        'bitbucket admin rate-limit-get',
        '',
        'Usage:',
        '  bitbucket admin rate-limit-get',
    ].join('\n'),
    'rate-limit-set': [
        'bitbucket admin rate-limit-set',
        '',
        'Usage:',
        "  bitbucket admin rate-limit-set --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'rate-limit-users-list': [
        'bitbucket admin rate-limit-users-list',
        '',
        'Usage:',
        '  bitbucket admin rate-limit-users-list',
    ].join('\n'),
    'rate-limit-users-set': [
        'bitbucket admin rate-limit-users-set',
        '',
        'Usage:',
        "  bitbucket admin rate-limit-users-set --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'rate-limit-user-get': [
        'bitbucket admin rate-limit-user-get',
        '',
        'Usage:',
        '  bitbucket admin rate-limit-user-get --user <slug>',
        '',
        'Required options:',
        '  --user <slug>',
    ].join('\n'),
    'rate-limit-user-set': [
        'bitbucket admin rate-limit-user-set',
        '',
        'Usage:',
        "  bitbucket admin rate-limit-user-set --user <slug> --data '<json>'",
        '',
        'Required options:',
        '  --user <slug>',
        "  --data '<json>'",
    ].join('\n'),
    'rate-limit-user-delete': [
        'bitbucket admin rate-limit-user-delete',
        '',
        'Usage:',
        '  bitbucket admin rate-limit-user-delete --user <slug>',
        '',
        'Required options:',
        '  --user <slug>',
    ].join('\n'),
    'label-list': [
        'bitbucket admin label-list',
        '',
        'Usage:',
        '  bitbucket admin label-list',
    ].join('\n'),
    'label-get': [
        'bitbucket admin label-get',
        '',
        'Usage:',
        '  bitbucket admin label-get --label <name>',
        '',
        'Required options:',
        '  --label <name>',
    ].join('\n'),
    'label-repos': [
        'bitbucket admin label-repos',
        '',
        'Usage:',
        '  bitbucket admin label-repos --label <name>',
        '',
        'Required options:',
        '  --label <name>',
    ].join('\n'),
    'log-get': [
        'bitbucket admin log-get',
        '',
        'Usage:',
        '  bitbucket admin log-get --logger <name>',
        '',
        'Required options:',
        '  --logger <name>',
    ].join('\n'),
    'log-set': [
        'bitbucket admin log-set',
        '',
        'Usage:',
        '  bitbucket admin log-set --logger <name> --level <level>',
        '',
        'Required options:',
        '  --logger <name>',
        '  --level <level>',
    ].join('\n'),
    'root-log-get': [
        'bitbucket admin root-log-get',
        '',
        'Usage:',
        '  bitbucket admin root-log-get',
    ].join('\n'),
    'root-log-set': [
        'bitbucket admin root-log-set',
        '',
        'Usage:',
        '  bitbucket admin root-log-set --level <level>',
        '',
        'Required options:',
        '  --level <level>',
    ].join('\n'),
    'export-start': [
        'bitbucket admin export-start',
        '',
        'Usage:',
        "  bitbucket admin export-start --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'export-preview': [
        'bitbucket admin export-preview',
        '',
        'Usage:',
        "  bitbucket admin export-preview --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'export-get': [
        'bitbucket admin export-get',
        '',
        'Usage:',
        '  bitbucket admin export-get --job-id <ID>',
        '',
        'Required options:',
        '  --job-id <ID>',
    ].join('\n'),
    'export-cancel': [
        'bitbucket admin export-cancel',
        '',
        'Usage:',
        '  bitbucket admin export-cancel --job-id <ID>',
        '',
        'Required options:',
        '  --job-id <ID>',
    ].join('\n'),
    'export-messages': [
        'bitbucket admin export-messages',
        '',
        'Usage:',
        '  bitbucket admin export-messages --job-id <ID>',
        '',
        'Required options:',
        '  --job-id <ID>',
    ].join('\n'),
    'import-start': [
        'bitbucket admin import-start',
        '',
        'Usage:',
        "  bitbucket admin import-start --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'import-get': [
        'bitbucket admin import-get',
        '',
        'Usage:',
        '  bitbucket admin import-get --job-id <ID>',
        '',
        'Required options:',
        '  --job-id <ID>',
    ].join('\n'),
    'import-cancel': [
        'bitbucket admin import-cancel',
        '',
        'Usage:',
        '  bitbucket admin import-cancel --job-id <ID>',
        '',
        'Required options:',
        '  --job-id <ID>',
    ].join('\n'),
    'import-messages': [
        'bitbucket admin import-messages',
        '',
        'Usage:',
        '  bitbucket admin import-messages --job-id <ID>',
        '',
        'Required options:',
        '  --job-id <ID>',
    ].join('\n'),
    'mesh-start': [
        'bitbucket admin mesh-start',
        '',
        'Usage:',
        "  bitbucket admin mesh-start --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'mesh-preview': [
        'bitbucket admin mesh-preview',
        '',
        'Usage:',
        "  bitbucket admin mesh-preview --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'mesh-repos': [
        'bitbucket admin mesh-repos',
        '',
        'Usage:',
        '  bitbucket admin mesh-repos',
    ].join('\n'),
    'mesh-summaries': [
        'bitbucket admin mesh-summaries',
        '',
        'Usage:',
        '  bitbucket admin mesh-summaries',
    ].join('\n'),
    'mesh-summary': [
        'bitbucket admin mesh-summary',
        '',
        'Usage:',
        '  bitbucket admin mesh-summary',
    ].join('\n'),
    'mesh-get': [
        'bitbucket admin mesh-get',
        '',
        'Usage:',
        '  bitbucket admin mesh-get --job-id <ID>',
        '',
        'Required options:',
        '  --job-id <ID>',
    ].join('\n'),
    'mesh-cancel': [
        'bitbucket admin mesh-cancel',
        '',
        'Usage:',
        '  bitbucket admin mesh-cancel --job-id <ID>',
        '',
        'Required options:',
        '  --job-id <ID>',
    ].join('\n'),
    'mesh-messages': [
        'bitbucket admin mesh-messages',
        '',
        'Usage:',
        '  bitbucket admin mesh-messages --job-id <ID>',
        '',
        'Required options:',
        '  --job-id <ID>',
    ].join('\n'),
    'mesh-job-summary': [
        'bitbucket admin mesh-job-summary',
        '',
        'Usage:',
        '  bitbucket admin mesh-job-summary --job-id <ID>',
        '',
        'Required options:',
        '  --job-id <ID>',
    ].join('\n'),
    'archive-policy-get': [
        'bitbucket admin archive-policy-get',
        '',
        'Usage:',
        '  bitbucket admin archive-policy-get',
    ].join('\n'),
    'archive-policy-set': [
        'bitbucket admin archive-policy-set',
        '',
        'Usage:',
        "  bitbucket admin archive-policy-set --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'delete-policy-get': [
        'bitbucket admin delete-policy-get',
        '',
        'Usage:',
        '  bitbucket admin delete-policy-get',
    ].join('\n'),
    'delete-policy-set': [
        'bitbucket admin delete-policy-set',
        '',
        'Usage:',
        "  bitbucket admin delete-policy-set --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'dismiss-retention': [
        'bitbucket admin dismiss-retention',
        '',
        'Usage:',
        '  bitbucket admin dismiss-retention',
    ].join('\n'),
};
export function getAdminHelp(action) {
    if (!action) {
        return [
            'bitbucket admin',
            '',
            'Usage:',
            '  bitbucket admin <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_ADMIN_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(24)} ${ADMIN_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return ADMIN_ACTION_HELP[action];
}
export async function runAdminCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'admin command requires an action');
    }
    const service = createAdminService(client);
    // ── No-param GET endpoints ──────────────────────────────────────
    if (action === 'mail-get')
        return service.mailGet();
    if (action === 'mail-sender-get')
        return service.mailSenderGet();
    if (action === 'rate-limit-history')
        return service.rateLimitHistory();
    if (action === 'rate-limit-get')
        return service.rateLimitGet();
    if (action === 'rate-limit-users-list')
        return service.rateLimitUsersList();
    if (action === 'label-list')
        return service.labelList();
    if (action === 'root-log-get')
        return service.rootLogGet();
    if (action === 'mesh-repos')
        return service.meshRepos();
    if (action === 'mesh-summaries')
        return service.meshSummaries();
    if (action === 'mesh-summary')
        return service.meshSummary();
    if (action === 'archive-policy-get')
        return service.archivePolicyGet();
    if (action === 'delete-policy-get')
        return service.deletePolicyGet();
    // ── No-param DELETE endpoints ───────────────────────────────────
    if (action === 'mail-delete')
        return service.mailDelete();
    if (action === 'mail-sender-delete')
        return service.mailSenderDelete();
    if (action === 'dismiss-retention')
        return service.dismissRetention();
    // ── data-only PUT/POST ──────────────────────────────────────────
    if (action === 'mail-set') {
        const data = requireJsonOption(argv, '--data', 'admin', 'mail-set');
        return service.mailSet({ data });
    }
    if (action === 'mail-sender-set') {
        const data = requireJsonOption(argv, '--data', 'admin', 'mail-sender-set');
        return service.mailSenderSet({ data });
    }
    if (action === 'rate-limit-set') {
        const data = requireJsonOption(argv, '--data', 'admin', 'rate-limit-set');
        return service.rateLimitSet({ data });
    }
    if (action === 'rate-limit-users-set') {
        const data = requireJsonOption(argv, '--data', 'admin', 'rate-limit-users-set');
        return service.rateLimitUsersSet({ data });
    }
    if (action === 'archive-policy-set') {
        const data = requireJsonOption(argv, '--data', 'admin', 'archive-policy-set');
        return service.archivePolicySet({ data });
    }
    if (action === 'delete-policy-set') {
        const data = requireJsonOption(argv, '--data', 'admin', 'delete-policy-set');
        return service.deletePolicySet({ data });
    }
    if (action === 'export-start') {
        const data = requireJsonOption(argv, '--data', 'admin', 'export-start');
        return service.exportStart({ data });
    }
    if (action === 'export-preview') {
        const data = requireJsonOption(argv, '--data', 'admin', 'export-preview');
        return service.exportPreview({ data });
    }
    if (action === 'import-start') {
        const data = requireJsonOption(argv, '--data', 'admin', 'import-start');
        return service.importStart({ data });
    }
    if (action === 'mesh-start') {
        const data = requireJsonOption(argv, '--data', 'admin', 'mesh-start');
        return service.meshStart({ data });
    }
    if (action === 'mesh-preview') {
        const data = requireJsonOption(argv, '--data', 'admin', 'mesh-preview');
        return service.meshPreview({ data });
    }
    // ── user-slug based ─────────────────────────────────────────────
    if (action === 'rate-limit-user-get') {
        const userSlug = parseOption(argv, '--user');
        if (!userSlug)
            throw new CliError('VALIDATION_ERROR', 'admin rate-limit-user-get requires --user');
        return service.rateLimitUserGet({ userSlug });
    }
    if (action === 'rate-limit-user-set') {
        const userSlug = parseOption(argv, '--user');
        if (!userSlug)
            throw new CliError('VALIDATION_ERROR', 'admin rate-limit-user-set requires --user');
        const data = requireJsonOption(argv, '--data', 'admin', 'rate-limit-user-set');
        return service.rateLimitUserSet({ userSlug, data });
    }
    if (action === 'rate-limit-user-delete') {
        const userSlug = parseOption(argv, '--user');
        if (!userSlug)
            throw new CliError('VALIDATION_ERROR', 'admin rate-limit-user-delete requires --user');
        return service.rateLimitUserDelete({ userSlug });
    }
    // ── label based ─────────────────────────────────────────────────
    if (action === 'label-get') {
        const label = parseOption(argv, '--label');
        if (!label)
            throw new CliError('VALIDATION_ERROR', 'admin label-get requires --label');
        return service.labelGet({ label });
    }
    if (action === 'label-repos') {
        const label = parseOption(argv, '--label');
        if (!label)
            throw new CliError('VALIDATION_ERROR', 'admin label-repos requires --label');
        return service.labelRepos({ label });
    }
    // ── logger based ────────────────────────────────────────────────
    if (action === 'log-get') {
        const logger = parseOption(argv, '--logger');
        if (!logger)
            throw new CliError('VALIDATION_ERROR', 'admin log-get requires --logger');
        return service.logGet({ logger });
    }
    if (action === 'log-set') {
        const logger = parseOption(argv, '--logger');
        const level = parseOption(argv, '--level');
        if (!logger || !level)
            throw new CliError('VALIDATION_ERROR', 'admin log-set requires --logger and --level');
        return service.logSet({ logger, level });
    }
    if (action === 'root-log-set') {
        const level = parseOption(argv, '--level');
        if (!level)
            throw new CliError('VALIDATION_ERROR', 'admin root-log-set requires --level');
        return service.rootLogSet({ level });
    }
    // ── job-id based ────────────────────────────────────────────────
    if (action === 'export-get') {
        const jobId = parseOption(argv, '--job-id');
        if (!jobId)
            throw new CliError('VALIDATION_ERROR', 'admin export-get requires --job-id');
        return service.exportGet({ jobId });
    }
    if (action === 'export-cancel') {
        const jobId = parseOption(argv, '--job-id');
        if (!jobId)
            throw new CliError('VALIDATION_ERROR', 'admin export-cancel requires --job-id');
        return service.exportCancel({ jobId });
    }
    if (action === 'export-messages') {
        const jobId = parseOption(argv, '--job-id');
        if (!jobId)
            throw new CliError('VALIDATION_ERROR', 'admin export-messages requires --job-id');
        return service.exportMessages({ jobId });
    }
    if (action === 'import-get') {
        const jobId = parseOption(argv, '--job-id');
        if (!jobId)
            throw new CliError('VALIDATION_ERROR', 'admin import-get requires --job-id');
        return service.importGet({ jobId });
    }
    if (action === 'import-cancel') {
        const jobId = parseOption(argv, '--job-id');
        if (!jobId)
            throw new CliError('VALIDATION_ERROR', 'admin import-cancel requires --job-id');
        return service.importCancel({ jobId });
    }
    if (action === 'import-messages') {
        const jobId = parseOption(argv, '--job-id');
        if (!jobId)
            throw new CliError('VALIDATION_ERROR', 'admin import-messages requires --job-id');
        return service.importMessages({ jobId });
    }
    if (action === 'mesh-get') {
        const jobId = parseOption(argv, '--job-id');
        if (!jobId)
            throw new CliError('VALIDATION_ERROR', 'admin mesh-get requires --job-id');
        return service.meshGet({ jobId });
    }
    if (action === 'mesh-cancel') {
        const jobId = parseOption(argv, '--job-id');
        if (!jobId)
            throw new CliError('VALIDATION_ERROR', 'admin mesh-cancel requires --job-id');
        return service.meshCancel({ jobId });
    }
    if (action === 'mesh-messages') {
        const jobId = parseOption(argv, '--job-id');
        if (!jobId)
            throw new CliError('VALIDATION_ERROR', 'admin mesh-messages requires --job-id');
        return service.meshMessages({ jobId });
    }
    if (action === 'mesh-job-summary') {
        const jobId = parseOption(argv, '--job-id');
        if (!jobId)
            throw new CliError('VALIDATION_ERROR', 'admin mesh-job-summary requires --job-id');
        return service.meshJobSummary({ jobId });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported admin action: ${action}`);
}
