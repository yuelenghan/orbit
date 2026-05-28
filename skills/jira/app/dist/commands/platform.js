import { CliError } from '../lib/errors.js';
import { createPlatformService } from '../services/platform-service.js';
export const SUPPORTED_PLATFORM_ACTIONS = [
    'server-info',
    'app-properties-list',
    'app-properties-get',
    'license',
    'audit-list',
    'permissions',
    'my-permissions',
    'permission-schemes',
    'permission-scheme-get',
    'notification-schemes',
    'notification-scheme-get',
    'workflow-scheme-get',
    'priority-schemes',
    'webhook-list',
    'webhook-get',
    'webhook-create',
    'webhook-update',
    'webhook-delete',
    'screens',
    'screen-tabs',
    'screen-tab-create',
    'screen-tab-update',
    'screen-tab-delete',
    'screen-tab-fields',
    'screen-tab-add-field',
    'screen-tab-remove-field',
    'screen-available-fields',
    'workflow-properties',
    'workflow-property-set',
    'workflow-property-delete',
    'workflow-scheme-create',
    'workflow-scheme-update',
    'workflow-scheme-delete',
    'workflow-schemes',
    'workflow-scheme-create-draft',
    'workflow-scheme-draft-get',
    'workflow-scheme-draft-update',
    'workflow-scheme-draft-delete',
    'workflow-scheme-default-get',
    'workflow-scheme-default-set',
    'workflow-scheme-default-delete',
    'workflow-scheme-issuetype-get',
    'workflow-scheme-issuetype-set',
    'workflow-scheme-issuetype-delete',
    'workflow-scheme-workflow-get',
    'workflow-scheme-workflow-set',
    'workflow-scheme-workflow-delete',
    'permission-scheme-create',
    'permission-scheme-update',
    'permission-scheme-delete',
    'permission-scheme-grants',
    'permission-scheme-grant-add',
    'permission-scheme-grant-delete',
    'priority-scheme-get',
    'priority-scheme-create',
    'priority-scheme-update',
    'priority-scheme-delete',
    'app-property-set',
    'advanced-settings',
    'audit-create',
    'license-validate',
    'screen-add-to-default',
    'screen-tab-move-field',
    'screen-tab-move',
    'avatar-system',
    'avatar-temporary',
    'avatar-crop',
    'universal-avatar-list',
    'universal-avatar-create',
    'universal-avatar-delete',
    'project-avatars',
    'project-avatar-set',
    'project-avatar-delete',
    'user-avatar-set',
    'issue-type-avatar-set',
    'permission-scheme-attribute-get',
    'permission-scheme-attribute-set',
];
const PLATFORM_ACTION_SUMMARIES = {
    'server-info': 'Read Jira server info',
    'app-properties-list': 'List Jira application properties',
    'app-properties-get': 'Get a Jira application property by key',
    license: 'Read Jira application license information',
    'audit-list': 'List Jira audit records',
    permissions: 'List permissions present in Jira',
    'my-permissions': 'Read permissions for current user in optional context',
    'permission-schemes': 'List permission schemes',
    'permission-scheme-get': 'Read one permission scheme by id',
    'notification-schemes': 'List notification schemes',
    'notification-scheme-get': 'Read one notification scheme by id',
    'workflow-scheme-get': 'Read one workflow scheme by id',
    'priority-schemes': 'List priority schemes',
    'webhook-list': 'List all webhooks',
    'webhook-get': 'Get a webhook by id',
    'webhook-create': 'Create a new webhook',
    'webhook-update': 'Update an existing webhook',
    'webhook-delete': 'Delete a webhook',
    screens: 'List all screens',
    'screen-tabs': 'List tabs for a screen',
    'screen-tab-create': 'Create a tab on a screen',
    'screen-tab-update': 'Update a screen tab',
    'screen-tab-delete': 'Delete a screen tab',
    'screen-tab-fields': 'List fields on a screen tab',
    'screen-tab-add-field': 'Add a field to a screen tab',
    'screen-tab-remove-field': 'Remove a field from a screen tab',
    'screen-available-fields': 'List available fields for a screen',
    'workflow-properties': 'List properties of a workflow',
    'workflow-property-set': 'Set a workflow property',
    'workflow-property-delete': 'Delete a workflow property',
    'workflow-scheme-create': 'Create a workflow scheme',
    'workflow-scheme-update': 'Update a workflow scheme',
    'workflow-scheme-delete': 'Delete a workflow scheme',
    'workflow-schemes': 'List all workflow schemes',
    'workflow-scheme-create-draft': 'Create a draft for a workflow scheme',
    'workflow-scheme-draft-get': 'Get the draft of a workflow scheme',
    'workflow-scheme-draft-update': 'Update the draft of a workflow scheme',
    'workflow-scheme-draft-delete': 'Delete the draft of a workflow scheme',
    'workflow-scheme-default-get': 'Get the default workflow of a workflow scheme',
    'workflow-scheme-default-set': 'Set the default workflow of a workflow scheme',
    'workflow-scheme-default-delete': 'Delete the default workflow of a workflow scheme',
    'workflow-scheme-issuetype-get': 'Get the workflow for an issue type in a workflow scheme',
    'workflow-scheme-issuetype-set': 'Set the workflow for an issue type in a workflow scheme',
    'workflow-scheme-issuetype-delete': 'Delete the workflow for an issue type in a workflow scheme',
    'workflow-scheme-workflow-get': 'Get workflow mappings of a workflow scheme',
    'workflow-scheme-workflow-set': 'Set a workflow mapping in a workflow scheme',
    'workflow-scheme-workflow-delete': 'Delete a workflow mapping from a workflow scheme',
    'permission-scheme-create': 'Create a permission scheme',
    'permission-scheme-update': 'Update a permission scheme',
    'permission-scheme-delete': 'Delete a permission scheme',
    'permission-scheme-grants': 'List grants of a permission scheme',
    'permission-scheme-grant-add': 'Add a grant to a permission scheme',
    'permission-scheme-grant-delete': 'Delete a grant from a permission scheme',
    'priority-scheme-get': 'Get a priority scheme by id',
    'priority-scheme-create': 'Create a priority scheme',
    'priority-scheme-update': 'Update a priority scheme',
    'priority-scheme-delete': 'Delete a priority scheme',
    'app-property-set': 'Set an application property',
    'advanced-settings': 'List advanced application settings',
    'audit-create': 'Create an audit record',
    'license-validate': 'Validate a license string',
    'screen-add-to-default': 'Add a field to the default screen',
    'screen-tab-move-field': 'Move a field on a screen tab',
    'screen-tab-move': 'Move a screen tab to a new position',
    'avatar-system': 'List system avatars for a type',
    'avatar-temporary': 'Create a temporary avatar',
    'avatar-crop': 'Crop a temporary avatar',
    'universal-avatar-list': 'List avatars for an entity',
    'universal-avatar-create': 'Create an avatar for an entity',
    'universal-avatar-delete': 'Delete an avatar from an entity',
    'project-avatars': 'List avatars for a project',
    'project-avatar-set': 'Set the avatar for a project',
    'project-avatar-delete': 'Delete an avatar from a project',
    'user-avatar-set': 'Set the avatar for a user',
    'issue-type-avatar-set': 'Set the avatar for an issue type',
    'permission-scheme-attribute-get': 'Get an attribute of a permission scheme',
    'permission-scheme-attribute-set': 'Set an attribute on a permission scheme',
};
const PLATFORM_ACTION_HELP = {
    'server-info': [
        'jira platform server-info',
        '',
        'Usage:',
        '  jira platform server-info',
    ].join('\n'),
    'app-properties-list': [
        'jira platform app-properties-list',
        '',
        'Usage:',
        '  jira platform app-properties-list',
    ].join('\n'),
    'app-properties-get': [
        'jira platform app-properties-get',
        '',
        'Usage:',
        '  jira platform app-properties-get --key <KEY>',
        '',
        'Required options:',
        '  --key <KEY>',
    ].join('\n'),
    license: [
        'jira platform license',
        '',
        'Usage:',
        '  jira platform license',
    ].join('\n'),
    'audit-list': [
        'jira platform audit-list',
        '',
        'Usage:',
        '  jira platform audit-list',
    ].join('\n'),
    permissions: [
        'jira platform permissions',
        '',
        'Usage:',
        '  jira platform permissions',
    ].join('\n'),
    'my-permissions': [
        'jira platform my-permissions',
        '',
        'Usage:',
        '  jira platform my-permissions [--project-key <KEY>] [--issue-key <KEY>] [--project-id <ID>] [--issue-id <ID>]',
        '',
        'Optional options:',
        '  --project-key <KEY>',
        '  --issue-key <KEY>',
        '  --project-id <ID>',
        '  --issue-id <ID>',
    ].join('\n'),
    'permission-schemes': [
        'jira platform permission-schemes',
        '',
        'Usage:',
        '  jira platform permission-schemes',
    ].join('\n'),
    'permission-scheme-get': [
        'jira platform permission-scheme-get',
        '',
        'Usage:',
        '  jira platform permission-scheme-get --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'notification-schemes': [
        'jira platform notification-schemes',
        '',
        'Usage:',
        '  jira platform notification-schemes',
    ].join('\n'),
    'notification-scheme-get': [
        'jira platform notification-scheme-get',
        '',
        'Usage:',
        '  jira platform notification-scheme-get --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'workflow-scheme-get': [
        'jira platform workflow-scheme-get',
        '',
        'Usage:',
        '  jira platform workflow-scheme-get --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'priority-schemes': [
        'jira platform priority-schemes',
        '',
        'Usage:',
        '  jira platform priority-schemes',
    ].join('\n'),
    'webhook-list': [
        'jira platform webhook-list',
        '',
        'Usage:',
        '  jira platform webhook-list',
    ].join('\n'),
    'webhook-get': [
        'jira platform webhook-get',
        '',
        'Usage:',
        '  jira platform webhook-get --id <WEBHOOK_ID>',
        '',
        'Required options:',
        '  --id <WEBHOOK_ID>',
    ].join('\n'),
    'webhook-create': [
        'jira platform webhook-create',
        '',
        'Usage:',
        '  jira platform webhook-create --name <NAME> --url <URL> --events <EVENT1,EVENT2,...>',
        '',
        'Required options:',
        '  --name <NAME>',
        '  --url <URL>',
        '  --events <EVENT1,EVENT2,...>',
    ].join('\n'),
    'webhook-update': [
        'jira platform webhook-update',
        '',
        'Usage:',
        '  jira platform webhook-update --id <WEBHOOK_ID> [--name <NAME>] [--url <URL>] [--events <EVENT1,EVENT2,...>]',
        '',
        'Required options:',
        '  --id <WEBHOOK_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --url <URL>',
        '  --events <EVENT1,EVENT2,...>',
    ].join('\n'),
    'webhook-delete': [
        'jira platform webhook-delete',
        '',
        'Usage:',
        '  jira platform webhook-delete --id <WEBHOOK_ID>',
        '',
        'Required options:',
        '  --id <WEBHOOK_ID>',
    ].join('\n'),
    screens: [
        'jira platform screens',
        '',
        'Usage:',
        '  jira platform screens',
    ].join('\n'),
    'screen-tabs': [
        'jira platform screen-tabs',
        '',
        'Usage:',
        '  jira platform screen-tabs --id <SCREEN_ID>',
        '',
        'Required options:',
        '  --id <SCREEN_ID>',
    ].join('\n'),
    'screen-tab-create': [
        'jira platform screen-tab-create',
        '',
        'Usage:',
        '  jira platform screen-tab-create --id <SCREEN_ID> --name <NAME>',
        '',
        'Required options:',
        '  --id <SCREEN_ID>',
        '  --name <NAME>',
    ].join('\n'),
    'screen-tab-update': [
        'jira platform screen-tab-update',
        '',
        'Usage:',
        '  jira platform screen-tab-update --screen <SCREEN_ID> --tab <TAB_ID> --name <NAME>',
        '',
        'Required options:',
        '  --screen <SCREEN_ID>',
        '  --tab <TAB_ID>',
        '  --name <NAME>',
    ].join('\n'),
    'screen-tab-delete': [
        'jira platform screen-tab-delete',
        '',
        'Usage:',
        '  jira platform screen-tab-delete --screen <SCREEN_ID> --tab <TAB_ID>',
        '',
        'Required options:',
        '  --screen <SCREEN_ID>',
        '  --tab <TAB_ID>',
    ].join('\n'),
    'screen-tab-fields': [
        'jira platform screen-tab-fields',
        '',
        'Usage:',
        '  jira platform screen-tab-fields --screen <SCREEN_ID> --tab <TAB_ID>',
        '',
        'Required options:',
        '  --screen <SCREEN_ID>',
        '  --tab <TAB_ID>',
    ].join('\n'),
    'screen-tab-add-field': [
        'jira platform screen-tab-add-field',
        '',
        'Usage:',
        '  jira platform screen-tab-add-field --screen <SCREEN_ID> --tab <TAB_ID> --field <FIELD_ID>',
        '',
        'Required options:',
        '  --screen <SCREEN_ID>',
        '  --tab <TAB_ID>',
        '  --field <FIELD_ID>',
    ].join('\n'),
    'screen-tab-remove-field': [
        'jira platform screen-tab-remove-field',
        '',
        'Usage:',
        '  jira platform screen-tab-remove-field --screen <SCREEN_ID> --tab <TAB_ID> --field <FIELD_ID>',
        '',
        'Required options:',
        '  --screen <SCREEN_ID>',
        '  --tab <TAB_ID>',
        '  --field <FIELD_ID>',
    ].join('\n'),
    'screen-available-fields': [
        'jira platform screen-available-fields',
        '',
        'Usage:',
        '  jira platform screen-available-fields --id <SCREEN_ID>',
        '',
        'Required options:',
        '  --id <SCREEN_ID>',
    ].join('\n'),
    'workflow-properties': [
        'jira platform workflow-properties',
        '',
        'Usage:',
        '  jira platform workflow-properties --id <WORKFLOW_ID>',
        '',
        'Required options:',
        '  --id <WORKFLOW_ID>',
    ].join('\n'),
    'workflow-property-set': [
        'jira platform workflow-property-set',
        '',
        'Usage:',
        '  jira platform workflow-property-set --id <WORKFLOW_ID> --key <KEY> --value <VALUE>',
        '',
        'Required options:',
        '  --id <WORKFLOW_ID>',
        '  --key <KEY>',
        '  --value <VALUE>',
    ].join('\n'),
    'workflow-property-delete': [
        'jira platform workflow-property-delete',
        '',
        'Usage:',
        '  jira platform workflow-property-delete --id <WORKFLOW_ID> --key <KEY>',
        '',
        'Required options:',
        '  --id <WORKFLOW_ID>',
        '  --key <KEY>',
    ].join('\n'),
    'workflow-scheme-create': [
        'jira platform workflow-scheme-create',
        '',
        'Usage:',
        '  jira platform workflow-scheme-create --name <NAME> [--description <DESCRIPTION>]',
        '',
        'Required options:',
        '  --name <NAME>',
        '',
        'Optional options:',
        '  --description <DESCRIPTION>',
    ].join('\n'),
    'workflow-scheme-update': [
        'jira platform workflow-scheme-update',
        '',
        'Usage:',
        '  jira platform workflow-scheme-update --id <SCHEME_ID> [--name <NAME>] [--description <DESCRIPTION>]',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --description <DESCRIPTION>',
    ].join('\n'),
    'workflow-scheme-delete': [
        'jira platform workflow-scheme-delete',
        '',
        'Usage:',
        '  jira platform workflow-scheme-delete --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'workflow-schemes': [
        'jira platform workflow-schemes',
        '',
        'Usage:',
        '  jira platform workflow-schemes',
    ].join('\n'),
    'workflow-scheme-create-draft': [
        'jira platform workflow-scheme-create-draft',
        '',
        'Usage:',
        '  jira platform workflow-scheme-create-draft --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'workflow-scheme-draft-get': [
        'jira platform workflow-scheme-draft-get',
        '',
        'Usage:',
        '  jira platform workflow-scheme-draft-get --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'workflow-scheme-draft-update': [
        'jira platform workflow-scheme-draft-update',
        '',
        'Usage:',
        '  jira platform workflow-scheme-draft-update --id <SCHEME_ID> --payload-json <JSON>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'workflow-scheme-draft-delete': [
        'jira platform workflow-scheme-draft-delete',
        '',
        'Usage:',
        '  jira platform workflow-scheme-draft-delete --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'workflow-scheme-default-get': [
        'jira platform workflow-scheme-default-get',
        '',
        'Usage:',
        '  jira platform workflow-scheme-default-get --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'workflow-scheme-default-set': [
        'jira platform workflow-scheme-default-set',
        '',
        'Usage:',
        '  jira platform workflow-scheme-default-set --id <SCHEME_ID> --workflow <WORKFLOW>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --workflow <WORKFLOW>',
    ].join('\n'),
    'workflow-scheme-default-delete': [
        'jira platform workflow-scheme-default-delete',
        '',
        'Usage:',
        '  jira platform workflow-scheme-default-delete --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'workflow-scheme-issuetype-get': [
        'jira platform workflow-scheme-issuetype-get',
        '',
        'Usage:',
        '  jira platform workflow-scheme-issuetype-get --id <SCHEME_ID> --issue-type <ISSUE_TYPE>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --issue-type <ISSUE_TYPE>',
    ].join('\n'),
    'workflow-scheme-issuetype-set': [
        'jira platform workflow-scheme-issuetype-set',
        '',
        'Usage:',
        '  jira platform workflow-scheme-issuetype-set --id <SCHEME_ID> --issue-type <ISSUE_TYPE> --workflow <WORKFLOW>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --issue-type <ISSUE_TYPE>',
        '  --workflow <WORKFLOW>',
    ].join('\n'),
    'workflow-scheme-issuetype-delete': [
        'jira platform workflow-scheme-issuetype-delete',
        '',
        'Usage:',
        '  jira platform workflow-scheme-issuetype-delete --id <SCHEME_ID> --issue-type <ISSUE_TYPE>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --issue-type <ISSUE_TYPE>',
    ].join('\n'),
    'workflow-scheme-workflow-get': [
        'jira platform workflow-scheme-workflow-get',
        '',
        'Usage:',
        '  jira platform workflow-scheme-workflow-get --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'workflow-scheme-workflow-set': [
        'jira platform workflow-scheme-workflow-set',
        '',
        'Usage:',
        '  jira platform workflow-scheme-workflow-set --id <SCHEME_ID> --payload-json <JSON>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'workflow-scheme-workflow-delete': [
        'jira platform workflow-scheme-workflow-delete',
        '',
        'Usage:',
        '  jira platform workflow-scheme-workflow-delete --id <SCHEME_ID> --workflow <WORKFLOW>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --workflow <WORKFLOW>',
    ].join('\n'),
    'permission-scheme-create': [
        'jira platform permission-scheme-create',
        '',
        'Usage:',
        '  jira platform permission-scheme-create --name <NAME> [--description <DESCRIPTION>]',
        '',
        'Required options:',
        '  --name <NAME>',
        '',
        'Optional options:',
        '  --description <DESCRIPTION>',
    ].join('\n'),
    'permission-scheme-update': [
        'jira platform permission-scheme-update',
        '',
        'Usage:',
        '  jira platform permission-scheme-update --id <SCHEME_ID> [--name <NAME>] [--description <DESCRIPTION>]',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --description <DESCRIPTION>',
    ].join('\n'),
    'permission-scheme-delete': [
        'jira platform permission-scheme-delete',
        '',
        'Usage:',
        '  jira platform permission-scheme-delete --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'permission-scheme-grants': [
        'jira platform permission-scheme-grants',
        '',
        'Usage:',
        '  jira platform permission-scheme-grants --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'permission-scheme-grant-add': [
        'jira platform permission-scheme-grant-add',
        '',
        'Usage:',
        '  jira platform permission-scheme-grant-add --id <SCHEME_ID> --payload-json <JSON>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'permission-scheme-grant-delete': [
        'jira platform permission-scheme-grant-delete',
        '',
        'Usage:',
        '  jira platform permission-scheme-grant-delete --scheme <SCHEME_ID> --grant <GRANT_ID>',
        '',
        'Required options:',
        '  --scheme <SCHEME_ID>',
        '  --grant <GRANT_ID>',
    ].join('\n'),
    'priority-scheme-get': [
        'jira platform priority-scheme-get',
        '',
        'Usage:',
        '  jira platform priority-scheme-get --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'priority-scheme-create': [
        'jira platform priority-scheme-create',
        '',
        'Usage:',
        '  jira platform priority-scheme-create --name <NAME> [--description <DESCRIPTION>]',
        '',
        'Required options:',
        '  --name <NAME>',
        '',
        'Optional options:',
        '  --description <DESCRIPTION>',
    ].join('\n'),
    'priority-scheme-update': [
        'jira platform priority-scheme-update',
        '',
        'Usage:',
        '  jira platform priority-scheme-update --id <SCHEME_ID> [--name <NAME>] [--description <DESCRIPTION>]',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --description <DESCRIPTION>',
    ].join('\n'),
    'priority-scheme-delete': [
        'jira platform priority-scheme-delete',
        '',
        'Usage:',
        '  jira platform priority-scheme-delete --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'app-property-set': [
        'jira platform app-property-set',
        '',
        'Usage:',
        '  jira platform app-property-set --key <KEY> --value <VALUE>',
        '',
        'Required options:',
        '  --key <KEY>',
        '  --value <VALUE>',
    ].join('\n'),
    'advanced-settings': [
        'jira platform advanced-settings',
        '',
        'Usage:',
        '  jira platform advanced-settings',
    ].join('\n'),
    'audit-create': [
        'jira platform audit-create',
        '',
        'Usage:',
        '  jira platform audit-create --summary <SUMMARY> [--category <CATEGORY>]',
        '',
        'Required options:',
        '  --summary <SUMMARY>',
        '',
        'Optional options:',
        '  --category <CATEGORY>',
    ].join('\n'),
    'license-validate': [
        'jira platform license-validate',
        '',
        'Usage:',
        '  jira platform license-validate --license <LICENSE>',
        '',
        'Required options:',
        '  --license <LICENSE>',
    ].join('\n'),
    'screen-add-to-default': [
        'jira platform screen-add-to-default',
        '',
        'Usage:',
        '  jira platform screen-add-to-default --field <FIELD_ID>',
        '',
        'Required options:',
        '  --field <FIELD_ID>',
    ].join('\n'),
    'screen-tab-move-field': [
        'jira platform screen-tab-move-field',
        '',
        'Usage:',
        '  jira platform screen-tab-move-field --screen <SCREEN_ID> --tab <TAB_ID> --field <FIELD_ID> --position <POSITION>',
        '',
        'Required options:',
        '  --screen <SCREEN_ID>',
        '  --tab <TAB_ID>',
        '  --field <FIELD_ID>',
        '  --position <POSITION>',
    ].join('\n'),
    'screen-tab-move': [
        'jira platform screen-tab-move',
        '',
        'Usage:',
        '  jira platform screen-tab-move --screen <SCREEN_ID> --tab <TAB_ID> --position <POSITION>',
        '',
        'Required options:',
        '  --screen <SCREEN_ID>',
        '  --tab <TAB_ID>',
        '  --position <POSITION>',
    ].join('\n'),
    'avatar-system': [
        'jira platform avatar-system',
        '',
        'Usage:',
        '  jira platform avatar-system --type <TYPE>',
        '',
        'Required options:',
        '  --type <TYPE>',
    ].join('\n'),
    'avatar-temporary': [
        'jira platform avatar-temporary',
        '',
        'Usage:',
        '  jira platform avatar-temporary --type <TYPE> --payload-json <JSON>',
        '',
        'Required options:',
        '  --type <TYPE>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'avatar-crop': [
        'jira platform avatar-crop',
        '',
        'Usage:',
        '  jira platform avatar-crop --type <TYPE> --payload-json <JSON>',
        '',
        'Required options:',
        '  --type <TYPE>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'universal-avatar-list': [
        'jira platform universal-avatar-list',
        '',
        'Usage:',
        '  jira platform universal-avatar-list --type <TYPE> --owner <OWNER_ID>',
        '',
        'Required options:',
        '  --type <TYPE>',
        '  --owner <OWNER_ID>',
    ].join('\n'),
    'universal-avatar-create': [
        'jira platform universal-avatar-create',
        '',
        'Usage:',
        '  jira platform universal-avatar-create --type <TYPE> --owner <OWNER_ID> --payload-json <JSON>',
        '',
        'Required options:',
        '  --type <TYPE>',
        '  --owner <OWNER_ID>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'universal-avatar-delete': [
        'jira platform universal-avatar-delete',
        '',
        'Usage:',
        '  jira platform universal-avatar-delete --type <TYPE> --owner <OWNER_ID> --avatar <AVATAR_ID>',
        '',
        'Required options:',
        '  --type <TYPE>',
        '  --owner <OWNER_ID>',
        '  --avatar <AVATAR_ID>',
    ].join('\n'),
    'project-avatars': [
        'jira platform project-avatars',
        '',
        'Usage:',
        '  jira platform project-avatars --project <PROJECT_KEY>',
        '',
        'Required options:',
        '  --project <PROJECT_KEY>',
    ].join('\n'),
    'project-avatar-set': [
        'jira platform project-avatar-set',
        '',
        'Usage:',
        '  jira platform project-avatar-set --project <PROJECT_KEY> --id <AVATAR_ID>',
        '',
        'Required options:',
        '  --project <PROJECT_KEY>',
        '  --id <AVATAR_ID>',
    ].join('\n'),
    'project-avatar-delete': [
        'jira platform project-avatar-delete',
        '',
        'Usage:',
        '  jira platform project-avatar-delete --project <PROJECT_KEY> --id <AVATAR_ID>',
        '',
        'Required options:',
        '  --project <PROJECT_KEY>',
        '  --id <AVATAR_ID>',
    ].join('\n'),
    'user-avatar-set': [
        'jira platform user-avatar-set',
        '',
        'Usage:',
        '  jira platform user-avatar-set --username <USERNAME> --payload-json <JSON>',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'issue-type-avatar-set': [
        'jira platform issue-type-avatar-set',
        '',
        'Usage:',
        '  jira platform issue-type-avatar-set --id <ISSUE_TYPE_ID> --payload-json <JSON>',
        '',
        'Required options:',
        '  --id <ISSUE_TYPE_ID>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'permission-scheme-attribute-get': [
        'jira platform permission-scheme-attribute-get',
        '',
        'Usage:',
        '  jira platform permission-scheme-attribute-get --id <SCHEME_ID> --key <ATTRIBUTE_KEY>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --key <ATTRIBUTE_KEY>',
    ].join('\n'),
    'permission-scheme-attribute-set': [
        'jira platform permission-scheme-attribute-set',
        '',
        'Usage:',
        '  jira platform permission-scheme-attribute-set --id <SCHEME_ID> --key <ATTRIBUTE_KEY> --value <VALUE>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --key <ATTRIBUTE_KEY>',
        '  --value <VALUE>',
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
        throw new CliError('VALIDATION_ERROR', `platform ${context} requires a value for ${name}`);
    }
}
function assertNoUnsupportedOptions(argv, action, allowedOptions) {
    const allowedSet = new Set(allowedOptions);
    const unsupportedOptions = argv.slice(1).filter((token) => token.startsWith('--') && !allowedSet.has(token));
    if (unsupportedOptions.length > 0) {
        const formatted = unsupportedOptions.join(', ');
        throw new CliError('VALIDATION_ERROR', `platform ${action} received unsupported option(s): ${formatted}`);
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
        throw new CliError('VALIDATION_ERROR', `platform ${action} received stray argument(s): ${strayArgs.join(', ')}`);
    }
}
export function getPlatformHelp(action) {
    if (!action) {
        return [
            'jira platform',
            '',
            'Usage:',
            '  jira platform <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_PLATFORM_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(20)} ${PLATFORM_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return PLATFORM_ACTION_HELP[action];
}
export async function runPlatformCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'platform command requires an action');
    }
    const service = createPlatformService(client);
    if (action === 'server-info') {
        assertNoUnsupportedOptions(argv, 'server-info', []);
        assertNoStrayArgs(argv, 'server-info', []);
        return service.serverInfo();
    }
    if (action === 'app-properties-list') {
        assertNoUnsupportedOptions(argv, 'app-properties-list', []);
        assertNoStrayArgs(argv, 'app-properties-list', []);
        return service.applicationPropertiesList();
    }
    if (action === 'app-properties-get') {
        assertNoUnsupportedOptions(argv, 'app-properties-get', ['--key']);
        assertNoStrayArgs(argv, 'app-properties-get', ['--key']);
        assertOptionValueProvided(argv, '--key', 'app-properties-get');
        const key = parseOption(argv, '--key')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'platform app-properties-get requires --key <KEY>');
        }
        return service.applicationPropertiesGet(key);
    }
    if (action === 'license') {
        assertNoUnsupportedOptions(argv, 'license', []);
        assertNoStrayArgs(argv, 'license', []);
        return service.license();
    }
    if (action === 'audit-list') {
        assertNoUnsupportedOptions(argv, 'audit-list', []);
        assertNoStrayArgs(argv, 'audit-list', []);
        return service.auditRecords();
    }
    if (action === 'permissions') {
        assertNoUnsupportedOptions(argv, 'permissions', []);
        assertNoStrayArgs(argv, 'permissions', []);
        return service.permissions();
    }
    if (action === 'my-permissions') {
        assertNoUnsupportedOptions(argv, 'my-permissions', ['--project-key', '--issue-key', '--project-id', '--issue-id']);
        assertNoStrayArgs(argv, 'my-permissions', ['--project-key', '--issue-key', '--project-id', '--issue-id']);
        assertOptionValueProvided(argv, '--project-key', 'my-permissions');
        assertOptionValueProvided(argv, '--issue-key', 'my-permissions');
        assertOptionValueProvided(argv, '--project-id', 'my-permissions');
        assertOptionValueProvided(argv, '--issue-id', 'my-permissions');
        const projectKey = parseOption(argv, '--project-key')?.trim();
        const issueKey = parseOption(argv, '--issue-key')?.trim();
        const projectId = parseOption(argv, '--project-id')?.trim();
        const issueId = parseOption(argv, '--issue-id')?.trim();
        return service.myPermissions({
            ...(projectKey ? { projectKey } : {}),
            ...(issueKey ? { issueKey } : {}),
            ...(projectId ? { projectId } : {}),
            ...(issueId ? { issueId } : {}),
        });
    }
    if (action === 'permission-schemes') {
        assertNoUnsupportedOptions(argv, 'permission-schemes', []);
        assertNoStrayArgs(argv, 'permission-schemes', []);
        return service.permissionSchemes();
    }
    if (action === 'permission-scheme-get') {
        assertNoUnsupportedOptions(argv, 'permission-scheme-get', ['--id']);
        assertNoStrayArgs(argv, 'permission-scheme-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'permission-scheme-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-get requires --id <SCHEME_ID>');
        }
        return service.permissionSchemeGet(id);
    }
    if (action === 'notification-schemes') {
        assertNoUnsupportedOptions(argv, 'notification-schemes', []);
        assertNoStrayArgs(argv, 'notification-schemes', []);
        return service.notificationSchemes();
    }
    if (action === 'notification-scheme-get') {
        assertNoUnsupportedOptions(argv, 'notification-scheme-get', ['--id']);
        assertNoStrayArgs(argv, 'notification-scheme-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'notification-scheme-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform notification-scheme-get requires --id <SCHEME_ID>');
        }
        return service.notificationSchemeGet(id);
    }
    if (action === 'workflow-scheme-get') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-get', ['--id']);
        assertNoStrayArgs(argv, 'workflow-scheme-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-get requires --id <SCHEME_ID>');
        }
        return service.workflowSchemeGet(id);
    }
    if (action === 'priority-schemes') {
        assertNoUnsupportedOptions(argv, 'priority-schemes', []);
        assertNoStrayArgs(argv, 'priority-schemes', []);
        return service.prioritySchemes();
    }
    if (action === 'webhook-list') {
        assertNoUnsupportedOptions(argv, 'webhook-list', []);
        assertNoStrayArgs(argv, 'webhook-list', []);
        return service.webhookList();
    }
    if (action === 'webhook-get') {
        assertNoUnsupportedOptions(argv, 'webhook-get', ['--id']);
        assertNoStrayArgs(argv, 'webhook-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'webhook-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform webhook-get requires --id <WEBHOOK_ID>');
        }
        return service.webhookGet(id);
    }
    if (action === 'webhook-create') {
        assertNoUnsupportedOptions(argv, 'webhook-create', ['--name', '--url', '--events']);
        assertNoStrayArgs(argv, 'webhook-create', ['--name', '--url', '--events']);
        assertOptionValueProvided(argv, '--name', 'webhook-create');
        assertOptionValueProvided(argv, '--url', 'webhook-create');
        assertOptionValueProvided(argv, '--events', 'webhook-create');
        const name = parseOption(argv, '--name')?.trim();
        const url = parseOption(argv, '--url')?.trim();
        const eventsRaw = parseOption(argv, '--events')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'platform webhook-create requires --name <NAME>');
        }
        if (!url) {
            throw new CliError('VALIDATION_ERROR', 'platform webhook-create requires --url <URL>');
        }
        if (!eventsRaw) {
            throw new CliError('VALIDATION_ERROR', 'platform webhook-create requires --events <EVENT1,EVENT2,...>');
        }
        const events = eventsRaw.split(',').map((e) => e.trim()).filter(Boolean);
        if (events.length === 0) {
            throw new CliError('VALIDATION_ERROR', 'platform webhook-create requires at least one event in --events');
        }
        return service.webhookCreate({ name, url, events });
    }
    if (action === 'webhook-update') {
        assertNoUnsupportedOptions(argv, 'webhook-update', ['--id', '--name', '--url', '--events']);
        assertNoStrayArgs(argv, 'webhook-update', ['--id', '--name', '--url', '--events']);
        assertOptionValueProvided(argv, '--id', 'webhook-update');
        assertOptionValueProvided(argv, '--name', 'webhook-update');
        assertOptionValueProvided(argv, '--url', 'webhook-update');
        assertOptionValueProvided(argv, '--events', 'webhook-update');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform webhook-update requires --id <WEBHOOK_ID>');
        }
        const name = parseOption(argv, '--name')?.trim();
        const url = parseOption(argv, '--url')?.trim();
        const eventsRaw = parseOption(argv, '--events')?.trim();
        const events = eventsRaw ? eventsRaw.split(',').map((e) => e.trim()).filter(Boolean) : undefined;
        if (eventsRaw !== undefined && (!events || events.length === 0)) {
            throw new CliError('VALIDATION_ERROR', 'platform webhook-update requires at least one event in --events');
        }
        const payload = {
            ...(name ? { name } : {}),
            ...(url ? { url } : {}),
            ...(events ? { events } : {}),
        };
        if (Object.keys(payload).length === 0) {
            throw new CliError('VALIDATION_ERROR', 'platform webhook-update requires at least one updatable field: --name, --url, or --events');
        }
        return service.webhookUpdate(id, payload);
    }
    if (action === 'webhook-delete') {
        assertNoUnsupportedOptions(argv, 'webhook-delete', ['--id']);
        assertNoStrayArgs(argv, 'webhook-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'webhook-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform webhook-delete requires --id <WEBHOOK_ID>');
        }
        return service.webhookDelete(id);
    }
    if (action === 'screens') {
        assertNoUnsupportedOptions(argv, 'screens', []);
        assertNoStrayArgs(argv, 'screens', []);
        return service.screens();
    }
    if (action === 'screen-tabs') {
        assertNoUnsupportedOptions(argv, 'screen-tabs', ['--id']);
        assertNoStrayArgs(argv, 'screen-tabs', ['--id']);
        assertOptionValueProvided(argv, '--id', 'screen-tabs');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tabs requires --id <SCREEN_ID>');
        }
        return service.screenTabs(id);
    }
    if (action === 'screen-tab-create') {
        assertNoUnsupportedOptions(argv, 'screen-tab-create', ['--id', '--name']);
        assertNoStrayArgs(argv, 'screen-tab-create', ['--id', '--name']);
        assertOptionValueProvided(argv, '--id', 'screen-tab-create');
        assertOptionValueProvided(argv, '--name', 'screen-tab-create');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-create requires --id <SCREEN_ID>');
        }
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-create requires --name <NAME>');
        }
        return service.screenTabCreate(id, name);
    }
    if (action === 'screen-tab-update') {
        assertNoUnsupportedOptions(argv, 'screen-tab-update', ['--screen', '--tab', '--name']);
        assertNoStrayArgs(argv, 'screen-tab-update', ['--screen', '--tab', '--name']);
        assertOptionValueProvided(argv, '--screen', 'screen-tab-update');
        assertOptionValueProvided(argv, '--tab', 'screen-tab-update');
        assertOptionValueProvided(argv, '--name', 'screen-tab-update');
        const screen = parseOption(argv, '--screen')?.trim();
        const tab = parseOption(argv, '--tab')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        if (!screen) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-update requires --screen <SCREEN_ID>');
        }
        if (!tab) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-update requires --tab <TAB_ID>');
        }
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-update requires --name <NAME>');
        }
        return service.screenTabUpdate(screen, tab, name);
    }
    if (action === 'screen-tab-delete') {
        assertNoUnsupportedOptions(argv, 'screen-tab-delete', ['--screen', '--tab']);
        assertNoStrayArgs(argv, 'screen-tab-delete', ['--screen', '--tab']);
        assertOptionValueProvided(argv, '--screen', 'screen-tab-delete');
        assertOptionValueProvided(argv, '--tab', 'screen-tab-delete');
        const screen = parseOption(argv, '--screen')?.trim();
        const tab = parseOption(argv, '--tab')?.trim();
        if (!screen) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-delete requires --screen <SCREEN_ID>');
        }
        if (!tab) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-delete requires --tab <TAB_ID>');
        }
        return service.screenTabDelete(screen, tab);
    }
    if (action === 'screen-tab-fields') {
        assertNoUnsupportedOptions(argv, 'screen-tab-fields', ['--screen', '--tab']);
        assertNoStrayArgs(argv, 'screen-tab-fields', ['--screen', '--tab']);
        assertOptionValueProvided(argv, '--screen', 'screen-tab-fields');
        assertOptionValueProvided(argv, '--tab', 'screen-tab-fields');
        const screen = parseOption(argv, '--screen')?.trim();
        const tab = parseOption(argv, '--tab')?.trim();
        if (!screen) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-fields requires --screen <SCREEN_ID>');
        }
        if (!tab) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-fields requires --tab <TAB_ID>');
        }
        return service.screenTabFields(screen, tab);
    }
    if (action === 'screen-tab-add-field') {
        assertNoUnsupportedOptions(argv, 'screen-tab-add-field', ['--screen', '--tab', '--field']);
        assertNoStrayArgs(argv, 'screen-tab-add-field', ['--screen', '--tab', '--field']);
        assertOptionValueProvided(argv, '--screen', 'screen-tab-add-field');
        assertOptionValueProvided(argv, '--tab', 'screen-tab-add-field');
        assertOptionValueProvided(argv, '--field', 'screen-tab-add-field');
        const screen = parseOption(argv, '--screen')?.trim();
        const tab = parseOption(argv, '--tab')?.trim();
        const field = parseOption(argv, '--field')?.trim();
        if (!screen) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-add-field requires --screen <SCREEN_ID>');
        }
        if (!tab) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-add-field requires --tab <TAB_ID>');
        }
        if (!field) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-add-field requires --field <FIELD_ID>');
        }
        return service.screenTabAddField(screen, tab, field);
    }
    if (action === 'screen-tab-remove-field') {
        assertNoUnsupportedOptions(argv, 'screen-tab-remove-field', ['--screen', '--tab', '--field']);
        assertNoStrayArgs(argv, 'screen-tab-remove-field', ['--screen', '--tab', '--field']);
        assertOptionValueProvided(argv, '--screen', 'screen-tab-remove-field');
        assertOptionValueProvided(argv, '--tab', 'screen-tab-remove-field');
        assertOptionValueProvided(argv, '--field', 'screen-tab-remove-field');
        const screen = parseOption(argv, '--screen')?.trim();
        const tab = parseOption(argv, '--tab')?.trim();
        const field = parseOption(argv, '--field')?.trim();
        if (!screen) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-remove-field requires --screen <SCREEN_ID>');
        }
        if (!tab) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-remove-field requires --tab <TAB_ID>');
        }
        if (!field) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-remove-field requires --field <FIELD_ID>');
        }
        return service.screenTabRemoveField(screen, tab, field);
    }
    if (action === 'screen-available-fields') {
        assertNoUnsupportedOptions(argv, 'screen-available-fields', ['--id']);
        assertNoStrayArgs(argv, 'screen-available-fields', ['--id']);
        assertOptionValueProvided(argv, '--id', 'screen-available-fields');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-available-fields requires --id <SCREEN_ID>');
        }
        return service.screenAvailableFields(id);
    }
    if (action === 'workflow-properties') {
        assertNoUnsupportedOptions(argv, 'workflow-properties', ['--id']);
        assertNoStrayArgs(argv, 'workflow-properties', ['--id']);
        assertOptionValueProvided(argv, '--id', 'workflow-properties');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-properties requires --id <WORKFLOW_ID>');
        }
        return service.workflowProperties(id);
    }
    if (action === 'workflow-property-set') {
        assertNoUnsupportedOptions(argv, 'workflow-property-set', ['--id', '--key', '--value']);
        assertNoStrayArgs(argv, 'workflow-property-set', ['--id', '--key', '--value']);
        assertOptionValueProvided(argv, '--id', 'workflow-property-set');
        assertOptionValueProvided(argv, '--key', 'workflow-property-set');
        assertOptionValueProvided(argv, '--value', 'workflow-property-set');
        const id = parseOption(argv, '--id')?.trim();
        const key = parseOption(argv, '--key')?.trim();
        const value = parseOption(argv, '--value')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-property-set requires --id <WORKFLOW_ID>');
        }
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-property-set requires --key <KEY>');
        }
        if (!value) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-property-set requires --value <VALUE>');
        }
        return service.workflowPropertySet(id, key, value);
    }
    if (action === 'workflow-property-delete') {
        assertNoUnsupportedOptions(argv, 'workflow-property-delete', ['--id', '--key']);
        assertNoStrayArgs(argv, 'workflow-property-delete', ['--id', '--key']);
        assertOptionValueProvided(argv, '--id', 'workflow-property-delete');
        assertOptionValueProvided(argv, '--key', 'workflow-property-delete');
        const id = parseOption(argv, '--id')?.trim();
        const key = parseOption(argv, '--key')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-property-delete requires --id <WORKFLOW_ID>');
        }
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-property-delete requires --key <KEY>');
        }
        return service.workflowPropertyDelete(id, key);
    }
    if (action === 'workflow-scheme-create') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-create', ['--name', '--description']);
        assertNoStrayArgs(argv, 'workflow-scheme-create', ['--name', '--description']);
        assertOptionValueProvided(argv, '--name', 'workflow-scheme-create');
        assertOptionValueProvided(argv, '--description', 'workflow-scheme-create');
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-create requires --name <NAME>');
        }
        return service.workflowSchemeCreate({ name, ...(description ? { description } : {}) });
    }
    if (action === 'workflow-scheme-update') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-update', ['--id', '--name', '--description']);
        assertNoStrayArgs(argv, 'workflow-scheme-update', ['--id', '--name', '--description']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-update');
        assertOptionValueProvided(argv, '--name', 'workflow-scheme-update');
        assertOptionValueProvided(argv, '--description', 'workflow-scheme-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-update requires --id <SCHEME_ID>');
        }
        return service.workflowSchemeUpdate(id, {
            ...(name ? { name } : {}),
            ...(description ? { description } : {}),
        });
    }
    if (action === 'workflow-scheme-delete') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-delete', ['--id']);
        assertNoStrayArgs(argv, 'workflow-scheme-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-delete requires --id <SCHEME_ID>');
        }
        return service.workflowSchemeDelete(id);
    }
    if (action === 'workflow-schemes') {
        assertNoUnsupportedOptions(argv, 'workflow-schemes', []);
        assertNoStrayArgs(argv, 'workflow-schemes', []);
        return service.workflowSchemes();
    }
    if (action === 'workflow-scheme-create-draft') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-create-draft', ['--id']);
        assertNoStrayArgs(argv, 'workflow-scheme-create-draft', ['--id']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-create-draft');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-create-draft requires --id <SCHEME_ID>');
        }
        return service.workflowSchemeCreateDraft(id);
    }
    if (action === 'workflow-scheme-draft-get') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-draft-get', ['--id']);
        assertNoStrayArgs(argv, 'workflow-scheme-draft-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-draft-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-draft-get requires --id <SCHEME_ID>');
        }
        return service.workflowSchemeDraftGet(id);
    }
    if (action === 'workflow-scheme-draft-update') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-draft-update', ['--id', '--payload-json']);
        assertNoStrayArgs(argv, 'workflow-scheme-draft-update', ['--id', '--payload-json']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-draft-update');
        assertOptionValueProvided(argv, '--payload-json', 'workflow-scheme-draft-update');
        const id = parseOption(argv, '--id')?.trim();
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-draft-update requires --id <SCHEME_ID>');
        }
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-draft-update requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-draft-update --payload-json must be valid JSON');
        }
        return service.workflowSchemeDraftUpdate(id, payload);
    }
    if (action === 'workflow-scheme-draft-delete') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-draft-delete', ['--id']);
        assertNoStrayArgs(argv, 'workflow-scheme-draft-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-draft-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-draft-delete requires --id <SCHEME_ID>');
        }
        return service.workflowSchemeDraftDelete(id);
    }
    if (action === 'workflow-scheme-default-get') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-default-get', ['--id']);
        assertNoStrayArgs(argv, 'workflow-scheme-default-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-default-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-default-get requires --id <SCHEME_ID>');
        }
        return service.workflowSchemeDefaultGet(id);
    }
    if (action === 'workflow-scheme-default-set') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-default-set', ['--id', '--workflow']);
        assertNoStrayArgs(argv, 'workflow-scheme-default-set', ['--id', '--workflow']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-default-set');
        assertOptionValueProvided(argv, '--workflow', 'workflow-scheme-default-set');
        const id = parseOption(argv, '--id')?.trim();
        const workflow = parseOption(argv, '--workflow')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-default-set requires --id <SCHEME_ID>');
        }
        if (!workflow) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-default-set requires --workflow <WORKFLOW>');
        }
        return service.workflowSchemeDefaultSet(id, workflow);
    }
    if (action === 'workflow-scheme-default-delete') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-default-delete', ['--id']);
        assertNoStrayArgs(argv, 'workflow-scheme-default-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-default-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-default-delete requires --id <SCHEME_ID>');
        }
        return service.workflowSchemeDefaultDelete(id);
    }
    if (action === 'workflow-scheme-issuetype-get') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-issuetype-get', ['--id', '--issue-type']);
        assertNoStrayArgs(argv, 'workflow-scheme-issuetype-get', ['--id', '--issue-type']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-issuetype-get');
        assertOptionValueProvided(argv, '--issue-type', 'workflow-scheme-issuetype-get');
        const id = parseOption(argv, '--id')?.trim();
        const issueType = parseOption(argv, '--issue-type')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-issuetype-get requires --id <SCHEME_ID>');
        }
        if (!issueType) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-issuetype-get requires --issue-type <ISSUE_TYPE>');
        }
        return service.workflowSchemeIssuetypeGet(id, issueType);
    }
    if (action === 'workflow-scheme-issuetype-set') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-issuetype-set', ['--id', '--issue-type', '--workflow']);
        assertNoStrayArgs(argv, 'workflow-scheme-issuetype-set', ['--id', '--issue-type', '--workflow']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-issuetype-set');
        assertOptionValueProvided(argv, '--issue-type', 'workflow-scheme-issuetype-set');
        assertOptionValueProvided(argv, '--workflow', 'workflow-scheme-issuetype-set');
        const id = parseOption(argv, '--id')?.trim();
        const issueType = parseOption(argv, '--issue-type')?.trim();
        const workflow = parseOption(argv, '--workflow')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-issuetype-set requires --id <SCHEME_ID>');
        }
        if (!issueType) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-issuetype-set requires --issue-type <ISSUE_TYPE>');
        }
        if (!workflow) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-issuetype-set requires --workflow <WORKFLOW>');
        }
        return service.workflowSchemeIssuetypeSet(id, issueType, workflow);
    }
    if (action === 'workflow-scheme-issuetype-delete') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-issuetype-delete', ['--id', '--issue-type']);
        assertNoStrayArgs(argv, 'workflow-scheme-issuetype-delete', ['--id', '--issue-type']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-issuetype-delete');
        assertOptionValueProvided(argv, '--issue-type', 'workflow-scheme-issuetype-delete');
        const id = parseOption(argv, '--id')?.trim();
        const issueType = parseOption(argv, '--issue-type')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-issuetype-delete requires --id <SCHEME_ID>');
        }
        if (!issueType) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-issuetype-delete requires --issue-type <ISSUE_TYPE>');
        }
        return service.workflowSchemeIssuetypeDelete(id, issueType);
    }
    if (action === 'workflow-scheme-workflow-get') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-workflow-get', ['--id']);
        assertNoStrayArgs(argv, 'workflow-scheme-workflow-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-workflow-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-workflow-get requires --id <SCHEME_ID>');
        }
        return service.workflowSchemeWorkflowGet(id);
    }
    if (action === 'workflow-scheme-workflow-set') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-workflow-set', ['--id', '--payload-json']);
        assertNoStrayArgs(argv, 'workflow-scheme-workflow-set', ['--id', '--payload-json']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-workflow-set');
        assertOptionValueProvided(argv, '--payload-json', 'workflow-scheme-workflow-set');
        const id = parseOption(argv, '--id')?.trim();
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-workflow-set requires --id <SCHEME_ID>');
        }
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-workflow-set requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-workflow-set --payload-json must be valid JSON');
        }
        return service.workflowSchemeWorkflowSet(id, payload);
    }
    if (action === 'workflow-scheme-workflow-delete') {
        assertNoUnsupportedOptions(argv, 'workflow-scheme-workflow-delete', ['--id', '--workflow']);
        assertNoStrayArgs(argv, 'workflow-scheme-workflow-delete', ['--id', '--workflow']);
        assertOptionValueProvided(argv, '--id', 'workflow-scheme-workflow-delete');
        assertOptionValueProvided(argv, '--workflow', 'workflow-scheme-workflow-delete');
        const id = parseOption(argv, '--id')?.trim();
        const workflow = parseOption(argv, '--workflow')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-workflow-delete requires --id <SCHEME_ID>');
        }
        if (!workflow) {
            throw new CliError('VALIDATION_ERROR', 'platform workflow-scheme-workflow-delete requires --workflow <WORKFLOW>');
        }
        return service.workflowSchemeWorkflowDelete(id, workflow);
    }
    if (action === 'permission-scheme-create') {
        assertNoUnsupportedOptions(argv, 'permission-scheme-create', ['--name', '--description']);
        assertNoStrayArgs(argv, 'permission-scheme-create', ['--name', '--description']);
        assertOptionValueProvided(argv, '--name', 'permission-scheme-create');
        assertOptionValueProvided(argv, '--description', 'permission-scheme-create');
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-create requires --name <NAME>');
        }
        return service.permissionSchemeCreate({ name, ...(description ? { description } : {}) });
    }
    if (action === 'permission-scheme-update') {
        assertNoUnsupportedOptions(argv, 'permission-scheme-update', ['--id', '--name', '--description']);
        assertNoStrayArgs(argv, 'permission-scheme-update', ['--id', '--name', '--description']);
        assertOptionValueProvided(argv, '--id', 'permission-scheme-update');
        assertOptionValueProvided(argv, '--name', 'permission-scheme-update');
        assertOptionValueProvided(argv, '--description', 'permission-scheme-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-update requires --id <SCHEME_ID>');
        }
        return service.permissionSchemeUpdate(id, {
            ...(name ? { name } : {}),
            ...(description ? { description } : {}),
        });
    }
    if (action === 'permission-scheme-delete') {
        assertNoUnsupportedOptions(argv, 'permission-scheme-delete', ['--id']);
        assertNoStrayArgs(argv, 'permission-scheme-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'permission-scheme-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-delete requires --id <SCHEME_ID>');
        }
        return service.permissionSchemeDelete(id);
    }
    if (action === 'permission-scheme-grants') {
        assertNoUnsupportedOptions(argv, 'permission-scheme-grants', ['--id']);
        assertNoStrayArgs(argv, 'permission-scheme-grants', ['--id']);
        assertOptionValueProvided(argv, '--id', 'permission-scheme-grants');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-grants requires --id <SCHEME_ID>');
        }
        return service.permissionSchemeGrants(id);
    }
    if (action === 'permission-scheme-grant-add') {
        assertNoUnsupportedOptions(argv, 'permission-scheme-grant-add', ['--id', '--payload-json']);
        assertNoStrayArgs(argv, 'permission-scheme-grant-add', ['--id', '--payload-json']);
        assertOptionValueProvided(argv, '--id', 'permission-scheme-grant-add');
        assertOptionValueProvided(argv, '--payload-json', 'permission-scheme-grant-add');
        const id = parseOption(argv, '--id')?.trim();
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-grant-add requires --id <SCHEME_ID>');
        }
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-grant-add requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-grant-add --payload-json must be valid JSON');
        }
        return service.permissionSchemeGrantAdd(id, payload);
    }
    if (action === 'permission-scheme-grant-delete') {
        assertNoUnsupportedOptions(argv, 'permission-scheme-grant-delete', ['--scheme', '--grant']);
        assertNoStrayArgs(argv, 'permission-scheme-grant-delete', ['--scheme', '--grant']);
        assertOptionValueProvided(argv, '--scheme', 'permission-scheme-grant-delete');
        assertOptionValueProvided(argv, '--grant', 'permission-scheme-grant-delete');
        const scheme = parseOption(argv, '--scheme')?.trim();
        const grant = parseOption(argv, '--grant')?.trim();
        if (!scheme) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-grant-delete requires --scheme <SCHEME_ID>');
        }
        if (!grant) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-grant-delete requires --grant <GRANT_ID>');
        }
        return service.permissionSchemeGrantDelete(scheme, grant);
    }
    if (action === 'priority-scheme-get') {
        assertNoUnsupportedOptions(argv, 'priority-scheme-get', ['--id']);
        assertNoStrayArgs(argv, 'priority-scheme-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'priority-scheme-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform priority-scheme-get requires --id <SCHEME_ID>');
        }
        return service.prioritySchemeGet(id);
    }
    if (action === 'priority-scheme-create') {
        assertNoUnsupportedOptions(argv, 'priority-scheme-create', ['--name', '--description']);
        assertNoStrayArgs(argv, 'priority-scheme-create', ['--name', '--description']);
        assertOptionValueProvided(argv, '--name', 'priority-scheme-create');
        assertOptionValueProvided(argv, '--description', 'priority-scheme-create');
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'platform priority-scheme-create requires --name <NAME>');
        }
        return service.prioritySchemeCreate({ name, ...(description ? { description } : {}) });
    }
    if (action === 'priority-scheme-update') {
        assertNoUnsupportedOptions(argv, 'priority-scheme-update', ['--id', '--name', '--description']);
        assertNoStrayArgs(argv, 'priority-scheme-update', ['--id', '--name', '--description']);
        assertOptionValueProvided(argv, '--id', 'priority-scheme-update');
        assertOptionValueProvided(argv, '--name', 'priority-scheme-update');
        assertOptionValueProvided(argv, '--description', 'priority-scheme-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform priority-scheme-update requires --id <SCHEME_ID>');
        }
        const payload = {
            ...(name ? { name } : {}),
            ...(description ? { description } : {}),
        };
        if (Object.keys(payload).length === 0) {
            throw new CliError('VALIDATION_ERROR', 'platform priority-scheme-update requires at least one updatable field: --name or --description');
        }
        return service.prioritySchemeUpdate(id, payload);
    }
    if (action === 'priority-scheme-delete') {
        assertNoUnsupportedOptions(argv, 'priority-scheme-delete', ['--id']);
        assertNoStrayArgs(argv, 'priority-scheme-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'priority-scheme-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform priority-scheme-delete requires --id <SCHEME_ID>');
        }
        return service.prioritySchemeDelete(id);
    }
    if (action === 'app-property-set') {
        assertNoUnsupportedOptions(argv, 'app-property-set', ['--key', '--value']);
        assertNoStrayArgs(argv, 'app-property-set', ['--key', '--value']);
        assertOptionValueProvided(argv, '--key', 'app-property-set');
        assertOptionValueProvided(argv, '--value', 'app-property-set');
        const key = parseOption(argv, '--key')?.trim();
        const value = parseOption(argv, '--value')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'platform app-property-set requires --key <KEY>');
        }
        if (!value) {
            throw new CliError('VALIDATION_ERROR', 'platform app-property-set requires --value <VALUE>');
        }
        return service.appPropertySet(key, value);
    }
    if (action === 'advanced-settings') {
        assertNoUnsupportedOptions(argv, 'advanced-settings', []);
        assertNoStrayArgs(argv, 'advanced-settings', []);
        return service.advancedSettings();
    }
    if (action === 'audit-create') {
        assertNoUnsupportedOptions(argv, 'audit-create', ['--summary', '--category']);
        assertNoStrayArgs(argv, 'audit-create', ['--summary', '--category']);
        assertOptionValueProvided(argv, '--summary', 'audit-create');
        assertOptionValueProvided(argv, '--category', 'audit-create');
        const summary = parseOption(argv, '--summary')?.trim();
        const category = parseOption(argv, '--category')?.trim();
        if (!summary) {
            throw new CliError('VALIDATION_ERROR', 'platform audit-create requires --summary <SUMMARY>');
        }
        return service.auditCreate({ summary, ...(category ? { category } : {}) });
    }
    if (action === 'license-validate') {
        assertNoUnsupportedOptions(argv, 'license-validate', ['--license']);
        assertNoStrayArgs(argv, 'license-validate', ['--license']);
        assertOptionValueProvided(argv, '--license', 'license-validate');
        const license = parseOption(argv, '--license')?.trim();
        if (!license) {
            throw new CliError('VALIDATION_ERROR', 'platform license-validate requires --license <LICENSE>');
        }
        return service.licenseValidate(license);
    }
    if (action === 'screen-add-to-default') {
        assertNoUnsupportedOptions(argv, 'screen-add-to-default', ['--field']);
        assertNoStrayArgs(argv, 'screen-add-to-default', ['--field']);
        assertOptionValueProvided(argv, '--field', 'screen-add-to-default');
        const field = parseOption(argv, '--field')?.trim();
        if (!field) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-add-to-default requires --field <FIELD_ID>');
        }
        return service.screenAddToDefault(field);
    }
    if (action === 'screen-tab-move-field') {
        assertNoUnsupportedOptions(argv, 'screen-tab-move-field', ['--screen', '--tab', '--field', '--position']);
        assertNoStrayArgs(argv, 'screen-tab-move-field', ['--screen', '--tab', '--field', '--position']);
        assertOptionValueProvided(argv, '--screen', 'screen-tab-move-field');
        assertOptionValueProvided(argv, '--tab', 'screen-tab-move-field');
        assertOptionValueProvided(argv, '--field', 'screen-tab-move-field');
        assertOptionValueProvided(argv, '--position', 'screen-tab-move-field');
        const screen = parseOption(argv, '--screen')?.trim();
        const tab = parseOption(argv, '--tab')?.trim();
        const field = parseOption(argv, '--field')?.trim();
        const position = parseOption(argv, '--position')?.trim();
        if (!screen) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-move-field requires --screen <SCREEN_ID>');
        }
        if (!tab) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-move-field requires --tab <TAB_ID>');
        }
        if (!field) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-move-field requires --field <FIELD_ID>');
        }
        if (!position) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-move-field requires --position <POSITION>');
        }
        return service.screenTabMoveField(screen, tab, field, position);
    }
    if (action === 'screen-tab-move') {
        assertNoUnsupportedOptions(argv, 'screen-tab-move', ['--screen', '--tab', '--position']);
        assertNoStrayArgs(argv, 'screen-tab-move', ['--screen', '--tab', '--position']);
        assertOptionValueProvided(argv, '--screen', 'screen-tab-move');
        assertOptionValueProvided(argv, '--tab', 'screen-tab-move');
        assertOptionValueProvided(argv, '--position', 'screen-tab-move');
        const screen = parseOption(argv, '--screen')?.trim();
        const tab = parseOption(argv, '--tab')?.trim();
        const positionRaw = parseOption(argv, '--position')?.trim();
        if (!screen) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-move requires --screen <SCREEN_ID>');
        }
        if (!tab) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-move requires --tab <TAB_ID>');
        }
        if (!positionRaw) {
            throw new CliError('VALIDATION_ERROR', 'platform screen-tab-move requires --position <POSITION>');
        }
        return service.screenTabMove(screen, tab, parseInt(positionRaw));
    }
    if (action === 'avatar-system') {
        assertNoUnsupportedOptions(argv, 'avatar-system', ['--type']);
        assertNoStrayArgs(argv, 'avatar-system', ['--type']);
        assertOptionValueProvided(argv, '--type', 'avatar-system');
        const type = parseOption(argv, '--type')?.trim();
        if (!type) {
            throw new CliError('VALIDATION_ERROR', 'platform avatar-system requires --type <TYPE>');
        }
        return service.avatarSystem(type);
    }
    if (action === 'avatar-temporary') {
        assertNoUnsupportedOptions(argv, 'avatar-temporary', ['--type', '--payload-json']);
        assertNoStrayArgs(argv, 'avatar-temporary', ['--type', '--payload-json']);
        assertOptionValueProvided(argv, '--type', 'avatar-temporary');
        assertOptionValueProvided(argv, '--payload-json', 'avatar-temporary');
        const type = parseOption(argv, '--type')?.trim();
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!type) {
            throw new CliError('VALIDATION_ERROR', 'platform avatar-temporary requires --type <TYPE>');
        }
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'platform avatar-temporary requires --payload-json <JSON>');
        }
        let parsed;
        try {
            parsed = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'platform avatar-temporary --payload-json must be valid JSON');
        }
        return service.avatarTemporary(type, parsed);
    }
    if (action === 'avatar-crop') {
        assertNoUnsupportedOptions(argv, 'avatar-crop', ['--type', '--payload-json']);
        assertNoStrayArgs(argv, 'avatar-crop', ['--type', '--payload-json']);
        assertOptionValueProvided(argv, '--type', 'avatar-crop');
        assertOptionValueProvided(argv, '--payload-json', 'avatar-crop');
        const type = parseOption(argv, '--type')?.trim();
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!type) {
            throw new CliError('VALIDATION_ERROR', 'platform avatar-crop requires --type <TYPE>');
        }
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'platform avatar-crop requires --payload-json <JSON>');
        }
        let parsed;
        try {
            parsed = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'platform avatar-crop --payload-json must be valid JSON');
        }
        return service.avatarCrop(type, parsed);
    }
    if (action === 'universal-avatar-list') {
        assertNoUnsupportedOptions(argv, 'universal-avatar-list', ['--type', '--owner']);
        assertNoStrayArgs(argv, 'universal-avatar-list', ['--type', '--owner']);
        assertOptionValueProvided(argv, '--type', 'universal-avatar-list');
        assertOptionValueProvided(argv, '--owner', 'universal-avatar-list');
        const type = parseOption(argv, '--type')?.trim();
        const owner = parseOption(argv, '--owner')?.trim();
        if (!type) {
            throw new CliError('VALIDATION_ERROR', 'platform universal-avatar-list requires --type <TYPE>');
        }
        if (!owner) {
            throw new CliError('VALIDATION_ERROR', 'platform universal-avatar-list requires --owner <OWNER_ID>');
        }
        return service.universalAvatarList(type, owner);
    }
    if (action === 'universal-avatar-create') {
        assertNoUnsupportedOptions(argv, 'universal-avatar-create', ['--type', '--owner', '--payload-json']);
        assertNoStrayArgs(argv, 'universal-avatar-create', ['--type', '--owner', '--payload-json']);
        assertOptionValueProvided(argv, '--type', 'universal-avatar-create');
        assertOptionValueProvided(argv, '--owner', 'universal-avatar-create');
        assertOptionValueProvided(argv, '--payload-json', 'universal-avatar-create');
        const type = parseOption(argv, '--type')?.trim();
        const owner = parseOption(argv, '--owner')?.trim();
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!type) {
            throw new CliError('VALIDATION_ERROR', 'platform universal-avatar-create requires --type <TYPE>');
        }
        if (!owner) {
            throw new CliError('VALIDATION_ERROR', 'platform universal-avatar-create requires --owner <OWNER_ID>');
        }
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'platform universal-avatar-create requires --payload-json <JSON>');
        }
        let parsed;
        try {
            parsed = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'platform universal-avatar-create --payload-json must be valid JSON');
        }
        return service.universalAvatarCreate(type, owner, parsed);
    }
    if (action === 'universal-avatar-delete') {
        assertNoUnsupportedOptions(argv, 'universal-avatar-delete', ['--type', '--owner', '--avatar']);
        assertNoStrayArgs(argv, 'universal-avatar-delete', ['--type', '--owner', '--avatar']);
        assertOptionValueProvided(argv, '--type', 'universal-avatar-delete');
        assertOptionValueProvided(argv, '--owner', 'universal-avatar-delete');
        assertOptionValueProvided(argv, '--avatar', 'universal-avatar-delete');
        const type = parseOption(argv, '--type')?.trim();
        const owner = parseOption(argv, '--owner')?.trim();
        const avatar = parseOption(argv, '--avatar')?.trim();
        if (!type) {
            throw new CliError('VALIDATION_ERROR', 'platform universal-avatar-delete requires --type <TYPE>');
        }
        if (!owner) {
            throw new CliError('VALIDATION_ERROR', 'platform universal-avatar-delete requires --owner <OWNER_ID>');
        }
        if (!avatar) {
            throw new CliError('VALIDATION_ERROR', 'platform universal-avatar-delete requires --avatar <AVATAR_ID>');
        }
        return service.universalAvatarDelete(type, owner, avatar);
    }
    if (action === 'project-avatars') {
        assertNoUnsupportedOptions(argv, 'project-avatars', ['--project']);
        assertNoStrayArgs(argv, 'project-avatars', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-avatars');
        const project = parseOption(argv, '--project')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'platform project-avatars requires --project <PROJECT_KEY>');
        }
        return service.projectAvatars(project);
    }
    if (action === 'project-avatar-set') {
        assertNoUnsupportedOptions(argv, 'project-avatar-set', ['--project', '--id']);
        assertNoStrayArgs(argv, 'project-avatar-set', ['--project', '--id']);
        assertOptionValueProvided(argv, '--project', 'project-avatar-set');
        assertOptionValueProvided(argv, '--id', 'project-avatar-set');
        const project = parseOption(argv, '--project')?.trim();
        const id = parseOption(argv, '--id')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'platform project-avatar-set requires --project <PROJECT_KEY>');
        }
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform project-avatar-set requires --id <AVATAR_ID>');
        }
        return service.projectAvatarSet(project, id);
    }
    if (action === 'project-avatar-delete') {
        assertNoUnsupportedOptions(argv, 'project-avatar-delete', ['--project', '--id']);
        assertNoStrayArgs(argv, 'project-avatar-delete', ['--project', '--id']);
        assertOptionValueProvided(argv, '--project', 'project-avatar-delete');
        assertOptionValueProvided(argv, '--id', 'project-avatar-delete');
        const project = parseOption(argv, '--project')?.trim();
        const id = parseOption(argv, '--id')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'platform project-avatar-delete requires --project <PROJECT_KEY>');
        }
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform project-avatar-delete requires --id <AVATAR_ID>');
        }
        return service.projectAvatarDelete(project, id);
    }
    if (action === 'user-avatar-set') {
        assertNoUnsupportedOptions(argv, 'user-avatar-set', ['--username', '--payload-json']);
        assertNoStrayArgs(argv, 'user-avatar-set', ['--username', '--payload-json']);
        assertOptionValueProvided(argv, '--username', 'user-avatar-set');
        assertOptionValueProvided(argv, '--payload-json', 'user-avatar-set');
        const username = parseOption(argv, '--username')?.trim();
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'platform user-avatar-set requires --username <USERNAME>');
        }
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'platform user-avatar-set requires --payload-json <JSON>');
        }
        let parsed;
        try {
            parsed = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'platform user-avatar-set --payload-json must be valid JSON');
        }
        return service.userAvatarSet(username, parsed);
    }
    if (action === 'issue-type-avatar-set') {
        assertNoUnsupportedOptions(argv, 'issue-type-avatar-set', ['--id', '--payload-json']);
        assertNoStrayArgs(argv, 'issue-type-avatar-set', ['--id', '--payload-json']);
        assertOptionValueProvided(argv, '--id', 'issue-type-avatar-set');
        assertOptionValueProvided(argv, '--payload-json', 'issue-type-avatar-set');
        const id = parseOption(argv, '--id')?.trim();
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform issue-type-avatar-set requires --id <ISSUE_TYPE_ID>');
        }
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'platform issue-type-avatar-set requires --payload-json <JSON>');
        }
        let parsed;
        try {
            parsed = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'platform issue-type-avatar-set --payload-json must be valid JSON');
        }
        return service.issueTypeAvatarSet(id, parsed);
    }
    if (action === 'permission-scheme-attribute-get') {
        assertNoUnsupportedOptions(argv, 'permission-scheme-attribute-get', ['--id', '--key']);
        assertNoStrayArgs(argv, 'permission-scheme-attribute-get', ['--id', '--key']);
        assertOptionValueProvided(argv, '--id', 'permission-scheme-attribute-get');
        assertOptionValueProvided(argv, '--key', 'permission-scheme-attribute-get');
        const id = parseOption(argv, '--id')?.trim();
        const key = parseOption(argv, '--key')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-attribute-get requires --id <SCHEME_ID>');
        }
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-attribute-get requires --key <ATTRIBUTE_KEY>');
        }
        return service.permissionSchemeAttributeGet(id, key);
    }
    if (action === 'permission-scheme-attribute-set') {
        assertNoUnsupportedOptions(argv, 'permission-scheme-attribute-set', ['--id', '--key', '--value']);
        assertNoStrayArgs(argv, 'permission-scheme-attribute-set', ['--id', '--key', '--value']);
        assertOptionValueProvided(argv, '--id', 'permission-scheme-attribute-set');
        assertOptionValueProvided(argv, '--key', 'permission-scheme-attribute-set');
        assertOptionValueProvided(argv, '--value', 'permission-scheme-attribute-set');
        const id = parseOption(argv, '--id')?.trim();
        const key = parseOption(argv, '--key')?.trim();
        const value = parseOption(argv, '--value')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-attribute-set requires --id <SCHEME_ID>');
        }
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-attribute-set requires --key <ATTRIBUTE_KEY>');
        }
        if (!value) {
            throw new CliError('VALIDATION_ERROR', 'platform permission-scheme-attribute-set requires --value <VALUE>');
        }
        return service.permissionSchemeAttributeSet(id, key, value);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported platform action: ${action}`);
}
