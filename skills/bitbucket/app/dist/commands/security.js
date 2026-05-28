import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createSecurityService } from '../services/security-service.js';
export const SUPPORTED_SECURITY_ACTIONS = [
    'repo-rule-list',
    'repo-rule-create',
    'repo-rule-get',
    'repo-rule-update',
    'repo-rule-delete',
    'repo-allowlist-list',
    'repo-allowlist-create',
    'repo-allowlist-get',
    'repo-allowlist-update',
    'repo-allowlist-delete',
    'repo-exempt-get',
    'repo-exempt-set',
    'repo-exempt-delete',
    'project-rule-list',
    'project-rule-create',
    'project-rule-get',
    'project-rule-update',
    'project-rule-delete',
    'project-allowlist-list',
    'project-allowlist-create',
    'project-allowlist-get',
    'project-allowlist-update',
    'project-allowlist-delete',
    'project-exempt-list',
    'project-exempt-set',
    'global-rule-list',
    'global-rule-create',
    'global-rule-get',
    'global-rule-update',
    'global-rule-delete',
    'global-exempt-list',
    'global-exempt-set',
    'x509-list',
    'x509-create',
    'x509-crl-update',
    'x509-delete',
    'signing-config-get',
    'signing-config-set',
    'gpg-list',
    'gpg-create',
    'gpg-delete-all',
    'gpg-delete',
];
const SECURITY_ACTION_SUMMARIES = {
    'repo-rule-list': 'List secret scanning rules for a repository',
    'repo-rule-create': 'Create a secret scanning rule for a repository',
    'repo-rule-get': 'Get a secret scanning rule for a repository',
    'repo-rule-update': 'Update a secret scanning rule for a repository',
    'repo-rule-delete': 'Delete a secret scanning rule for a repository',
    'repo-allowlist-list': 'List secret scanning allowlist entries for a repository',
    'repo-allowlist-create': 'Create a secret scanning allowlist entry for a repository',
    'repo-allowlist-get': 'Get a secret scanning allowlist entry for a repository',
    'repo-allowlist-update': 'Update a secret scanning allowlist entry for a repository',
    'repo-allowlist-delete': 'Delete a secret scanning allowlist entry for a repository',
    'repo-exempt-get': 'Get secret scanning exemption status for a repository',
    'repo-exempt-set': 'Set secret scanning exemption for a repository',
    'repo-exempt-delete': 'Delete secret scanning exemption for a repository',
    'project-rule-list': 'List secret scanning rules for a project',
    'project-rule-create': 'Create a secret scanning rule for a project',
    'project-rule-get': 'Get a secret scanning rule for a project',
    'project-rule-update': 'Update a secret scanning rule for a project',
    'project-rule-delete': 'Delete a secret scanning rule for a project',
    'project-allowlist-list': 'List secret scanning allowlist entries for a project',
    'project-allowlist-create': 'Create a secret scanning allowlist entry for a project',
    'project-allowlist-get': 'Get a secret scanning allowlist entry for a project',
    'project-allowlist-update': 'Update a secret scanning allowlist entry for a project',
    'project-allowlist-delete': 'Delete a secret scanning allowlist entry for a project',
    'project-exempt-list': 'List secret scanning exemptions for a project',
    'project-exempt-set': 'Set secret scanning exemptions for a project',
    'global-rule-list': 'List global secret scanning rules',
    'global-rule-create': 'Create a global secret scanning rule',
    'global-rule-get': 'Get a global secret scanning rule',
    'global-rule-update': 'Update a global secret scanning rule',
    'global-rule-delete': 'Delete a global secret scanning rule',
    'global-exempt-list': 'List global secret scanning exemptions',
    'global-exempt-set': 'Set global secret scanning exemptions',
    'x509-list': 'List X.509 certificates',
    'x509-create': 'Create an X.509 certificate',
    'x509-crl-update': 'Update a CRL for an X.509 certificate',
    'x509-delete': 'Delete an X.509 certificate',
    'signing-config-get': 'Get system signing configuration',
    'signing-config-set': 'Set system signing configuration',
    'gpg-list': 'List GPG keys',
    'gpg-create': 'Create a GPG key',
    'gpg-delete-all': 'Delete all GPG keys',
    'gpg-delete': 'Delete a GPG key',
};
const SECURITY_ACTION_HELP = {
    'repo-rule-list': [
        'bitbucket security repo-rule-list',
        '',
        'Usage:',
        '  bitbucket security repo-rule-list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'repo-rule-create': [
        'bitbucket security repo-rule-create',
        '',
        'Usage:',
        '  bitbucket security repo-rule-create --project <KEY> --repo <slug> --data <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --data <JSON>',
    ].join('\n'),
    'repo-rule-get': [
        'bitbucket security repo-rule-get',
        '',
        'Usage:',
        '  bitbucket security repo-rule-get --project <KEY> --repo <slug> --rule-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --rule-id <ID>',
    ].join('\n'),
    'repo-rule-update': [
        'bitbucket security repo-rule-update',
        '',
        'Usage:',
        '  bitbucket security repo-rule-update --project <KEY> --repo <slug> --rule-id <ID> --data <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --rule-id <ID>',
        '  --data <JSON>',
    ].join('\n'),
    'repo-rule-delete': [
        'bitbucket security repo-rule-delete',
        '',
        'Usage:',
        '  bitbucket security repo-rule-delete --project <KEY> --repo <slug> --rule-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --rule-id <ID>',
    ].join('\n'),
    'repo-allowlist-list': [
        'bitbucket security repo-allowlist-list',
        '',
        'Usage:',
        '  bitbucket security repo-allowlist-list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'repo-allowlist-create': [
        'bitbucket security repo-allowlist-create',
        '',
        'Usage:',
        '  bitbucket security repo-allowlist-create --project <KEY> --repo <slug> --data <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --data <JSON>',
    ].join('\n'),
    'repo-allowlist-get': [
        'bitbucket security repo-allowlist-get',
        '',
        'Usage:',
        '  bitbucket security repo-allowlist-get --project <KEY> --repo <slug> --allowlist-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --allowlist-id <ID>',
    ].join('\n'),
    'repo-allowlist-update': [
        'bitbucket security repo-allowlist-update',
        '',
        'Usage:',
        '  bitbucket security repo-allowlist-update --project <KEY> --repo <slug> --allowlist-id <ID> --data <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --allowlist-id <ID>',
        '  --data <JSON>',
    ].join('\n'),
    'repo-allowlist-delete': [
        'bitbucket security repo-allowlist-delete',
        '',
        'Usage:',
        '  bitbucket security repo-allowlist-delete --project <KEY> --repo <slug> --allowlist-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --allowlist-id <ID>',
    ].join('\n'),
    'repo-exempt-get': [
        'bitbucket security repo-exempt-get',
        '',
        'Usage:',
        '  bitbucket security repo-exempt-get --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'repo-exempt-set': [
        'bitbucket security repo-exempt-set',
        '',
        'Usage:',
        '  bitbucket security repo-exempt-set --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'repo-exempt-delete': [
        'bitbucket security repo-exempt-delete',
        '',
        'Usage:',
        '  bitbucket security repo-exempt-delete --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'project-rule-list': [
        'bitbucket security project-rule-list',
        '',
        'Usage:',
        '  bitbucket security project-rule-list --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-rule-create': [
        'bitbucket security project-rule-create',
        '',
        'Usage:',
        '  bitbucket security project-rule-create --project <KEY> --data <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --data <JSON>',
    ].join('\n'),
    'project-rule-get': [
        'bitbucket security project-rule-get',
        '',
        'Usage:',
        '  bitbucket security project-rule-get --project <KEY> --rule-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --rule-id <ID>',
    ].join('\n'),
    'project-rule-update': [
        'bitbucket security project-rule-update',
        '',
        'Usage:',
        '  bitbucket security project-rule-update --project <KEY> --rule-id <ID> --data <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --rule-id <ID>',
        '  --data <JSON>',
    ].join('\n'),
    'project-rule-delete': [
        'bitbucket security project-rule-delete',
        '',
        'Usage:',
        '  bitbucket security project-rule-delete --project <KEY> --rule-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --rule-id <ID>',
    ].join('\n'),
    'project-allowlist-list': [
        'bitbucket security project-allowlist-list',
        '',
        'Usage:',
        '  bitbucket security project-allowlist-list --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-allowlist-create': [
        'bitbucket security project-allowlist-create',
        '',
        'Usage:',
        '  bitbucket security project-allowlist-create --project <KEY> --data <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --data <JSON>',
    ].join('\n'),
    'project-allowlist-get': [
        'bitbucket security project-allowlist-get',
        '',
        'Usage:',
        '  bitbucket security project-allowlist-get --project <KEY> --allowlist-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --allowlist-id <ID>',
    ].join('\n'),
    'project-allowlist-update': [
        'bitbucket security project-allowlist-update',
        '',
        'Usage:',
        '  bitbucket security project-allowlist-update --project <KEY> --allowlist-id <ID> --data <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --allowlist-id <ID>',
        '  --data <JSON>',
    ].join('\n'),
    'project-allowlist-delete': [
        'bitbucket security project-allowlist-delete',
        '',
        'Usage:',
        '  bitbucket security project-allowlist-delete --project <KEY> --allowlist-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --allowlist-id <ID>',
    ].join('\n'),
    'project-exempt-list': [
        'bitbucket security project-exempt-list',
        '',
        'Usage:',
        '  bitbucket security project-exempt-list --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-exempt-set': [
        'bitbucket security project-exempt-set',
        '',
        'Usage:',
        '  bitbucket security project-exempt-set --project <KEY> --data <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --data <JSON>',
    ].join('\n'),
    'global-rule-list': [
        'bitbucket security global-rule-list',
        '',
        'Usage:',
        '  bitbucket security global-rule-list',
    ].join('\n'),
    'global-rule-create': [
        'bitbucket security global-rule-create',
        '',
        'Usage:',
        '  bitbucket security global-rule-create --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'global-rule-get': [
        'bitbucket security global-rule-get',
        '',
        'Usage:',
        '  bitbucket security global-rule-get --rule-id <ID>',
        '',
        'Required options:',
        '  --rule-id <ID>',
    ].join('\n'),
    'global-rule-update': [
        'bitbucket security global-rule-update',
        '',
        'Usage:',
        '  bitbucket security global-rule-update --rule-id <ID> --data <JSON>',
        '',
        'Required options:',
        '  --rule-id <ID>',
        '  --data <JSON>',
    ].join('\n'),
    'global-rule-delete': [
        'bitbucket security global-rule-delete',
        '',
        'Usage:',
        '  bitbucket security global-rule-delete --rule-id <ID>',
        '',
        'Required options:',
        '  --rule-id <ID>',
    ].join('\n'),
    'global-exempt-list': [
        'bitbucket security global-exempt-list',
        '',
        'Usage:',
        '  bitbucket security global-exempt-list',
    ].join('\n'),
    'global-exempt-set': [
        'bitbucket security global-exempt-set',
        '',
        'Usage:',
        '  bitbucket security global-exempt-set --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'x509-list': [
        'bitbucket security x509-list',
        '',
        'Usage:',
        '  bitbucket security x509-list',
    ].join('\n'),
    'x509-create': [
        'bitbucket security x509-create',
        '',
        'Usage:',
        '  bitbucket security x509-create --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'x509-crl-update': [
        'bitbucket security x509-crl-update',
        '',
        'Usage:',
        '  bitbucket security x509-crl-update --id <ID> --data <JSON>',
        '',
        'Required options:',
        '  --id <ID>',
        '  --data <JSON>',
    ].join('\n'),
    'x509-delete': [
        'bitbucket security x509-delete',
        '',
        'Usage:',
        '  bitbucket security x509-delete --id <ID>',
        '',
        'Required options:',
        '  --id <ID>',
    ].join('\n'),
    'signing-config-get': [
        'bitbucket security signing-config-get',
        '',
        'Usage:',
        '  bitbucket security signing-config-get',
    ].join('\n'),
    'signing-config-set': [
        'bitbucket security signing-config-set',
        '',
        'Usage:',
        '  bitbucket security signing-config-set --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'gpg-list': [
        'bitbucket security gpg-list',
        '',
        'Usage:',
        '  bitbucket security gpg-list',
    ].join('\n'),
    'gpg-create': [
        'bitbucket security gpg-create',
        '',
        'Usage:',
        '  bitbucket security gpg-create --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'gpg-delete-all': [
        'bitbucket security gpg-delete-all',
        '',
        'Usage:',
        '  bitbucket security gpg-delete-all',
    ].join('\n'),
    'gpg-delete': [
        'bitbucket security gpg-delete',
        '',
        'Usage:',
        '  bitbucket security gpg-delete --fingerprint <FINGERPRINT>',
        '',
        'Required options:',
        '  --fingerprint <FINGERPRINT>',
    ].join('\n'),
};
export function getSecurityHelp(action) {
    if (!action) {
        return [
            'bitbucket security',
            '',
            'Usage:',
            '  bitbucket security <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_SECURITY_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(28)} ${SECURITY_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return SECURITY_ACTION_HELP[action];
}
export async function runSecurityCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'security command requires an action');
    }
    const service = createSecurityService(client);
    // --- Repo-level rules ---
    if (action === 'repo-rule-list') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-rule-list', ['--project', '--repo']);
        assertNoStrayArgs(argv, 'security', 'repo-rule-list', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'security repo-rule-list requires --project and --repo');
        }
        return service.repoRuleList({ projectKey, repoSlug });
    }
    if (action === 'repo-rule-create') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-rule-create', ['--project', '--repo', '--data']);
        assertNoStrayArgs(argv, 'security', 'repo-rule-create', ['--project', '--repo', '--data']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !repoSlug || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security repo-rule-create requires --project, --repo and --data');
        }
        return service.repoRuleCreate({ projectKey, repoSlug, data: JSON.parse(dataRaw) });
    }
    if (action === 'repo-rule-get') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-rule-get', ['--project', '--repo', '--rule-id']);
        assertNoStrayArgs(argv, 'security', 'repo-rule-get', ['--project', '--repo', '--rule-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const ruleId = parseOption(argv, '--rule-id');
        if (!projectKey || !repoSlug || !ruleId) {
            throw new CliError('VALIDATION_ERROR', 'security repo-rule-get requires --project, --repo and --rule-id');
        }
        return service.repoRuleGet({ projectKey, repoSlug, ruleId });
    }
    if (action === 'repo-rule-update') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-rule-update', ['--project', '--repo', '--rule-id', '--data']);
        assertNoStrayArgs(argv, 'security', 'repo-rule-update', ['--project', '--repo', '--rule-id', '--data']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const ruleId = parseOption(argv, '--rule-id');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !repoSlug || !ruleId || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security repo-rule-update requires --project, --repo, --rule-id and --data');
        }
        return service.repoRuleUpdate({ projectKey, repoSlug, ruleId, data: JSON.parse(dataRaw) });
    }
    if (action === 'repo-rule-delete') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-rule-delete', ['--project', '--repo', '--rule-id']);
        assertNoStrayArgs(argv, 'security', 'repo-rule-delete', ['--project', '--repo', '--rule-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const ruleId = parseOption(argv, '--rule-id');
        if (!projectKey || !repoSlug || !ruleId) {
            throw new CliError('VALIDATION_ERROR', 'security repo-rule-delete requires --project, --repo and --rule-id');
        }
        return service.repoRuleDelete({ projectKey, repoSlug, ruleId });
    }
    // --- Repo-level allowlist ---
    if (action === 'repo-allowlist-list') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-allowlist-list', ['--project', '--repo']);
        assertNoStrayArgs(argv, 'security', 'repo-allowlist-list', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'security repo-allowlist-list requires --project and --repo');
        }
        return service.repoAllowlistList({ projectKey, repoSlug });
    }
    if (action === 'repo-allowlist-create') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-allowlist-create', ['--project', '--repo', '--data']);
        assertNoStrayArgs(argv, 'security', 'repo-allowlist-create', ['--project', '--repo', '--data']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !repoSlug || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security repo-allowlist-create requires --project, --repo and --data');
        }
        return service.repoAllowlistCreate({ projectKey, repoSlug, data: JSON.parse(dataRaw) });
    }
    if (action === 'repo-allowlist-get') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-allowlist-get', ['--project', '--repo', '--allowlist-id']);
        assertNoStrayArgs(argv, 'security', 'repo-allowlist-get', ['--project', '--repo', '--allowlist-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const allowlistId = parseOption(argv, '--allowlist-id');
        if (!projectKey || !repoSlug || !allowlistId) {
            throw new CliError('VALIDATION_ERROR', 'security repo-allowlist-get requires --project, --repo and --allowlist-id');
        }
        return service.repoAllowlistGet({ projectKey, repoSlug, allowlistId });
    }
    if (action === 'repo-allowlist-update') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-allowlist-update', ['--project', '--repo', '--allowlist-id', '--data']);
        assertNoStrayArgs(argv, 'security', 'repo-allowlist-update', ['--project', '--repo', '--allowlist-id', '--data']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const allowlistId = parseOption(argv, '--allowlist-id');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !repoSlug || !allowlistId || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security repo-allowlist-update requires --project, --repo, --allowlist-id and --data');
        }
        return service.repoAllowlistUpdate({ projectKey, repoSlug, allowlistId, data: JSON.parse(dataRaw) });
    }
    if (action === 'repo-allowlist-delete') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-allowlist-delete', ['--project', '--repo', '--allowlist-id']);
        assertNoStrayArgs(argv, 'security', 'repo-allowlist-delete', ['--project', '--repo', '--allowlist-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const allowlistId = parseOption(argv, '--allowlist-id');
        if (!projectKey || !repoSlug || !allowlistId) {
            throw new CliError('VALIDATION_ERROR', 'security repo-allowlist-delete requires --project, --repo and --allowlist-id');
        }
        return service.repoAllowlistDelete({ projectKey, repoSlug, allowlistId });
    }
    // --- Repo-level exempt ---
    if (action === 'repo-exempt-get') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-exempt-get', ['--project', '--repo']);
        assertNoStrayArgs(argv, 'security', 'repo-exempt-get', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'security repo-exempt-get requires --project and --repo');
        }
        return service.repoExemptGet({ projectKey, repoSlug });
    }
    if (action === 'repo-exempt-set') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-exempt-set', ['--project', '--repo']);
        assertNoStrayArgs(argv, 'security', 'repo-exempt-set', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'security repo-exempt-set requires --project and --repo');
        }
        return service.repoExemptSet({ projectKey, repoSlug });
    }
    if (action === 'repo-exempt-delete') {
        assertNoUnsupportedOptions(argv, 'security', 'repo-exempt-delete', ['--project', '--repo']);
        assertNoStrayArgs(argv, 'security', 'repo-exempt-delete', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'security repo-exempt-delete requires --project and --repo');
        }
        return service.repoExemptDelete({ projectKey, repoSlug });
    }
    // --- Project-level rules ---
    if (action === 'project-rule-list') {
        assertNoUnsupportedOptions(argv, 'security', 'project-rule-list', ['--project']);
        assertNoStrayArgs(argv, 'security', 'project-rule-list', ['--project']);
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'security project-rule-list requires --project');
        }
        return service.projectRuleList({ projectKey });
    }
    if (action === 'project-rule-create') {
        assertNoUnsupportedOptions(argv, 'security', 'project-rule-create', ['--project', '--data']);
        assertNoStrayArgs(argv, 'security', 'project-rule-create', ['--project', '--data']);
        const projectKey = parseOption(argv, '--project');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security project-rule-create requires --project and --data');
        }
        return service.projectRuleCreate({ projectKey, data: JSON.parse(dataRaw) });
    }
    if (action === 'project-rule-get') {
        assertNoUnsupportedOptions(argv, 'security', 'project-rule-get', ['--project', '--rule-id']);
        assertNoStrayArgs(argv, 'security', 'project-rule-get', ['--project', '--rule-id']);
        const projectKey = parseOption(argv, '--project');
        const ruleId = parseOption(argv, '--rule-id');
        if (!projectKey || !ruleId) {
            throw new CliError('VALIDATION_ERROR', 'security project-rule-get requires --project and --rule-id');
        }
        return service.projectRuleGet({ projectKey, ruleId });
    }
    if (action === 'project-rule-update') {
        assertNoUnsupportedOptions(argv, 'security', 'project-rule-update', ['--project', '--rule-id', '--data']);
        assertNoStrayArgs(argv, 'security', 'project-rule-update', ['--project', '--rule-id', '--data']);
        const projectKey = parseOption(argv, '--project');
        const ruleId = parseOption(argv, '--rule-id');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !ruleId || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security project-rule-update requires --project, --rule-id and --data');
        }
        return service.projectRuleUpdate({ projectKey, ruleId, data: JSON.parse(dataRaw) });
    }
    if (action === 'project-rule-delete') {
        assertNoUnsupportedOptions(argv, 'security', 'project-rule-delete', ['--project', '--rule-id']);
        assertNoStrayArgs(argv, 'security', 'project-rule-delete', ['--project', '--rule-id']);
        const projectKey = parseOption(argv, '--project');
        const ruleId = parseOption(argv, '--rule-id');
        if (!projectKey || !ruleId) {
            throw new CliError('VALIDATION_ERROR', 'security project-rule-delete requires --project and --rule-id');
        }
        return service.projectRuleDelete({ projectKey, ruleId });
    }
    // --- Project-level allowlist ---
    if (action === 'project-allowlist-list') {
        assertNoUnsupportedOptions(argv, 'security', 'project-allowlist-list', ['--project']);
        assertNoStrayArgs(argv, 'security', 'project-allowlist-list', ['--project']);
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'security project-allowlist-list requires --project');
        }
        return service.projectAllowlistList({ projectKey });
    }
    if (action === 'project-allowlist-create') {
        assertNoUnsupportedOptions(argv, 'security', 'project-allowlist-create', ['--project', '--data']);
        assertNoStrayArgs(argv, 'security', 'project-allowlist-create', ['--project', '--data']);
        const projectKey = parseOption(argv, '--project');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security project-allowlist-create requires --project and --data');
        }
        return service.projectAllowlistCreate({ projectKey, data: JSON.parse(dataRaw) });
    }
    if (action === 'project-allowlist-get') {
        assertNoUnsupportedOptions(argv, 'security', 'project-allowlist-get', ['--project', '--allowlist-id']);
        assertNoStrayArgs(argv, 'security', 'project-allowlist-get', ['--project', '--allowlist-id']);
        const projectKey = parseOption(argv, '--project');
        const allowlistId = parseOption(argv, '--allowlist-id');
        if (!projectKey || !allowlistId) {
            throw new CliError('VALIDATION_ERROR', 'security project-allowlist-get requires --project and --allowlist-id');
        }
        return service.projectAllowlistGet({ projectKey, allowlistId });
    }
    if (action === 'project-allowlist-update') {
        assertNoUnsupportedOptions(argv, 'security', 'project-allowlist-update', ['--project', '--allowlist-id', '--data']);
        assertNoStrayArgs(argv, 'security', 'project-allowlist-update', ['--project', '--allowlist-id', '--data']);
        const projectKey = parseOption(argv, '--project');
        const allowlistId = parseOption(argv, '--allowlist-id');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !allowlistId || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security project-allowlist-update requires --project, --allowlist-id and --data');
        }
        return service.projectAllowlistUpdate({ projectKey, allowlistId, data: JSON.parse(dataRaw) });
    }
    if (action === 'project-allowlist-delete') {
        assertNoUnsupportedOptions(argv, 'security', 'project-allowlist-delete', ['--project', '--allowlist-id']);
        assertNoStrayArgs(argv, 'security', 'project-allowlist-delete', ['--project', '--allowlist-id']);
        const projectKey = parseOption(argv, '--project');
        const allowlistId = parseOption(argv, '--allowlist-id');
        if (!projectKey || !allowlistId) {
            throw new CliError('VALIDATION_ERROR', 'security project-allowlist-delete requires --project and --allowlist-id');
        }
        return service.projectAllowlistDelete({ projectKey, allowlistId });
    }
    // --- Project-level exempt ---
    if (action === 'project-exempt-list') {
        assertNoUnsupportedOptions(argv, 'security', 'project-exempt-list', ['--project']);
        assertNoStrayArgs(argv, 'security', 'project-exempt-list', ['--project']);
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'security project-exempt-list requires --project');
        }
        return service.projectExemptList({ projectKey });
    }
    if (action === 'project-exempt-set') {
        assertNoUnsupportedOptions(argv, 'security', 'project-exempt-set', ['--project', '--data']);
        assertNoStrayArgs(argv, 'security', 'project-exempt-set', ['--project', '--data']);
        const projectKey = parseOption(argv, '--project');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security project-exempt-set requires --project and --data');
        }
        return service.projectExemptSet({ projectKey, data: JSON.parse(dataRaw) });
    }
    // --- Global rules ---
    if (action === 'global-rule-list') {
        assertNoUnsupportedOptions(argv, 'security', 'global-rule-list', []);
        assertNoStrayArgs(argv, 'security', 'global-rule-list', []);
        return service.globalRuleList();
    }
    if (action === 'global-rule-create') {
        assertNoUnsupportedOptions(argv, 'security', 'global-rule-create', ['--data']);
        assertNoStrayArgs(argv, 'security', 'global-rule-create', ['--data']);
        const dataRaw = parseOption(argv, '--data');
        if (!dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security global-rule-create requires --data');
        }
        return service.globalRuleCreate({ data: JSON.parse(dataRaw) });
    }
    if (action === 'global-rule-get') {
        assertNoUnsupportedOptions(argv, 'security', 'global-rule-get', ['--rule-id']);
        assertNoStrayArgs(argv, 'security', 'global-rule-get', ['--rule-id']);
        const ruleId = parseOption(argv, '--rule-id');
        if (!ruleId) {
            throw new CliError('VALIDATION_ERROR', 'security global-rule-get requires --rule-id');
        }
        return service.globalRuleGet({ ruleId });
    }
    if (action === 'global-rule-update') {
        assertNoUnsupportedOptions(argv, 'security', 'global-rule-update', ['--rule-id', '--data']);
        assertNoStrayArgs(argv, 'security', 'global-rule-update', ['--rule-id', '--data']);
        const ruleId = parseOption(argv, '--rule-id');
        const dataRaw = parseOption(argv, '--data');
        if (!ruleId || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security global-rule-update requires --rule-id and --data');
        }
        return service.globalRuleUpdate({ ruleId, data: JSON.parse(dataRaw) });
    }
    if (action === 'global-rule-delete') {
        assertNoUnsupportedOptions(argv, 'security', 'global-rule-delete', ['--rule-id']);
        assertNoStrayArgs(argv, 'security', 'global-rule-delete', ['--rule-id']);
        const ruleId = parseOption(argv, '--rule-id');
        if (!ruleId) {
            throw new CliError('VALIDATION_ERROR', 'security global-rule-delete requires --rule-id');
        }
        return service.globalRuleDelete({ ruleId });
    }
    // --- Global exempt ---
    if (action === 'global-exempt-list') {
        assertNoUnsupportedOptions(argv, 'security', 'global-exempt-list', []);
        assertNoStrayArgs(argv, 'security', 'global-exempt-list', []);
        return service.globalExemptList();
    }
    if (action === 'global-exempt-set') {
        assertNoUnsupportedOptions(argv, 'security', 'global-exempt-set', ['--data']);
        assertNoStrayArgs(argv, 'security', 'global-exempt-set', ['--data']);
        const dataRaw = parseOption(argv, '--data');
        if (!dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security global-exempt-set requires --data');
        }
        return service.globalExemptSet({ data: JSON.parse(dataRaw) });
    }
    // --- X.509 Certificates ---
    if (action === 'x509-list') {
        assertNoUnsupportedOptions(argv, 'security', 'x509-list', []);
        assertNoStrayArgs(argv, 'security', 'x509-list', []);
        return service.x509List();
    }
    if (action === 'x509-create') {
        assertNoUnsupportedOptions(argv, 'security', 'x509-create', ['--data']);
        assertNoStrayArgs(argv, 'security', 'x509-create', ['--data']);
        const dataRaw = parseOption(argv, '--data');
        if (!dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security x509-create requires --data');
        }
        return service.x509Create({ data: JSON.parse(dataRaw) });
    }
    if (action === 'x509-crl-update') {
        assertNoUnsupportedOptions(argv, 'security', 'x509-crl-update', ['--id', '--data']);
        assertNoStrayArgs(argv, 'security', 'x509-crl-update', ['--id', '--data']);
        const id = parseOption(argv, '--id');
        const dataRaw = parseOption(argv, '--data');
        if (!id || !dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security x509-crl-update requires --id and --data');
        }
        return service.x509CrlUpdate({ id, data: JSON.parse(dataRaw) });
    }
    if (action === 'x509-delete') {
        assertNoUnsupportedOptions(argv, 'security', 'x509-delete', ['--id']);
        assertNoStrayArgs(argv, 'security', 'x509-delete', ['--id']);
        const id = parseOption(argv, '--id');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'security x509-delete requires --id');
        }
        return service.x509Delete({ id });
    }
    // --- System Signing Config ---
    if (action === 'signing-config-get') {
        assertNoUnsupportedOptions(argv, 'security', 'signing-config-get', []);
        assertNoStrayArgs(argv, 'security', 'signing-config-get', []);
        return service.signingConfigGet();
    }
    if (action === 'signing-config-set') {
        assertNoUnsupportedOptions(argv, 'security', 'signing-config-set', ['--data']);
        assertNoStrayArgs(argv, 'security', 'signing-config-set', ['--data']);
        const dataRaw = parseOption(argv, '--data');
        if (!dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security signing-config-set requires --data');
        }
        return service.signingConfigSet({ data: JSON.parse(dataRaw) });
    }
    // --- GPG Keys ---
    if (action === 'gpg-list') {
        assertNoUnsupportedOptions(argv, 'security', 'gpg-list', []);
        assertNoStrayArgs(argv, 'security', 'gpg-list', []);
        return service.gpgList();
    }
    if (action === 'gpg-create') {
        assertNoUnsupportedOptions(argv, 'security', 'gpg-create', ['--data']);
        assertNoStrayArgs(argv, 'security', 'gpg-create', ['--data']);
        const dataRaw = parseOption(argv, '--data');
        if (!dataRaw) {
            throw new CliError('VALIDATION_ERROR', 'security gpg-create requires --data');
        }
        return service.gpgCreate({ data: JSON.parse(dataRaw) });
    }
    if (action === 'gpg-delete-all') {
        assertNoUnsupportedOptions(argv, 'security', 'gpg-delete-all', []);
        assertNoStrayArgs(argv, 'security', 'gpg-delete-all', []);
        return service.gpgDeleteAll();
    }
    if (action === 'gpg-delete') {
        assertNoUnsupportedOptions(argv, 'security', 'gpg-delete', ['--fingerprint']);
        assertNoStrayArgs(argv, 'security', 'gpg-delete', ['--fingerprint']);
        const fingerprint = parseOption(argv, '--fingerprint');
        if (!fingerprint) {
            throw new CliError('VALIDATION_ERROR', 'security gpg-delete requires --fingerprint');
        }
        return service.gpgDelete({ fingerprint });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported security action: ${action}`);
}
