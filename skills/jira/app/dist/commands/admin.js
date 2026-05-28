import { CliError } from '../lib/errors.js';
import { createAdminService } from '../services/admin-service.js';
export const SUPPORTED_ADMIN_ACTIONS = [
    'cluster-nodes',
    'cluster-node-offline',
    'cluster-node-delete',
    'zdu-state',
    'zdu-start',
    'zdu-approve',
    'zdu-cancel',
    'reindex-status',
    'reindex-trigger',
    'reindex-progress',
    'reindex-issues',
    'index-snapshot',
    'index-summary',
    'settings-set-base-url',
    'settings-columns',
    'settings-columns-set',
    'email-templates-get',
    'email-templates-upload',
    'email-templates-apply',
    'email-templates-revert',
    'email-template-types',
    'monitoring-app',
    'monitoring-app-set',
    'monitoring-ipd',
    'monitoring-jmx-exposed',
    'monitoring-jmx-metrics',
    'monitoring-jmx-start',
    'monitoring-jmx-stop',
    'app-roles',
    'app-role-get',
    'app-role-update',
    'terminology',
    'terminology-set',
    'password-policy',
    'upgrade-status',
    'upgrade-run',
    'user-password-set',
    'user-app-add',
    'user-app-remove',
    'user-session-delete',
    'user-anonymize',
    'user-anonymize-validate',
    'user-anonymize-progress',
    'user-anonymize-rerun',
    'user-anonymize-unlock',
    'user-duplicated-count',
    'user-duplicated-list',
    'session-get',
    'session-create',
    'session-delete',
    'websudo-acquire',
    'websudo-release',
    'zdu-retry',
    'cluster-index-snapshot',
    'index-snapshot-running',
    'reindex-request',
    'reindex-request-get',
    'reindex-request-bulk',
    'monitoring-ipd-set',
    'app-roles-bulk-update',
];
const ADMIN_ACTION_SUMMARIES = {
    'cluster-nodes': 'List cluster nodes',
    'cluster-node-offline': 'Take a cluster node offline',
    'cluster-node-delete': 'Delete a cluster node',
    'zdu-state': 'Get zero-downtime upgrade state',
    'zdu-start': 'Start a zero-downtime upgrade',
    'zdu-approve': 'Approve a zero-downtime upgrade',
    'zdu-cancel': 'Cancel a zero-downtime upgrade',
    'reindex-status': 'Get reindex status',
    'reindex-trigger': 'Trigger a full reindex',
    'reindex-progress': 'Get reindex progress',
    'reindex-issues': 'Reindex specific issues',
    'index-snapshot': 'Create an index snapshot',
    'index-summary': 'Get index summary',
    'settings-set-base-url': 'Set the Jira base URL',
    'settings-columns': 'Get default issue navigator columns',
    'settings-columns-set': 'Set default issue navigator columns',
    'email-templates-get': 'Get email templates',
    'email-templates-upload': 'Upload email templates',
    'email-templates-apply': 'Apply email templates',
    'email-templates-revert': 'Revert email templates to default',
    'email-template-types': 'List email template types',
    'monitoring-app': 'Get application monitoring status',
    'monitoring-app-set': 'Enable or disable application monitoring',
    'monitoring-ipd': 'Get IPD monitoring info',
    'monitoring-jmx-exposed': 'Check if JMX metrics are exposed',
    'monitoring-jmx-metrics': 'List available JMX metrics',
    'monitoring-jmx-start': 'Start exposing JMX metrics',
    'monitoring-jmx-stop': 'Stop exposing JMX metrics',
    'app-roles': 'List application roles',
    'app-role-get': 'Get an application role by key',
    'app-role-update': 'Update an application role',
    'terminology': 'Get terminology entries',
    'terminology-set': 'Set terminology entries',
    'password-policy': 'Get password policy',
    'upgrade-status': 'Get upgrade status',
    'upgrade-run': 'Trigger an upgrade',
    'user-password-set': 'Set a user password',
    'user-app-add': 'Add application access for a user',
    'user-app-remove': 'Remove application access for a user',
    'user-session-delete': 'Delete a user session',
    'user-anonymize': 'Start user anonymization',
    'user-anonymize-validate': 'Validate user anonymization',
    'user-anonymize-progress': 'Get user anonymization progress',
    'user-anonymize-rerun': 'Rerun user anonymization',
    'user-anonymize-unlock': 'Unlock user anonymization',
    'user-duplicated-count': 'Get count of duplicated users',
    'user-duplicated-list': 'List duplicated users',
    'session-get': 'Get current auth session',
    'session-create': 'Create an auth session',
    'session-delete': 'Delete the current auth session',
    'websudo-acquire': 'Acquire websudo',
    'websudo-release': 'Release websudo',
    'zdu-retry': 'Retry a zero-downtime upgrade',
    'cluster-index-snapshot': 'Trigger an index snapshot on a cluster node',
    'index-snapshot-running': 'Check if an index snapshot is running',
    'reindex-request': 'Create a reindex request',
    'reindex-request-get': 'Get a reindex request by id',
    'reindex-request-bulk': 'List all reindex requests',
    'monitoring-ipd-set': 'Set IPD monitoring configuration',
    'app-roles-bulk-update': 'Bulk-update application roles',
};
const ADMIN_ACTION_HELP = {
    'cluster-nodes': [
        'jira admin cluster-nodes',
        '',
        'Usage:',
        '  jira admin cluster-nodes',
    ].join('\n'),
    'cluster-node-offline': [
        'jira admin cluster-node-offline',
        '',
        'Usage:',
        '  jira admin cluster-node-offline --id <NODE_ID>',
        '',
        'Required options:',
        '  --id <NODE_ID>',
    ].join('\n'),
    'cluster-node-delete': [
        'jira admin cluster-node-delete',
        '',
        'Usage:',
        '  jira admin cluster-node-delete --id <NODE_ID>',
        '',
        'Required options:',
        '  --id <NODE_ID>',
    ].join('\n'),
    'zdu-state': [
        'jira admin zdu-state',
        '',
        'Usage:',
        '  jira admin zdu-state',
    ].join('\n'),
    'zdu-start': [
        'jira admin zdu-start',
        '',
        'Usage:',
        '  jira admin zdu-start',
    ].join('\n'),
    'zdu-approve': [
        'jira admin zdu-approve',
        '',
        'Usage:',
        '  jira admin zdu-approve',
    ].join('\n'),
    'zdu-cancel': [
        'jira admin zdu-cancel',
        '',
        'Usage:',
        '  jira admin zdu-cancel',
    ].join('\n'),
    'reindex-status': [
        'jira admin reindex-status',
        '',
        'Usage:',
        '  jira admin reindex-status',
    ].join('\n'),
    'reindex-trigger': [
        'jira admin reindex-trigger',
        '',
        'Usage:',
        '  jira admin reindex-trigger',
    ].join('\n'),
    'reindex-progress': [
        'jira admin reindex-progress',
        '',
        'Usage:',
        '  jira admin reindex-progress',
    ].join('\n'),
    'reindex-issues': [
        'jira admin reindex-issues',
        '',
        'Usage:',
        '  jira admin reindex-issues --issues <KEY1,KEY2,...>',
        '',
        'Required options:',
        '  --issues <KEY1,KEY2,...>',
    ].join('\n'),
    'index-snapshot': [
        'jira admin index-snapshot',
        '',
        'Usage:',
        '  jira admin index-snapshot',
    ].join('\n'),
    'index-summary': [
        'jira admin index-summary',
        '',
        'Usage:',
        '  jira admin index-summary',
    ].join('\n'),
    'settings-set-base-url': [
        'jira admin settings-set-base-url',
        '',
        'Usage:',
        '  jira admin settings-set-base-url --url <URL>',
        '',
        'Required options:',
        '  --url <URL>',
    ].join('\n'),
    'settings-columns': [
        'jira admin settings-columns',
        '',
        'Usage:',
        '  jira admin settings-columns',
    ].join('\n'),
    'settings-columns-set': [
        'jira admin settings-columns-set',
        '',
        'Usage:',
        '  jira admin settings-columns-set --columns <COL1,COL2,...>',
        '',
        'Required options:',
        '  --columns <COL1,COL2,...>',
    ].join('\n'),
    'email-templates-get': [
        'jira admin email-templates-get',
        '',
        'Usage:',
        '  jira admin email-templates-get',
    ].join('\n'),
    'email-templates-upload': [
        'jira admin email-templates-upload',
        '',
        'Usage:',
        '  jira admin email-templates-upload --payload-json <JSON>',
        '',
        'Required options:',
        '  --payload-json <JSON>',
    ].join('\n'),
    'email-templates-apply': [
        'jira admin email-templates-apply',
        '',
        'Usage:',
        '  jira admin email-templates-apply',
    ].join('\n'),
    'email-templates-revert': [
        'jira admin email-templates-revert',
        '',
        'Usage:',
        '  jira admin email-templates-revert',
    ].join('\n'),
    'email-template-types': [
        'jira admin email-template-types',
        '',
        'Usage:',
        '  jira admin email-template-types',
    ].join('\n'),
    'monitoring-app': [
        'jira admin monitoring-app',
        '',
        'Usage:',
        '  jira admin monitoring-app',
    ].join('\n'),
    'monitoring-app-set': [
        'jira admin monitoring-app-set',
        '',
        'Usage:',
        '  jira admin monitoring-app-set --enabled <true|false>',
        '',
        'Required options:',
        '  --enabled <true|false>',
    ].join('\n'),
    'monitoring-ipd': [
        'jira admin monitoring-ipd',
        '',
        'Usage:',
        '  jira admin monitoring-ipd',
    ].join('\n'),
    'monitoring-jmx-exposed': [
        'jira admin monitoring-jmx-exposed',
        '',
        'Usage:',
        '  jira admin monitoring-jmx-exposed',
    ].join('\n'),
    'monitoring-jmx-metrics': [
        'jira admin monitoring-jmx-metrics',
        '',
        'Usage:',
        '  jira admin monitoring-jmx-metrics',
    ].join('\n'),
    'monitoring-jmx-start': [
        'jira admin monitoring-jmx-start',
        '',
        'Usage:',
        '  jira admin monitoring-jmx-start',
    ].join('\n'),
    'monitoring-jmx-stop': [
        'jira admin monitoring-jmx-stop',
        '',
        'Usage:',
        '  jira admin monitoring-jmx-stop',
    ].join('\n'),
    'app-roles': [
        'jira admin app-roles',
        '',
        'Usage:',
        '  jira admin app-roles',
    ].join('\n'),
    'app-role-get': [
        'jira admin app-role-get',
        '',
        'Usage:',
        '  jira admin app-role-get --key <KEY>',
        '',
        'Required options:',
        '  --key <KEY>',
    ].join('\n'),
    'app-role-update': [
        'jira admin app-role-update',
        '',
        'Usage:',
        '  jira admin app-role-update --key <KEY> --payload-json <JSON>',
        '',
        'Required options:',
        '  --key <KEY>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'terminology': [
        'jira admin terminology',
        '',
        'Usage:',
        '  jira admin terminology',
    ].join('\n'),
    'terminology-set': [
        'jira admin terminology-set',
        '',
        'Usage:',
        '  jira admin terminology-set --payload-json <JSON>',
        '',
        'Required options:',
        '  --payload-json <JSON>',
    ].join('\n'),
    'password-policy': [
        'jira admin password-policy',
        '',
        'Usage:',
        '  jira admin password-policy',
    ].join('\n'),
    'upgrade-status': [
        'jira admin upgrade-status',
        '',
        'Usage:',
        '  jira admin upgrade-status',
    ].join('\n'),
    'upgrade-run': [
        'jira admin upgrade-run',
        '',
        'Usage:',
        '  jira admin upgrade-run',
    ].join('\n'),
    'user-password-set': [
        'jira admin user-password-set',
        '',
        'Usage:',
        '  jira admin user-password-set --username <USERNAME> --password <PASSWORD>',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '  --password <PASSWORD>',
    ].join('\n'),
    'user-app-add': [
        'jira admin user-app-add',
        '',
        'Usage:',
        '  jira admin user-app-add --username <USERNAME> --app <APPLICATION_KEY>',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '  --app <APPLICATION_KEY>',
    ].join('\n'),
    'user-app-remove': [
        'jira admin user-app-remove',
        '',
        'Usage:',
        '  jira admin user-app-remove --username <USERNAME> --app <APPLICATION_KEY>',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '  --app <APPLICATION_KEY>',
    ].join('\n'),
    'user-session-delete': [
        'jira admin user-session-delete',
        '',
        'Usage:',
        '  jira admin user-session-delete --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'user-anonymize': [
        'jira admin user-anonymize',
        '',
        'Usage:',
        '  jira admin user-anonymize --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'user-anonymize-validate': [
        'jira admin user-anonymize-validate',
        '',
        'Usage:',
        '  jira admin user-anonymize-validate --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'user-anonymize-progress': [
        'jira admin user-anonymize-progress',
        '',
        'Usage:',
        '  jira admin user-anonymize-progress',
    ].join('\n'),
    'user-anonymize-rerun': [
        'jira admin user-anonymize-rerun',
        '',
        'Usage:',
        '  jira admin user-anonymize-rerun --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'user-anonymize-unlock': [
        'jira admin user-anonymize-unlock',
        '',
        'Usage:',
        '  jira admin user-anonymize-unlock --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'user-duplicated-count': [
        'jira admin user-duplicated-count',
        '',
        'Usage:',
        '  jira admin user-duplicated-count',
    ].join('\n'),
    'user-duplicated-list': [
        'jira admin user-duplicated-list',
        '',
        'Usage:',
        '  jira admin user-duplicated-list',
    ].join('\n'),
    'session-get': [
        'jira admin session-get',
        '',
        'Usage:',
        '  jira admin session-get',
    ].join('\n'),
    'session-create': [
        'jira admin session-create',
        '',
        'Usage:',
        '  jira admin session-create --username <USERNAME> --password <PASSWORD>',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '  --password <PASSWORD>',
    ].join('\n'),
    'session-delete': [
        'jira admin session-delete',
        '',
        'Usage:',
        '  jira admin session-delete',
    ].join('\n'),
    'websudo-acquire': [
        'jira admin websudo-acquire',
        '',
        'Usage:',
        '  jira admin websudo-acquire',
    ].join('\n'),
    'websudo-release': [
        'jira admin websudo-release',
        '',
        'Usage:',
        '  jira admin websudo-release',
    ].join('\n'),
    'zdu-retry': [
        'jira admin zdu-retry',
        '',
        'Usage:',
        '  jira admin zdu-retry',
    ].join('\n'),
    'cluster-index-snapshot': [
        'jira admin cluster-index-snapshot',
        '',
        'Usage:',
        '  jira admin cluster-index-snapshot --node <NODE_ID>',
        '',
        'Required options:',
        '  --node <NODE_ID>',
    ].join('\n'),
    'index-snapshot-running': [
        'jira admin index-snapshot-running',
        '',
        'Usage:',
        '  jira admin index-snapshot-running',
    ].join('\n'),
    'reindex-request': [
        'jira admin reindex-request',
        '',
        'Usage:',
        '  jira admin reindex-request --payload-json <JSON>',
        '',
        'Required options:',
        '  --payload-json <JSON>',
    ].join('\n'),
    'reindex-request-get': [
        'jira admin reindex-request-get',
        '',
        'Usage:',
        '  jira admin reindex-request-get --id <REQUEST_ID>',
        '',
        'Required options:',
        '  --id <REQUEST_ID>',
    ].join('\n'),
    'reindex-request-bulk': [
        'jira admin reindex-request-bulk',
        '',
        'Usage:',
        '  jira admin reindex-request-bulk',
    ].join('\n'),
    'monitoring-ipd-set': [
        'jira admin monitoring-ipd-set',
        '',
        'Usage:',
        '  jira admin monitoring-ipd-set --payload-json <JSON>',
        '',
        'Required options:',
        '  --payload-json <JSON>',
    ].join('\n'),
    'app-roles-bulk-update': [
        'jira admin app-roles-bulk-update',
        '',
        'Usage:',
        '  jira admin app-roles-bulk-update --payload-json <JSON>',
        '',
        'Required options:',
        '  --payload-json <JSON>',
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
        throw new CliError('VALIDATION_ERROR', `admin ${context} requires a value for ${name}`);
    }
}
function assertNoUnsupportedOptions(argv, action, allowedOptions) {
    const allowedSet = new Set(allowedOptions);
    const unsupportedOptions = argv.slice(1).filter((token) => token.startsWith('--') && !allowedSet.has(token));
    if (unsupportedOptions.length > 0) {
        const formatted = unsupportedOptions.join(', ');
        throw new CliError('VALIDATION_ERROR', `admin ${action} received unsupported option(s): ${formatted}`);
    }
}
function assertNoStrayArgs(argv, action, allowedOptions) {
    const allowedSet = new Set(allowedOptions);
    const strayArgs = [];
    for (let index = 1; index < argv.length; index += 1) {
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
        throw new CliError('VALIDATION_ERROR', `admin ${action} received stray argument(s): ${strayArgs.join(', ')}`);
    }
}
export function getAdminHelp(action) {
    if (!action) {
        return [
            'jira admin',
            '',
            'Usage:',
            '  jira admin <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_ADMIN_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(28)} ${ADMIN_ACTION_SUMMARIES[supportedAction]}`),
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
    if (action === 'cluster-nodes') {
        assertNoUnsupportedOptions(argv, 'cluster-nodes', []);
        assertNoStrayArgs(argv, 'cluster-nodes', []);
        return service.clusterNodes();
    }
    if (action === 'cluster-node-offline') {
        assertNoUnsupportedOptions(argv, 'cluster-node-offline', ['--id']);
        assertNoStrayArgs(argv, 'cluster-node-offline', ['--id']);
        assertOptionValueProvided(argv, '--id', 'cluster-node-offline');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'admin cluster-node-offline requires --id <NODE_ID>');
        }
        return service.clusterNodeOffline(id);
    }
    if (action === 'cluster-node-delete') {
        assertNoUnsupportedOptions(argv, 'cluster-node-delete', ['--id']);
        assertNoStrayArgs(argv, 'cluster-node-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'cluster-node-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'admin cluster-node-delete requires --id <NODE_ID>');
        }
        return service.clusterNodeDelete(id);
    }
    if (action === 'zdu-state') {
        assertNoUnsupportedOptions(argv, 'zdu-state', []);
        assertNoStrayArgs(argv, 'zdu-state', []);
        return service.zduState();
    }
    if (action === 'zdu-start') {
        assertNoUnsupportedOptions(argv, 'zdu-start', []);
        assertNoStrayArgs(argv, 'zdu-start', []);
        return service.zduStart();
    }
    if (action === 'zdu-approve') {
        assertNoUnsupportedOptions(argv, 'zdu-approve', []);
        assertNoStrayArgs(argv, 'zdu-approve', []);
        return service.zduApprove();
    }
    if (action === 'zdu-cancel') {
        assertNoUnsupportedOptions(argv, 'zdu-cancel', []);
        assertNoStrayArgs(argv, 'zdu-cancel', []);
        return service.zduCancel();
    }
    if (action === 'reindex-status') {
        assertNoUnsupportedOptions(argv, 'reindex-status', []);
        assertNoStrayArgs(argv, 'reindex-status', []);
        return service.reindexStatus();
    }
    if (action === 'reindex-trigger') {
        assertNoUnsupportedOptions(argv, 'reindex-trigger', []);
        assertNoStrayArgs(argv, 'reindex-trigger', []);
        return service.reindexTrigger();
    }
    if (action === 'reindex-progress') {
        assertNoUnsupportedOptions(argv, 'reindex-progress', []);
        assertNoStrayArgs(argv, 'reindex-progress', []);
        return service.reindexProgress();
    }
    if (action === 'reindex-issues') {
        assertNoUnsupportedOptions(argv, 'reindex-issues', ['--issues']);
        assertNoStrayArgs(argv, 'reindex-issues', ['--issues']);
        assertOptionValueProvided(argv, '--issues', 'reindex-issues');
        const issuesRaw = parseOption(argv, '--issues')?.trim();
        if (!issuesRaw) {
            throw new CliError('VALIDATION_ERROR', 'admin reindex-issues requires --issues <KEY1,KEY2,...>');
        }
        const issueKeys = issuesRaw.split(',').map((k) => k.trim()).filter(Boolean);
        return service.reindexIssues(issueKeys);
    }
    if (action === 'index-snapshot') {
        assertNoUnsupportedOptions(argv, 'index-snapshot', []);
        assertNoStrayArgs(argv, 'index-snapshot', []);
        return service.indexSnapshot();
    }
    if (action === 'index-summary') {
        assertNoUnsupportedOptions(argv, 'index-summary', []);
        assertNoStrayArgs(argv, 'index-summary', []);
        return service.indexSummary();
    }
    if (action === 'settings-set-base-url') {
        assertNoUnsupportedOptions(argv, 'settings-set-base-url', ['--url']);
        assertNoStrayArgs(argv, 'settings-set-base-url', ['--url']);
        assertOptionValueProvided(argv, '--url', 'settings-set-base-url');
        const url = parseOption(argv, '--url')?.trim();
        if (!url) {
            throw new CliError('VALIDATION_ERROR', 'admin settings-set-base-url requires --url <URL>');
        }
        return service.settingsSetBaseUrl(url);
    }
    if (action === 'settings-columns') {
        assertNoUnsupportedOptions(argv, 'settings-columns', []);
        assertNoStrayArgs(argv, 'settings-columns', []);
        return service.settingsColumns();
    }
    if (action === 'settings-columns-set') {
        assertNoUnsupportedOptions(argv, 'settings-columns-set', ['--columns']);
        assertNoStrayArgs(argv, 'settings-columns-set', ['--columns']);
        assertOptionValueProvided(argv, '--columns', 'settings-columns-set');
        const columnsRaw = parseOption(argv, '--columns')?.trim();
        if (!columnsRaw) {
            throw new CliError('VALIDATION_ERROR', 'admin settings-columns-set requires --columns <COL1,COL2,...>');
        }
        const columns = columnsRaw.split(',').map((c) => c.trim()).filter(Boolean);
        return service.settingsColumnsSet(columns);
    }
    if (action === 'email-templates-get') {
        assertNoUnsupportedOptions(argv, 'email-templates-get', []);
        assertNoStrayArgs(argv, 'email-templates-get', []);
        return service.emailTemplatesGet();
    }
    if (action === 'email-templates-upload') {
        assertNoUnsupportedOptions(argv, 'email-templates-upload', ['--payload-json']);
        assertNoStrayArgs(argv, 'email-templates-upload', ['--payload-json']);
        assertOptionValueProvided(argv, '--payload-json', 'email-templates-upload');
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'admin email-templates-upload requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'admin email-templates-upload --payload-json must be valid JSON');
        }
        return service.emailTemplatesUpload(payload);
    }
    if (action === 'email-templates-apply') {
        assertNoUnsupportedOptions(argv, 'email-templates-apply', []);
        assertNoStrayArgs(argv, 'email-templates-apply', []);
        return service.emailTemplatesApply();
    }
    if (action === 'email-templates-revert') {
        assertNoUnsupportedOptions(argv, 'email-templates-revert', []);
        assertNoStrayArgs(argv, 'email-templates-revert', []);
        return service.emailTemplatesRevert();
    }
    if (action === 'email-template-types') {
        assertNoUnsupportedOptions(argv, 'email-template-types', []);
        assertNoStrayArgs(argv, 'email-template-types', []);
        return service.emailTemplateTypes();
    }
    if (action === 'monitoring-app') {
        assertNoUnsupportedOptions(argv, 'monitoring-app', []);
        assertNoStrayArgs(argv, 'monitoring-app', []);
        return service.monitoringApp();
    }
    if (action === 'monitoring-app-set') {
        assertNoUnsupportedOptions(argv, 'monitoring-app-set', ['--enabled']);
        assertNoStrayArgs(argv, 'monitoring-app-set', ['--enabled']);
        assertOptionValueProvided(argv, '--enabled', 'monitoring-app-set');
        const enabledRaw = parseOption(argv, '--enabled')?.trim();
        if (!enabledRaw) {
            throw new CliError('VALIDATION_ERROR', 'admin monitoring-app-set requires --enabled <true|false>');
        }
        if (enabledRaw !== 'true' && enabledRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'admin monitoring-app-set --enabled must be true or false');
        }
        return service.monitoringAppSet(enabledRaw === 'true');
    }
    if (action === 'monitoring-ipd') {
        assertNoUnsupportedOptions(argv, 'monitoring-ipd', []);
        assertNoStrayArgs(argv, 'monitoring-ipd', []);
        return service.monitoringIpd();
    }
    if (action === 'monitoring-jmx-exposed') {
        assertNoUnsupportedOptions(argv, 'monitoring-jmx-exposed', []);
        assertNoStrayArgs(argv, 'monitoring-jmx-exposed', []);
        return service.monitoringJmxExposed();
    }
    if (action === 'monitoring-jmx-metrics') {
        assertNoUnsupportedOptions(argv, 'monitoring-jmx-metrics', []);
        assertNoStrayArgs(argv, 'monitoring-jmx-metrics', []);
        return service.monitoringJmxMetrics();
    }
    if (action === 'monitoring-jmx-start') {
        assertNoUnsupportedOptions(argv, 'monitoring-jmx-start', []);
        assertNoStrayArgs(argv, 'monitoring-jmx-start', []);
        return service.monitoringJmxStart();
    }
    if (action === 'monitoring-jmx-stop') {
        assertNoUnsupportedOptions(argv, 'monitoring-jmx-stop', []);
        assertNoStrayArgs(argv, 'monitoring-jmx-stop', []);
        return service.monitoringJmxStop();
    }
    if (action === 'app-roles') {
        assertNoUnsupportedOptions(argv, 'app-roles', []);
        assertNoStrayArgs(argv, 'app-roles', []);
        return service.appRoles();
    }
    if (action === 'app-role-get') {
        assertNoUnsupportedOptions(argv, 'app-role-get', ['--key']);
        assertNoStrayArgs(argv, 'app-role-get', ['--key']);
        assertOptionValueProvided(argv, '--key', 'app-role-get');
        const key = parseOption(argv, '--key')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'admin app-role-get requires --key <KEY>');
        }
        return service.appRoleGet(key);
    }
    if (action === 'app-role-update') {
        assertNoUnsupportedOptions(argv, 'app-role-update', ['--key', '--payload-json']);
        assertNoStrayArgs(argv, 'app-role-update', ['--key', '--payload-json']);
        assertOptionValueProvided(argv, '--key', 'app-role-update');
        assertOptionValueProvided(argv, '--payload-json', 'app-role-update');
        const key = parseOption(argv, '--key')?.trim();
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'admin app-role-update requires --key <KEY>');
        }
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'admin app-role-update requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'admin app-role-update --payload-json must be valid JSON');
        }
        return service.appRoleUpdate(key, payload);
    }
    if (action === 'terminology') {
        assertNoUnsupportedOptions(argv, 'terminology', []);
        assertNoStrayArgs(argv, 'terminology', []);
        return service.terminology();
    }
    if (action === 'terminology-set') {
        assertNoUnsupportedOptions(argv, 'terminology-set', ['--payload-json']);
        assertNoStrayArgs(argv, 'terminology-set', ['--payload-json']);
        assertOptionValueProvided(argv, '--payload-json', 'terminology-set');
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'admin terminology-set requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'admin terminology-set --payload-json must be valid JSON');
        }
        return service.terminologySet(payload);
    }
    if (action === 'password-policy') {
        assertNoUnsupportedOptions(argv, 'password-policy', []);
        assertNoStrayArgs(argv, 'password-policy', []);
        return service.passwordPolicy();
    }
    if (action === 'upgrade-status') {
        assertNoUnsupportedOptions(argv, 'upgrade-status', []);
        assertNoStrayArgs(argv, 'upgrade-status', []);
        return service.upgradeStatus();
    }
    if (action === 'upgrade-run') {
        assertNoUnsupportedOptions(argv, 'upgrade-run', []);
        assertNoStrayArgs(argv, 'upgrade-run', []);
        return service.upgradeTrigger();
    }
    if (action === 'user-password-set') {
        assertNoUnsupportedOptions(argv, 'user-password-set', ['--username', '--password']);
        assertNoStrayArgs(argv, 'user-password-set', ['--username', '--password']);
        assertOptionValueProvided(argv, '--username', 'user-password-set');
        assertOptionValueProvided(argv, '--password', 'user-password-set');
        const username = parseOption(argv, '--username')?.trim();
        const password = parseOption(argv, '--password')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'admin user-password-set requires --username <USERNAME>');
        }
        if (!password) {
            throw new CliError('VALIDATION_ERROR', 'admin user-password-set requires --password <PASSWORD>');
        }
        return service.userPasswordSet(username, password);
    }
    if (action === 'user-app-add') {
        assertNoUnsupportedOptions(argv, 'user-app-add', ['--username', '--app']);
        assertNoStrayArgs(argv, 'user-app-add', ['--username', '--app']);
        assertOptionValueProvided(argv, '--username', 'user-app-add');
        assertOptionValueProvided(argv, '--app', 'user-app-add');
        const username = parseOption(argv, '--username')?.trim();
        const app = parseOption(argv, '--app')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'admin user-app-add requires --username <USERNAME>');
        }
        if (!app) {
            throw new CliError('VALIDATION_ERROR', 'admin user-app-add requires --app <APPLICATION_KEY>');
        }
        return service.userAppAdd(username, app);
    }
    if (action === 'user-app-remove') {
        assertNoUnsupportedOptions(argv, 'user-app-remove', ['--username', '--app']);
        assertNoStrayArgs(argv, 'user-app-remove', ['--username', '--app']);
        assertOptionValueProvided(argv, '--username', 'user-app-remove');
        assertOptionValueProvided(argv, '--app', 'user-app-remove');
        const username = parseOption(argv, '--username')?.trim();
        const app = parseOption(argv, '--app')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'admin user-app-remove requires --username <USERNAME>');
        }
        if (!app) {
            throw new CliError('VALIDATION_ERROR', 'admin user-app-remove requires --app <APPLICATION_KEY>');
        }
        return service.userAppRemove(username, app);
    }
    if (action === 'user-session-delete') {
        assertNoUnsupportedOptions(argv, 'user-session-delete', ['--username']);
        assertNoStrayArgs(argv, 'user-session-delete', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-session-delete');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'admin user-session-delete requires --username <USERNAME>');
        }
        return service.userSessionDelete(username);
    }
    if (action === 'user-anonymize') {
        assertNoUnsupportedOptions(argv, 'user-anonymize', ['--username']);
        assertNoStrayArgs(argv, 'user-anonymize', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-anonymize');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'admin user-anonymize requires --username <USERNAME>');
        }
        return service.userAnonymize(username);
    }
    if (action === 'user-anonymize-validate') {
        assertNoUnsupportedOptions(argv, 'user-anonymize-validate', ['--username']);
        assertNoStrayArgs(argv, 'user-anonymize-validate', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-anonymize-validate');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'admin user-anonymize-validate requires --username <USERNAME>');
        }
        return service.userAnonymizeValidate(username);
    }
    if (action === 'user-anonymize-progress') {
        assertNoUnsupportedOptions(argv, 'user-anonymize-progress', []);
        assertNoStrayArgs(argv, 'user-anonymize-progress', []);
        return service.userAnonymizeProgress();
    }
    if (action === 'user-anonymize-rerun') {
        assertNoUnsupportedOptions(argv, 'user-anonymize-rerun', ['--username']);
        assertNoStrayArgs(argv, 'user-anonymize-rerun', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-anonymize-rerun');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'admin user-anonymize-rerun requires --username <USERNAME>');
        }
        return service.userAnonymizeRerun(username);
    }
    if (action === 'user-anonymize-unlock') {
        assertNoUnsupportedOptions(argv, 'user-anonymize-unlock', ['--username']);
        assertNoStrayArgs(argv, 'user-anonymize-unlock', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-anonymize-unlock');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'admin user-anonymize-unlock requires --username <USERNAME>');
        }
        return service.userAnonymizeUnlock(username);
    }
    if (action === 'user-duplicated-count') {
        assertNoUnsupportedOptions(argv, 'user-duplicated-count', []);
        assertNoStrayArgs(argv, 'user-duplicated-count', []);
        return service.userDuplicatedCount();
    }
    if (action === 'user-duplicated-list') {
        assertNoUnsupportedOptions(argv, 'user-duplicated-list', []);
        assertNoStrayArgs(argv, 'user-duplicated-list', []);
        return service.userDuplicatedList();
    }
    if (action === 'session-get') {
        assertNoUnsupportedOptions(argv, 'session-get', []);
        assertNoStrayArgs(argv, 'session-get', []);
        return service.sessionGet();
    }
    if (action === 'session-create') {
        const unsupportedOptions = [];
        const strayArgs = [];
        let username;
        let password;
        let expectingValueFor;
        for (let index = 1; index < argv.length; index += 1) {
            const token = argv[index];
            if (expectingValueFor) {
                if (expectingValueFor === '--username') {
                    username = token?.trim();
                }
                else {
                    password = token?.trim();
                }
                expectingValueFor = undefined;
                continue;
            }
            if (token === '--username' || token === '--password') {
                expectingValueFor = token;
                continue;
            }
            if (token.startsWith('--')) {
                unsupportedOptions.push(token);
                continue;
            }
            strayArgs.push(token);
        }
        if (unsupportedOptions.length > 0) {
            throw new CliError('VALIDATION_ERROR', `admin session-create received unsupported option(s): ${unsupportedOptions.join(', ')}`);
        }
        if (strayArgs.length > 0) {
            throw new CliError('VALIDATION_ERROR', `admin session-create received stray argument(s): ${strayArgs.join(', ')}`);
        }
        if (!username || username.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'admin session-create requires --username <USERNAME>');
        }
        if (!password) {
            throw new CliError('VALIDATION_ERROR', 'admin session-create requires --password <PASSWORD>');
        }
        return service.sessionCreate(username, password);
    }
    if (action === 'session-delete') {
        assertNoUnsupportedOptions(argv, 'session-delete', []);
        assertNoStrayArgs(argv, 'session-delete', []);
        return service.sessionDelete();
    }
    if (action === 'websudo-acquire') {
        assertNoUnsupportedOptions(argv, 'websudo-acquire', []);
        assertNoStrayArgs(argv, 'websudo-acquire', []);
        return service.websudoAcquire();
    }
    if (action === 'websudo-release') {
        assertNoUnsupportedOptions(argv, 'websudo-release', []);
        assertNoStrayArgs(argv, 'websudo-release', []);
        return service.websudoRelease();
    }
    if (action === 'zdu-retry') {
        assertNoUnsupportedOptions(argv, 'zdu-retry', []);
        assertNoStrayArgs(argv, 'zdu-retry', []);
        return service.zduRetry();
    }
    if (action === 'cluster-index-snapshot') {
        assertNoUnsupportedOptions(argv, 'cluster-index-snapshot', ['--node']);
        assertNoStrayArgs(argv, 'cluster-index-snapshot', ['--node']);
        assertOptionValueProvided(argv, '--node', 'cluster-index-snapshot');
        const node = parseOption(argv, '--node')?.trim();
        if (!node) {
            throw new CliError('VALIDATION_ERROR', 'admin cluster-index-snapshot requires --node <NODE_ID>');
        }
        return service.clusterIndexSnapshot(node);
    }
    if (action === 'index-snapshot-running') {
        assertNoUnsupportedOptions(argv, 'index-snapshot-running', []);
        assertNoStrayArgs(argv, 'index-snapshot-running', []);
        return service.indexSnapshotRunning();
    }
    if (action === 'reindex-request') {
        assertNoUnsupportedOptions(argv, 'reindex-request', ['--payload-json']);
        assertNoStrayArgs(argv, 'reindex-request', ['--payload-json']);
        assertOptionValueProvided(argv, '--payload-json', 'reindex-request');
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'admin reindex-request requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'admin reindex-request --payload-json must be valid JSON');
        }
        return service.reindexRequest(payload);
    }
    if (action === 'reindex-request-get') {
        assertNoUnsupportedOptions(argv, 'reindex-request-get', ['--id']);
        assertNoStrayArgs(argv, 'reindex-request-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'reindex-request-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'admin reindex-request-get requires --id <REQUEST_ID>');
        }
        return service.reindexRequestGet(id);
    }
    if (action === 'reindex-request-bulk') {
        assertNoUnsupportedOptions(argv, 'reindex-request-bulk', []);
        assertNoStrayArgs(argv, 'reindex-request-bulk', []);
        return service.reindexRequestBulk();
    }
    if (action === 'monitoring-ipd-set') {
        assertNoUnsupportedOptions(argv, 'monitoring-ipd-set', ['--payload-json']);
        assertNoStrayArgs(argv, 'monitoring-ipd-set', ['--payload-json']);
        assertOptionValueProvided(argv, '--payload-json', 'monitoring-ipd-set');
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'admin monitoring-ipd-set requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'admin monitoring-ipd-set --payload-json must be valid JSON');
        }
        return service.monitoringIpdSet(payload);
    }
    if (action === 'app-roles-bulk-update') {
        assertNoUnsupportedOptions(argv, 'app-roles-bulk-update', ['--payload-json']);
        assertNoStrayArgs(argv, 'app-roles-bulk-update', ['--payload-json']);
        assertOptionValueProvided(argv, '--payload-json', 'app-roles-bulk-update');
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'admin app-roles-bulk-update requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'admin app-roles-bulk-update --payload-json must be valid JSON');
        }
        return service.appRolesBulkUpdate(payload);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported admin action: ${action}`);
}
