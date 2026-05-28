import { assertNoUnsupportedOptions, parseOption, requireJsonOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createAuthService } from '../services/auth-service.js';
export const SUPPORTED_AUTH_ACTIONS = [
    'project-token-list',
    'project-token-create',
    'project-token-get',
    'project-token-update',
    'project-token-delete',
    'repo-token-list',
    'repo-token-create',
    'repo-token-get',
    'repo-token-update',
    'repo-token-delete',
    'user-token-list',
    'user-token-create',
    'user-token-get',
    'user-token-update',
    'user-token-delete',
    // Repo SSH keys
    'repo-ssh-list',
    'repo-ssh-add',
    'repo-ssh-get',
    'repo-ssh-delete',
    'repo-ssh-permission',
    // Project SSH keys
    'project-ssh-list',
    'project-ssh-add',
    'project-ssh-get',
    'project-ssh-delete',
    'project-ssh-permission',
    // Cross-key SSH
    'ssh-revoke',
    'ssh-projects',
    'ssh-repos',
    // User personal SSH keys
    'user-ssh-list',
    'user-ssh-add',
    'user-ssh-delete-all',
    'user-ssh-get',
    'user-ssh-delete',
    // SSH settings
    'ssh-settings',
    // SSO/IdP
    'idp-list',
    'idp-create',
    'idp-get',
    'idp-delete',
    'idp-update',
    'jit-users',
    'login-options',
    // SSO config
    'sso-get',
    'sso-update',
    // Basic auth
    'basicauth-get',
    'basicauth-update',
    // 2SV/TOTP
    'tsv-authenticate',
    'tsv-captcha',
    'tsv-recovery-code',
    'tsv-totp-code',
    'tsv-elevate-status',
    'tsv-elevate-password',
    'tsv-elevate-recovery',
    'tsv-elevate-totp',
    'tsv-sso-status',
    'tsv-status',
    'tsv-complete-enforced',
    'tsv-complete-update',
    'tsv-complete-voluntary',
    'tsv-rotate-recovery',
    'tsv-start-enforced',
    'tsv-start-update',
    'tsv-start-voluntary',
    'tsv-unenroll',
    'tsv-unenroll-user',
];
const AUTH_ACTION_SUMMARIES = {
    'project-token-list': 'List project HTTP access tokens',
    'project-token-create': 'Create a project HTTP access token',
    'project-token-get': 'Get a project HTTP access token by ID',
    'project-token-update': 'Update a project HTTP access token',
    'project-token-delete': 'Delete a project HTTP access token',
    'repo-token-list': 'List repository HTTP access tokens',
    'repo-token-create': 'Create a repository HTTP access token',
    'repo-token-get': 'Get a repository HTTP access token by ID',
    'repo-token-update': 'Update a repository HTTP access token',
    'repo-token-delete': 'Delete a repository HTTP access token',
    'user-token-list': 'List personal HTTP access tokens',
    'user-token-create': 'Create a personal HTTP access token',
    'user-token-get': 'Get a personal HTTP access token by ID',
    'user-token-update': 'Update a personal HTTP access token',
    'user-token-delete': 'Delete a personal HTTP access token',
    // Repo SSH keys
    'repo-ssh-list': 'List repository SSH keys',
    'repo-ssh-add': 'Add an SSH key to a repository',
    'repo-ssh-get': 'Get a repository SSH key by ID',
    'repo-ssh-delete': 'Delete a repository SSH key',
    'repo-ssh-permission': 'Set permission for a repository SSH key',
    // Project SSH keys
    'project-ssh-list': 'List project SSH keys',
    'project-ssh-add': 'Add an SSH key to a project',
    'project-ssh-get': 'Get a project SSH key by ID',
    'project-ssh-delete': 'Delete a project SSH key',
    'project-ssh-permission': 'Set permission for a project SSH key',
    // Cross-key SSH
    'ssh-revoke': 'Revoke an SSH key globally',
    'ssh-projects': 'List projects associated with an SSH key',
    'ssh-repos': 'List repositories associated with an SSH key',
    // User personal SSH keys
    'user-ssh-list': 'List personal SSH keys',
    'user-ssh-add': 'Add a personal SSH key',
    'user-ssh-delete-all': 'Delete all personal SSH keys',
    'user-ssh-get': 'Get a personal SSH key by ID',
    'user-ssh-delete': 'Delete a personal SSH key',
    // SSH settings
    'ssh-settings': 'Get SSH settings',
    // SSO/IdP
    'idp-list': 'List identity providers',
    'idp-create': 'Create an identity provider',
    'idp-get': 'Get an identity provider by ID',
    'idp-delete': 'Delete an identity provider',
    'idp-update': 'Update an identity provider',
    'jit-users': 'Get JIT-provisioned users',
    'login-options': 'Get login options',
    // SSO config
    'sso-get': 'Get SSO configuration',
    'sso-update': 'Update SSO configuration',
    // Basic auth
    'basicauth-get': 'Get basic auth configuration',
    'basicauth-update': 'Update basic auth configuration',
    // 2SV/TOTP
    'tsv-authenticate': 'Authenticate with 2SV',
    'tsv-captcha': 'Get 2SV captcha',
    'tsv-recovery-code': 'Authenticate with 2SV recovery code',
    'tsv-totp-code': 'Authenticate with TOTP code',
    'tsv-elevate-status': 'Get elevated-permissions status',
    'tsv-elevate-password': 'Elevate permissions with password',
    'tsv-elevate-recovery': 'Elevate permissions with recovery code',
    'tsv-elevate-totp': 'Elevate permissions with TOTP',
    'tsv-sso-status': 'Get 2SV SSO management status',
    'tsv-status': 'Get 2SV enrollment status',
    'tsv-complete-enforced': 'Complete enforced TOTP enrollment',
    'tsv-complete-update': 'Complete TOTP enrollment update',
    'tsv-complete-voluntary': 'Complete voluntary TOTP enrollment',
    'tsv-rotate-recovery': 'Rotate TOTP recovery codes',
    'tsv-start-enforced': 'Start enforced TOTP enrollment',
    'tsv-start-update': 'Start TOTP enrollment update',
    'tsv-start-voluntary': 'Start voluntary TOTP enrollment',
    'tsv-unenroll': 'Unenroll from 2SV',
    'tsv-unenroll-user': 'Unenroll a user from 2SV',
};
const AUTH_ACTION_HELP = {
    'project-token-list': [
        'bitbucket auth project-token-list',
        '',
        'Usage:',
        '  bitbucket auth project-token-list --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-token-create': [
        'bitbucket auth project-token-create',
        '',
        'Usage:',
        '  bitbucket auth project-token-create --project <KEY> --name <name> --permissions <PERM1,PERM2> [--expiry-days <days>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --name <name>',
        '  --permissions <PERM1,PERM2>',
        '',
        'Optional options:',
        '  --expiry-days <days>',
    ].join('\n'),
    'project-token-get': [
        'bitbucket auth project-token-get',
        '',
        'Usage:',
        '  bitbucket auth project-token-get --project <KEY> --token-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --token-id <ID>',
    ].join('\n'),
    'project-token-update': [
        'bitbucket auth project-token-update',
        '',
        'Usage:',
        '  bitbucket auth project-token-update --project <KEY> --token-id <ID> [--name <name>] [--permissions <PERM1,PERM2>] [--expiry-days <days>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --token-id <ID>',
        '',
        'Optional options:',
        '  --name <name>',
        '  --permissions <PERM1,PERM2>',
        '  --expiry-days <days>',
    ].join('\n'),
    'project-token-delete': [
        'bitbucket auth project-token-delete',
        '',
        'Usage:',
        '  bitbucket auth project-token-delete --project <KEY> --token-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --token-id <ID>',
    ].join('\n'),
    'repo-token-list': [
        'bitbucket auth repo-token-list',
        '',
        'Usage:',
        '  bitbucket auth repo-token-list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'repo-token-create': [
        'bitbucket auth repo-token-create',
        '',
        'Usage:',
        '  bitbucket auth repo-token-create --project <KEY> --repo <slug> --name <name> --permissions <PERM1,PERM2> [--expiry-days <days>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --name <name>',
        '  --permissions <PERM1,PERM2>',
        '',
        'Optional options:',
        '  --expiry-days <days>',
    ].join('\n'),
    'repo-token-get': [
        'bitbucket auth repo-token-get',
        '',
        'Usage:',
        '  bitbucket auth repo-token-get --project <KEY> --repo <slug> --token-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --token-id <ID>',
    ].join('\n'),
    'repo-token-update': [
        'bitbucket auth repo-token-update',
        '',
        'Usage:',
        '  bitbucket auth repo-token-update --project <KEY> --repo <slug> --token-id <ID> [--name <name>] [--permissions <PERM1,PERM2>] [--expiry-days <days>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --token-id <ID>',
        '',
        'Optional options:',
        '  --name <name>',
        '  --permissions <PERM1,PERM2>',
        '  --expiry-days <days>',
    ].join('\n'),
    'repo-token-delete': [
        'bitbucket auth repo-token-delete',
        '',
        'Usage:',
        '  bitbucket auth repo-token-delete --project <KEY> --repo <slug> --token-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --token-id <ID>',
    ].join('\n'),
    'user-token-list': [
        'bitbucket auth user-token-list',
        '',
        'Usage:',
        '  bitbucket auth user-token-list --user <slug>',
        '',
        'Required options:',
        '  --user <slug>',
    ].join('\n'),
    'user-token-create': [
        'bitbucket auth user-token-create',
        '',
        'Usage:',
        '  bitbucket auth user-token-create --user <slug> --name <name> --permissions <PERM1,PERM2> [--expiry-days <days>]',
        '',
        'Required options:',
        '  --user <slug>',
        '  --name <name>',
        '  --permissions <PERM1,PERM2>',
        '',
        'Optional options:',
        '  --expiry-days <days>',
    ].join('\n'),
    'user-token-get': [
        'bitbucket auth user-token-get',
        '',
        'Usage:',
        '  bitbucket auth user-token-get --user <slug> --token-id <ID>',
        '',
        'Required options:',
        '  --user <slug>',
        '  --token-id <ID>',
    ].join('\n'),
    'user-token-update': [
        'bitbucket auth user-token-update',
        '',
        'Usage:',
        '  bitbucket auth user-token-update --user <slug> --token-id <ID> [--name <name>] [--permissions <PERM1,PERM2>] [--expiry-days <days>]',
        '',
        'Required options:',
        '  --user <slug>',
        '  --token-id <ID>',
        '',
        'Optional options:',
        '  --name <name>',
        '  --permissions <PERM1,PERM2>',
        '  --expiry-days <days>',
    ].join('\n'),
    'user-token-delete': [
        'bitbucket auth user-token-delete',
        '',
        'Usage:',
        '  bitbucket auth user-token-delete --user <slug> --token-id <ID>',
        '',
        'Required options:',
        '  --user <slug>',
        '  --token-id <ID>',
    ].join('\n'),
    // --- Repo SSH keys ---
    'repo-ssh-list': [
        'bitbucket auth repo-ssh-list',
        '',
        'Usage:',
        '  bitbucket auth repo-ssh-list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'repo-ssh-add': [
        'bitbucket auth repo-ssh-add',
        '',
        'Usage:',
        '  bitbucket auth repo-ssh-add --project <KEY> --repo <slug> --key-text <text> [--label <label>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key-text <text>',
        '',
        'Optional options:',
        '  --label <label>',
    ].join('\n'),
    'repo-ssh-get': [
        'bitbucket auth repo-ssh-get',
        '',
        'Usage:',
        '  bitbucket auth repo-ssh-get --project <KEY> --repo <slug> --key-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key-id <ID>',
    ].join('\n'),
    'repo-ssh-delete': [
        'bitbucket auth repo-ssh-delete',
        '',
        'Usage:',
        '  bitbucket auth repo-ssh-delete --project <KEY> --repo <slug> --key-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key-id <ID>',
    ].join('\n'),
    'repo-ssh-permission': [
        'bitbucket auth repo-ssh-permission',
        '',
        'Usage:',
        '  bitbucket auth repo-ssh-permission --project <KEY> --repo <slug> --key-id <ID> --permission <PERM>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key-id <ID>',
        '  --permission <PERM>',
    ].join('\n'),
    // --- Project SSH keys ---
    'project-ssh-list': [
        'bitbucket auth project-ssh-list',
        '',
        'Usage:',
        '  bitbucket auth project-ssh-list --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-ssh-add': [
        'bitbucket auth project-ssh-add',
        '',
        'Usage:',
        '  bitbucket auth project-ssh-add --project <KEY> --key-text <text> [--label <label>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --key-text <text>',
        '',
        'Optional options:',
        '  --label <label>',
    ].join('\n'),
    'project-ssh-get': [
        'bitbucket auth project-ssh-get',
        '',
        'Usage:',
        '  bitbucket auth project-ssh-get --project <KEY> --key-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --key-id <ID>',
    ].join('\n'),
    'project-ssh-delete': [
        'bitbucket auth project-ssh-delete',
        '',
        'Usage:',
        '  bitbucket auth project-ssh-delete --project <KEY> --key-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --key-id <ID>',
    ].join('\n'),
    'project-ssh-permission': [
        'bitbucket auth project-ssh-permission',
        '',
        'Usage:',
        '  bitbucket auth project-ssh-permission --project <KEY> --key-id <ID> --permission <PERM>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --key-id <ID>',
        '  --permission <PERM>',
    ].join('\n'),
    // --- Cross-key SSH ---
    'ssh-revoke': [
        'bitbucket auth ssh-revoke',
        '',
        'Usage:',
        '  bitbucket auth ssh-revoke --key-id <ID>',
        '',
        'Required options:',
        '  --key-id <ID>',
    ].join('\n'),
    'ssh-projects': [
        'bitbucket auth ssh-projects',
        '',
        'Usage:',
        '  bitbucket auth ssh-projects --key-id <ID>',
        '',
        'Required options:',
        '  --key-id <ID>',
    ].join('\n'),
    'ssh-repos': [
        'bitbucket auth ssh-repos',
        '',
        'Usage:',
        '  bitbucket auth ssh-repos --key-id <ID>',
        '',
        'Required options:',
        '  --key-id <ID>',
    ].join('\n'),
    // --- User personal SSH keys ---
    'user-ssh-list': [
        'bitbucket auth user-ssh-list',
        '',
        'Usage:',
        '  bitbucket auth user-ssh-list',
    ].join('\n'),
    'user-ssh-add': [
        'bitbucket auth user-ssh-add',
        '',
        'Usage:',
        '  bitbucket auth user-ssh-add --key-text <text> [--label <label>]',
        '',
        'Required options:',
        '  --key-text <text>',
        '',
        'Optional options:',
        '  --label <label>',
    ].join('\n'),
    'user-ssh-delete-all': [
        'bitbucket auth user-ssh-delete-all',
        '',
        'Usage:',
        '  bitbucket auth user-ssh-delete-all',
    ].join('\n'),
    'user-ssh-get': [
        'bitbucket auth user-ssh-get',
        '',
        'Usage:',
        '  bitbucket auth user-ssh-get --key-id <ID>',
        '',
        'Required options:',
        '  --key-id <ID>',
    ].join('\n'),
    'user-ssh-delete': [
        'bitbucket auth user-ssh-delete',
        '',
        'Usage:',
        '  bitbucket auth user-ssh-delete --key-id <ID>',
        '',
        'Required options:',
        '  --key-id <ID>',
    ].join('\n'),
    // --- SSH settings ---
    'ssh-settings': [
        'bitbucket auth ssh-settings',
        '',
        'Usage:',
        '  bitbucket auth ssh-settings',
    ].join('\n'),
    // --- SSO/IdP ---
    'idp-list': [
        'bitbucket auth idp-list',
        '',
        'Usage:',
        '  bitbucket auth idp-list',
    ].join('\n'),
    'idp-create': [
        'bitbucket auth idp-create',
        '',
        'Usage:',
        '  bitbucket auth idp-create --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'idp-get': [
        'bitbucket auth idp-get',
        '',
        'Usage:',
        '  bitbucket auth idp-get --id <ID>',
        '',
        'Required options:',
        '  --id <ID>',
    ].join('\n'),
    'idp-delete': [
        'bitbucket auth idp-delete',
        '',
        'Usage:',
        '  bitbucket auth idp-delete --id <ID>',
        '',
        'Required options:',
        '  --id <ID>',
    ].join('\n'),
    'idp-update': [
        'bitbucket auth idp-update',
        '',
        'Usage:',
        '  bitbucket auth idp-update --id <ID> --data <JSON>',
        '',
        'Required options:',
        '  --id <ID>',
        '  --data <JSON>',
    ].join('\n'),
    'jit-users': [
        'bitbucket auth jit-users',
        '',
        'Usage:',
        '  bitbucket auth jit-users',
    ].join('\n'),
    'login-options': [
        'bitbucket auth login-options',
        '',
        'Usage:',
        '  bitbucket auth login-options',
    ].join('\n'),
    // --- SSO config ---
    'sso-get': [
        'bitbucket auth sso-get',
        '',
        'Usage:',
        '  bitbucket auth sso-get',
    ].join('\n'),
    'sso-update': [
        'bitbucket auth sso-update',
        '',
        'Usage:',
        '  bitbucket auth sso-update --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    // --- Basic auth ---
    'basicauth-get': [
        'bitbucket auth basicauth-get',
        '',
        'Usage:',
        '  bitbucket auth basicauth-get',
    ].join('\n'),
    'basicauth-update': [
        'bitbucket auth basicauth-update',
        '',
        'Usage:',
        '  bitbucket auth basicauth-update --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    // --- 2SV/TOTP ---
    'tsv-authenticate': [
        'bitbucket auth tsv-authenticate',
        '',
        'Usage:',
        '  bitbucket auth tsv-authenticate --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-captcha': [
        'bitbucket auth tsv-captcha',
        '',
        'Usage:',
        '  bitbucket auth tsv-captcha',
    ].join('\n'),
    'tsv-recovery-code': [
        'bitbucket auth tsv-recovery-code',
        '',
        'Usage:',
        '  bitbucket auth tsv-recovery-code --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-totp-code': [
        'bitbucket auth tsv-totp-code',
        '',
        'Usage:',
        '  bitbucket auth tsv-totp-code --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-elevate-status': [
        'bitbucket auth tsv-elevate-status',
        '',
        'Usage:',
        '  bitbucket auth tsv-elevate-status',
    ].join('\n'),
    'tsv-elevate-password': [
        'bitbucket auth tsv-elevate-password',
        '',
        'Usage:',
        '  bitbucket auth tsv-elevate-password --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-elevate-recovery': [
        'bitbucket auth tsv-elevate-recovery',
        '',
        'Usage:',
        '  bitbucket auth tsv-elevate-recovery --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-elevate-totp': [
        'bitbucket auth tsv-elevate-totp',
        '',
        'Usage:',
        '  bitbucket auth tsv-elevate-totp --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-sso-status': [
        'bitbucket auth tsv-sso-status',
        '',
        'Usage:',
        '  bitbucket auth tsv-sso-status',
    ].join('\n'),
    'tsv-status': [
        'bitbucket auth tsv-status',
        '',
        'Usage:',
        '  bitbucket auth tsv-status',
    ].join('\n'),
    'tsv-complete-enforced': [
        'bitbucket auth tsv-complete-enforced',
        '',
        'Usage:',
        '  bitbucket auth tsv-complete-enforced --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-complete-update': [
        'bitbucket auth tsv-complete-update',
        '',
        'Usage:',
        '  bitbucket auth tsv-complete-update --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-complete-voluntary': [
        'bitbucket auth tsv-complete-voluntary',
        '',
        'Usage:',
        '  bitbucket auth tsv-complete-voluntary --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-rotate-recovery': [
        'bitbucket auth tsv-rotate-recovery',
        '',
        'Usage:',
        '  bitbucket auth tsv-rotate-recovery --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-start-enforced': [
        'bitbucket auth tsv-start-enforced',
        '',
        'Usage:',
        '  bitbucket auth tsv-start-enforced --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-start-update': [
        'bitbucket auth tsv-start-update',
        '',
        'Usage:',
        '  bitbucket auth tsv-start-update --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-start-voluntary': [
        'bitbucket auth tsv-start-voluntary',
        '',
        'Usage:',
        '  bitbucket auth tsv-start-voluntary --data <JSON>',
        '',
        'Required options:',
        '  --data <JSON>',
    ].join('\n'),
    'tsv-unenroll': [
        'bitbucket auth tsv-unenroll',
        '',
        'Usage:',
        '  bitbucket auth tsv-unenroll',
    ].join('\n'),
    'tsv-unenroll-user': [
        'bitbucket auth tsv-unenroll-user',
        '',
        'Usage:',
        '  bitbucket auth tsv-unenroll-user --user <name>',
        '',
        'Required options:',
        '  --user <name>',
    ].join('\n'),
};
export function getAuthHelp(action) {
    if (!action) {
        return [
            'bitbucket auth',
            '',
            'Usage:',
            '  bitbucket auth <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_AUTH_ACTIONS.map((a) => `  ${a.padEnd(22)} ${AUTH_ACTION_SUMMARIES[a]}`),
        ].join('\n');
    }
    return AUTH_ACTION_HELP[action];
}
function parsePermissions(raw) {
    if (!raw)
        return [];
    return raw.split(',').map((p) => p.trim()).filter((p) => p.length > 0);
}
function parseExpiryDays(raw) {
    if (raw === undefined)
        return undefined;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new CliError('VALIDATION_ERROR', '--expiry-days must be a positive number');
    }
    return parsed;
}
export async function runAuthCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'auth command requires an action');
    }
    const service = createAuthService(client);
    // --- Project token actions ---
    if (action === 'project-token-list') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project']);
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'auth project-token-list requires --project');
        }
        return service.projectTokenList({ projectKey });
    }
    if (action === 'project-token-create') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--name', '--permissions', '--expiry-days']);
        const projectKey = parseOption(argv, '--project');
        const name = parseOption(argv, '--name');
        const permissionsRaw = parseOption(argv, '--permissions');
        const expiryDaysRaw = parseOption(argv, '--expiry-days');
        const permissions = parsePermissions(permissionsRaw);
        if (!projectKey || !name || permissions.length === 0) {
            throw new CliError('VALIDATION_ERROR', 'auth project-token-create requires --project, --name and --permissions');
        }
        return service.projectTokenCreate({ projectKey, name, permissions, expiryDays: parseExpiryDays(expiryDaysRaw) });
    }
    if (action === 'project-token-get') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--token-id']);
        const projectKey = parseOption(argv, '--project');
        const tokenId = parseOption(argv, '--token-id');
        if (!projectKey || !tokenId) {
            throw new CliError('VALIDATION_ERROR', 'auth project-token-get requires --project and --token-id');
        }
        return service.projectTokenGet({ projectKey, tokenId });
    }
    if (action === 'project-token-update') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--token-id', '--name', '--permissions', '--expiry-days']);
        const projectKey = parseOption(argv, '--project');
        const tokenId = parseOption(argv, '--token-id');
        const name = parseOption(argv, '--name');
        const permissionsRaw = parseOption(argv, '--permissions');
        const expiryDaysRaw = parseOption(argv, '--expiry-days');
        const permissions = permissionsRaw ? parsePermissions(permissionsRaw) : undefined;
        if (!projectKey || !tokenId) {
            throw new CliError('VALIDATION_ERROR', 'auth project-token-update requires --project and --token-id');
        }
        return service.projectTokenUpdate({ projectKey, tokenId, name, permissions, expiryDays: parseExpiryDays(expiryDaysRaw) });
    }
    if (action === 'project-token-delete') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--token-id']);
        const projectKey = parseOption(argv, '--project');
        const tokenId = parseOption(argv, '--token-id');
        if (!projectKey || !tokenId) {
            throw new CliError('VALIDATION_ERROR', 'auth project-token-delete requires --project and --token-id');
        }
        return service.projectTokenDelete({ projectKey, tokenId });
    }
    // --- Repo token actions ---
    if (action === 'repo-token-list') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'auth repo-token-list requires --project and --repo');
        }
        return service.repoTokenList({ projectKey, repoSlug });
    }
    if (action === 'repo-token-create') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--repo', '--name', '--permissions', '--expiry-days']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        const permissionsRaw = parseOption(argv, '--permissions');
        const expiryDaysRaw = parseOption(argv, '--expiry-days');
        const permissions = parsePermissions(permissionsRaw);
        if (!projectKey || !repoSlug || !name || permissions.length === 0) {
            throw new CliError('VALIDATION_ERROR', 'auth repo-token-create requires --project, --repo, --name and --permissions');
        }
        return service.repoTokenCreate({ projectKey, repoSlug, name, permissions, expiryDays: parseExpiryDays(expiryDaysRaw) });
    }
    if (action === 'repo-token-get') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--repo', '--token-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const tokenId = parseOption(argv, '--token-id');
        if (!projectKey || !repoSlug || !tokenId) {
            throw new CliError('VALIDATION_ERROR', 'auth repo-token-get requires --project, --repo and --token-id');
        }
        return service.repoTokenGet({ projectKey, repoSlug, tokenId });
    }
    if (action === 'repo-token-update') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--repo', '--token-id', '--name', '--permissions', '--expiry-days']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const tokenId = parseOption(argv, '--token-id');
        const name = parseOption(argv, '--name');
        const permissionsRaw = parseOption(argv, '--permissions');
        const expiryDaysRaw = parseOption(argv, '--expiry-days');
        const permissions = permissionsRaw ? parsePermissions(permissionsRaw) : undefined;
        if (!projectKey || !repoSlug || !tokenId) {
            throw new CliError('VALIDATION_ERROR', 'auth repo-token-update requires --project, --repo and --token-id');
        }
        return service.repoTokenUpdate({ projectKey, repoSlug, tokenId, name, permissions, expiryDays: parseExpiryDays(expiryDaysRaw) });
    }
    if (action === 'repo-token-delete') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--repo', '--token-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const tokenId = parseOption(argv, '--token-id');
        if (!projectKey || !repoSlug || !tokenId) {
            throw new CliError('VALIDATION_ERROR', 'auth repo-token-delete requires --project, --repo and --token-id');
        }
        return service.repoTokenDelete({ projectKey, repoSlug, tokenId });
    }
    // --- User token actions ---
    if (action === 'user-token-list') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--user']);
        const userSlug = parseOption(argv, '--user');
        if (!userSlug) {
            throw new CliError('VALIDATION_ERROR', 'auth user-token-list requires --user');
        }
        return service.userTokenList({ userSlug });
    }
    if (action === 'user-token-create') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--user', '--name', '--permissions', '--expiry-days']);
        const userSlug = parseOption(argv, '--user');
        const name = parseOption(argv, '--name');
        const permissionsRaw = parseOption(argv, '--permissions');
        const expiryDaysRaw = parseOption(argv, '--expiry-days');
        const permissions = parsePermissions(permissionsRaw);
        if (!userSlug || !name || permissions.length === 0) {
            throw new CliError('VALIDATION_ERROR', 'auth user-token-create requires --user, --name and --permissions');
        }
        return service.userTokenCreate({ userSlug, name, permissions, expiryDays: parseExpiryDays(expiryDaysRaw) });
    }
    if (action === 'user-token-get') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--user', '--token-id']);
        const userSlug = parseOption(argv, '--user');
        const tokenId = parseOption(argv, '--token-id');
        if (!userSlug || !tokenId) {
            throw new CliError('VALIDATION_ERROR', 'auth user-token-get requires --user and --token-id');
        }
        return service.userTokenGet({ userSlug, tokenId });
    }
    if (action === 'user-token-update') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--user', '--token-id', '--name', '--permissions', '--expiry-days']);
        const userSlug = parseOption(argv, '--user');
        const tokenId = parseOption(argv, '--token-id');
        const name = parseOption(argv, '--name');
        const permissionsRaw = parseOption(argv, '--permissions');
        const expiryDaysRaw = parseOption(argv, '--expiry-days');
        const permissions = permissionsRaw ? parsePermissions(permissionsRaw) : undefined;
        if (!userSlug || !tokenId) {
            throw new CliError('VALIDATION_ERROR', 'auth user-token-update requires --user and --token-id');
        }
        return service.userTokenUpdate({ userSlug, tokenId, name, permissions, expiryDays: parseExpiryDays(expiryDaysRaw) });
    }
    if (action === 'user-token-delete') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--user', '--token-id']);
        const userSlug = parseOption(argv, '--user');
        const tokenId = parseOption(argv, '--token-id');
        if (!userSlug || !tokenId) {
            throw new CliError('VALIDATION_ERROR', 'auth user-token-delete requires --user and --token-id');
        }
        return service.userTokenDelete({ userSlug, tokenId });
    }
    // --- Repo SSH key actions ---
    if (action === 'repo-ssh-list') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'auth repo-ssh-list requires --project and --repo');
        }
        return service.repoSshList({ projectKey, repoSlug });
    }
    if (action === 'repo-ssh-add') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--repo', '--key-text', '--label']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const keyText = parseOption(argv, '--key-text');
        const label = parseOption(argv, '--label');
        if (!projectKey || !repoSlug || !keyText) {
            throw new CliError('VALIDATION_ERROR', 'auth repo-ssh-add requires --project, --repo and --key-text');
        }
        return service.repoSshAdd({ projectKey, repoSlug, keyText, label });
    }
    if (action === 'repo-ssh-get') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--repo', '--key-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const keyId = parseOption(argv, '--key-id');
        if (!projectKey || !repoSlug || !keyId) {
            throw new CliError('VALIDATION_ERROR', 'auth repo-ssh-get requires --project, --repo and --key-id');
        }
        return service.repoSshGet({ projectKey, repoSlug, keyId });
    }
    if (action === 'repo-ssh-delete') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--repo', '--key-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const keyId = parseOption(argv, '--key-id');
        if (!projectKey || !repoSlug || !keyId) {
            throw new CliError('VALIDATION_ERROR', 'auth repo-ssh-delete requires --project, --repo and --key-id');
        }
        return service.repoSshDelete({ projectKey, repoSlug, keyId });
    }
    if (action === 'repo-ssh-permission') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--repo', '--key-id', '--permission']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const keyId = parseOption(argv, '--key-id');
        const permission = parseOption(argv, '--permission');
        if (!projectKey || !repoSlug || !keyId || !permission) {
            throw new CliError('VALIDATION_ERROR', 'auth repo-ssh-permission requires --project, --repo, --key-id and --permission');
        }
        return service.repoSshPermission({ projectKey, repoSlug, keyId, permission });
    }
    // --- Project SSH key actions ---
    if (action === 'project-ssh-list') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project']);
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'auth project-ssh-list requires --project');
        }
        return service.projectSshList({ projectKey });
    }
    if (action === 'project-ssh-add') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--key-text', '--label']);
        const projectKey = parseOption(argv, '--project');
        const keyText = parseOption(argv, '--key-text');
        const label = parseOption(argv, '--label');
        if (!projectKey || !keyText) {
            throw new CliError('VALIDATION_ERROR', 'auth project-ssh-add requires --project and --key-text');
        }
        return service.projectSshAdd({ projectKey, keyText, label });
    }
    if (action === 'project-ssh-get') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--key-id']);
        const projectKey = parseOption(argv, '--project');
        const keyId = parseOption(argv, '--key-id');
        if (!projectKey || !keyId) {
            throw new CliError('VALIDATION_ERROR', 'auth project-ssh-get requires --project and --key-id');
        }
        return service.projectSshGet({ projectKey, keyId });
    }
    if (action === 'project-ssh-delete') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--key-id']);
        const projectKey = parseOption(argv, '--project');
        const keyId = parseOption(argv, '--key-id');
        if (!projectKey || !keyId) {
            throw new CliError('VALIDATION_ERROR', 'auth project-ssh-delete requires --project and --key-id');
        }
        return service.projectSshDelete({ projectKey, keyId });
    }
    if (action === 'project-ssh-permission') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--project', '--key-id', '--permission']);
        const projectKey = parseOption(argv, '--project');
        const keyId = parseOption(argv, '--key-id');
        const permission = parseOption(argv, '--permission');
        if (!projectKey || !keyId || !permission) {
            throw new CliError('VALIDATION_ERROR', 'auth project-ssh-permission requires --project, --key-id and --permission');
        }
        return service.projectSshPermission({ projectKey, keyId, permission });
    }
    // --- Cross-key SSH actions ---
    if (action === 'ssh-revoke') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--key-id']);
        const keyId = parseOption(argv, '--key-id');
        if (!keyId) {
            throw new CliError('VALIDATION_ERROR', 'auth ssh-revoke requires --key-id');
        }
        return service.sshRevoke({ keyId });
    }
    if (action === 'ssh-projects') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--key-id']);
        const keyId = parseOption(argv, '--key-id');
        if (!keyId) {
            throw new CliError('VALIDATION_ERROR', 'auth ssh-projects requires --key-id');
        }
        return service.sshProjects({ keyId });
    }
    if (action === 'ssh-repos') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--key-id']);
        const keyId = parseOption(argv, '--key-id');
        if (!keyId) {
            throw new CliError('VALIDATION_ERROR', 'auth ssh-repos requires --key-id');
        }
        return service.sshRepos({ keyId });
    }
    // --- User personal SSH key actions ---
    if (action === 'user-ssh-list') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.userSshList();
    }
    if (action === 'user-ssh-add') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--key-text', '--label']);
        const keyText = parseOption(argv, '--key-text');
        const label = parseOption(argv, '--label');
        if (!keyText) {
            throw new CliError('VALIDATION_ERROR', 'auth user-ssh-add requires --key-text');
        }
        return service.userSshAdd({ keyText, label });
    }
    if (action === 'user-ssh-delete-all') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.userSshDeleteAll();
    }
    if (action === 'user-ssh-get') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--key-id']);
        const keyId = parseOption(argv, '--key-id');
        if (!keyId) {
            throw new CliError('VALIDATION_ERROR', 'auth user-ssh-get requires --key-id');
        }
        return service.userSshGet({ keyId });
    }
    if (action === 'user-ssh-delete') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--key-id']);
        const keyId = parseOption(argv, '--key-id');
        if (!keyId) {
            throw new CliError('VALIDATION_ERROR', 'auth user-ssh-delete requires --key-id');
        }
        return service.userSshDelete({ keyId });
    }
    // --- SSH settings ---
    if (action === 'ssh-settings') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.sshSettings();
    }
    // --- SSO/IdP actions ---
    if (action === 'idp-list') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.idpList();
    }
    if (action === 'idp-create') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.idpCreate({ data });
    }
    if (action === 'idp-get') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--id']);
        const id = parseOption(argv, '--id');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'auth idp-get requires --id');
        }
        return service.idpGet({ id });
    }
    if (action === 'idp-delete') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--id']);
        const id = parseOption(argv, '--id');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'auth idp-delete requires --id');
        }
        return service.idpDelete({ id });
    }
    if (action === 'idp-update') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--id', '--data']);
        const id = parseOption(argv, '--id');
        const data = requireJsonOption(argv, '--data', 'auth', action);
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'auth idp-update requires --id and --data');
        }
        return service.idpUpdate({ id, data });
    }
    if (action === 'jit-users') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.jitUsers();
    }
    if (action === 'login-options') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.loginOptions();
    }
    // --- SSO config actions ---
    if (action === 'sso-get') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.ssoGet();
    }
    if (action === 'sso-update') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.ssoUpdate({ data });
    }
    // --- Basic auth actions ---
    if (action === 'basicauth-get') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.basicauthGet();
    }
    if (action === 'basicauth-update') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.basicauthUpdate({ data });
    }
    // --- 2SV/TOTP actions ---
    if (action === 'tsv-authenticate') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvAuthenticate({ data });
    }
    if (action === 'tsv-captcha') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.tsvCaptcha();
    }
    if (action === 'tsv-recovery-code') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvRecoveryCode({ data });
    }
    if (action === 'tsv-totp-code') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvTotpCode({ data });
    }
    if (action === 'tsv-elevate-status') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.tsvElevateStatus();
    }
    if (action === 'tsv-elevate-password') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvElevatePassword({ data });
    }
    if (action === 'tsv-elevate-recovery') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvElevateRecovery({ data });
    }
    if (action === 'tsv-elevate-totp') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvElevateTotp({ data });
    }
    if (action === 'tsv-sso-status') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.tsvSsoStatus();
    }
    if (action === 'tsv-status') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.tsvStatus();
    }
    if (action === 'tsv-complete-enforced') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvCompleteEnforced({ data });
    }
    if (action === 'tsv-complete-update') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvCompleteUpdate({ data });
    }
    if (action === 'tsv-complete-voluntary') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvCompleteVoluntary({ data });
    }
    if (action === 'tsv-rotate-recovery') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvRotateRecovery({ data });
    }
    if (action === 'tsv-start-enforced') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvStartEnforced({ data });
    }
    if (action === 'tsv-start-update') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvStartUpdate({ data });
    }
    if (action === 'tsv-start-voluntary') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--data']);
        const data = requireJsonOption(argv, '--data', 'auth', action);
        return service.tsvStartVoluntary({ data });
    }
    if (action === 'tsv-unenroll') {
        assertNoUnsupportedOptions(argv, 'auth', action, []);
        return service.tsvUnenroll();
    }
    if (action === 'tsv-unenroll-user') {
        assertNoUnsupportedOptions(argv, 'auth', action, ['--user']);
        const userName = parseOption(argv, '--user');
        if (!userName) {
            throw new CliError('VALIDATION_ERROR', 'auth tsv-unenroll-user requires --user');
        }
        return service.tsvUnenrollUser({ userName });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported auth action: ${action}`);
}
