import { CliError } from '../lib/errors.js';
import { createMetaService } from '../services/meta-service.js';
export const SUPPORTED_META_ACTIONS = [
    'projects',
    'issue-types',
    'issue-type-schemes',
    'issue-type-scheme-get',
    'issue-type-scheme-associations',
    'issue-type-get',
    'roles',
    'role-get',
    'role-actors-get',
    'statuses',
    'priorities',
    'resolutions',
    'status-get',
    'priority-get',
    'resolution-get',
    'project-components',
    'project-versions',
    'project-roles',
    'fields',
    'users',
    'groups',
    'group-members',
    'favourite-filters',
    'dashboards',
    'workflows',
    'statuses-by-project',
    'project-issue-security-scheme',
    'project-notification-scheme',
    'project-permission-scheme',
    'project-priority-scheme',
    'project-security-levels',
    'project-workflow-scheme',
    'project-properties',
    'project-property-get',
    'assignable-users',
    'issue-picker',
    'create-meta',
    'project-types',
    'project-type',
    'project-categories',
    'project-category-get',
    'filter-get',
    'dashboard-get',
    'attachment-meta',
    'attachment-get',
    'jql-autocomplete',
    'jql-suggestions',
    'user-get',
    'group-user-picker',
    'user-picker',
    'user-permission-search',
    'project-get',
    'component-get',
    'version-get',
    'project-role-get',
    'myself',
    'link-types',
    'transitions',
    'filter-create',
    'filter-update',
    'filter-delete',
    'filter-columns-get',
    'filter-columns-set',
    'component-create',
    'component-update',
    'component-delete',
    'component-issue-counts',
    'version-create',
    'version-update',
    'version-delete',
    'version-issue-counts',
    'version-unresolved-count',
    'project-create',
    'project-update',
    'project-delete',
    'project-role-set-actors',
    'project-role-add-actors',
    'project-role-remove-actors',
    'project-property-set',
    'project-property-delete',
    'project-category-create',
    'project-category-update',
    'project-category-delete',
    'group-create',
    'group-delete',
    'group-add-user',
    'group-remove-user',
    'user-create',
    'user-update',
    'user-delete',
    'link-type-get',
    'link-type-create',
    'link-type-update',
    'link-type-delete',
    'issue-type-create',
    'issue-type-update',
    'issue-type-delete',
    'role-create',
    'role-update',
    'role-delete',
    'field-create',
    'status-categories',
    'status-category-get',
    'issue-security-schemes',
    'issue-security-scheme-get',
    'security-level-get',
    'custom-field-option',
    'configuration',
    'project-validate-key',
    'attachment-expand-human',
    'attachment-expand-raw',
    'issue-type-scheme-create',
    'issue-type-scheme-update',
    'issue-type-scheme-delete',
    'worklog-deleted',
    'worklog-updated',
    'worklog-list',
    'comment-properties',
    'comment-property-get',
    'comment-property-set',
    'comment-property-delete',
    'dashboard-item-properties',
    'dashboard-item-property-get',
    'dashboard-item-property-set',
    'dashboard-item-property-delete',
    'user-properties',
    'user-property-get',
    'user-property-set',
    'user-property-delete',
    'my-preferences',
    'my-preferences-set',
    'filter-permissions',
    'filter-permission-add',
    'filter-permission-delete',
    'issue-type-properties',
    'issue-type-property-get',
    'issue-type-property-set',
    'issue-type-property-delete',
    'issue-type-alternatives',
    'projects-picker',
    'user-columns',
    'user-columns-set',
    'assignable-multi-project',
    'user-view-issue-search',
    'myself-update',
    'myself-password',
    'my-preferences-delete',
    'user-a11y-settings',
    'version-merge',
    'version-move',
    'version-remove-and-swap',
    'version-remote-links',
    'version-remote-link-create',
    'version-remote-link-delete',
    'project-archive',
    'project-restore',
    'project-change-type',
    'project-permission-scheme-set',
    'project-priority-scheme-set',
    'project-priority-scheme-delete',
    'issue-type-scheme-associations-set',
    'issue-type-scheme-association-remove',
    'statuses-page',
    'priorities-page',
    'resolutions-page',
    'issue-types-page',
    'components-page',
    'project-versions-page',
    'filter-default-share-scope',
    'filter-default-share-scope-set',
    'filter-columns-reset',
    'user-columns-reset',
    'password-policy-create-user',
    'password-policy-update-user',
];
const META_ACTION_SUMMARIES = {
    projects: 'List visible projects',
    'issue-types': 'List issue types, optionally filtered by project',
    'issue-type-schemes': 'List all issue type schemes visible to the user',
    'issue-type-scheme-get': 'Read one issue type scheme by id',
    'issue-type-scheme-associations': 'List projects associated with an issue type scheme',
    'issue-type-get': 'Read one issue type by id',
    roles: 'List global project roles',
    'role-get': 'Read one global project role by id',
    'role-actors-get': 'Read default actors for a project role',
    statuses: 'List workflow statuses',
    priorities: 'List issue priorities',
    resolutions: 'List issue resolutions',
    'status-get': 'Read one status by id or name',
    'priority-get': 'Read one priority by id',
    'resolution-get': 'Read one resolution by id',
    'project-components': 'List components for a project',
    'project-versions': 'List versions for a project',
    'project-roles': 'List roles for a project',
    fields: 'List fields and metadata',
    users: 'Find users by query text',
    groups: 'Find groups by query text',
    'group-members': 'List members of a group',
    'favourite-filters': 'List favourite filters for current user',
    dashboards: 'List dashboards visible via Jira dashboard API',
    workflows: 'List workflows visible via Jira workflow API',
    'statuses-by-project': 'List issue type statuses for a project',
    'project-issue-security-scheme': 'Read issue security scheme for a project',
    'project-notification-scheme': 'Read notification scheme for a project',
    'project-permission-scheme': 'Read permission scheme for a project',
    'project-priority-scheme': 'Read priority scheme for a project',
    'project-security-levels': 'List security levels for a project',
    'project-workflow-scheme': 'Read workflow scheme for a project',
    'project-properties': 'List property keys for a project',
    'project-property-get': 'Read a specific property value for a project',
    'assignable-users': 'List assignable users for a project',
    'issue-picker': 'Find suggested issues by query text',
    'create-meta': 'Read create metadata for issues',
    'project-types': 'List available project types',
    'project-type': 'Read one project type by key',
    'project-categories': 'List all project categories',
    'project-category-get': 'Read one project category by id',
    'filter-get': 'Read one filter by id',
    'dashboard-get': 'Read one dashboard by id',
    'attachment-meta': 'Read attachment capabilities metadata',
    'attachment-get': 'Read one attachment by id',
    'jql-autocomplete': 'Read JQL autocomplete metadata',
    'jql-suggestions': 'Read JQL autocomplete suggestions',
    'user-get': 'Read one user by username',
    'group-user-picker': 'Find users and groups by query text',
    'user-picker': 'Find users by query text',
    'user-permission-search': 'Find users by permission search query',
    'project-get': 'Read one project by key',
    'component-get': 'Read one component by id',
    'version-get': 'Read one version by id',
    'project-role-get': 'Read one project role by id',
    myself: 'Get current authenticated user',
    'link-types': 'List issue link types',
    transitions: 'List transitions for an issue',
    'filter-create': 'Create a filter',
    'filter-update': 'Update a filter',
    'filter-delete': 'Delete a filter',
    'filter-columns-get': 'Get columns for a filter',
    'filter-columns-set': 'Set columns for a filter',
    'component-create': 'Create a project component',
    'component-update': 'Update a component',
    'component-delete': 'Delete a component',
    'component-issue-counts': 'Get issue counts for a component',
    'version-create': 'Create a project version',
    'version-update': 'Update a version',
    'version-delete': 'Delete a version',
    'version-issue-counts': 'Get issue counts for a version',
    'version-unresolved-count': 'Get unresolved issue count for a version',
    'project-create': 'Create a project',
    'project-update': 'Update a project',
    'project-delete': 'Delete a project',
    'project-role-set-actors': 'Set actors for a project role',
    'project-role-add-actors': 'Add actors to a project role',
    'project-role-remove-actors': 'Remove an actor from a project role',
    'project-property-set': 'Set a property on a project',
    'project-property-delete': 'Delete a property from a project',
    'project-category-create': 'Create a project category',
    'project-category-update': 'Update a project category',
    'project-category-delete': 'Delete a project category',
    'group-create': 'Create a group',
    'group-delete': 'Delete a group',
    'group-add-user': 'Add a user to a group',
    'group-remove-user': 'Remove a user from a group',
    'user-create': 'Create a user',
    'user-update': 'Update a user',
    'user-delete': 'Delete a user',
    'link-type-get': 'Get one issue link type by id',
    'link-type-create': 'Create an issue link type',
    'link-type-update': 'Update an issue link type',
    'link-type-delete': 'Delete an issue link type',
    'issue-type-create': 'Create an issue type',
    'issue-type-update': 'Update an issue type',
    'issue-type-delete': 'Delete an issue type',
    'role-create': 'Create a project role',
    'role-update': 'Update a project role',
    'role-delete': 'Delete a project role',
    'field-create': 'Create a custom field',
    'status-categories': 'List status categories',
    'status-category-get': 'Get one status category by id',
    'issue-security-schemes': 'List issue security schemes',
    'issue-security-scheme-get': 'Get one issue security scheme by id',
    'security-level-get': 'Get one security level by id',
    'custom-field-option': 'Get one custom field option by id',
    configuration: 'Get Jira configuration',
    'project-validate-key': 'Validate a project key',
    'attachment-expand-human': 'Expand attachment to human-readable metadata',
    'attachment-expand-raw': 'Expand attachment to raw metadata',
    'issue-type-scheme-create': 'Create an issue type scheme',
    'issue-type-scheme-update': 'Update an issue type scheme',
    'issue-type-scheme-delete': 'Delete an issue type scheme',
    'worklog-deleted': 'List IDs of worklogs deleted since a timestamp',
    'worklog-updated': 'List IDs of worklogs updated since a timestamp',
    'worklog-list': 'Bulk-get worklogs by IDs',
    'comment-properties': 'List property keys for a comment',
    'comment-property-get': 'Get a property value for a comment',
    'comment-property-set': 'Set a property value on a comment',
    'comment-property-delete': 'Delete a property from a comment',
    'dashboard-item-properties': 'List property keys for a dashboard item',
    'dashboard-item-property-get': 'Get a property value for a dashboard item',
    'dashboard-item-property-set': 'Set a property value on a dashboard item',
    'dashboard-item-property-delete': 'Delete a property from a dashboard item',
    'user-properties': 'List property keys for a user',
    'user-property-get': 'Get a property value for a user',
    'user-property-set': 'Set a property value on a user',
    'user-property-delete': 'Delete a property from a user',
    'my-preferences': 'Get current user preferences',
    'my-preferences-set': 'Set a preference for the current user',
    'filter-permissions': 'List share permissions for a filter',
    'filter-permission-add': 'Add a share permission to a filter',
    'filter-permission-delete': 'Delete a share permission from a filter',
    'issue-type-properties': 'List property keys for an issue type',
    'issue-type-property-get': 'Get a property value for an issue type',
    'issue-type-property-set': 'Set a property value on an issue type',
    'issue-type-property-delete': 'Delete a property from an issue type',
    'issue-type-alternatives': 'List alternative issue types for an issue type',
    'projects-picker': 'Search projects by query text',
    'user-columns': 'Get default columns for a user',
    'user-columns-set': 'Set default columns for a user',
    'assignable-multi-project': 'List assignable users across multiple projects',
    'user-view-issue-search': 'Search users who can view issues by query',
    'myself-update': 'Update the current authenticated user',
    'myself-password': 'Set password for the current authenticated user',
    'my-preferences-delete': 'Delete a preference for the current user',
    'user-a11y-settings': 'Get accessibility settings for a user',
    'version-merge': 'Merge a version into another version',
    'version-move': 'Move a version to a new position',
    'version-remove-and-swap': 'Remove a version and swap fix/affected versions on issues',
    'version-remote-links': 'List remote links for a version',
    'version-remote-link-create': 'Create a remote link on a version',
    'version-remote-link-delete': 'Delete a remote link from a version',
    'project-archive': 'Archive a project',
    'project-restore': 'Restore an archived project',
    'project-change-type': 'Change the type of a project',
    'project-permission-scheme-set': 'Set the permission scheme for a project',
    'project-priority-scheme-set': 'Set the priority scheme for a project',
    'project-priority-scheme-delete': 'Delete the priority scheme from a project',
    'issue-type-scheme-associations-set': 'Set project associations for an issue type scheme',
    'issue-type-scheme-association-remove': 'Remove a project association from an issue type scheme',
    'statuses-page': 'List statuses with pagination',
    'priorities-page': 'List priorities with pagination',
    'resolutions-page': 'List resolutions with pagination',
    'issue-types-page': 'List issue types with pagination',
    'components-page': 'List components with pagination',
    'project-versions-page': 'List project versions with pagination',
    'filter-default-share-scope': 'Get the default share scope for filters',
    'filter-default-share-scope-set': 'Set the default share scope for filters',
    'filter-columns-reset': 'Reset columns for a filter to default',
    'user-columns-reset': 'Reset columns for a user to default',
    'password-policy-create-user': 'Validate password policy for creating a user',
    'password-policy-update-user': 'Validate password policy for updating a user',
};
const META_ACTION_HELP = {
    projects: [
        'jira meta projects',
        '',
        'Usage:',
        '  jira meta projects',
    ].join('\n'),
    'issue-types': [
        'jira meta issue-types',
        '',
        'Usage:',
        '  jira meta issue-types [--project <KEY>]',
        '',
        'Optional options:',
        '  --project <KEY>',
    ].join('\n'),
    'issue-type-schemes': [
        'jira meta issue-type-schemes',
        '',
        'Usage:',
        '  jira meta issue-type-schemes',
    ].join('\n'),
    'issue-type-scheme-get': [
        'jira meta issue-type-scheme-get',
        '',
        'Usage:',
        '  jira meta issue-type-scheme-get --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'issue-type-scheme-associations': [
        'jira meta issue-type-scheme-associations',
        '',
        'Usage:',
        '  jira meta issue-type-scheme-associations --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'issue-type-get': [
        'jira meta issue-type-get',
        '',
        'Usage:',
        '  jira meta issue-type-get --id <ISSUE_TYPE_ID>',
        '',
        'Required options:',
        '  --id <ISSUE_TYPE_ID>',
    ].join('\n'),
    roles: [
        'jira meta roles',
        '',
        'Usage:',
        '  jira meta roles',
    ].join('\n'),
    'role-get': [
        'jira meta role-get',
        '',
        'Usage:',
        '  jira meta role-get --id <ROLE_ID>',
        '',
        'Required options:',
        '  --id <ROLE_ID>',
    ].join('\n'),
    'role-actors-get': [
        'jira meta role-actors-get',
        '',
        'Usage:',
        '  jira meta role-actors-get --id <ROLE_ID>',
        '',
        'Required options:',
        '  --id <ROLE_ID>',
    ].join('\n'),
    statuses: [
        'jira meta statuses',
        '',
        'Usage:',
        '  jira meta statuses',
    ].join('\n'),
    priorities: [
        'jira meta priorities',
        '',
        'Usage:',
        '  jira meta priorities',
    ].join('\n'),
    resolutions: [
        'jira meta resolutions',
        '',
        'Usage:',
        '  jira meta resolutions',
    ].join('\n'),
    'status-get': [
        'jira meta status-get',
        '',
        'Usage:',
        '  jira meta status-get --id <STATUS_ID_OR_NAME>',
        '',
        'Required options:',
        '  --id <STATUS_ID_OR_NAME>',
    ].join('\n'),
    'priority-get': [
        'jira meta priority-get',
        '',
        'Usage:',
        '  jira meta priority-get --id <PRIORITY_ID>',
        '',
        'Required options:',
        '  --id <PRIORITY_ID>',
    ].join('\n'),
    'resolution-get': [
        'jira meta resolution-get',
        '',
        'Usage:',
        '  jira meta resolution-get --id <RESOLUTION_ID>',
        '',
        'Required options:',
        '  --id <RESOLUTION_ID>',
    ].join('\n'),
    'project-components': [
        'jira meta project-components',
        '',
        'Usage:',
        '  jira meta project-components --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-versions': [
        'jira meta project-versions',
        '',
        'Usage:',
        '  jira meta project-versions --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-roles': [
        'jira meta project-roles',
        '',
        'Usage:',
        '  jira meta project-roles --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    fields: [
        'jira meta fields',
        '',
        'Usage:',
        '  jira meta fields',
    ].join('\n'),
    users: [
        'jira meta users',
        '',
        'Usage:',
        '  jira meta users --query <TEXT>',
        '',
        'Required options:',
        '  --query <TEXT>',
    ].join('\n'),
    groups: [
        'jira meta groups',
        '',
        'Usage:',
        '  jira meta groups --query <TEXT>',
        '',
        'Required options:',
        '  --query <TEXT>',
    ].join('\n'),
    'group-members': [
        'jira meta group-members',
        '',
        'Usage:',
        '  jira meta group-members --group <NAME>',
        '',
        'Required options:',
        '  --group <NAME>',
    ].join('\n'),
    'favourite-filters': [
        'jira meta favourite-filters',
        '',
        'Usage:',
        '  jira meta favourite-filters',
    ].join('\n'),
    dashboards: [
        'jira meta dashboards',
        '',
        'Usage:',
        '  jira meta dashboards',
    ].join('\n'),
    workflows: [
        'jira meta workflows',
        '',
        'Usage:',
        '  jira meta workflows',
    ].join('\n'),
    'statuses-by-project': [
        'jira meta statuses-by-project',
        '',
        'Usage:',
        '  jira meta statuses-by-project --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-issue-security-scheme': [
        'jira meta project-issue-security-scheme',
        '',
        'Usage:',
        '  jira meta project-issue-security-scheme --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-notification-scheme': [
        'jira meta project-notification-scheme',
        '',
        'Usage:',
        '  jira meta project-notification-scheme --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-permission-scheme': [
        'jira meta project-permission-scheme',
        '',
        'Usage:',
        '  jira meta project-permission-scheme --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-priority-scheme': [
        'jira meta project-priority-scheme',
        '',
        'Usage:',
        '  jira meta project-priority-scheme --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-security-levels': [
        'jira meta project-security-levels',
        '',
        'Usage:',
        '  jira meta project-security-levels --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-workflow-scheme': [
        'jira meta project-workflow-scheme',
        '',
        'Usage:',
        '  jira meta project-workflow-scheme --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-properties': [
        'jira meta project-properties',
        '',
        'Usage:',
        '  jira meta project-properties --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-property-get': [
        'jira meta project-property-get',
        '',
        'Usage:',
        '  jira meta project-property-get --project <KEY> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'assignable-users': [
        'jira meta assignable-users',
        '',
        'Usage:',
        '  jira meta assignable-users --project <KEY> [--query <TEXT>]',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'issue-picker': [
        'jira meta issue-picker',
        '',
        'Usage:',
        '  jira meta issue-picker --query <TEXT>',
        '',
        'Required options:',
        '  --query <TEXT>',
    ].join('\n'),
    'create-meta': [
        'jira meta create-meta',
        '',
        'Usage:',
        '  jira meta create-meta [--project <KEY>] [--issue-type-id <ID>]',
        '',
        'Optional options:',
        '  --project <KEY>',
        '  --issue-type-id <ID>',
    ].join('\n'),
    'project-types': [
        'jira meta project-types',
        '',
        'Usage:',
        '  jira meta project-types',
    ].join('\n'),
    'project-type': [
        'jira meta project-type',
        '',
        'Usage:',
        '  jira meta project-type --key <PROJECT_TYPE_KEY>',
        '',
        'Required options:',
        '  --key <PROJECT_TYPE_KEY>',
    ].join('\n'),
    'project-categories': [
        'jira meta project-categories',
        '',
        'Usage:',
        '  jira meta project-categories',
    ].join('\n'),
    'project-category-get': [
        'jira meta project-category-get',
        '',
        'Usage:',
        '  jira meta project-category-get --id <CATEGORY_ID>',
        '',
        'Required options:',
        '  --id <CATEGORY_ID>',
    ].join('\n'),
    'filter-get': [
        'jira meta filter-get',
        '',
        'Usage:',
        '  jira meta filter-get --id <FILTER_ID>',
        '',
        'Required options:',
        '  --id <FILTER_ID>',
    ].join('\n'),
    'dashboard-get': [
        'jira meta dashboard-get',
        '',
        'Usage:',
        '  jira meta dashboard-get --id <DASHBOARD_ID>',
        '',
        'Required options:',
        '  --id <DASHBOARD_ID>',
    ].join('\n'),
    'attachment-meta': [
        'jira meta attachment-meta',
        '',
        'Usage:',
        '  jira meta attachment-meta',
    ].join('\n'),
    'attachment-get': [
        'jira meta attachment-get',
        '',
        'Usage:',
        '  jira meta attachment-get --id <ATTACHMENT_ID>',
        '',
        'Required options:',
        '  --id <ATTACHMENT_ID>',
    ].join('\n'),
    'jql-autocomplete': [
        'jira meta jql-autocomplete',
        '',
        'Usage:',
        '  jira meta jql-autocomplete',
    ].join('\n'),
    'jql-suggestions': [
        'jira meta jql-suggestions',
        '',
        'Usage:',
        '  jira meta jql-suggestions --field <FIELD_NAME> --value <PREDICATE_VALUE>',
        '',
        'Required options:',
        '  --field <FIELD_NAME>',
        '  --value <PREDICATE_VALUE>',
    ].join('\n'),
    'user-get': [
        'jira meta user-get',
        '',
        'Usage:',
        '  jira meta user-get --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'group-user-picker': [
        'jira meta group-user-picker',
        '',
        'Usage:',
        '  jira meta group-user-picker --query <TEXT>',
        '',
        'Required options:',
        '  --query <TEXT>',
    ].join('\n'),
    'user-picker': [
        'jira meta user-picker',
        '',
        'Usage:',
        '  jira meta user-picker --query <TEXT>',
        '',
        'Required options:',
        '  --query <TEXT>',
    ].join('\n'),
    'user-permission-search': [
        'jira meta user-permission-search',
        '',
        'Usage:',
        '  jira meta user-permission-search --query <TEXT>',
        '',
        'Required options:',
        '  --query <TEXT>',
    ].join('\n'),
    'project-get': [
        'jira meta project-get',
        '',
        'Usage:',
        '  jira meta project-get --key <PROJECT_KEY>',
        '',
        'Required options:',
        '  --key <PROJECT_KEY>',
    ].join('\n'),
    'component-get': [
        'jira meta component-get',
        '',
        'Usage:',
        '  jira meta component-get --id <COMPONENT_ID>',
        '',
        'Required options:',
        '  --id <COMPONENT_ID>',
    ].join('\n'),
    'version-get': [
        'jira meta version-get',
        '',
        'Usage:',
        '  jira meta version-get --id <VERSION_ID>',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
    ].join('\n'),
    'project-role-get': [
        'jira meta project-role-get',
        '',
        'Usage:',
        '  jira meta project-role-get --project <KEY> --id <ROLE_ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --id <ROLE_ID>',
    ].join('\n'),
    myself: [
        'jira meta myself',
        '',
        'Usage:',
        '  jira meta myself',
    ].join('\n'),
    'link-types': [
        'jira meta link-types',
        '',
        'Usage:',
        '  jira meta link-types',
    ].join('\n'),
    transitions: [
        'jira meta transitions',
        '',
        'Usage:',
        '  jira meta transitions --key <ISSUE_KEY>',
        '',
        'Required options:',
        '  --key <ISSUE_KEY>',
    ].join('\n'),
    'filter-create': [
        'jira meta filter-create',
        '',
        'Usage:',
        '  jira meta filter-create --name <NAME> --jql <JQL> [--description <TEXT>]',
        '',
        'Required options:',
        '  --name <NAME>',
        '  --jql <JQL>',
        '',
        'Optional options:',
        '  --description <TEXT>',
    ].join('\n'),
    'filter-update': [
        'jira meta filter-update',
        '',
        'Usage:',
        '  jira meta filter-update --id <FILTER_ID> [--name <NAME>] [--jql <JQL>] [--description <TEXT>]',
        '',
        'Required options:',
        '  --id <FILTER_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --jql <JQL>',
        '  --description <TEXT>',
    ].join('\n'),
    'filter-delete': [
        'jira meta filter-delete',
        '',
        'Usage:',
        '  jira meta filter-delete --id <FILTER_ID>',
        '',
        'Required options:',
        '  --id <FILTER_ID>',
    ].join('\n'),
    'filter-columns-get': [
        'jira meta filter-columns-get',
        '',
        'Usage:',
        '  jira meta filter-columns-get --id <FILTER_ID>',
        '',
        'Required options:',
        '  --id <FILTER_ID>',
    ].join('\n'),
    'filter-columns-set': [
        'jira meta filter-columns-set',
        '',
        'Usage:',
        '  jira meta filter-columns-set --id <FILTER_ID> --columns <COL1,COL2,...>',
        '',
        'Required options:',
        '  --id <FILTER_ID>',
        '  --columns <COL1,COL2,...>',
    ].join('\n'),
    'component-create': [
        'jira meta component-create',
        '',
        'Usage:',
        '  jira meta component-create --project <KEY> --name <NAME> [--description <TEXT>] [--lead <USERNAME>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --name <NAME>',
        '',
        'Optional options:',
        '  --description <TEXT>',
        '  --lead <USERNAME>',
    ].join('\n'),
    'component-update': [
        'jira meta component-update',
        '',
        'Usage:',
        '  jira meta component-update --id <COMPONENT_ID> [--name <NAME>] [--description <TEXT>] [--lead <USERNAME>]',
        '',
        'Required options:',
        '  --id <COMPONENT_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --description <TEXT>',
        '  --lead <USERNAME>',
    ].join('\n'),
    'component-delete': [
        'jira meta component-delete',
        '',
        'Usage:',
        '  jira meta component-delete --id <COMPONENT_ID>',
        '',
        'Required options:',
        '  --id <COMPONENT_ID>',
    ].join('\n'),
    'component-issue-counts': [
        'jira meta component-issue-counts',
        '',
        'Usage:',
        '  jira meta component-issue-counts --id <COMPONENT_ID>',
        '',
        'Required options:',
        '  --id <COMPONENT_ID>',
    ].join('\n'),
    'version-create': [
        'jira meta version-create',
        '',
        'Usage:',
        '  jira meta version-create --project <KEY> --name <NAME> [--description <TEXT>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --name <NAME>',
        '',
        'Optional options:',
        '  --description <TEXT>',
    ].join('\n'),
    'version-update': [
        'jira meta version-update',
        '',
        'Usage:',
        '  jira meta version-update --id <VERSION_ID> [--name <NAME>] [--description <TEXT>]',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --description <TEXT>',
    ].join('\n'),
    'version-delete': [
        'jira meta version-delete',
        '',
        'Usage:',
        '  jira meta version-delete --id <VERSION_ID> --move-fix-to <VERSION_ID> --move-affected-to <VERSION_ID> [--custom-field-replacements <JSON>]',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
        '  --move-fix-to <VERSION_ID>',
        '  --move-affected-to <VERSION_ID>',
        '',
        'Optional options:',
        '  --custom-field-replacements <JSON>',
    ].join('\n'),
    'version-issue-counts': [
        'jira meta version-issue-counts',
        '',
        'Usage:',
        '  jira meta version-issue-counts --id <VERSION_ID>',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
    ].join('\n'),
    'version-unresolved-count': [
        'jira meta version-unresolved-count',
        '',
        'Usage:',
        '  jira meta version-unresolved-count --id <VERSION_ID>',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
    ].join('\n'),
    'project-create': [
        'jira meta project-create',
        '',
        'Usage:',
        '  jira meta project-create --key <KEY> --name <NAME> --lead <USERNAME> [--project-type <TYPE>]',
        '',
        'Required options:',
        '  --key <KEY>',
        '  --name <NAME>',
        '  --lead <USERNAME>',
        '',
        'Optional options:',
        '  --project-type <TYPE>',
    ].join('\n'),
    'project-update': [
        'jira meta project-update',
        '',
        'Usage:',
        '  jira meta project-update --key <KEY> [--name <NAME>] [--lead <USERNAME>] [--description <TEXT>]',
        '',
        'Required options:',
        '  --key <KEY>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --lead <USERNAME>',
        '  --description <TEXT>',
    ].join('\n'),
    'project-delete': [
        'jira meta project-delete',
        '',
        'Usage:',
        '  jira meta project-delete --key <KEY>',
        '',
        'Required options:',
        '  --key <KEY>',
    ].join('\n'),
    'project-role-set-actors': [
        'jira meta project-role-set-actors',
        '',
        'Usage:',
        '  jira meta project-role-set-actors --project <KEY> --id <ROLE_ID> --users <USER1,USER2,...>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --id <ROLE_ID>',
        '  --users <USER1,USER2,...>',
    ].join('\n'),
    'project-role-add-actors': [
        'jira meta project-role-add-actors',
        '',
        'Usage:',
        '  jira meta project-role-add-actors --project <KEY> --id <ROLE_ID> --users <USER1,USER2,...>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --id <ROLE_ID>',
        '  --users <USER1,USER2,...>',
    ].join('\n'),
    'project-role-remove-actors': [
        'jira meta project-role-remove-actors',
        '',
        'Usage:',
        '  jira meta project-role-remove-actors --project <KEY> --id <ROLE_ID> --user <USERNAME>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --id <ROLE_ID>',
        '  --user <USERNAME>',
    ].join('\n'),
    'project-property-set': [
        'jira meta project-property-set',
        '',
        'Usage:',
        '  jira meta project-property-set --project <KEY> --property <PROPERTY_KEY> --value <JSON_VALUE>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --property <PROPERTY_KEY>',
        '  --value <JSON_VALUE>',
    ].join('\n'),
    'project-property-delete': [
        'jira meta project-property-delete',
        '',
        'Usage:',
        '  jira meta project-property-delete --project <KEY> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'project-category-create': [
        'jira meta project-category-create',
        '',
        'Usage:',
        '  jira meta project-category-create --name <NAME> [--description <TEXT>]',
        '',
        'Required options:',
        '  --name <NAME>',
        '',
        'Optional options:',
        '  --description <TEXT>',
    ].join('\n'),
    'project-category-update': [
        'jira meta project-category-update',
        '',
        'Usage:',
        '  jira meta project-category-update --id <CATEGORY_ID> [--name <NAME>] [--description <TEXT>]',
        '',
        'Required options:',
        '  --id <CATEGORY_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --description <TEXT>',
    ].join('\n'),
    'project-category-delete': [
        'jira meta project-category-delete',
        '',
        'Usage:',
        '  jira meta project-category-delete --id <CATEGORY_ID>',
        '',
        'Required options:',
        '  --id <CATEGORY_ID>',
    ].join('\n'),
    'group-create': [
        'jira meta group-create',
        '',
        'Usage:',
        '  jira meta group-create --name <NAME>',
        '',
        'Required options:',
        '  --name <NAME>',
    ].join('\n'),
    'group-delete': [
        'jira meta group-delete',
        '',
        'Usage:',
        '  jira meta group-delete --name <NAME>',
        '',
        'Required options:',
        '  --name <NAME>',
    ].join('\n'),
    'group-add-user': [
        'jira meta group-add-user',
        '',
        'Usage:',
        '  jira meta group-add-user --group <NAME> --user <USERNAME>',
        '',
        'Required options:',
        '  --group <NAME>',
        '  --user <USERNAME>',
    ].join('\n'),
    'group-remove-user': [
        'jira meta group-remove-user',
        '',
        'Usage:',
        '  jira meta group-remove-user --group <NAME> --user <USERNAME>',
        '',
        'Required options:',
        '  --group <NAME>',
        '  --user <USERNAME>',
    ].join('\n'),
    'user-create': [
        'jira meta user-create',
        '',
        'Usage:',
        '  jira meta user-create --username <USERNAME> --email <EMAIL> --display-name <DISPLAY_NAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '  --email <EMAIL>',
        '  --display-name <DISPLAY_NAME>',
    ].join('\n'),
    'user-update': [
        'jira meta user-update',
        '',
        'Usage:',
        '  jira meta user-update --username <USERNAME> [--email <EMAIL>] [--display-name <DISPLAY_NAME>]',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '',
        'Optional options:',
        '  --email <EMAIL>',
        '  --display-name <DISPLAY_NAME>',
    ].join('\n'),
    'user-delete': [
        'jira meta user-delete',
        '',
        'Usage:',
        '  jira meta user-delete --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'link-type-get': [
        'jira meta link-type-get',
        '',
        'Usage:',
        '  jira meta link-type-get --id <LINK_TYPE_ID>',
        '',
        'Required options:',
        '  --id <LINK_TYPE_ID>',
    ].join('\n'),
    'link-type-create': [
        'jira meta link-type-create',
        '',
        'Usage:',
        '  jira meta link-type-create --name <NAME> --inward <INWARD> --outward <OUTWARD>',
        '',
        'Required options:',
        '  --name <NAME>',
        '  --inward <INWARD>',
        '  --outward <OUTWARD>',
    ].join('\n'),
    'link-type-update': [
        'jira meta link-type-update',
        '',
        'Usage:',
        '  jira meta link-type-update --id <LINK_TYPE_ID> [--name <NAME>] [--inward <INWARD>] [--outward <OUTWARD>]',
        '',
        'Required options:',
        '  --id <LINK_TYPE_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --inward <INWARD>',
        '  --outward <OUTWARD>',
    ].join('\n'),
    'link-type-delete': [
        'jira meta link-type-delete',
        '',
        'Usage:',
        '  jira meta link-type-delete --id <LINK_TYPE_ID>',
        '',
        'Required options:',
        '  --id <LINK_TYPE_ID>',
    ].join('\n'),
    'issue-type-create': [
        'jira meta issue-type-create',
        '',
        'Usage:',
        '  jira meta issue-type-create --name <NAME> [--type <TYPE>] [--description <TEXT>]',
        '',
        'Required options:',
        '  --name <NAME>',
        '',
        'Optional options:',
        '  --type <TYPE>',
        '  --description <TEXT>',
    ].join('\n'),
    'issue-type-update': [
        'jira meta issue-type-update',
        '',
        'Usage:',
        '  jira meta issue-type-update --id <ISSUE_TYPE_ID> [--name <NAME>] [--description <TEXT>]',
        '',
        'Required options:',
        '  --id <ISSUE_TYPE_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --description <TEXT>',
    ].join('\n'),
    'issue-type-delete': [
        'jira meta issue-type-delete',
        '',
        'Usage:',
        '  jira meta issue-type-delete --id <ISSUE_TYPE_ID>',
        '',
        'Required options:',
        '  --id <ISSUE_TYPE_ID>',
    ].join('\n'),
    'role-create': [
        'jira meta role-create',
        '',
        'Usage:',
        '  jira meta role-create --name <NAME> [--description <TEXT>]',
        '',
        'Required options:',
        '  --name <NAME>',
        '',
        'Optional options:',
        '  --description <TEXT>',
    ].join('\n'),
    'role-update': [
        'jira meta role-update',
        '',
        'Usage:',
        '  jira meta role-update --id <ROLE_ID> --name <NAME> [--description <TEXT>]',
        '',
        'Required options:',
        '  --id <ROLE_ID>',
        '  --name <NAME>',
        '',
        'Optional options:',
        '  --description <TEXT>',
    ].join('\n'),
    'role-delete': [
        'jira meta role-delete',
        '',
        'Usage:',
        '  jira meta role-delete --id <ROLE_ID>',
        '',
        'Required options:',
        '  --id <ROLE_ID>',
    ].join('\n'),
    'field-create': [
        'jira meta field-create',
        '',
        'Usage:',
        '  jira meta field-create --name <NAME> --type <TYPE> [--searcher-key <KEY>]',
        '',
        'Required options:',
        '  --name <NAME>',
        '  --type <TYPE>',
        '',
        'Optional options:',
        '  --searcher-key <KEY>',
    ].join('\n'),
    'status-categories': [
        'jira meta status-categories',
        '',
        'Usage:',
        '  jira meta status-categories',
    ].join('\n'),
    'status-category-get': [
        'jira meta status-category-get',
        '',
        'Usage:',
        '  jira meta status-category-get --id <CATEGORY_ID>',
        '',
        'Required options:',
        '  --id <CATEGORY_ID>',
    ].join('\n'),
    'issue-security-schemes': [
        'jira meta issue-security-schemes',
        '',
        'Usage:',
        '  jira meta issue-security-schemes',
    ].join('\n'),
    'issue-security-scheme-get': [
        'jira meta issue-security-scheme-get',
        '',
        'Usage:',
        '  jira meta issue-security-scheme-get --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'security-level-get': [
        'jira meta security-level-get',
        '',
        'Usage:',
        '  jira meta security-level-get --id <LEVEL_ID>',
        '',
        'Required options:',
        '  --id <LEVEL_ID>',
    ].join('\n'),
    'custom-field-option': [
        'jira meta custom-field-option',
        '',
        'Usage:',
        '  jira meta custom-field-option --id <OPTION_ID>',
        '',
        'Required options:',
        '  --id <OPTION_ID>',
    ].join('\n'),
    configuration: [
        'jira meta configuration',
        '',
        'Usage:',
        '  jira meta configuration',
    ].join('\n'),
    'project-validate-key': [
        'jira meta project-validate-key',
        '',
        'Usage:',
        '  jira meta project-validate-key --key <PROJECT_KEY>',
        '',
        'Required options:',
        '  --key <PROJECT_KEY>',
    ].join('\n'),
    'attachment-expand-human': [
        'jira meta attachment-expand-human',
        '',
        'Usage:',
        '  jira meta attachment-expand-human --id <ATTACHMENT_ID>',
        '',
        'Required options:',
        '  --id <ATTACHMENT_ID>',
    ].join('\n'),
    'attachment-expand-raw': [
        'jira meta attachment-expand-raw',
        '',
        'Usage:',
        '  jira meta attachment-expand-raw --id <ATTACHMENT_ID>',
        '',
        'Required options:',
        '  --id <ATTACHMENT_ID>',
    ].join('\n'),
    'issue-type-scheme-create': [
        'jira meta issue-type-scheme-create',
        '',
        'Usage:',
        '  jira meta issue-type-scheme-create --name <NAME> [--description <TEXT>]',
        '',
        'Required options:',
        '  --name <NAME>',
        '',
        'Optional options:',
        '  --description <TEXT>',
    ].join('\n'),
    'issue-type-scheme-update': [
        'jira meta issue-type-scheme-update',
        '',
        'Usage:',
        '  jira meta issue-type-scheme-update --id <SCHEME_ID> [--name <NAME>] [--description <TEXT>]',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '',
        'Optional options:',
        '  --name <NAME>',
        '  --description <TEXT>',
    ].join('\n'),
    'issue-type-scheme-delete': [
        'jira meta issue-type-scheme-delete',
        '',
        'Usage:',
        '  jira meta issue-type-scheme-delete --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'worklog-deleted': [
        'jira meta worklog-deleted',
        '',
        'Usage:',
        '  jira meta worklog-deleted [--since <TIMESTAMP>]',
        '',
        'Optional options:',
        '  --since <TIMESTAMP>',
    ].join('\n'),
    'worklog-updated': [
        'jira meta worklog-updated',
        '',
        'Usage:',
        '  jira meta worklog-updated [--since <TIMESTAMP>]',
        '',
        'Optional options:',
        '  --since <TIMESTAMP>',
    ].join('\n'),
    'worklog-list': [
        'jira meta worklog-list',
        '',
        'Usage:',
        '  jira meta worklog-list --ids <ID1,ID2,...>',
        '',
        'Required options:',
        '  --ids <ID1,ID2,...>',
    ].join('\n'),
    'comment-properties': [
        'jira meta comment-properties',
        '',
        'Usage:',
        '  jira meta comment-properties --id <COMMENT_ID>',
        '',
        'Required options:',
        '  --id <COMMENT_ID>',
    ].join('\n'),
    'comment-property-get': [
        'jira meta comment-property-get',
        '',
        'Usage:',
        '  jira meta comment-property-get --id <COMMENT_ID> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --id <COMMENT_ID>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'comment-property-set': [
        'jira meta comment-property-set',
        '',
        'Usage:',
        '  jira meta comment-property-set --id <COMMENT_ID> --property <PROPERTY_KEY> --value <JSON_VALUE>',
        '',
        'Required options:',
        '  --id <COMMENT_ID>',
        '  --property <PROPERTY_KEY>',
        '  --value <JSON_VALUE>',
    ].join('\n'),
    'comment-property-delete': [
        'jira meta comment-property-delete',
        '',
        'Usage:',
        '  jira meta comment-property-delete --id <COMMENT_ID> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --id <COMMENT_ID>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'dashboard-item-properties': [
        'jira meta dashboard-item-properties',
        '',
        'Usage:',
        '  jira meta dashboard-item-properties --dashboard <DASHBOARD_ID> --item <ITEM_ID>',
        '',
        'Required options:',
        '  --dashboard <DASHBOARD_ID>',
        '  --item <ITEM_ID>',
    ].join('\n'),
    'dashboard-item-property-get': [
        'jira meta dashboard-item-property-get',
        '',
        'Usage:',
        '  jira meta dashboard-item-property-get --dashboard <DASHBOARD_ID> --item <ITEM_ID> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --dashboard <DASHBOARD_ID>',
        '  --item <ITEM_ID>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'dashboard-item-property-set': [
        'jira meta dashboard-item-property-set',
        '',
        'Usage:',
        '  jira meta dashboard-item-property-set --dashboard <DASHBOARD_ID> --item <ITEM_ID> --property <PROPERTY_KEY> --value <JSON_VALUE>',
        '',
        'Required options:',
        '  --dashboard <DASHBOARD_ID>',
        '  --item <ITEM_ID>',
        '  --property <PROPERTY_KEY>',
        '  --value <JSON_VALUE>',
    ].join('\n'),
    'dashboard-item-property-delete': [
        'jira meta dashboard-item-property-delete',
        '',
        'Usage:',
        '  jira meta dashboard-item-property-delete --dashboard <DASHBOARD_ID> --item <ITEM_ID> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --dashboard <DASHBOARD_ID>',
        '  --item <ITEM_ID>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'user-properties': [
        'jira meta user-properties',
        '',
        'Usage:',
        '  jira meta user-properties --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'user-property-get': [
        'jira meta user-property-get',
        '',
        'Usage:',
        '  jira meta user-property-get --username <USERNAME> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'user-property-set': [
        'jira meta user-property-set',
        '',
        'Usage:',
        '  jira meta user-property-set --username <USERNAME> --property <PROPERTY_KEY> --value <JSON_VALUE>',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '  --property <PROPERTY_KEY>',
        '  --value <JSON_VALUE>',
    ].join('\n'),
    'user-property-delete': [
        'jira meta user-property-delete',
        '',
        'Usage:',
        '  jira meta user-property-delete --username <USERNAME> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'my-preferences': [
        'jira meta my-preferences',
        '',
        'Usage:',
        '  jira meta my-preferences',
    ].join('\n'),
    'my-preferences-set': [
        'jira meta my-preferences-set',
        '',
        'Usage:',
        '  jira meta my-preferences-set --key <KEY> --value <JSON_VALUE>',
        '',
        'Required options:',
        '  --key <KEY>',
        '  --value <JSON_VALUE>',
    ].join('\n'),
    'filter-permissions': [
        'jira meta filter-permissions',
        '',
        'Usage:',
        '  jira meta filter-permissions --id <FILTER_ID>',
        '',
        'Required options:',
        '  --id <FILTER_ID>',
    ].join('\n'),
    'filter-permission-add': [
        'jira meta filter-permission-add',
        '',
        'Usage:',
        '  jira meta filter-permission-add --id <FILTER_ID> --payload-json <JSON>',
        '',
        'Required options:',
        '  --id <FILTER_ID>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'filter-permission-delete': [
        'jira meta filter-permission-delete',
        '',
        'Usage:',
        '  jira meta filter-permission-delete --filter <FILTER_ID> --permission <PERMISSION_ID>',
        '',
        'Required options:',
        '  --filter <FILTER_ID>',
        '  --permission <PERMISSION_ID>',
    ].join('\n'),
    'issue-type-properties': [
        'jira meta issue-type-properties',
        '',
        'Usage:',
        '  jira meta issue-type-properties --id <ISSUE_TYPE_ID>',
        '',
        'Required options:',
        '  --id <ISSUE_TYPE_ID>',
    ].join('\n'),
    'issue-type-property-get': [
        'jira meta issue-type-property-get',
        '',
        'Usage:',
        '  jira meta issue-type-property-get --id <ISSUE_TYPE_ID> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --id <ISSUE_TYPE_ID>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'issue-type-property-set': [
        'jira meta issue-type-property-set',
        '',
        'Usage:',
        '  jira meta issue-type-property-set --id <ISSUE_TYPE_ID> --property <PROPERTY_KEY> --value <JSON_VALUE>',
        '',
        'Required options:',
        '  --id <ISSUE_TYPE_ID>',
        '  --property <PROPERTY_KEY>',
        '  --value <JSON_VALUE>',
    ].join('\n'),
    'issue-type-property-delete': [
        'jira meta issue-type-property-delete',
        '',
        'Usage:',
        '  jira meta issue-type-property-delete --id <ISSUE_TYPE_ID> --property <PROPERTY_KEY>',
        '',
        'Required options:',
        '  --id <ISSUE_TYPE_ID>',
        '  --property <PROPERTY_KEY>',
    ].join('\n'),
    'issue-type-alternatives': [
        'jira meta issue-type-alternatives',
        '',
        'Usage:',
        '  jira meta issue-type-alternatives --id <ISSUE_TYPE_ID>',
        '',
        'Required options:',
        '  --id <ISSUE_TYPE_ID>',
    ].join('\n'),
    'projects-picker': [
        'jira meta projects-picker',
        '',
        'Usage:',
        '  jira meta projects-picker --query <TEXT>',
        '',
        'Required options:',
        '  --query <TEXT>',
    ].join('\n'),
    'user-columns': [
        'jira meta user-columns',
        '',
        'Usage:',
        '  jira meta user-columns --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'user-columns-set': [
        'jira meta user-columns-set',
        '',
        'Usage:',
        '  jira meta user-columns-set --username <USERNAME> --columns <COL1,COL2,...>',
        '',
        'Required options:',
        '  --username <USERNAME>',
        '  --columns <COL1,COL2,...>',
    ].join('\n'),
    'assignable-multi-project': [
        'jira meta assignable-multi-project',
        '',
        'Usage:',
        '  jira meta assignable-multi-project --projects <KEY1,KEY2,...> [--query <TEXT>]',
        '',
        'Required options:',
        '  --projects <KEY1,KEY2,...>',
        '',
        'Optional options:',
        '  --query <TEXT>',
    ].join('\n'),
    'user-view-issue-search': [
        'jira meta user-view-issue-search',
        '',
        'Usage:',
        '  jira meta user-view-issue-search --query <TEXT>',
        '',
        'Required options:',
        '  --query <TEXT>',
    ].join('\n'),
    'myself-update': [
        'jira meta myself-update',
        '',
        'Usage:',
        '  jira meta myself-update --payload-json <JSON>',
        '',
        'Required options:',
        '  --payload-json <JSON>',
    ].join('\n'),
    'myself-password': [
        'jira meta myself-password',
        '',
        'Usage:',
        '  jira meta myself-password --password <PASSWORD>',
        '',
        'Required options:',
        '  --password <PASSWORD>',
    ].join('\n'),
    'my-preferences-delete': [
        'jira meta my-preferences-delete',
        '',
        'Usage:',
        '  jira meta my-preferences-delete --key <KEY>',
        '',
        'Required options:',
        '  --key <KEY>',
    ].join('\n'),
    'user-a11y-settings': [
        'jira meta user-a11y-settings',
        '',
        'Usage:',
        '  jira meta user-a11y-settings --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'version-merge': [
        'jira meta version-merge',
        '',
        'Usage:',
        '  jira meta version-merge --id <VERSION_ID> --to <TARGET_VERSION_ID>',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
        '  --to <TARGET_VERSION_ID>',
    ].join('\n'),
    'version-move': [
        'jira meta version-move',
        '',
        'Usage:',
        '  jira meta version-move --id <VERSION_ID> --position <JSON>',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
        '  --position <JSON>',
    ].join('\n'),
    'version-remove-and-swap': [
        'jira meta version-remove-and-swap',
        '',
        'Usage:',
        '  jira meta version-remove-and-swap --id <VERSION_ID> --payload-json <JSON>',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'version-remote-links': [
        'jira meta version-remote-links',
        '',
        'Usage:',
        '  jira meta version-remote-links --id <VERSION_ID>',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
    ].join('\n'),
    'version-remote-link-create': [
        'jira meta version-remote-link-create',
        '',
        'Usage:',
        '  jira meta version-remote-link-create --id <VERSION_ID> --payload-json <JSON>',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
        '  --payload-json <JSON>',
    ].join('\n'),
    'version-remote-link-delete': [
        'jira meta version-remote-link-delete',
        '',
        'Usage:',
        '  jira meta version-remote-link-delete --id <VERSION_ID> --global-id <GLOBAL_ID>',
        '',
        'Required options:',
        '  --id <VERSION_ID>',
        '  --global-id <GLOBAL_ID>',
    ].join('\n'),
    'project-archive': [
        'jira meta project-archive',
        '',
        'Usage:',
        '  jira meta project-archive --key <PROJECT_KEY>',
        '',
        'Required options:',
        '  --key <PROJECT_KEY>',
    ].join('\n'),
    'project-restore': [
        'jira meta project-restore',
        '',
        'Usage:',
        '  jira meta project-restore --key <PROJECT_KEY>',
        '',
        'Required options:',
        '  --key <PROJECT_KEY>',
    ].join('\n'),
    'project-change-type': [
        'jira meta project-change-type',
        '',
        'Usage:',
        '  jira meta project-change-type --key <PROJECT_KEY> --type <NEW_TYPE>',
        '',
        'Required options:',
        '  --key <PROJECT_KEY>',
        '  --type <NEW_TYPE>',
    ].join('\n'),
    'project-permission-scheme-set': [
        'jira meta project-permission-scheme-set',
        '',
        'Usage:',
        '  jira meta project-permission-scheme-set --key <PROJECT_KEY> --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --key <PROJECT_KEY>',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'project-priority-scheme-set': [
        'jira meta project-priority-scheme-set',
        '',
        'Usage:',
        '  jira meta project-priority-scheme-set --key <PROJECT_KEY> --id <SCHEME_ID>',
        '',
        'Required options:',
        '  --key <PROJECT_KEY>',
        '  --id <SCHEME_ID>',
    ].join('\n'),
    'project-priority-scheme-delete': [
        'jira meta project-priority-scheme-delete',
        '',
        'Usage:',
        '  jira meta project-priority-scheme-delete --key <PROJECT_KEY>',
        '',
        'Required options:',
        '  --key <PROJECT_KEY>',
    ].join('\n'),
    'issue-type-scheme-associations-set': [
        'jira meta issue-type-scheme-associations-set',
        '',
        'Usage:',
        '  jira meta issue-type-scheme-associations-set --id <SCHEME_ID> --projects <KEY1,KEY2,...>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --projects <KEY1,KEY2,...>',
    ].join('\n'),
    'issue-type-scheme-association-remove': [
        'jira meta issue-type-scheme-association-remove',
        '',
        'Usage:',
        '  jira meta issue-type-scheme-association-remove --id <SCHEME_ID> --project <PROJECT_KEY>',
        '',
        'Required options:',
        '  --id <SCHEME_ID>',
        '  --project <PROJECT_KEY>',
    ].join('\n'),
    'statuses-page': [
        'jira meta statuses-page',
        '',
        'Usage:',
        '  jira meta statuses-page [--start-at <N>] [--max-results <N>]',
        '',
        'Optional options:',
        '  --start-at <N>',
        '  --max-results <N>',
    ].join('\n'),
    'priorities-page': [
        'jira meta priorities-page',
        '',
        'Usage:',
        '  jira meta priorities-page [--start-at <N>] [--max-results <N>]',
        '',
        'Optional options:',
        '  --start-at <N>',
        '  --max-results <N>',
    ].join('\n'),
    'resolutions-page': [
        'jira meta resolutions-page',
        '',
        'Usage:',
        '  jira meta resolutions-page [--start-at <N>] [--max-results <N>]',
        '',
        'Optional options:',
        '  --start-at <N>',
        '  --max-results <N>',
    ].join('\n'),
    'issue-types-page': [
        'jira meta issue-types-page',
        '',
        'Usage:',
        '  jira meta issue-types-page [--start-at <N>] [--max-results <N>]',
        '',
        'Optional options:',
        '  --start-at <N>',
        '  --max-results <N>',
    ].join('\n'),
    'components-page': [
        'jira meta components-page',
        '',
        'Usage:',
        '  jira meta components-page [--start-at <N>] [--max-results <N>]',
        '',
        'Optional options:',
        '  --start-at <N>',
        '  --max-results <N>',
    ].join('\n'),
    'project-versions-page': [
        'jira meta project-versions-page',
        '',
        'Usage:',
        '  jira meta project-versions-page --project <KEY> [--start-at <N>] [--max-results <N>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --start-at <N>',
        '  --max-results <N>',
    ].join('\n'),
    'filter-default-share-scope': [
        'jira meta filter-default-share-scope',
        '',
        'Usage:',
        '  jira meta filter-default-share-scope',
    ].join('\n'),
    'filter-default-share-scope-set': [
        'jira meta filter-default-share-scope-set',
        '',
        'Usage:',
        '  jira meta filter-default-share-scope-set --scope <SCOPE>',
        '',
        'Required options:',
        '  --scope <SCOPE>',
    ].join('\n'),
    'filter-columns-reset': [
        'jira meta filter-columns-reset',
        '',
        'Usage:',
        '  jira meta filter-columns-reset --id <FILTER_ID>',
        '',
        'Required options:',
        '  --id <FILTER_ID>',
    ].join('\n'),
    'user-columns-reset': [
        'jira meta user-columns-reset',
        '',
        'Usage:',
        '  jira meta user-columns-reset --username <USERNAME>',
        '',
        'Required options:',
        '  --username <USERNAME>',
    ].join('\n'),
    'password-policy-create-user': [
        'jira meta password-policy-create-user',
        '',
        'Usage:',
        '  jira meta password-policy-create-user --payload-json <JSON>',
        '',
        'Required options:',
        '  --payload-json <JSON>',
    ].join('\n'),
    'password-policy-update-user': [
        'jira meta password-policy-update-user',
        '',
        'Usage:',
        '  jira meta password-policy-update-user --payload-json <JSON>',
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
        throw new CliError('VALIDATION_ERROR', `meta ${context} requires a value for ${name}`);
    }
}
function assertNoUnsupportedOptions(argv, action, allowedOptions) {
    const allowedSet = new Set(allowedOptions);
    const unsupportedOptions = argv.slice(1).filter((token) => token.startsWith('--') && !allowedSet.has(token));
    if (unsupportedOptions.length > 0) {
        const formatted = unsupportedOptions.join(', ');
        throw new CliError('VALIDATION_ERROR', `meta ${action} received unsupported option(s): ${formatted}`);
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
        throw new CliError('VALIDATION_ERROR', `meta ${action} received stray argument(s): ${strayArgs.join(', ')}`);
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
export function getMetaHelp(action) {
    if (!action) {
        return [
            'jira meta',
            '',
            'Usage:',
            '  jira meta <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_META_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(12)} ${META_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return META_ACTION_HELP[action];
}
export async function runMetaCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'meta command requires an action');
    }
    const service = createMetaService(client);
    if (action === 'projects') {
        assertNoUnsupportedOptions(argv, 'projects', []);
        assertNoStrayArgs(argv, 'projects', []);
        return service.projects();
    }
    if (action === 'issue-types') {
        assertNoUnsupportedOptions(argv, 'issue-types', ['--project']);
        assertNoStrayArgs(argv, 'issue-types', ['--project']);
        assertOptionValueProvided(argv, '--project', 'issue-types');
        const projectKey = parseOption(argv, '--project')?.trim();
        return service.issueTypes(projectKey);
    }
    if (action === 'issue-type-schemes') {
        assertNoUnsupportedOptions(argv, 'issue-type-schemes', []);
        assertNoStrayArgs(argv, 'issue-type-schemes', []);
        return service.issueTypeSchemes();
    }
    if (action === 'issue-type-scheme-get') {
        assertNoUnsupportedOptions(argv, 'issue-type-scheme-get', ['--id']);
        assertNoStrayArgs(argv, 'issue-type-scheme-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'issue-type-scheme-get');
        const schemeId = parseOption(argv, '--id')?.trim();
        if (!schemeId) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-scheme-get requires --id <SCHEME_ID>');
        }
        return service.issueTypeSchemeGet(schemeId);
    }
    if (action === 'issue-type-scheme-associations') {
        assertNoUnsupportedOptions(argv, 'issue-type-scheme-associations', ['--id']);
        assertNoStrayArgs(argv, 'issue-type-scheme-associations', ['--id']);
        assertOptionValueProvided(argv, '--id', 'issue-type-scheme-associations');
        const schemeId = parseOption(argv, '--id')?.trim();
        if (!schemeId) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-scheme-associations requires --id <SCHEME_ID>');
        }
        return service.issueTypeSchemeAssociations(schemeId);
    }
    if (action === 'issue-type-get') {
        assertNoUnsupportedOptions(argv, 'issue-type-get', ['--id']);
        assertNoStrayArgs(argv, 'issue-type-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'issue-type-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-get requires --id <ISSUE_TYPE_ID>');
        }
        return service.issueTypeGet(id);
    }
    if (action === 'roles') {
        assertNoUnsupportedOptions(argv, 'roles', []);
        assertNoStrayArgs(argv, 'roles', []);
        return service.roles();
    }
    if (action === 'role-get') {
        assertNoUnsupportedOptions(argv, 'role-get', ['--id']);
        assertNoStrayArgs(argv, 'role-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'role-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta role-get requires --id <ROLE_ID>');
        }
        return service.roleGet(id);
    }
    if (action === 'role-actors-get') {
        assertNoUnsupportedOptions(argv, 'role-actors-get', ['--id']);
        assertNoStrayArgs(argv, 'role-actors-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'role-actors-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta role-actors-get requires --id <ROLE_ID>');
        }
        return service.roleActorsGet(id);
    }
    if (action === 'statuses') {
        assertNoUnsupportedOptions(argv, 'statuses', []);
        assertNoStrayArgs(argv, 'statuses', []);
        return service.statuses();
    }
    if (action === 'priorities') {
        assertNoUnsupportedOptions(argv, 'priorities', []);
        assertNoStrayArgs(argv, 'priorities', []);
        return service.priorities();
    }
    if (action === 'resolutions') {
        assertNoUnsupportedOptions(argv, 'resolutions', []);
        assertNoStrayArgs(argv, 'resolutions', []);
        return service.resolutions();
    }
    if (action === 'status-get') {
        assertNoUnsupportedOptions(argv, 'status-get', ['--id']);
        assertNoStrayArgs(argv, 'status-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'status-get');
        const idOrName = parseOption(argv, '--id')?.trim();
        if (!idOrName) {
            throw new CliError('VALIDATION_ERROR', 'meta status-get requires --id <STATUS_ID_OR_NAME>');
        }
        return service.statusGet(idOrName);
    }
    if (action === 'priority-get') {
        assertNoUnsupportedOptions(argv, 'priority-get', ['--id']);
        assertNoStrayArgs(argv, 'priority-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'priority-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta priority-get requires --id <PRIORITY_ID>');
        }
        return service.priorityGet(id);
    }
    if (action === 'resolution-get') {
        assertNoUnsupportedOptions(argv, 'resolution-get', ['--id']);
        assertNoStrayArgs(argv, 'resolution-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'resolution-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta resolution-get requires --id <RESOLUTION_ID>');
        }
        return service.resolutionGet(id);
    }
    if (action === 'project-components') {
        assertNoUnsupportedOptions(argv, 'project-components', ['--project']);
        assertNoStrayArgs(argv, 'project-components', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-components');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-components requires --project <KEY>');
        }
        return service.projectComponents(projectKey);
    }
    if (action === 'project-versions') {
        assertNoUnsupportedOptions(argv, 'project-versions', ['--project']);
        assertNoStrayArgs(argv, 'project-versions', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-versions');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-versions requires --project <KEY>');
        }
        return service.projectVersions(projectKey);
    }
    if (action === 'project-roles') {
        assertNoUnsupportedOptions(argv, 'project-roles', ['--project']);
        assertNoStrayArgs(argv, 'project-roles', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-roles');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-roles requires --project <KEY>');
        }
        return service.projectRoles(projectKey);
    }
    if (action === 'fields') {
        assertNoUnsupportedOptions(argv, 'fields', []);
        assertNoStrayArgs(argv, 'fields', []);
        return service.fields();
    }
    if (action === 'users') {
        assertNoUnsupportedOptions(argv, 'users', ['--query']);
        assertNoStrayArgs(argv, 'users', ['--query']);
        assertOptionValueProvided(argv, '--query', 'users');
        const query = parseOption(argv, '--query')?.trim();
        if (!query) {
            throw new CliError('VALIDATION_ERROR', 'meta users requires --query <TEXT>');
        }
        return service.users(query);
    }
    if (action === 'groups') {
        assertNoUnsupportedOptions(argv, 'groups', ['--query']);
        assertNoStrayArgs(argv, 'groups', ['--query']);
        assertOptionValueProvided(argv, '--query', 'groups');
        const query = parseOption(argv, '--query')?.trim();
        if (!query) {
            throw new CliError('VALIDATION_ERROR', 'meta groups requires --query <TEXT>');
        }
        return service.groups(query);
    }
    if (action === 'group-members') {
        assertNoUnsupportedOptions(argv, 'group-members', ['--group']);
        assertNoStrayArgs(argv, 'group-members', ['--group']);
        assertOptionValueProvided(argv, '--group', 'group-members');
        const groupName = parseOption(argv, '--group')?.trim();
        if (!groupName) {
            throw new CliError('VALIDATION_ERROR', 'meta group-members requires --group <NAME>');
        }
        return service.groupMembers(groupName);
    }
    if (action === 'favourite-filters') {
        assertNoUnsupportedOptions(argv, 'favourite-filters', []);
        assertNoStrayArgs(argv, 'favourite-filters', []);
        return service.favouriteFilters();
    }
    if (action === 'dashboards') {
        assertNoUnsupportedOptions(argv, 'dashboards', []);
        assertNoStrayArgs(argv, 'dashboards', []);
        return service.dashboards();
    }
    if (action === 'workflows') {
        assertNoUnsupportedOptions(argv, 'workflows', []);
        assertNoStrayArgs(argv, 'workflows', []);
        return service.workflows();
    }
    if (action === 'statuses-by-project') {
        assertNoUnsupportedOptions(argv, 'statuses-by-project', ['--project']);
        assertNoStrayArgs(argv, 'statuses-by-project', ['--project']);
        assertOptionValueProvided(argv, '--project', 'statuses-by-project');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta statuses-by-project requires --project <KEY>');
        }
        return service.statusesByProject(projectKey);
    }
    if (action === 'project-issue-security-scheme') {
        assertNoUnsupportedOptions(argv, 'project-issue-security-scheme', ['--project']);
        assertNoStrayArgs(argv, 'project-issue-security-scheme', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-issue-security-scheme');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-issue-security-scheme requires --project <KEY>');
        }
        return service.projectIssueSecurityScheme(projectKey);
    }
    if (action === 'project-notification-scheme') {
        assertNoUnsupportedOptions(argv, 'project-notification-scheme', ['--project']);
        assertNoStrayArgs(argv, 'project-notification-scheme', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-notification-scheme');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-notification-scheme requires --project <KEY>');
        }
        return service.projectNotificationScheme(projectKey);
    }
    if (action === 'project-permission-scheme') {
        assertNoUnsupportedOptions(argv, 'project-permission-scheme', ['--project']);
        assertNoStrayArgs(argv, 'project-permission-scheme', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-permission-scheme');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-permission-scheme requires --project <KEY>');
        }
        return service.projectPermissionScheme(projectKey);
    }
    if (action === 'project-priority-scheme') {
        assertNoUnsupportedOptions(argv, 'project-priority-scheme', ['--project']);
        assertNoStrayArgs(argv, 'project-priority-scheme', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-priority-scheme');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-priority-scheme requires --project <KEY>');
        }
        return service.projectPriorityScheme(projectKey);
    }
    if (action === 'project-security-levels') {
        assertNoUnsupportedOptions(argv, 'project-security-levels', ['--project']);
        assertNoStrayArgs(argv, 'project-security-levels', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-security-levels');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-security-levels requires --project <KEY>');
        }
        return service.projectSecurityLevels(projectKey);
    }
    if (action === 'project-workflow-scheme') {
        assertNoUnsupportedOptions(argv, 'project-workflow-scheme', ['--project']);
        assertNoStrayArgs(argv, 'project-workflow-scheme', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-workflow-scheme');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-workflow-scheme requires --project <KEY>');
        }
        return service.projectWorkflowScheme(projectKey);
    }
    if (action === 'project-properties') {
        assertNoUnsupportedOptions(argv, 'project-properties', ['--project']);
        assertNoStrayArgs(argv, 'project-properties', ['--project']);
        assertOptionValueProvided(argv, '--project', 'project-properties');
        const projectKey = parseOption(argv, '--project')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-properties requires --project <KEY>');
        }
        return service.projectProperties(projectKey);
    }
    if (action === 'project-property-get') {
        assertNoUnsupportedOptions(argv, 'project-property-get', ['--project', '--property']);
        assertNoStrayArgs(argv, 'project-property-get', ['--project', '--property']);
        assertOptionValueProvided(argv, '--project', 'project-property-get');
        assertOptionValueProvided(argv, '--property', 'project-property-get');
        const projectKey = parseOption(argv, '--project')?.trim();
        const propertyKey = parseOption(argv, '--property')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-property-get requires --project <KEY>');
        }
        if (!propertyKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-property-get requires --property <PROPERTY_KEY>');
        }
        return service.projectPropertyGet(projectKey, propertyKey);
    }
    if (action === 'assignable-users') {
        assertNoUnsupportedOptions(argv, 'assignable-users', ['--project', '--query']);
        assertNoStrayArgs(argv, 'assignable-users', ['--project', '--query']);
        assertOptionValueProvided(argv, '--project', 'assignable-users');
        assertOptionValueProvided(argv, '--query', 'assignable-users');
        const projectKey = parseOption(argv, '--project')?.trim();
        const query = parseOption(argv, '--query')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta assignable-users requires --project <KEY>');
        }
        return service.assignableUsers({
            projectKey,
            ...(query ? { query } : {}),
        });
    }
    if (action === 'issue-picker') {
        assertNoUnsupportedOptions(argv, 'issue-picker', ['--query']);
        assertNoStrayArgs(argv, 'issue-picker', ['--query']);
        assertOptionValueProvided(argv, '--query', 'issue-picker');
        const query = parseOption(argv, '--query')?.trim();
        if (!query) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-picker requires --query <TEXT>');
        }
        return service.issuePicker(query);
    }
    if (action === 'create-meta') {
        assertNoUnsupportedOptions(argv, 'create-meta', ['--project', '--issue-type-id']);
        assertNoStrayArgs(argv, 'create-meta', ['--project', '--issue-type-id']);
        assertOptionValueProvided(argv, '--project', 'create-meta');
        assertOptionValueProvided(argv, '--issue-type-id', 'create-meta');
        const projectKey = parseOption(argv, '--project')?.trim();
        const issueTypeId = parseOption(argv, '--issue-type-id')?.trim();
        return service.createMeta({
            ...(projectKey ? { projectKey } : {}),
            ...(issueTypeId ? { issueTypeId } : {}),
        });
    }
    if (action === 'project-types') {
        assertNoUnsupportedOptions(argv, 'project-types', []);
        assertNoStrayArgs(argv, 'project-types', []);
        return service.projectTypes();
    }
    if (action === 'project-type') {
        assertNoUnsupportedOptions(argv, 'project-type', ['--key']);
        assertNoStrayArgs(argv, 'project-type', ['--key']);
        assertOptionValueProvided(argv, '--key', 'project-type');
        const projectTypeKey = parseOption(argv, '--key')?.trim();
        if (!projectTypeKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-type requires --key <PROJECT_TYPE_KEY>');
        }
        return service.projectType(projectTypeKey);
    }
    if (action === 'project-categories') {
        assertNoUnsupportedOptions(argv, 'project-categories', []);
        assertNoStrayArgs(argv, 'project-categories', []);
        return service.projectCategories();
    }
    if (action === 'project-category-get') {
        assertNoUnsupportedOptions(argv, 'project-category-get', ['--id']);
        assertNoStrayArgs(argv, 'project-category-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'project-category-get');
        const categoryId = parseOption(argv, '--id')?.trim();
        if (!categoryId) {
            throw new CliError('VALIDATION_ERROR', 'meta project-category-get requires --id <CATEGORY_ID>');
        }
        return service.projectCategoryGet(categoryId);
    }
    if (action === 'filter-get') {
        assertNoUnsupportedOptions(argv, 'filter-get', ['--id']);
        assertNoStrayArgs(argv, 'filter-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'filter-get');
        const filterId = parseOption(argv, '--id')?.trim();
        if (!filterId) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-get requires --id <FILTER_ID>');
        }
        return service.filterGet(filterId);
    }
    if (action === 'dashboard-get') {
        assertNoUnsupportedOptions(argv, 'dashboard-get', ['--id']);
        assertNoStrayArgs(argv, 'dashboard-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'dashboard-get');
        const dashboardId = parseOption(argv, '--id')?.trim();
        if (!dashboardId) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-get requires --id <DASHBOARD_ID>');
        }
        return service.dashboardGet(dashboardId);
    }
    if (action === 'attachment-meta') {
        assertNoUnsupportedOptions(argv, 'attachment-meta', []);
        assertNoStrayArgs(argv, 'attachment-meta', []);
        return service.attachmentMeta();
    }
    if (action === 'attachment-get') {
        assertNoUnsupportedOptions(argv, 'attachment-get', ['--id']);
        assertNoStrayArgs(argv, 'attachment-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'attachment-get');
        const attachmentId = parseOption(argv, '--id')?.trim();
        if (!attachmentId) {
            throw new CliError('VALIDATION_ERROR', 'meta attachment-get requires --id <ATTACHMENT_ID>');
        }
        return service.attachmentGet(attachmentId);
    }
    if (action === 'jql-autocomplete') {
        assertNoUnsupportedOptions(argv, 'jql-autocomplete', []);
        assertNoStrayArgs(argv, 'jql-autocomplete', []);
        return service.jqlAutocomplete();
    }
    if (action === 'jql-suggestions') {
        assertNoUnsupportedOptions(argv, 'jql-suggestions', ['--field', '--value']);
        assertNoStrayArgs(argv, 'jql-suggestions', ['--field', '--value']);
        assertOptionValueProvided(argv, '--field', 'jql-suggestions');
        assertOptionValueProvided(argv, '--value', 'jql-suggestions');
        const fieldName = parseOption(argv, '--field')?.trim();
        const predicateValue = parseOption(argv, '--value')?.trim();
        if (!fieldName) {
            throw new CliError('VALIDATION_ERROR', 'meta jql-suggestions requires --field <FIELD_NAME>');
        }
        if (!predicateValue) {
            throw new CliError('VALIDATION_ERROR', 'meta jql-suggestions requires --value <PREDICATE_VALUE>');
        }
        return service.jqlSuggestions({ fieldName, predicateValue });
    }
    if (action === 'user-get') {
        assertNoUnsupportedOptions(argv, 'user-get', ['--username']);
        assertNoStrayArgs(argv, 'user-get', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-get');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-get requires --username <USERNAME>');
        }
        return service.userGet(username);
    }
    if (action === 'group-user-picker') {
        assertNoUnsupportedOptions(argv, 'group-user-picker', ['--query']);
        assertNoStrayArgs(argv, 'group-user-picker', ['--query']);
        assertOptionValueProvided(argv, '--query', 'group-user-picker');
        const query = parseOption(argv, '--query')?.trim();
        if (!query) {
            throw new CliError('VALIDATION_ERROR', 'meta group-user-picker requires --query <TEXT>');
        }
        return service.groupUserPicker(query);
    }
    if (action === 'user-picker') {
        assertNoUnsupportedOptions(argv, 'user-picker', ['--query']);
        assertNoStrayArgs(argv, 'user-picker', ['--query']);
        assertOptionValueProvided(argv, '--query', 'user-picker');
        const query = parseOption(argv, '--query')?.trim();
        if (!query) {
            throw new CliError('VALIDATION_ERROR', 'meta user-picker requires --query <TEXT>');
        }
        return service.userPicker(query);
    }
    if (action === 'user-permission-search') {
        assertNoUnsupportedOptions(argv, 'user-permission-search', ['--query']);
        assertNoStrayArgs(argv, 'user-permission-search', ['--query']);
        assertOptionValueProvided(argv, '--query', 'user-permission-search');
        const query = parseOption(argv, '--query')?.trim();
        if (!query) {
            throw new CliError('VALIDATION_ERROR', 'meta user-permission-search requires --query <TEXT>');
        }
        return service.userPermissionSearch(query);
    }
    if (action === 'project-get') {
        assertNoUnsupportedOptions(argv, 'project-get', ['--key']);
        assertNoStrayArgs(argv, 'project-get', ['--key']);
        assertOptionValueProvided(argv, '--key', 'project-get');
        const projectKey = parseOption(argv, '--key')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-get requires --key <PROJECT_KEY>');
        }
        return service.projectGet(projectKey);
    }
    if (action === 'component-get') {
        assertNoUnsupportedOptions(argv, 'component-get', ['--id']);
        assertNoStrayArgs(argv, 'component-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'component-get');
        const componentId = parseOption(argv, '--id')?.trim();
        if (!componentId) {
            throw new CliError('VALIDATION_ERROR', 'meta component-get requires --id <COMPONENT_ID>');
        }
        return service.componentGet(componentId);
    }
    if (action === 'version-get') {
        assertNoUnsupportedOptions(argv, 'version-get', ['--id']);
        assertNoStrayArgs(argv, 'version-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'version-get');
        const versionId = parseOption(argv, '--id')?.trim();
        if (!versionId) {
            throw new CliError('VALIDATION_ERROR', 'meta version-get requires --id <VERSION_ID>');
        }
        return service.versionGet(versionId);
    }
    if (action === 'project-role-get') {
        assertNoUnsupportedOptions(argv, 'project-role-get', ['--project', '--id']);
        assertNoStrayArgs(argv, 'project-role-get', ['--project', '--id']);
        assertOptionValueProvided(argv, '--project', 'project-role-get');
        assertOptionValueProvided(argv, '--id', 'project-role-get');
        const projectKey = parseOption(argv, '--project')?.trim();
        const roleId = parseOption(argv, '--id')?.trim();
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-get requires --project <KEY>');
        }
        if (!roleId) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-get requires --id <ROLE_ID>');
        }
        return service.projectRoleGet(projectKey, roleId);
    }
    if (action === 'myself') {
        assertNoUnsupportedOptions(argv, 'myself', []);
        assertNoStrayArgs(argv, 'myself', []);
        return service.myself();
    }
    if (action === 'link-types') {
        assertNoUnsupportedOptions(argv, 'link-types', []);
        assertNoStrayArgs(argv, 'link-types', []);
        return service.linkTypes();
    }
    if (action === 'transitions') {
        assertNoUnsupportedOptions(argv, 'transitions', ['--key']);
        assertNoStrayArgs(argv, 'transitions', ['--key']);
        assertOptionValueProvided(argv, '--key', 'transitions');
        const issueKey = parseOption(argv, '--key')?.trim();
        if (!issueKey) {
            throw new CliError('VALIDATION_ERROR', 'meta transitions requires --key <ISSUE_KEY>');
        }
        return service.transitions(issueKey);
    }
    if (action === 'filter-create') {
        assertNoUnsupportedOptions(argv, 'filter-create', ['--name', '--jql', '--description']);
        assertNoStrayArgs(argv, 'filter-create', ['--name', '--jql', '--description']);
        assertOptionValueProvided(argv, '--name', 'filter-create');
        assertOptionValueProvided(argv, '--jql', 'filter-create');
        assertOptionValueProvided(argv, '--description', 'filter-create');
        const name = parseOption(argv, '--name')?.trim();
        const jql = parseOption(argv, '--jql')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-create requires --name <NAME>');
        }
        if (!jql) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-create requires --jql <JQL>');
        }
        return service.filterCreate({ name, jql, ...(description ? { description } : {}) });
    }
    if (action === 'filter-update') {
        assertNoUnsupportedOptions(argv, 'filter-update', ['--id', '--name', '--jql', '--description']);
        assertNoStrayArgs(argv, 'filter-update', ['--id', '--name', '--jql', '--description']);
        assertOptionValueProvided(argv, '--id', 'filter-update');
        assertOptionValueProvided(argv, '--name', 'filter-update');
        assertOptionValueProvided(argv, '--jql', 'filter-update');
        assertOptionValueProvided(argv, '--description', 'filter-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const jql = parseOption(argv, '--jql')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-update requires --id <FILTER_ID>');
        }
        return service.filterUpdate(id, {
            ...(name ? { name } : {}),
            ...(jql ? { jql } : {}),
            ...(description ? { description } : {}),
        });
    }
    if (action === 'filter-delete') {
        assertNoUnsupportedOptions(argv, 'filter-delete', ['--id']);
        assertNoStrayArgs(argv, 'filter-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'filter-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-delete requires --id <FILTER_ID>');
        }
        return service.filterDelete(id);
    }
    if (action === 'filter-columns-get') {
        assertNoUnsupportedOptions(argv, 'filter-columns-get', ['--id']);
        assertNoStrayArgs(argv, 'filter-columns-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'filter-columns-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-columns-get requires --id <FILTER_ID>');
        }
        return service.filterColumnsGet(id);
    }
    if (action === 'filter-columns-set') {
        assertNoUnsupportedOptions(argv, 'filter-columns-set', ['--id', '--columns']);
        assertNoStrayArgs(argv, 'filter-columns-set', ['--id', '--columns']);
        assertOptionValueProvided(argv, '--id', 'filter-columns-set');
        assertOptionValueProvided(argv, '--columns', 'filter-columns-set');
        const id = parseOption(argv, '--id')?.trim();
        const columnsRaw = parseOption(argv, '--columns')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-columns-set requires --id <FILTER_ID>');
        }
        if (!columnsRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-columns-set requires --columns <COL1,COL2,...>');
        }
        const columns = columnsRaw.split(',').map((s) => s.trim()).filter(Boolean);
        return service.filterColumnsSet(id, columns);
    }
    if (action === 'component-create') {
        assertNoUnsupportedOptions(argv, 'component-create', ['--project', '--name', '--description', '--lead']);
        assertNoStrayArgs(argv, 'component-create', ['--project', '--name', '--description', '--lead']);
        assertOptionValueProvided(argv, '--project', 'component-create');
        assertOptionValueProvided(argv, '--name', 'component-create');
        assertOptionValueProvided(argv, '--description', 'component-create');
        assertOptionValueProvided(argv, '--lead', 'component-create');
        const project = parseOption(argv, '--project')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        const lead = parseOption(argv, '--lead')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'meta component-create requires --project <KEY>');
        }
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta component-create requires --name <NAME>');
        }
        return service.componentCreate({
            project,
            name,
            ...(description ? { description } : {}),
            ...(lead ? { lead } : {}),
        });
    }
    if (action === 'component-update') {
        assertNoUnsupportedOptions(argv, 'component-update', ['--id', '--name', '--description', '--lead']);
        assertNoStrayArgs(argv, 'component-update', ['--id', '--name', '--description', '--lead']);
        assertOptionValueProvided(argv, '--id', 'component-update');
        assertOptionValueProvided(argv, '--name', 'component-update');
        assertOptionValueProvided(argv, '--description', 'component-update');
        assertOptionValueProvided(argv, '--lead', 'component-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        const lead = parseOption(argv, '--lead')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta component-update requires --id <COMPONENT_ID>');
        }
        return service.componentUpdate(id, {
            ...(name ? { name } : {}),
            ...(description ? { description } : {}),
            ...(lead ? { lead } : {}),
        });
    }
    if (action === 'component-delete') {
        assertNoUnsupportedOptions(argv, 'component-delete', ['--id']);
        assertNoStrayArgs(argv, 'component-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'component-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta component-delete requires --id <COMPONENT_ID>');
        }
        return service.componentDelete(id);
    }
    if (action === 'component-issue-counts') {
        assertNoUnsupportedOptions(argv, 'component-issue-counts', ['--id']);
        assertNoStrayArgs(argv, 'component-issue-counts', ['--id']);
        assertOptionValueProvided(argv, '--id', 'component-issue-counts');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta component-issue-counts requires --id <COMPONENT_ID>');
        }
        return service.componentIssueCounts(id);
    }
    if (action === 'version-create') {
        assertNoUnsupportedOptions(argv, 'version-create', ['--project', '--name', '--description']);
        assertNoStrayArgs(argv, 'version-create', ['--project', '--name', '--description']);
        assertOptionValueProvided(argv, '--project', 'version-create');
        assertOptionValueProvided(argv, '--name', 'version-create');
        assertOptionValueProvided(argv, '--description', 'version-create');
        const project = parseOption(argv, '--project')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'meta version-create requires --project <KEY>');
        }
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta version-create requires --name <NAME>');
        }
        return service.versionCreate({ project, name, ...(description ? { description } : {}) });
    }
    if (action === 'version-update') {
        assertNoUnsupportedOptions(argv, 'version-update', ['--id', '--name', '--description']);
        assertNoStrayArgs(argv, 'version-update', ['--id', '--name', '--description']);
        assertOptionValueProvided(argv, '--id', 'version-update');
        assertOptionValueProvided(argv, '--name', 'version-update');
        assertOptionValueProvided(argv, '--description', 'version-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta version-update requires --id <VERSION_ID>');
        }
        return service.versionUpdate(id, {
            ...(name ? { name } : {}),
            ...(description ? { description } : {}),
        });
    }
    if (action === 'version-delete') {
        assertNoUnsupportedOptions(argv, 'version-delete', ['--id', '--move-fix-to', '--move-affected-to', '--custom-field-replacements']);
        assertNoStrayArgs(argv, 'version-delete', ['--id', '--move-fix-to', '--move-affected-to', '--custom-field-replacements']);
        assertOptionValueProvided(argv, '--id', 'version-delete');
        assertOptionValueProvided(argv, '--move-fix-to', 'version-delete');
        assertOptionValueProvided(argv, '--move-affected-to', 'version-delete');
        assertOptionValueProvided(argv, '--custom-field-replacements', 'version-delete');
        const id = parseOption(argv, '--id')?.trim();
        const moveFixTo = parseOption(argv, '--move-fix-to')?.trim();
        const moveAffectedTo = parseOption(argv, '--move-affected-to')?.trim();
        const customFieldReplacementsRaw = parseOption(argv, '--custom-field-replacements')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta version-delete requires --id <VERSION_ID>');
        }
        if (!moveFixTo) {
            throw new CliError('VALIDATION_ERROR', 'meta version-delete requires --move-fix-to <VERSION_ID>');
        }
        if (!moveAffectedTo) {
            throw new CliError('VALIDATION_ERROR', 'meta version-delete requires --move-affected-to <VERSION_ID>');
        }
        let customFieldReplacementList;
        if (customFieldReplacementsRaw) {
            try {
                customFieldReplacementList = JSON.parse(customFieldReplacementsRaw);
            }
            catch {
                throw new CliError('VALIDATION_ERROR', 'meta version-delete --custom-field-replacements must be valid JSON');
            }
        }
        return service.versionDelete(id, {
            moveFixIssuesTo: moveFixTo,
            moveAffectedIssuesTo: moveAffectedTo,
            ...(customFieldReplacementList !== undefined ? { customFieldReplacementList } : {}),
        });
    }
    if (action === 'version-issue-counts') {
        assertNoUnsupportedOptions(argv, 'version-issue-counts', ['--id']);
        assertNoStrayArgs(argv, 'version-issue-counts', ['--id']);
        assertOptionValueProvided(argv, '--id', 'version-issue-counts');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta version-issue-counts requires --id <VERSION_ID>');
        }
        return service.versionIssueCounts(id);
    }
    if (action === 'version-unresolved-count') {
        assertNoUnsupportedOptions(argv, 'version-unresolved-count', ['--id']);
        assertNoStrayArgs(argv, 'version-unresolved-count', ['--id']);
        assertOptionValueProvided(argv, '--id', 'version-unresolved-count');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta version-unresolved-count requires --id <VERSION_ID>');
        }
        return service.versionUnresolvedCount(id);
    }
    if (action === 'project-create') {
        assertNoUnsupportedOptions(argv, 'project-create', ['--key', '--name', '--lead', '--project-type']);
        assertNoStrayArgs(argv, 'project-create', ['--key', '--name', '--lead', '--project-type']);
        assertOptionValueProvided(argv, '--key', 'project-create');
        assertOptionValueProvided(argv, '--name', 'project-create');
        assertOptionValueProvided(argv, '--lead', 'project-create');
        assertOptionValueProvided(argv, '--project-type', 'project-create');
        const key = parseOption(argv, '--key')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const lead = parseOption(argv, '--lead')?.trim();
        const projectTypeKey = parseOption(argv, '--project-type')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta project-create requires --key <KEY>');
        }
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta project-create requires --name <NAME>');
        }
        if (!lead) {
            throw new CliError('VALIDATION_ERROR', 'meta project-create requires --lead <USERNAME>');
        }
        return service.projectCreate({
            key,
            name,
            lead,
            ...(projectTypeKey ? { projectTypeKey } : {}),
        });
    }
    if (action === 'project-update') {
        assertNoUnsupportedOptions(argv, 'project-update', ['--key', '--name', '--lead', '--description']);
        assertNoStrayArgs(argv, 'project-update', ['--key', '--name', '--lead', '--description']);
        assertOptionValueProvided(argv, '--key', 'project-update');
        assertOptionValueProvided(argv, '--name', 'project-update');
        assertOptionValueProvided(argv, '--lead', 'project-update');
        assertOptionValueProvided(argv, '--description', 'project-update');
        const key = parseOption(argv, '--key')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const lead = parseOption(argv, '--lead')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta project-update requires --key <KEY>');
        }
        return service.projectUpdate(key, {
            ...(name ? { name } : {}),
            ...(lead ? { lead } : {}),
            ...(description ? { description } : {}),
        });
    }
    if (action === 'project-delete') {
        assertNoUnsupportedOptions(argv, 'project-delete', ['--key']);
        assertNoStrayArgs(argv, 'project-delete', ['--key']);
        assertOptionValueProvided(argv, '--key', 'project-delete');
        const key = parseOption(argv, '--key')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta project-delete requires --key <KEY>');
        }
        return service.projectDelete(key);
    }
    if (action === 'project-role-set-actors') {
        assertNoUnsupportedOptions(argv, 'project-role-set-actors', ['--project', '--id', '--users']);
        assertNoStrayArgs(argv, 'project-role-set-actors', ['--project', '--id', '--users']);
        assertOptionValueProvided(argv, '--project', 'project-role-set-actors');
        assertOptionValueProvided(argv, '--id', 'project-role-set-actors');
        assertOptionValueProvided(argv, '--users', 'project-role-set-actors');
        const project = parseOption(argv, '--project')?.trim();
        const id = parseOption(argv, '--id')?.trim();
        const usersRaw = parseOption(argv, '--users')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-set-actors requires --project <KEY>');
        }
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-set-actors requires --id <ROLE_ID>');
        }
        if (!usersRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-set-actors requires --users <USER1,USER2,...>');
        }
        const users = usersRaw.split(',').map((s) => s.trim()).filter(Boolean);
        return service.projectRoleSetActors(project, id, { user: users });
    }
    if (action === 'project-role-add-actors') {
        assertNoUnsupportedOptions(argv, 'project-role-add-actors', ['--project', '--id', '--users']);
        assertNoStrayArgs(argv, 'project-role-add-actors', ['--project', '--id', '--users']);
        assertOptionValueProvided(argv, '--project', 'project-role-add-actors');
        assertOptionValueProvided(argv, '--id', 'project-role-add-actors');
        assertOptionValueProvided(argv, '--users', 'project-role-add-actors');
        const project = parseOption(argv, '--project')?.trim();
        const id = parseOption(argv, '--id')?.trim();
        const usersRaw = parseOption(argv, '--users')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-add-actors requires --project <KEY>');
        }
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-add-actors requires --id <ROLE_ID>');
        }
        if (!usersRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-add-actors requires --users <USER1,USER2,...>');
        }
        const users = usersRaw.split(',').map((s) => s.trim()).filter(Boolean);
        return service.projectRoleAddActors(project, id, { user: users });
    }
    if (action === 'project-role-remove-actors') {
        assertNoUnsupportedOptions(argv, 'project-role-remove-actors', ['--project', '--id', '--user']);
        assertNoStrayArgs(argv, 'project-role-remove-actors', ['--project', '--id', '--user']);
        assertOptionValueProvided(argv, '--project', 'project-role-remove-actors');
        assertOptionValueProvided(argv, '--id', 'project-role-remove-actors');
        assertOptionValueProvided(argv, '--user', 'project-role-remove-actors');
        const project = parseOption(argv, '--project')?.trim();
        const id = parseOption(argv, '--id')?.trim();
        const user = parseOption(argv, '--user')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-remove-actors requires --project <KEY>');
        }
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-remove-actors requires --id <ROLE_ID>');
        }
        if (!user) {
            throw new CliError('VALIDATION_ERROR', 'meta project-role-remove-actors requires --user <USERNAME>');
        }
        return service.projectRoleRemoveActors(project, id, user);
    }
    if (action === 'project-property-set') {
        assertNoUnsupportedOptions(argv, 'project-property-set', ['--project', '--property', '--value']);
        assertNoStrayArgs(argv, 'project-property-set', ['--project', '--property', '--value']);
        assertOptionValueProvided(argv, '--project', 'project-property-set');
        assertOptionValueProvided(argv, '--property', 'project-property-set');
        assertOptionValueProvided(argv, '--value', 'project-property-set');
        const project = parseOption(argv, '--project')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        const valueRaw = parseOption(argv, '--value')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'meta project-property-set requires --project <KEY>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta project-property-set requires --property <PROPERTY_KEY>');
        }
        if (!valueRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta project-property-set requires --value <JSON_VALUE>');
        }
        let parsed;
        try {
            parsed = JSON.parse(valueRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta project-property-set --value must be valid JSON');
        }
        return service.projectPropertySet(project, property, parsed);
    }
    if (action === 'project-property-delete') {
        assertNoUnsupportedOptions(argv, 'project-property-delete', ['--project', '--property']);
        assertNoStrayArgs(argv, 'project-property-delete', ['--project', '--property']);
        assertOptionValueProvided(argv, '--project', 'project-property-delete');
        assertOptionValueProvided(argv, '--property', 'project-property-delete');
        const project = parseOption(argv, '--project')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'meta project-property-delete requires --project <KEY>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta project-property-delete requires --property <PROPERTY_KEY>');
        }
        return service.projectPropertyDelete(project, property);
    }
    if (action === 'project-category-create') {
        assertNoUnsupportedOptions(argv, 'project-category-create', ['--name', '--description']);
        assertNoStrayArgs(argv, 'project-category-create', ['--name', '--description']);
        assertOptionValueProvided(argv, '--name', 'project-category-create');
        assertOptionValueProvided(argv, '--description', 'project-category-create');
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta project-category-create requires --name <NAME>');
        }
        return service.projectCategoryCreate({ name, ...(description ? { description } : {}) });
    }
    if (action === 'project-category-update') {
        assertNoUnsupportedOptions(argv, 'project-category-update', ['--id', '--name', '--description']);
        assertNoStrayArgs(argv, 'project-category-update', ['--id', '--name', '--description']);
        assertOptionValueProvided(argv, '--id', 'project-category-update');
        assertOptionValueProvided(argv, '--name', 'project-category-update');
        assertOptionValueProvided(argv, '--description', 'project-category-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta project-category-update requires --id <CATEGORY_ID>');
        }
        return service.projectCategoryUpdate(id, {
            ...(name ? { name } : {}),
            ...(description ? { description } : {}),
        });
    }
    if (action === 'project-category-delete') {
        assertNoUnsupportedOptions(argv, 'project-category-delete', ['--id']);
        assertNoStrayArgs(argv, 'project-category-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'project-category-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta project-category-delete requires --id <CATEGORY_ID>');
        }
        return service.projectCategoryDelete(id);
    }
    if (action === 'group-create') {
        assertNoUnsupportedOptions(argv, 'group-create', ['--name']);
        assertNoStrayArgs(argv, 'group-create', ['--name']);
        assertOptionValueProvided(argv, '--name', 'group-create');
        const name = parseOption(argv, '--name')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta group-create requires --name <NAME>');
        }
        return service.groupCreate(name);
    }
    if (action === 'group-delete') {
        assertNoUnsupportedOptions(argv, 'group-delete', ['--name']);
        assertNoStrayArgs(argv, 'group-delete', ['--name']);
        assertOptionValueProvided(argv, '--name', 'group-delete');
        const name = parseOption(argv, '--name')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta group-delete requires --name <NAME>');
        }
        return service.groupDelete(name);
    }
    if (action === 'group-add-user') {
        assertNoUnsupportedOptions(argv, 'group-add-user', ['--group', '--user']);
        assertNoStrayArgs(argv, 'group-add-user', ['--group', '--user']);
        assertOptionValueProvided(argv, '--group', 'group-add-user');
        assertOptionValueProvided(argv, '--user', 'group-add-user');
        const group = parseOption(argv, '--group')?.trim();
        const user = parseOption(argv, '--user')?.trim();
        if (!group) {
            throw new CliError('VALIDATION_ERROR', 'meta group-add-user requires --group <NAME>');
        }
        if (!user) {
            throw new CliError('VALIDATION_ERROR', 'meta group-add-user requires --user <USERNAME>');
        }
        return service.groupAddUser(group, user);
    }
    if (action === 'group-remove-user') {
        assertNoUnsupportedOptions(argv, 'group-remove-user', ['--group', '--user']);
        assertNoStrayArgs(argv, 'group-remove-user', ['--group', '--user']);
        assertOptionValueProvided(argv, '--group', 'group-remove-user');
        assertOptionValueProvided(argv, '--user', 'group-remove-user');
        const group = parseOption(argv, '--group')?.trim();
        const user = parseOption(argv, '--user')?.trim();
        if (!group) {
            throw new CliError('VALIDATION_ERROR', 'meta group-remove-user requires --group <NAME>');
        }
        if (!user) {
            throw new CliError('VALIDATION_ERROR', 'meta group-remove-user requires --user <USERNAME>');
        }
        return service.groupRemoveUser(group, user);
    }
    if (action === 'user-create') {
        assertNoUnsupportedOptions(argv, 'user-create', ['--username', '--email', '--display-name']);
        assertNoStrayArgs(argv, 'user-create', ['--username', '--email', '--display-name']);
        assertOptionValueProvided(argv, '--username', 'user-create');
        assertOptionValueProvided(argv, '--email', 'user-create');
        assertOptionValueProvided(argv, '--display-name', 'user-create');
        const username = parseOption(argv, '--username')?.trim();
        const email = parseOption(argv, '--email')?.trim();
        const displayName = parseOption(argv, '--display-name')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-create requires --username <USERNAME>');
        }
        if (!email) {
            throw new CliError('VALIDATION_ERROR', 'meta user-create requires --email <EMAIL>');
        }
        if (!displayName) {
            throw new CliError('VALIDATION_ERROR', 'meta user-create requires --display-name <DISPLAY_NAME>');
        }
        return service.userCreate({ name: username, emailAddress: email, displayName });
    }
    if (action === 'user-update') {
        assertNoUnsupportedOptions(argv, 'user-update', ['--username', '--email', '--display-name']);
        assertNoStrayArgs(argv, 'user-update', ['--username', '--email', '--display-name']);
        assertOptionValueProvided(argv, '--username', 'user-update');
        assertOptionValueProvided(argv, '--email', 'user-update');
        assertOptionValueProvided(argv, '--display-name', 'user-update');
        const username = parseOption(argv, '--username')?.trim();
        const email = parseOption(argv, '--email')?.trim();
        const displayName = parseOption(argv, '--display-name')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-update requires --username <USERNAME>');
        }
        return service.userUpdate({
            name: username,
            ...(email ? { emailAddress: email } : {}),
            ...(displayName ? { displayName } : {}),
        });
    }
    if (action === 'user-delete') {
        assertNoUnsupportedOptions(argv, 'user-delete', ['--username']);
        assertNoStrayArgs(argv, 'user-delete', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-delete');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-delete requires --username <USERNAME>');
        }
        return service.userDelete(username);
    }
    if (action === 'link-type-get') {
        assertNoUnsupportedOptions(argv, 'link-type-get', ['--id']);
        assertNoStrayArgs(argv, 'link-type-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'link-type-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta link-type-get requires --id <LINK_TYPE_ID>');
        }
        return service.linkTypeGet(id);
    }
    if (action === 'link-type-create') {
        assertNoUnsupportedOptions(argv, 'link-type-create', ['--name', '--inward', '--outward']);
        assertNoStrayArgs(argv, 'link-type-create', ['--name', '--inward', '--outward']);
        assertOptionValueProvided(argv, '--name', 'link-type-create');
        assertOptionValueProvided(argv, '--inward', 'link-type-create');
        assertOptionValueProvided(argv, '--outward', 'link-type-create');
        const name = parseOption(argv, '--name')?.trim();
        const inward = parseOption(argv, '--inward')?.trim();
        const outward = parseOption(argv, '--outward')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta link-type-create requires --name <NAME>');
        }
        if (!inward) {
            throw new CliError('VALIDATION_ERROR', 'meta link-type-create requires --inward <INWARD>');
        }
        if (!outward) {
            throw new CliError('VALIDATION_ERROR', 'meta link-type-create requires --outward <OUTWARD>');
        }
        return service.linkTypeCreate({ name, inward, outward });
    }
    if (action === 'link-type-update') {
        assertNoUnsupportedOptions(argv, 'link-type-update', ['--id', '--name', '--inward', '--outward']);
        assertNoStrayArgs(argv, 'link-type-update', ['--id', '--name', '--inward', '--outward']);
        assertOptionValueProvided(argv, '--id', 'link-type-update');
        assertOptionValueProvided(argv, '--name', 'link-type-update');
        assertOptionValueProvided(argv, '--inward', 'link-type-update');
        assertOptionValueProvided(argv, '--outward', 'link-type-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const inward = parseOption(argv, '--inward')?.trim();
        const outward = parseOption(argv, '--outward')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta link-type-update requires --id <LINK_TYPE_ID>');
        }
        return service.linkTypeUpdate(id, {
            ...(name ? { name } : {}),
            ...(inward ? { inward } : {}),
            ...(outward ? { outward } : {}),
        });
    }
    if (action === 'link-type-delete') {
        assertNoUnsupportedOptions(argv, 'link-type-delete', ['--id']);
        assertNoStrayArgs(argv, 'link-type-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'link-type-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta link-type-delete requires --id <LINK_TYPE_ID>');
        }
        return service.linkTypeDelete(id);
    }
    if (action === 'issue-type-create') {
        assertNoUnsupportedOptions(argv, 'issue-type-create', ['--name', '--type', '--description']);
        assertNoStrayArgs(argv, 'issue-type-create', ['--name', '--type', '--description']);
        assertOptionValueProvided(argv, '--name', 'issue-type-create');
        assertOptionValueProvided(argv, '--type', 'issue-type-create');
        assertOptionValueProvided(argv, '--description', 'issue-type-create');
        const name = parseOption(argv, '--name')?.trim();
        const type = parseOption(argv, '--type')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-create requires --name <NAME>');
        }
        return service.issueTypeCreate({
            name,
            ...(type ? { type } : {}),
            ...(description ? { description } : {}),
        });
    }
    if (action === 'issue-type-update') {
        assertNoUnsupportedOptions(argv, 'issue-type-update', ['--id', '--name', '--description']);
        assertNoStrayArgs(argv, 'issue-type-update', ['--id', '--name', '--description']);
        assertOptionValueProvided(argv, '--id', 'issue-type-update');
        assertOptionValueProvided(argv, '--name', 'issue-type-update');
        assertOptionValueProvided(argv, '--description', 'issue-type-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-update requires --id <ISSUE_TYPE_ID>');
        }
        return service.issueTypeUpdate(id, {
            ...(name ? { name } : {}),
            ...(description ? { description } : {}),
        });
    }
    if (action === 'issue-type-delete') {
        assertNoUnsupportedOptions(argv, 'issue-type-delete', ['--id']);
        assertNoStrayArgs(argv, 'issue-type-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'issue-type-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-delete requires --id <ISSUE_TYPE_ID>');
        }
        return service.issueTypeDelete(id);
    }
    if (action === 'role-create') {
        assertNoUnsupportedOptions(argv, 'role-create', ['--name', '--description']);
        assertNoStrayArgs(argv, 'role-create', ['--name', '--description']);
        assertOptionValueProvided(argv, '--name', 'role-create');
        assertOptionValueProvided(argv, '--description', 'role-create');
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta role-create requires --name <NAME>');
        }
        return service.roleCreate({ name, ...(description ? { description } : {}) });
    }
    if (action === 'role-update') {
        assertNoUnsupportedOptions(argv, 'role-update', ['--id', '--name', '--description']);
        assertNoStrayArgs(argv, 'role-update', ['--id', '--name', '--description']);
        assertOptionValueProvided(argv, '--id', 'role-update');
        assertOptionValueProvided(argv, '--name', 'role-update');
        assertOptionValueProvided(argv, '--description', 'role-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta role-update requires --id <ROLE_ID>');
        }
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta role-update requires --name <NAME>');
        }
        return service.roleUpdate(id, { name, ...(description ? { description } : {}) });
    }
    if (action === 'role-delete') {
        assertNoUnsupportedOptions(argv, 'role-delete', ['--id']);
        assertNoStrayArgs(argv, 'role-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'role-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta role-delete requires --id <ROLE_ID>');
        }
        return service.roleDelete(id);
    }
    if (action === 'field-create') {
        assertNoUnsupportedOptions(argv, 'field-create', ['--name', '--type', '--searcher-key']);
        assertNoStrayArgs(argv, 'field-create', ['--name', '--type', '--searcher-key']);
        assertOptionValueProvided(argv, '--name', 'field-create');
        assertOptionValueProvided(argv, '--type', 'field-create');
        assertOptionValueProvided(argv, '--searcher-key', 'field-create');
        const name = parseOption(argv, '--name')?.trim();
        const type = parseOption(argv, '--type')?.trim();
        const searcherKey = parseOption(argv, '--searcher-key')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta field-create requires --name <NAME>');
        }
        if (!type) {
            throw new CliError('VALIDATION_ERROR', 'meta field-create requires --type <TYPE>');
        }
        return service.fieldCreate({ name, type, ...(searcherKey ? { searcherKey } : {}) });
    }
    if (action === 'status-categories') {
        assertNoUnsupportedOptions(argv, 'status-categories', []);
        assertNoStrayArgs(argv, 'status-categories', []);
        return service.statusCategories();
    }
    if (action === 'status-category-get') {
        assertNoUnsupportedOptions(argv, 'status-category-get', ['--id']);
        assertNoStrayArgs(argv, 'status-category-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'status-category-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta status-category-get requires --id <CATEGORY_ID>');
        }
        return service.statusCategoryGet(id);
    }
    if (action === 'issue-security-schemes') {
        assertNoUnsupportedOptions(argv, 'issue-security-schemes', []);
        assertNoStrayArgs(argv, 'issue-security-schemes', []);
        return service.issueSecuritySchemes();
    }
    if (action === 'issue-security-scheme-get') {
        assertNoUnsupportedOptions(argv, 'issue-security-scheme-get', ['--id']);
        assertNoStrayArgs(argv, 'issue-security-scheme-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'issue-security-scheme-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-security-scheme-get requires --id <SCHEME_ID>');
        }
        return service.issueSecuritySchemeGet(id);
    }
    if (action === 'security-level-get') {
        assertNoUnsupportedOptions(argv, 'security-level-get', ['--id']);
        assertNoStrayArgs(argv, 'security-level-get', ['--id']);
        assertOptionValueProvided(argv, '--id', 'security-level-get');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta security-level-get requires --id <LEVEL_ID>');
        }
        return service.securityLevelGet(id);
    }
    if (action === 'custom-field-option') {
        assertNoUnsupportedOptions(argv, 'custom-field-option', ['--id']);
        assertNoStrayArgs(argv, 'custom-field-option', ['--id']);
        assertOptionValueProvided(argv, '--id', 'custom-field-option');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta custom-field-option requires --id <OPTION_ID>');
        }
        return service.customFieldOption(id);
    }
    if (action === 'configuration') {
        assertNoUnsupportedOptions(argv, 'configuration', []);
        assertNoStrayArgs(argv, 'configuration', []);
        return service.configuration();
    }
    if (action === 'project-validate-key') {
        assertNoUnsupportedOptions(argv, 'project-validate-key', ['--key']);
        assertNoStrayArgs(argv, 'project-validate-key', ['--key']);
        assertOptionValueProvided(argv, '--key', 'project-validate-key');
        const key = parseOption(argv, '--key')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta project-validate-key requires --key <PROJECT_KEY>');
        }
        return service.projectValidateKey(key);
    }
    if (action === 'attachment-expand-human') {
        assertNoUnsupportedOptions(argv, 'attachment-expand-human', ['--id']);
        assertNoStrayArgs(argv, 'attachment-expand-human', ['--id']);
        assertOptionValueProvided(argv, '--id', 'attachment-expand-human');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta attachment-expand-human requires --id <ATTACHMENT_ID>');
        }
        return service.attachmentExpandHuman(id);
    }
    if (action === 'attachment-expand-raw') {
        assertNoUnsupportedOptions(argv, 'attachment-expand-raw', ['--id']);
        assertNoStrayArgs(argv, 'attachment-expand-raw', ['--id']);
        assertOptionValueProvided(argv, '--id', 'attachment-expand-raw');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta attachment-expand-raw requires --id <ATTACHMENT_ID>');
        }
        return service.attachmentExpandRaw(id);
    }
    if (action === 'issue-type-scheme-create') {
        assertNoUnsupportedOptions(argv, 'issue-type-scheme-create', ['--name', '--description']);
        assertNoStrayArgs(argv, 'issue-type-scheme-create', ['--name', '--description']);
        assertOptionValueProvided(argv, '--name', 'issue-type-scheme-create');
        assertOptionValueProvided(argv, '--description', 'issue-type-scheme-create');
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-scheme-create requires --name <NAME>');
        }
        return service.issueTypeSchemeCreate({ name, ...(description ? { description } : {}) });
    }
    if (action === 'issue-type-scheme-update') {
        assertNoUnsupportedOptions(argv, 'issue-type-scheme-update', ['--id', '--name', '--description']);
        assertNoStrayArgs(argv, 'issue-type-scheme-update', ['--id', '--name', '--description']);
        assertOptionValueProvided(argv, '--id', 'issue-type-scheme-update');
        assertOptionValueProvided(argv, '--name', 'issue-type-scheme-update');
        assertOptionValueProvided(argv, '--description', 'issue-type-scheme-update');
        const id = parseOption(argv, '--id')?.trim();
        const name = parseOption(argv, '--name')?.trim();
        const description = parseOption(argv, '--description')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-scheme-update requires --id <SCHEME_ID>');
        }
        return service.issueTypeSchemeUpdate(id, {
            ...(name ? { name } : {}),
            ...(description ? { description } : {}),
        });
    }
    if (action === 'issue-type-scheme-delete') {
        assertNoUnsupportedOptions(argv, 'issue-type-scheme-delete', ['--id']);
        assertNoStrayArgs(argv, 'issue-type-scheme-delete', ['--id']);
        assertOptionValueProvided(argv, '--id', 'issue-type-scheme-delete');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-scheme-delete requires --id <SCHEME_ID>');
        }
        return service.issueTypeSchemeDelete(id);
    }
    if (action === 'worklog-deleted') {
        assertNoUnsupportedOptions(argv, 'worklog-deleted', ['--since']);
        assertNoStrayArgs(argv, 'worklog-deleted', ['--since']);
        assertOptionValueProvided(argv, '--since', 'worklog-deleted');
        const sinceStr = parseOption(argv, '--since')?.trim();
        const since = sinceStr ? Number.parseInt(sinceStr, 10) : undefined;
        if (sinceStr && (!Number.isFinite(since) || since === undefined)) {
            throw new CliError('VALIDATION_ERROR', 'meta worklog-deleted --since must be an integer');
        }
        return service.worklogDeleted(since);
    }
    if (action === 'worklog-updated') {
        assertNoUnsupportedOptions(argv, 'worklog-updated', ['--since']);
        assertNoStrayArgs(argv, 'worklog-updated', ['--since']);
        assertOptionValueProvided(argv, '--since', 'worklog-updated');
        const sinceStr = parseOption(argv, '--since')?.trim();
        const since = sinceStr ? Number.parseInt(sinceStr, 10) : undefined;
        if (sinceStr && (!Number.isFinite(since) || since === undefined)) {
            throw new CliError('VALIDATION_ERROR', 'meta worklog-updated --since must be an integer');
        }
        return service.worklogUpdated(since);
    }
    if (action === 'worklog-list') {
        assertNoUnsupportedOptions(argv, 'worklog-list', ['--ids']);
        assertNoStrayArgs(argv, 'worklog-list', ['--ids']);
        assertOptionValueProvided(argv, '--ids', 'worklog-list');
        const idsRaw = parseOption(argv, '--ids')?.trim();
        if (!idsRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta worklog-list requires --ids <ID1,ID2,...>');
        }
        const ids = idsRaw.split(',').map(s => Number(s.trim())).filter(n => Number.isFinite(n));
        return service.worklogBulkGet(ids);
    }
    if (action === 'comment-properties') {
        assertNoUnsupportedOptions(argv, 'comment-properties', ['--id']);
        assertNoStrayArgs(argv, 'comment-properties', ['--id']);
        assertOptionValueProvided(argv, '--id', 'comment-properties');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta comment-properties requires --id <COMMENT_ID>');
        }
        return service.commentProperties(id);
    }
    if (action === 'comment-property-get') {
        assertNoUnsupportedOptions(argv, 'comment-property-get', ['--id', '--property']);
        assertNoStrayArgs(argv, 'comment-property-get', ['--id', '--property']);
        assertOptionValueProvided(argv, '--id', 'comment-property-get');
        assertOptionValueProvided(argv, '--property', 'comment-property-get');
        const id = parseOption(argv, '--id')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta comment-property-get requires --id <COMMENT_ID>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta comment-property-get requires --property <PROPERTY_KEY>');
        }
        return service.commentPropertyGet(id, property);
    }
    if (action === 'comment-property-set') {
        assertNoUnsupportedOptions(argv, 'comment-property-set', ['--id', '--property', '--value']);
        assertNoStrayArgs(argv, 'comment-property-set', ['--id', '--property', '--value']);
        assertOptionValueProvided(argv, '--id', 'comment-property-set');
        assertOptionValueProvided(argv, '--property', 'comment-property-set');
        assertOptionValueProvided(argv, '--value', 'comment-property-set');
        const id = parseOption(argv, '--id')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        const valueRaw = parseOption(argv, '--value')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta comment-property-set requires --id <COMMENT_ID>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta comment-property-set requires --property <PROPERTY_KEY>');
        }
        if (!valueRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta comment-property-set requires --value <JSON_VALUE>');
        }
        let parsed;
        try {
            parsed = JSON.parse(valueRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta comment-property-set --value must be valid JSON');
        }
        return service.commentPropertySet(id, property, parsed);
    }
    if (action === 'comment-property-delete') {
        assertNoUnsupportedOptions(argv, 'comment-property-delete', ['--id', '--property']);
        assertNoStrayArgs(argv, 'comment-property-delete', ['--id', '--property']);
        assertOptionValueProvided(argv, '--id', 'comment-property-delete');
        assertOptionValueProvided(argv, '--property', 'comment-property-delete');
        const id = parseOption(argv, '--id')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta comment-property-delete requires --id <COMMENT_ID>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta comment-property-delete requires --property <PROPERTY_KEY>');
        }
        return service.commentPropertyDelete(id, property);
    }
    if (action === 'dashboard-item-properties') {
        assertNoUnsupportedOptions(argv, 'dashboard-item-properties', ['--dashboard', '--item']);
        assertNoStrayArgs(argv, 'dashboard-item-properties', ['--dashboard', '--item']);
        assertOptionValueProvided(argv, '--dashboard', 'dashboard-item-properties');
        assertOptionValueProvided(argv, '--item', 'dashboard-item-properties');
        const dashboard = parseOption(argv, '--dashboard')?.trim();
        const item = parseOption(argv, '--item')?.trim();
        if (!dashboard) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-properties requires --dashboard <DASHBOARD_ID>');
        }
        if (!item) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-properties requires --item <ITEM_ID>');
        }
        return service.dashboardItemProperties(dashboard, item);
    }
    if (action === 'dashboard-item-property-get') {
        assertNoUnsupportedOptions(argv, 'dashboard-item-property-get', ['--dashboard', '--item', '--property']);
        assertNoStrayArgs(argv, 'dashboard-item-property-get', ['--dashboard', '--item', '--property']);
        assertOptionValueProvided(argv, '--dashboard', 'dashboard-item-property-get');
        assertOptionValueProvided(argv, '--item', 'dashboard-item-property-get');
        assertOptionValueProvided(argv, '--property', 'dashboard-item-property-get');
        const dashboard = parseOption(argv, '--dashboard')?.trim();
        const item = parseOption(argv, '--item')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        if (!dashboard) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-get requires --dashboard <DASHBOARD_ID>');
        }
        if (!item) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-get requires --item <ITEM_ID>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-get requires --property <PROPERTY_KEY>');
        }
        return service.dashboardItemPropertyGet(dashboard, item, property);
    }
    if (action === 'dashboard-item-property-set') {
        assertNoUnsupportedOptions(argv, 'dashboard-item-property-set', ['--dashboard', '--item', '--property', '--value']);
        assertNoStrayArgs(argv, 'dashboard-item-property-set', ['--dashboard', '--item', '--property', '--value']);
        assertOptionValueProvided(argv, '--dashboard', 'dashboard-item-property-set');
        assertOptionValueProvided(argv, '--item', 'dashboard-item-property-set');
        assertOptionValueProvided(argv, '--property', 'dashboard-item-property-set');
        assertOptionValueProvided(argv, '--value', 'dashboard-item-property-set');
        const dashboard = parseOption(argv, '--dashboard')?.trim();
        const item = parseOption(argv, '--item')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        const valueRaw = parseOption(argv, '--value')?.trim();
        if (!dashboard) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-set requires --dashboard <DASHBOARD_ID>');
        }
        if (!item) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-set requires --item <ITEM_ID>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-set requires --property <PROPERTY_KEY>');
        }
        if (!valueRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-set requires --value <JSON_VALUE>');
        }
        let parsed;
        try {
            parsed = JSON.parse(valueRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-set --value must be valid JSON');
        }
        return service.dashboardItemPropertySet(dashboard, item, property, parsed);
    }
    if (action === 'dashboard-item-property-delete') {
        assertNoUnsupportedOptions(argv, 'dashboard-item-property-delete', ['--dashboard', '--item', '--property']);
        assertNoStrayArgs(argv, 'dashboard-item-property-delete', ['--dashboard', '--item', '--property']);
        assertOptionValueProvided(argv, '--dashboard', 'dashboard-item-property-delete');
        assertOptionValueProvided(argv, '--item', 'dashboard-item-property-delete');
        assertOptionValueProvided(argv, '--property', 'dashboard-item-property-delete');
        const dashboard = parseOption(argv, '--dashboard')?.trim();
        const item = parseOption(argv, '--item')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        if (!dashboard) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-delete requires --dashboard <DASHBOARD_ID>');
        }
        if (!item) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-delete requires --item <ITEM_ID>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta dashboard-item-property-delete requires --property <PROPERTY_KEY>');
        }
        return service.dashboardItemPropertyDelete(dashboard, item, property);
    }
    if (action === 'user-properties') {
        assertNoUnsupportedOptions(argv, 'user-properties', ['--username']);
        assertNoStrayArgs(argv, 'user-properties', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-properties');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-properties requires --username <USERNAME>');
        }
        return service.userProperties(username);
    }
    if (action === 'user-property-get') {
        assertNoUnsupportedOptions(argv, 'user-property-get', ['--username', '--property']);
        assertNoStrayArgs(argv, 'user-property-get', ['--username', '--property']);
        assertOptionValueProvided(argv, '--username', 'user-property-get');
        assertOptionValueProvided(argv, '--property', 'user-property-get');
        const username = parseOption(argv, '--username')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-property-get requires --username <USERNAME>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta user-property-get requires --property <PROPERTY_KEY>');
        }
        return service.userPropertyGet(username, property);
    }
    if (action === 'user-property-set') {
        assertNoUnsupportedOptions(argv, 'user-property-set', ['--username', '--property', '--value']);
        assertNoStrayArgs(argv, 'user-property-set', ['--username', '--property', '--value']);
        assertOptionValueProvided(argv, '--username', 'user-property-set');
        assertOptionValueProvided(argv, '--property', 'user-property-set');
        assertOptionValueProvided(argv, '--value', 'user-property-set');
        const username = parseOption(argv, '--username')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        const valueRaw = parseOption(argv, '--value')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-property-set requires --username <USERNAME>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta user-property-set requires --property <PROPERTY_KEY>');
        }
        if (!valueRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta user-property-set requires --value <JSON_VALUE>');
        }
        let parsed;
        try {
            parsed = JSON.parse(valueRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta user-property-set --value must be valid JSON');
        }
        return service.userPropertySet(username, property, parsed);
    }
    if (action === 'user-property-delete') {
        assertNoUnsupportedOptions(argv, 'user-property-delete', ['--username', '--property']);
        assertNoStrayArgs(argv, 'user-property-delete', ['--username', '--property']);
        assertOptionValueProvided(argv, '--username', 'user-property-delete');
        assertOptionValueProvided(argv, '--property', 'user-property-delete');
        const username = parseOption(argv, '--username')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-property-delete requires --username <USERNAME>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta user-property-delete requires --property <PROPERTY_KEY>');
        }
        return service.userPropertyDelete(username, property);
    }
    if (action === 'my-preferences') {
        assertNoUnsupportedOptions(argv, 'my-preferences', []);
        assertNoStrayArgs(argv, 'my-preferences', []);
        return service.myPreferences();
    }
    if (action === 'my-preferences-set') {
        assertNoUnsupportedOptions(argv, 'my-preferences-set', ['--key', '--value']);
        assertNoStrayArgs(argv, 'my-preferences-set', ['--key', '--value']);
        assertOptionValueProvided(argv, '--key', 'my-preferences-set');
        assertOptionValueProvided(argv, '--value', 'my-preferences-set');
        const key = parseOption(argv, '--key')?.trim();
        const valueRaw = parseOption(argv, '--value')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta my-preferences-set requires --key <KEY>');
        }
        if (!valueRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta my-preferences-set requires --value <JSON_VALUE>');
        }
        let parsed;
        try {
            parsed = JSON.parse(valueRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta my-preferences-set --value must be valid JSON');
        }
        return service.myPreferencesSet(key, parsed);
    }
    if (action === 'filter-permissions') {
        assertNoUnsupportedOptions(argv, 'filter-permissions', ['--id']);
        assertNoStrayArgs(argv, 'filter-permissions', ['--id']);
        assertOptionValueProvided(argv, '--id', 'filter-permissions');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-permissions requires --id <FILTER_ID>');
        }
        return service.filterPermissions(id);
    }
    if (action === 'filter-permission-add') {
        assertNoUnsupportedOptions(argv, 'filter-permission-add', ['--id', '--payload-json']);
        assertNoStrayArgs(argv, 'filter-permission-add', ['--id', '--payload-json']);
        assertOptionValueProvided(argv, '--id', 'filter-permission-add');
        assertOptionValueProvided(argv, '--payload-json', 'filter-permission-add');
        const id = parseOption(argv, '--id')?.trim();
        const payloadRaw = parseOption(argv, '--payload-json')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-permission-add requires --id <FILTER_ID>');
        }
        if (!payloadRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-permission-add requires --payload-json <JSON>');
        }
        let parsed;
        try {
            parsed = JSON.parse(payloadRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta filter-permission-add --payload-json must be valid JSON');
        }
        return service.filterPermissionAdd(id, parsed);
    }
    if (action === 'filter-permission-delete') {
        assertNoUnsupportedOptions(argv, 'filter-permission-delete', ['--filter', '--permission']);
        assertNoStrayArgs(argv, 'filter-permission-delete', ['--filter', '--permission']);
        assertOptionValueProvided(argv, '--filter', 'filter-permission-delete');
        assertOptionValueProvided(argv, '--permission', 'filter-permission-delete');
        const filterId = parseOption(argv, '--filter')?.trim();
        const permissionId = parseOption(argv, '--permission')?.trim();
        if (!filterId) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-permission-delete requires --filter <FILTER_ID>');
        }
        if (!permissionId) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-permission-delete requires --permission <PERMISSION_ID>');
        }
        return service.filterPermissionDelete(filterId, permissionId);
    }
    if (action === 'issue-type-properties') {
        assertNoUnsupportedOptions(argv, 'issue-type-properties', ['--id']);
        assertNoStrayArgs(argv, 'issue-type-properties', ['--id']);
        assertOptionValueProvided(argv, '--id', 'issue-type-properties');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-properties requires --id <ISSUE_TYPE_ID>');
        }
        return service.issueTypeProperties(id);
    }
    if (action === 'issue-type-property-get') {
        assertNoUnsupportedOptions(argv, 'issue-type-property-get', ['--id', '--property']);
        assertNoStrayArgs(argv, 'issue-type-property-get', ['--id', '--property']);
        assertOptionValueProvided(argv, '--id', 'issue-type-property-get');
        assertOptionValueProvided(argv, '--property', 'issue-type-property-get');
        const id = parseOption(argv, '--id')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-property-get requires --id <ISSUE_TYPE_ID>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-property-get requires --property <PROPERTY_KEY>');
        }
        return service.issueTypePropertyGet(id, property);
    }
    if (action === 'issue-type-property-set') {
        assertNoUnsupportedOptions(argv, 'issue-type-property-set', ['--id', '--property', '--value']);
        assertNoStrayArgs(argv, 'issue-type-property-set', ['--id', '--property', '--value']);
        assertOptionValueProvided(argv, '--id', 'issue-type-property-set');
        assertOptionValueProvided(argv, '--property', 'issue-type-property-set');
        assertOptionValueProvided(argv, '--value', 'issue-type-property-set');
        const id = parseOption(argv, '--id')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        const valueRaw = parseOption(argv, '--value')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-property-set requires --id <ISSUE_TYPE_ID>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-property-set requires --property <PROPERTY_KEY>');
        }
        if (!valueRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-property-set requires --value <JSON_VALUE>');
        }
        let parsed;
        try {
            parsed = JSON.parse(valueRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-property-set --value must be valid JSON');
        }
        return service.issueTypePropertySet(id, property, parsed);
    }
    if (action === 'issue-type-property-delete') {
        assertNoUnsupportedOptions(argv, 'issue-type-property-delete', ['--id', '--property']);
        assertNoStrayArgs(argv, 'issue-type-property-delete', ['--id', '--property']);
        assertOptionValueProvided(argv, '--id', 'issue-type-property-delete');
        assertOptionValueProvided(argv, '--property', 'issue-type-property-delete');
        const id = parseOption(argv, '--id')?.trim();
        const property = parseOption(argv, '--property')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-property-delete requires --id <ISSUE_TYPE_ID>');
        }
        if (!property) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-property-delete requires --property <PROPERTY_KEY>');
        }
        return service.issueTypePropertyDelete(id, property);
    }
    if (action === 'issue-type-alternatives') {
        assertNoUnsupportedOptions(argv, 'issue-type-alternatives', ['--id']);
        assertNoStrayArgs(argv, 'issue-type-alternatives', ['--id']);
        assertOptionValueProvided(argv, '--id', 'issue-type-alternatives');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-alternatives requires --id <ISSUE_TYPE_ID>');
        }
        return service.issueTypeAlternatives(id);
    }
    if (action === 'projects-picker') {
        assertNoUnsupportedOptions(argv, 'projects-picker', ['--query']);
        assertNoStrayArgs(argv, 'projects-picker', ['--query']);
        assertOptionValueProvided(argv, '--query', 'projects-picker');
        const query = parseOption(argv, '--query')?.trim();
        if (!query) {
            throw new CliError('VALIDATION_ERROR', 'meta projects-picker requires --query <TEXT>');
        }
        return service.projectsPicker(query);
    }
    if (action === 'user-columns') {
        assertNoUnsupportedOptions(argv, 'user-columns', ['--username']);
        assertNoStrayArgs(argv, 'user-columns', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-columns');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-columns requires --username <USERNAME>');
        }
        return service.userColumns(username);
    }
    if (action === 'user-columns-set') {
        assertNoUnsupportedOptions(argv, 'user-columns-set', ['--username', '--columns']);
        assertNoStrayArgs(argv, 'user-columns-set', ['--username', '--columns']);
        assertOptionValueProvided(argv, '--username', 'user-columns-set');
        assertOptionValueProvided(argv, '--columns', 'user-columns-set');
        const username = parseOption(argv, '--username')?.trim();
        const columnsRaw = parseOption(argv, '--columns')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-columns-set requires --username <USERNAME>');
        }
        if (!columnsRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta user-columns-set requires --columns <COL1,COL2,...>');
        }
        const columns = columnsRaw.split(',').map((s) => s.trim()).filter(Boolean);
        return service.userColumnsSet(username, columns);
    }
    if (action === 'assignable-multi-project') {
        assertNoUnsupportedOptions(argv, 'assignable-multi-project', ['--projects', '--query']);
        assertNoStrayArgs(argv, 'assignable-multi-project', ['--projects', '--query']);
        assertOptionValueProvided(argv, '--projects', 'assignable-multi-project');
        assertOptionValueProvided(argv, '--query', 'assignable-multi-project');
        const projects = parseOption(argv, '--projects')?.trim();
        const query = parseOption(argv, '--query')?.trim();
        if (!projects) {
            throw new CliError('VALIDATION_ERROR', 'meta assignable-multi-project requires --projects <KEY1,KEY2,...>');
        }
        return service.assignableMultiProject(projects, query);
    }
    if (action === 'user-view-issue-search') {
        assertNoUnsupportedOptions(argv, 'user-view-issue-search', ['--query']);
        assertNoStrayArgs(argv, 'user-view-issue-search', ['--query']);
        assertOptionValueProvided(argv, '--query', 'user-view-issue-search');
        const query = parseOption(argv, '--query')?.trim();
        if (!query) {
            throw new CliError('VALIDATION_ERROR', 'meta user-view-issue-search requires --query <TEXT>');
        }
        return service.userViewIssueSearch(query);
    }
    if (action === 'myself-update') {
        assertNoUnsupportedOptions(argv, 'myself-update', ['--payload-json']);
        assertNoStrayArgs(argv, 'myself-update', ['--payload-json']);
        assertOptionValueProvided(argv, '--payload-json', 'myself-update');
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'meta myself-update requires --payload-json <JSON>');
        }
        let parsed;
        try {
            parsed = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta myself-update --payload-json must be valid JSON');
        }
        return service.myselfUpdate(parsed);
    }
    if (action === 'myself-password') {
        assertNoUnsupportedOptions(argv, 'myself-password', ['--password']);
        assertNoStrayArgs(argv, 'myself-password', ['--password']);
        assertOptionValueProvided(argv, '--password', 'myself-password');
        const password = parseOption(argv, '--password')?.trim();
        if (!password) {
            throw new CliError('VALIDATION_ERROR', 'meta myself-password requires --password <PASSWORD>');
        }
        return service.myselfPassword(password);
    }
    if (action === 'my-preferences-delete') {
        assertNoUnsupportedOptions(argv, 'my-preferences-delete', ['--key']);
        assertNoStrayArgs(argv, 'my-preferences-delete', ['--key']);
        assertOptionValueProvided(argv, '--key', 'my-preferences-delete');
        const key = parseOption(argv, '--key')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta my-preferences-delete requires --key <KEY>');
        }
        return service.myPreferencesDelete(key);
    }
    if (action === 'user-a11y-settings') {
        assertNoUnsupportedOptions(argv, 'user-a11y-settings', ['--username']);
        assertNoStrayArgs(argv, 'user-a11y-settings', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-a11y-settings');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-a11y-settings requires --username <USERNAME>');
        }
        return service.userA11ySettings(username);
    }
    if (action === 'version-merge') {
        assertNoUnsupportedOptions(argv, 'version-merge', ['--id', '--to']);
        assertNoStrayArgs(argv, 'version-merge', ['--id', '--to']);
        assertOptionValueProvided(argv, '--id', 'version-merge');
        assertOptionValueProvided(argv, '--to', 'version-merge');
        const id = parseOption(argv, '--id')?.trim();
        const to = parseOption(argv, '--to')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta version-merge requires --id <VERSION_ID>');
        }
        if (!to) {
            throw new CliError('VALIDATION_ERROR', 'meta version-merge requires --to <TARGET_VERSION_ID>');
        }
        return service.versionMerge(id, to);
    }
    if (action === 'version-move') {
        assertNoUnsupportedOptions(argv, 'version-move', ['--id', '--position']);
        assertNoStrayArgs(argv, 'version-move', ['--id', '--position']);
        assertOptionValueProvided(argv, '--id', 'version-move');
        assertOptionValueProvided(argv, '--position', 'version-move');
        const id = parseOption(argv, '--id')?.trim();
        const positionRaw = parseOption(argv, '--position')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta version-move requires --id <VERSION_ID>');
        }
        if (!positionRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta version-move requires --position <JSON>');
        }
        let parsed;
        try {
            parsed = JSON.parse(positionRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta version-move --position must be valid JSON');
        }
        return service.versionMove(id, parsed);
    }
    if (action === 'version-remove-and-swap') {
        assertNoUnsupportedOptions(argv, 'version-remove-and-swap', ['--id', '--payload-json']);
        assertNoStrayArgs(argv, 'version-remove-and-swap', ['--id', '--payload-json']);
        assertOptionValueProvided(argv, '--id', 'version-remove-and-swap');
        assertOptionValueProvided(argv, '--payload-json', 'version-remove-and-swap');
        const id = parseOption(argv, '--id')?.trim();
        const payloadRaw = parseOption(argv, '--payload-json')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta version-remove-and-swap requires --id <VERSION_ID>');
        }
        if (!payloadRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta version-remove-and-swap requires --payload-json <JSON>');
        }
        let parsed;
        try {
            parsed = JSON.parse(payloadRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta version-remove-and-swap --payload-json must be valid JSON');
        }
        return service.versionRemoveAndSwap(id, parsed);
    }
    if (action === 'version-remote-links') {
        assertNoUnsupportedOptions(argv, 'version-remote-links', ['--id']);
        assertNoStrayArgs(argv, 'version-remote-links', ['--id']);
        assertOptionValueProvided(argv, '--id', 'version-remote-links');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta version-remote-links requires --id <VERSION_ID>');
        }
        return service.versionRemoteLinks(id);
    }
    if (action === 'version-remote-link-create') {
        assertNoUnsupportedOptions(argv, 'version-remote-link-create', ['--id', '--payload-json']);
        assertNoStrayArgs(argv, 'version-remote-link-create', ['--id', '--payload-json']);
        assertOptionValueProvided(argv, '--id', 'version-remote-link-create');
        assertOptionValueProvided(argv, '--payload-json', 'version-remote-link-create');
        const id = parseOption(argv, '--id')?.trim();
        const payloadRaw = parseOption(argv, '--payload-json')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta version-remote-link-create requires --id <VERSION_ID>');
        }
        if (!payloadRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta version-remote-link-create requires --payload-json <JSON>');
        }
        let parsed;
        try {
            parsed = JSON.parse(payloadRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta version-remote-link-create --payload-json must be valid JSON');
        }
        return service.versionRemoteLinkCreate(id, parsed);
    }
    if (action === 'version-remote-link-delete') {
        assertNoUnsupportedOptions(argv, 'version-remote-link-delete', ['--id', '--global-id']);
        assertNoStrayArgs(argv, 'version-remote-link-delete', ['--id', '--global-id']);
        assertOptionValueProvided(argv, '--id', 'version-remote-link-delete');
        assertOptionValueProvided(argv, '--global-id', 'version-remote-link-delete');
        const id = parseOption(argv, '--id')?.trim();
        const globalId = parseOption(argv, '--global-id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta version-remote-link-delete requires --id <VERSION_ID>');
        }
        if (!globalId) {
            throw new CliError('VALIDATION_ERROR', 'meta version-remote-link-delete requires --global-id <GLOBAL_ID>');
        }
        return service.versionRemoteLinkDelete(id, globalId);
    }
    if (action === 'project-archive') {
        assertNoUnsupportedOptions(argv, 'project-archive', ['--key']);
        assertNoStrayArgs(argv, 'project-archive', ['--key']);
        assertOptionValueProvided(argv, '--key', 'project-archive');
        const key = parseOption(argv, '--key')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta project-archive requires --key <PROJECT_KEY>');
        }
        return service.projectArchive(key);
    }
    if (action === 'project-restore') {
        assertNoUnsupportedOptions(argv, 'project-restore', ['--key']);
        assertNoStrayArgs(argv, 'project-restore', ['--key']);
        assertOptionValueProvided(argv, '--key', 'project-restore');
        const key = parseOption(argv, '--key')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta project-restore requires --key <PROJECT_KEY>');
        }
        return service.projectRestore(key);
    }
    if (action === 'project-change-type') {
        assertNoUnsupportedOptions(argv, 'project-change-type', ['--key', '--type']);
        assertNoStrayArgs(argv, 'project-change-type', ['--key', '--type']);
        assertOptionValueProvided(argv, '--key', 'project-change-type');
        assertOptionValueProvided(argv, '--type', 'project-change-type');
        const key = parseOption(argv, '--key')?.trim();
        const type = parseOption(argv, '--type')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta project-change-type requires --key <PROJECT_KEY>');
        }
        if (!type) {
            throw new CliError('VALIDATION_ERROR', 'meta project-change-type requires --type <NEW_TYPE>');
        }
        return service.projectChangeType(key, type);
    }
    if (action === 'project-permission-scheme-set') {
        assertNoUnsupportedOptions(argv, 'project-permission-scheme-set', ['--key', '--id']);
        assertNoStrayArgs(argv, 'project-permission-scheme-set', ['--key', '--id']);
        assertOptionValueProvided(argv, '--key', 'project-permission-scheme-set');
        assertOptionValueProvided(argv, '--id', 'project-permission-scheme-set');
        const key = parseOption(argv, '--key')?.trim();
        const id = parseOption(argv, '--id')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta project-permission-scheme-set requires --key <PROJECT_KEY>');
        }
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta project-permission-scheme-set requires --id <SCHEME_ID>');
        }
        return service.projectPermissionSchemeSet(key, id);
    }
    if (action === 'project-priority-scheme-set') {
        assertNoUnsupportedOptions(argv, 'project-priority-scheme-set', ['--key', '--id']);
        assertNoStrayArgs(argv, 'project-priority-scheme-set', ['--key', '--id']);
        assertOptionValueProvided(argv, '--key', 'project-priority-scheme-set');
        assertOptionValueProvided(argv, '--id', 'project-priority-scheme-set');
        const key = parseOption(argv, '--key')?.trim();
        const id = parseOption(argv, '--id')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta project-priority-scheme-set requires --key <PROJECT_KEY>');
        }
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta project-priority-scheme-set requires --id <SCHEME_ID>');
        }
        return service.projectPrioritySchemeSet(key, id);
    }
    if (action === 'project-priority-scheme-delete') {
        assertNoUnsupportedOptions(argv, 'project-priority-scheme-delete', ['--key']);
        assertNoStrayArgs(argv, 'project-priority-scheme-delete', ['--key']);
        assertOptionValueProvided(argv, '--key', 'project-priority-scheme-delete');
        const key = parseOption(argv, '--key')?.trim();
        if (!key) {
            throw new CliError('VALIDATION_ERROR', 'meta project-priority-scheme-delete requires --key <PROJECT_KEY>');
        }
        return service.projectPrioritySchemeDelete(key);
    }
    if (action === 'issue-type-scheme-associations-set') {
        assertNoUnsupportedOptions(argv, 'issue-type-scheme-associations-set', ['--id', '--projects']);
        assertNoStrayArgs(argv, 'issue-type-scheme-associations-set', ['--id', '--projects']);
        assertOptionValueProvided(argv, '--id', 'issue-type-scheme-associations-set');
        assertOptionValueProvided(argv, '--projects', 'issue-type-scheme-associations-set');
        const id = parseOption(argv, '--id')?.trim();
        const projectsRaw = parseOption(argv, '--projects')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-scheme-associations-set requires --id <SCHEME_ID>');
        }
        if (!projectsRaw) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-scheme-associations-set requires --projects <KEY1,KEY2,...>');
        }
        const projects = projectsRaw.split(',').map((s) => s.trim()).filter(Boolean);
        return service.issueTypeSchemeAssociationsSet(id, projects);
    }
    if (action === 'issue-type-scheme-association-remove') {
        assertNoUnsupportedOptions(argv, 'issue-type-scheme-association-remove', ['--id', '--project']);
        assertNoStrayArgs(argv, 'issue-type-scheme-association-remove', ['--id', '--project']);
        assertOptionValueProvided(argv, '--id', 'issue-type-scheme-association-remove');
        assertOptionValueProvided(argv, '--project', 'issue-type-scheme-association-remove');
        const id = parseOption(argv, '--id')?.trim();
        const project = parseOption(argv, '--project')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-scheme-association-remove requires --id <SCHEME_ID>');
        }
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'meta issue-type-scheme-association-remove requires --project <PROJECT_KEY>');
        }
        return service.issueTypeSchemeAssociationRemove(id, project);
    }
    if (action === 'statuses-page') {
        assertNoUnsupportedOptions(argv, 'statuses-page', ['--start-at', '--max-results']);
        assertNoStrayArgs(argv, 'statuses-page', ['--start-at', '--max-results']);
        assertOptionValueProvided(argv, '--start-at', 'statuses-page');
        assertOptionValueProvided(argv, '--max-results', 'statuses-page');
        const startAt = parseOptionalInteger(argv, '--start-at');
        const maxResults = parseOptionalInteger(argv, '--max-results');
        return service.statusesPage({
            ...(startAt !== undefined ? { startAt } : {}),
            ...(maxResults !== undefined ? { maxResults } : {}),
        });
    }
    if (action === 'priorities-page') {
        assertNoUnsupportedOptions(argv, 'priorities-page', ['--start-at', '--max-results']);
        assertNoStrayArgs(argv, 'priorities-page', ['--start-at', '--max-results']);
        assertOptionValueProvided(argv, '--start-at', 'priorities-page');
        assertOptionValueProvided(argv, '--max-results', 'priorities-page');
        const startAt = parseOptionalInteger(argv, '--start-at');
        const maxResults = parseOptionalInteger(argv, '--max-results');
        return service.prioritiesPage({
            ...(startAt !== undefined ? { startAt } : {}),
            ...(maxResults !== undefined ? { maxResults } : {}),
        });
    }
    if (action === 'resolutions-page') {
        assertNoUnsupportedOptions(argv, 'resolutions-page', ['--start-at', '--max-results']);
        assertNoStrayArgs(argv, 'resolutions-page', ['--start-at', '--max-results']);
        assertOptionValueProvided(argv, '--start-at', 'resolutions-page');
        assertOptionValueProvided(argv, '--max-results', 'resolutions-page');
        const startAt = parseOptionalInteger(argv, '--start-at');
        const maxResults = parseOptionalInteger(argv, '--max-results');
        return service.resolutionsPage({
            ...(startAt !== undefined ? { startAt } : {}),
            ...(maxResults !== undefined ? { maxResults } : {}),
        });
    }
    if (action === 'issue-types-page') {
        assertNoUnsupportedOptions(argv, 'issue-types-page', ['--start-at', '--max-results']);
        assertNoStrayArgs(argv, 'issue-types-page', ['--start-at', '--max-results']);
        assertOptionValueProvided(argv, '--start-at', 'issue-types-page');
        assertOptionValueProvided(argv, '--max-results', 'issue-types-page');
        const startAt = parseOptionalInteger(argv, '--start-at');
        const maxResults = parseOptionalInteger(argv, '--max-results');
        return service.issueTypesPage({
            ...(startAt !== undefined ? { startAt } : {}),
            ...(maxResults !== undefined ? { maxResults } : {}),
        });
    }
    if (action === 'components-page') {
        assertNoUnsupportedOptions(argv, 'components-page', ['--start-at', '--max-results']);
        assertNoStrayArgs(argv, 'components-page', ['--start-at', '--max-results']);
        assertOptionValueProvided(argv, '--start-at', 'components-page');
        assertOptionValueProvided(argv, '--max-results', 'components-page');
        const startAt = parseOptionalInteger(argv, '--start-at');
        const maxResults = parseOptionalInteger(argv, '--max-results');
        return service.componentsPage({
            ...(startAt !== undefined ? { startAt } : {}),
            ...(maxResults !== undefined ? { maxResults } : {}),
        });
    }
    if (action === 'project-versions-page') {
        assertNoUnsupportedOptions(argv, 'project-versions-page', ['--project', '--start-at', '--max-results']);
        assertNoStrayArgs(argv, 'project-versions-page', ['--project', '--start-at', '--max-results']);
        assertOptionValueProvided(argv, '--project', 'project-versions-page');
        assertOptionValueProvided(argv, '--start-at', 'project-versions-page');
        assertOptionValueProvided(argv, '--max-results', 'project-versions-page');
        const project = parseOption(argv, '--project')?.trim();
        if (!project) {
            throw new CliError('VALIDATION_ERROR', 'meta project-versions-page requires --project <KEY>');
        }
        const startAt = parseOptionalInteger(argv, '--start-at');
        const maxResults = parseOptionalInteger(argv, '--max-results');
        return service.projectVersionsPage(project, {
            ...(startAt !== undefined ? { startAt } : {}),
            ...(maxResults !== undefined ? { maxResults } : {}),
        });
    }
    if (action === 'filter-default-share-scope') {
        assertNoUnsupportedOptions(argv, 'filter-default-share-scope', []);
        assertNoStrayArgs(argv, 'filter-default-share-scope', []);
        return service.filterDefaultShareScope();
    }
    if (action === 'filter-default-share-scope-set') {
        assertNoUnsupportedOptions(argv, 'filter-default-share-scope-set', ['--scope']);
        assertNoStrayArgs(argv, 'filter-default-share-scope-set', ['--scope']);
        assertOptionValueProvided(argv, '--scope', 'filter-default-share-scope-set');
        const scope = parseOption(argv, '--scope')?.trim();
        if (!scope) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-default-share-scope-set requires --scope <SCOPE>');
        }
        return service.filterDefaultShareScopeSet(scope);
    }
    if (action === 'filter-columns-reset') {
        assertNoUnsupportedOptions(argv, 'filter-columns-reset', ['--id']);
        assertNoStrayArgs(argv, 'filter-columns-reset', ['--id']);
        assertOptionValueProvided(argv, '--id', 'filter-columns-reset');
        const id = parseOption(argv, '--id')?.trim();
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'meta filter-columns-reset requires --id <FILTER_ID>');
        }
        return service.filterColumnsReset(id);
    }
    if (action === 'user-columns-reset') {
        assertNoUnsupportedOptions(argv, 'user-columns-reset', ['--username']);
        assertNoStrayArgs(argv, 'user-columns-reset', ['--username']);
        assertOptionValueProvided(argv, '--username', 'user-columns-reset');
        const username = parseOption(argv, '--username')?.trim();
        if (!username) {
            throw new CliError('VALIDATION_ERROR', 'meta user-columns-reset requires --username <USERNAME>');
        }
        return service.userColumnsReset(username);
    }
    if (action === 'password-policy-create-user') {
        assertNoUnsupportedOptions(argv, 'password-policy-create-user', ['--payload-json']);
        assertNoStrayArgs(argv, 'password-policy-create-user', ['--payload-json']);
        assertOptionValueProvided(argv, '--payload-json', 'password-policy-create-user');
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'meta password-policy-create-user requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta password-policy-create-user --payload-json must be valid JSON');
        }
        return service.passwordPolicyCreateUser(payload);
    }
    if (action === 'password-policy-update-user') {
        assertNoUnsupportedOptions(argv, 'password-policy-update-user', ['--payload-json']);
        assertNoStrayArgs(argv, 'password-policy-update-user', ['--payload-json']);
        assertOptionValueProvided(argv, '--payload-json', 'password-policy-update-user');
        const payloadJson = parseOption(argv, '--payload-json')?.trim();
        if (!payloadJson) {
            throw new CliError('VALIDATION_ERROR', 'meta password-policy-update-user requires --payload-json <JSON>');
        }
        let payload;
        try {
            payload = JSON.parse(payloadJson);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'meta password-policy-update-user --payload-json must be valid JSON');
        }
        return service.passwordPolicyUpdateUser(payload);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported meta action: ${action}`);
}
