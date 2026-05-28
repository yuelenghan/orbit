import { assertNoStrayArgs, assertNoUnsupportedOptions, parseJsonOption, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createRepositoryService } from '../services/repository-service.js';
export const SUPPORTED_REPO_ACTIONS = ['list', 'get', 'create', 'update', 'delete', 'fork', 'setting-get', 'setting-create', 'setting-update', 'setting-delete', 'browse', 'raw', 'content', 'file-upsert', 'files', 'files-path', 'archive', 'pr-settings', 'pr-settings-update', 'default-reviewer-conditions', 'default-reviewer-conditions-create', 'default-reviewer-conditions-update', 'default-reviewer-conditions-delete', 'project-default-reviewer-conditions', 'project-default-reviewer-conditions-create', 'project-default-reviewer-conditions-update', 'project-default-reviewer-conditions-delete', 'required-reviewers', 'branch-restrictions', 'branch-restrictions-create', 'branch-restriction-get', 'branch-restriction-delete', 'default-tasks', 'default-tasks-create', 'default-tasks-update', 'default-tasks-delete', 'default-tasks-clear', 'diff', 'diff-path', 'auto-decline-get', 'auto-decline-set', 'auto-decline-delete', 'auto-merge-get', 'auto-merge-set', 'auto-merge-delete', 'watch', 'unwatch', 'label-list', 'label-add', 'label-remove', 'last-modified', 'last-modified-path', 'attachment-get', 'attachment-delete', 'attachment-metadata-get', 'attachment-metadata-set', 'attachment-metadata-delete', 'reviewer-group-list', 'reviewer-group-create', 'reviewer-group-get', 'reviewer-group-update', 'reviewer-group-delete', 'reviewer-group-users', 'search', 'readme', 'contributing', 'license', 'forks', 'project-branch-restriction-get', 'project-branch-restriction-delete', 'sync-status', 'sync-disable', 'sync', 'changes', 'patch', 'recent-repos', 'branch-info', 'ref-change-activities', 'ref-change-activities-branches', 'hook-scripts', 'hook-script-set', 'hook-script-remove', 'default-branch-get', 'default-branch-set', 'recreate', 'related'];
const REPO_ACTION_SUMMARIES = {
    list: 'List repositories in a project',
    get: 'Get one repository',
    create: 'Create one repository',
    update: 'Update one repository metadata',
    delete: 'Delete one repository',
    fork: 'Fork one repository into another project',
    'setting-get': 'Get one repository setting by key',
    'setting-create': 'Create one repository setting by key',
    'setting-update': 'Update one repository setting by key',
    'setting-delete': 'Delete one repository setting by key',
    browse: 'Browse repository tree or file metadata',
    raw: 'Read raw file content',
    content: 'Read file content from browse endpoint',
    'file-upsert': 'Create or update a UTF-8 text file on a branch',
    files: 'List files in a repository directory',
    'files-path': 'List files in a repository subdirectory',
    archive: 'Read repository archive stream metadata',
    'pr-settings': 'Read repository pull request restriction settings',
    'pr-settings-update': 'Update repository pull request restriction settings',
    'default-reviewer-conditions': 'List repository default reviewer conditions',
    'default-reviewer-conditions-create': 'Create repository default reviewer conditions',
    'default-reviewer-conditions-update': 'Update repository default reviewer condition by ID',
    'default-reviewer-conditions-delete': 'Delete repository default reviewer condition by ID',
    'project-default-reviewer-conditions': 'List project default reviewer conditions',
    'project-default-reviewer-conditions-create': 'Create project default reviewer conditions',
    'project-default-reviewer-conditions-update': 'Update project default reviewer condition by ID',
    'project-default-reviewer-conditions-delete': 'Delete project default reviewer condition by ID',
    'required-reviewers': 'Get required reviewers for PR creation',
    'branch-restrictions': 'List project or repository branch restrictions',
    'branch-restrictions-create': 'Create repository branch restrictions',
    'branch-restriction-get': 'Get a single branch restriction by ID',
    'branch-restriction-delete': 'Delete a single branch restriction by ID',
    'default-tasks': 'List project or repository default tasks',
    'default-tasks-create': 'Create project or repository default tasks',
    'default-tasks-update': 'Update project or repository default tasks',
    'default-tasks-delete': 'Delete project or repository default tasks',
    'default-tasks-clear': 'Clear project or repository default tasks',
    diff: 'Get repository diff',
    'diff-path': 'Get diff for a specific path',
    'auto-decline-get': 'Get auto-decline settings',
    'auto-decline-set': 'Create or update auto-decline settings',
    'auto-decline-delete': 'Delete auto-decline settings',
    'auto-merge-get': 'Get auto-merge settings',
    'auto-merge-set': 'Create or update auto-merge settings',
    'auto-merge-delete': 'Delete auto-merge settings',
    watch: 'Watch repository',
    unwatch: 'Stop watching repository',
    'label-list': 'List repository labels',
    'label-add': 'Add label to repository',
    'label-remove': 'Remove label from repository',
    'last-modified': 'Get last modified info',
    'last-modified-path': 'Get last modified info for a specific path',
    'attachment-get': 'Get attachment',
    'attachment-delete': 'Delete attachment',
    'attachment-metadata-get': 'Get attachment metadata',
    'attachment-metadata-set': 'Save attachment metadata',
    'attachment-metadata-delete': 'Delete attachment metadata',
    'reviewer-group-list': 'List reviewer groups for a repository',
    'reviewer-group-create': 'Create a reviewer group for a repository',
    'reviewer-group-get': 'Get a reviewer group by ID',
    'reviewer-group-update': 'Update a reviewer group by ID',
    'reviewer-group-delete': 'Delete a reviewer group by ID',
    'reviewer-group-users': 'List users in a reviewer group',
    search: 'Search for repositories across all projects',
    readme: 'Get repository README content',
    contributing: 'Get repository contributing guidelines',
    license: 'Get repository license',
    forks: 'List repository forks',
    'project-branch-restriction-get': 'Get a project ref restriction by ID',
    'project-branch-restriction-delete': 'Delete a project ref restriction by ID',
    'sync-status': 'Get fork synchronization status',
    'sync-disable': 'Disable fork synchronization',
    sync: 'Manual fork synchronization',
    changes: 'Get changes in a repository',
    patch: 'Get patch content',
    'recent-repos': 'Get recently accessed repositories',
    'branch-info': 'Get branch info by commit',
    'ref-change-activities': 'Get ref change activity log',
    'ref-change-activities-branches': 'Get branches with ref change activities',
    'hook-scripts': 'List configured hook scripts for repository',
    'hook-script-set': 'Create or update a hook script assignment',
    'hook-script-remove': 'Remove a hook script from repository',
    'default-branch-get': 'Get repository default branch',
    'default-branch-set': 'Set repository default branch',
    recreate: 'Retry failed repository creation',
    related: 'Get related repositories',
};
const REPO_ACTION_HELP = {
    list: [
        'bitbucket repo list',
        '',
        'Usage:',
        '  bitbucket repo list --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    get: [
        'bitbucket repo get',
        '',
        'Usage:',
        '  bitbucket repo get --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    create: [
        'bitbucket repo create',
        '',
        'Usage:',
        '  bitbucket repo create --project <KEY> --name <name> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --name <name>',
        '',
        'Optional options:',
        '  --scm <scmId>',
        '  --forkable <true|false>',
        '  --public <true|false>',
    ].join('\n'),
    update: [
        'bitbucket repo update',
        '',
        'Usage:',
        '  bitbucket repo update --project <KEY> --repo <slug> [--name <name>] [--description <text>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options (at least one required):',
        '  --name <name>',
        '  --description <text>',
    ].join('\n'),
    delete: [
        'bitbucket repo delete',
        '',
        'Usage:',
        '  bitbucket repo delete --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    fork: [
        'bitbucket repo fork',
        '',
        'Usage:',
        '  bitbucket repo fork --project <KEY> --repo <slug> --target-project <KEY> [--name <name>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --target-project <KEY>',
        '',
        'Optional options:',
        '  --name <name>',
    ].join('\n'),
    'setting-get': [
        'bitbucket repo setting-get',
        '',
        'Usage:',
        '  bitbucket repo setting-get --project <KEY> --repo <slug> --key <property-key>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <property-key>',
    ].join('\n'),
    'setting-create': [
        'bitbucket repo setting-create',
        '',
        'Usage:',
        "  bitbucket repo setting-create --project <KEY> --repo <slug> --key <property-key> --value '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <property-key>',
        "  --value '<json>'",
    ].join('\n'),
    'setting-update': [
        'bitbucket repo setting-update',
        '',
        'Usage:',
        "  bitbucket repo setting-update --project <KEY> --repo <slug> --key <property-key> --value '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <property-key>',
        "  --value '<json>'",
    ].join('\n'),
    'setting-delete': [
        'bitbucket repo setting-delete',
        '',
        'Usage:',
        '  bitbucket repo setting-delete --project <KEY> --repo <slug> --key <property-key>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --key <property-key>',
    ].join('\n'),
    browse: [
        'bitbucket repo browse',
        '',
        'Usage:',
        '  bitbucket repo browse --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --path <path>',
        '  --at <ref>',
    ].join('\n'),
    raw: [
        'bitbucket repo raw',
        '',
        'Usage:',
        '  bitbucket repo raw --project <KEY> --repo <slug> --path <path> [--at <ref>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --path <path>',
        '',
        'Optional options:',
        '  --at <ref>',
    ].join('\n'),
    content: [
        'bitbucket repo content',
        '',
        'Usage:',
        '  bitbucket repo content --project <KEY> --repo <slug> --path <path> [--at <ref>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --path <path>',
        '',
        'Optional options:',
        '  --at <ref>',
    ].join('\n'),
    'file-upsert': [
        'bitbucket repo file-upsert',
        '',
        'Usage:',
        '  bitbucket repo file-upsert --project <KEY> --repo <slug> --branch <ref> --path <path> --content <text> --message <text>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --branch <ref>',
        '  --path <path>',
        '  --content <text>',
        '  --message <text>',
    ].join('\n'),
    files: [
        'bitbucket repo files',
        '',
        'Usage:',
        '  bitbucket repo files --project <KEY> --repo <slug> [--at <ref>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --at <ref>',
    ].join('\n'),
    'files-path': [
        'bitbucket repo files-path',
        '',
        'Usage:',
        '  bitbucket repo files-path --project <KEY> --repo <slug> --path <path> [--at <ref>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --path <path>',
        '',
        'Optional options:',
        '  --at <ref>',
    ].join('\n'),
    archive: [
        'bitbucket repo archive',
        '',
        'Usage:',
        '  bitbucket repo archive --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --path <path>',
        '  --filename <name>',
        '  --at <ref>',
        '  --prefix <prefix>',
        '  --format <format>',
    ].join('\n'),
    'pr-settings': [
        'bitbucket repo pr-settings',
        '',
        'Usage:',
        '  bitbucket repo pr-settings --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'pr-settings-update': [
        'bitbucket repo pr-settings-update',
        '',
        'Usage:',
        '  bitbucket repo pr-settings-update --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options (at least one required):',
        '  --required-approvers <N>',
        '  --required-all-tasks-complete <true|false>',
        '  --required-successful-builds <N>',
    ].join('\n'),
    'default-reviewer-conditions': [
        'bitbucket repo default-reviewer-conditions',
        '',
        'Usage:',
        '  bitbucket repo default-reviewer-conditions --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'default-reviewer-conditions-create': [
        'bitbucket repo default-reviewer-conditions-create',
        '',
        'Usage:',
        "  bitbucket repo default-reviewer-conditions-create --project <KEY> --repo <slug> --value '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        "  --value '<json>'",
    ].join('\n'),
    'default-reviewer-conditions-update': [
        'bitbucket repo default-reviewer-conditions-update',
        '',
        'Usage:',
        "  bitbucket repo default-reviewer-conditions-update --project <KEY> --repo <slug> --condition-id <ID> --value '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --condition-id <ID>',
        "  --value '<json>'",
    ].join('\n'),
    'default-reviewer-conditions-delete': [
        'bitbucket repo default-reviewer-conditions-delete',
        '',
        'Usage:',
        '  bitbucket repo default-reviewer-conditions-delete --project <KEY> --repo <slug> --condition-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --condition-id <ID>',
    ].join('\n'),
    'project-default-reviewer-conditions': [
        'bitbucket repo project-default-reviewer-conditions',
        '',
        'Usage:',
        '  bitbucket repo project-default-reviewer-conditions --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'project-default-reviewer-conditions-create': [
        'bitbucket repo project-default-reviewer-conditions-create',
        '',
        'Usage:',
        "  bitbucket repo project-default-reviewer-conditions-create --project <KEY> --value '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        "  --value '<json>'",
    ].join('\n'),
    'project-default-reviewer-conditions-update': [
        'bitbucket repo project-default-reviewer-conditions-update',
        '',
        'Usage:',
        "  bitbucket repo project-default-reviewer-conditions-update --project <KEY> --condition-id <ID> --value '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --condition-id <ID>',
        "  --value '<json>'",
    ].join('\n'),
    'project-default-reviewer-conditions-delete': [
        'bitbucket repo project-default-reviewer-conditions-delete',
        '',
        'Usage:',
        '  bitbucket repo project-default-reviewer-conditions-delete --project <KEY> --condition-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --condition-id <ID>',
    ].join('\n'),
    'required-reviewers': [
        'bitbucket repo required-reviewers',
        '',
        'Usage:',
        '  bitbucket repo required-reviewers --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --source-ref <ref>',
        '  --target-ref <ref>',
        '  --source-repo-id <id>',
        '  --target-repo-id <id>',
    ].join('\n'),
    'branch-restrictions': [
        'bitbucket repo branch-restrictions',
        '',
        'Usage:',
        '  bitbucket repo branch-restrictions --project <KEY> [--repo <slug>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --repo <slug>',
    ].join('\n'),
    'branch-restrictions-create': [
        'bitbucket repo branch-restrictions-create',
        '',
        'Usage:',
        "  bitbucket repo branch-restrictions-create --project <KEY> --repo <slug> --value '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        "  --value '<json>'",
    ].join('\n'),
    'branch-restriction-get': [
        'bitbucket repo branch-restriction-get',
        '',
        'Usage:',
        '  bitbucket repo branch-restriction-get --project <KEY> --repo <slug> --restriction-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --restriction-id <ID>',
    ].join('\n'),
    'branch-restriction-delete': [
        'bitbucket repo branch-restriction-delete',
        '',
        'Usage:',
        '  bitbucket repo branch-restriction-delete --project <KEY> --repo <slug> --restriction-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --restriction-id <ID>',
    ].join('\n'),
    'default-tasks': [
        'bitbucket repo default-tasks',
        '',
        'Usage:',
        '  bitbucket repo default-tasks --project <KEY> [--repo <slug>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --repo <slug>',
    ].join('\n'),
    'default-tasks-create': [
        'bitbucket repo default-tasks-create',
        '',
        'Usage:',
        "  bitbucket repo default-tasks-create --project <KEY> [--repo <slug>] --value '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        "  --value '<json>'",
        '',
        'Optional options:',
        '  --repo <slug>',
    ].join('\n'),
    'default-tasks-update': [
        'bitbucket repo default-tasks-update',
        '',
        'Usage:',
        "  bitbucket repo default-tasks-update --project <KEY> [--repo <slug>] --task-id <ID> --value '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --task-id <ID>',
        "  --value '<json>'",
        '',
        'Optional options:',
        '  --repo <slug>',
    ].join('\n'),
    'default-tasks-delete': [
        'bitbucket repo default-tasks-delete',
        '',
        'Usage:',
        '  bitbucket repo default-tasks-delete --project <KEY> [--repo <slug>] --task-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --task-id <ID>',
        '',
        'Optional options:',
        '  --repo <slug>',
    ].join('\n'),
    'default-tasks-clear': [
        'bitbucket repo default-tasks-clear',
        '',
        'Usage:',
        '  bitbucket repo default-tasks-clear --project <KEY> [--repo <slug>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --repo <slug>',
    ].join('\n'),
    diff: [
        'bitbucket repo diff',
        '',
        'Usage:',
        '  bitbucket repo diff --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --since <ref>',
        '  --until <ref>',
        '  --path <path>',
    ].join('\n'),
    'diff-path': [
        'bitbucket repo diff-path',
        '',
        'Usage:',
        '  bitbucket repo diff-path --project <KEY> --repo <slug> --path <path> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --path <path>',
        '',
        'Optional options:',
        '  --since <ref>',
        '  --until <ref>',
    ].join('\n'),
    'auto-decline-get': [
        'bitbucket repo auto-decline-get',
        '',
        'Usage:',
        '  bitbucket repo auto-decline-get --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'auto-decline-set': [
        'bitbucket repo auto-decline-set',
        '',
        'Usage:',
        '  bitbucket repo auto-decline-set --project <KEY> --repo <slug> --enabled <true|false> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --enabled <true|false>',
        '',
        'Optional options:',
        '  --inactivity-weeks <N>',
    ].join('\n'),
    'auto-decline-delete': [
        'bitbucket repo auto-decline-delete',
        '',
        'Usage:',
        '  bitbucket repo auto-decline-delete --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'auto-merge-get': [
        'bitbucket repo auto-merge-get',
        '',
        'Usage:',
        '  bitbucket repo auto-merge-get --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'auto-merge-set': [
        'bitbucket repo auto-merge-set',
        '',
        'Usage:',
        '  bitbucket repo auto-merge-set --project <KEY> --repo <slug> --enabled <true|false>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --enabled <true|false>',
    ].join('\n'),
    'auto-merge-delete': [
        'bitbucket repo auto-merge-delete',
        '',
        'Usage:',
        '  bitbucket repo auto-merge-delete --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    watch: [
        'bitbucket repo watch',
        '',
        'Usage:',
        '  bitbucket repo watch --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    unwatch: [
        'bitbucket repo unwatch',
        '',
        'Usage:',
        '  bitbucket repo unwatch --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'label-list': [
        'bitbucket repo label-list',
        '',
        'Usage:',
        '  bitbucket repo label-list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'label-add': [
        'bitbucket repo label-add',
        '',
        'Usage:',
        '  bitbucket repo label-add --project <KEY> --repo <slug> --name <name>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --name <name>',
    ].join('\n'),
    'label-remove': [
        'bitbucket repo label-remove',
        '',
        'Usage:',
        '  bitbucket repo label-remove --project <KEY> --repo <slug> --label-name <name>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --label-name <name>',
    ].join('\n'),
    'last-modified': [
        'bitbucket repo last-modified',
        '',
        'Usage:',
        '  bitbucket repo last-modified --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --at <ref>',
    ].join('\n'),
    'last-modified-path': [
        'bitbucket repo last-modified-path',
        '',
        'Usage:',
        '  bitbucket repo last-modified-path --project <KEY> --repo <slug> --path <path> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --path <path>',
        '',
        'Optional options:',
        '  --at <ref>',
    ].join('\n'),
    'attachment-get': [
        'bitbucket repo attachment-get',
        '',
        'Usage:',
        '  bitbucket repo attachment-get --project <KEY> --repo <slug> --attachment-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --attachment-id <ID>',
    ].join('\n'),
    'attachment-delete': [
        'bitbucket repo attachment-delete',
        '',
        'Usage:',
        '  bitbucket repo attachment-delete --project <KEY> --repo <slug> --attachment-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --attachment-id <ID>',
    ].join('\n'),
    'attachment-metadata-get': [
        'bitbucket repo attachment-metadata-get',
        '',
        'Usage:',
        '  bitbucket repo attachment-metadata-get --project <KEY> --repo <slug> --attachment-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --attachment-id <ID>',
    ].join('\n'),
    'attachment-metadata-set': [
        'bitbucket repo attachment-metadata-set',
        '',
        'Usage:',
        "  bitbucket repo attachment-metadata-set --project <KEY> --repo <slug> --attachment-id <ID> --data '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --attachment-id <ID>',
        "  --data '<json>'",
    ].join('\n'),
    'attachment-metadata-delete': [
        'bitbucket repo attachment-metadata-delete',
        '',
        'Usage:',
        '  bitbucket repo attachment-metadata-delete --project <KEY> --repo <slug> --attachment-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --attachment-id <ID>',
    ].join('\n'),
    'reviewer-group-list': [
        'bitbucket repo reviewer-group-list',
        '',
        'Usage:',
        '  bitbucket repo reviewer-group-list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'reviewer-group-create': [
        'bitbucket repo reviewer-group-create',
        '',
        'Usage:',
        '  bitbucket repo reviewer-group-create --project <KEY> --repo <slug> --name <name> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --name <name>',
        '',
        'Optional options:',
        '  --description <text>',
        '  --avatar-url <url>',
    ].join('\n'),
    'reviewer-group-get': [
        'bitbucket repo reviewer-group-get',
        '',
        'Usage:',
        '  bitbucket repo reviewer-group-get --project <KEY> --repo <slug> --group-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --group-id <ID>',
    ].join('\n'),
    'reviewer-group-update': [
        'bitbucket repo reviewer-group-update',
        '',
        'Usage:',
        '  bitbucket repo reviewer-group-update --project <KEY> --repo <slug> --group-id <ID> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --group-id <ID>',
        '',
        'Optional options:',
        '  --name <name>',
        '  --description <text>',
        '  --avatar-url <url>',
    ].join('\n'),
    'reviewer-group-delete': [
        'bitbucket repo reviewer-group-delete',
        '',
        'Usage:',
        '  bitbucket repo reviewer-group-delete --project <KEY> --repo <slug> --group-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --group-id <ID>',
    ].join('\n'),
    'reviewer-group-users': [
        'bitbucket repo reviewer-group-users',
        '',
        'Usage:',
        '  bitbucket repo reviewer-group-users --project <KEY> --repo <slug> --group-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --group-id <ID>',
    ].join('\n'),
    search: [
        'bitbucket repo search',
        '',
        'Usage:',
        '  bitbucket repo search [options]',
        '',
        'Optional options:',
        '  --name <name>',
        '  --project <KEY>',
        '  --permission <PERMISSION>',
        '  --visibility <public|private>',
    ].join('\n'),
    readme: [
        'bitbucket repo readme',
        '',
        'Usage:',
        '  bitbucket repo readme --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --at <ref>',
    ].join('\n'),
    contributing: [
        'bitbucket repo contributing',
        '',
        'Usage:',
        '  bitbucket repo contributing --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --at <ref>',
    ].join('\n'),
    license: [
        'bitbucket repo license',
        '',
        'Usage:',
        '  bitbucket repo license --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --at <ref>',
    ].join('\n'),
    forks: [
        'bitbucket repo forks',
        '',
        'Usage:',
        '  bitbucket repo forks --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'project-branch-restriction-get': [
        'bitbucket repo project-branch-restriction-get',
        '',
        'Usage:',
        '  bitbucket repo project-branch-restriction-get --project <KEY> --restriction-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --restriction-id <ID>',
    ].join('\n'),
    'project-branch-restriction-delete': [
        'bitbucket repo project-branch-restriction-delete',
        '',
        'Usage:',
        '  bitbucket repo project-branch-restriction-delete --project <KEY> --restriction-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --restriction-id <ID>',
    ].join('\n'),
    'sync-status': [
        'bitbucket repo sync-status',
        '',
        'Usage:',
        '  bitbucket repo sync-status --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'sync-disable': [
        'bitbucket repo sync-disable',
        '',
        'Usage:',
        '  bitbucket repo sync-disable --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    sync: [
        'bitbucket repo sync',
        '',
        'Usage:',
        '  bitbucket repo sync --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --action <MERGE|DISCARD>',
    ].join('\n'),
    changes: [
        'bitbucket repo changes',
        '',
        'Usage:',
        '  bitbucket repo changes --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --since <ref>',
        '  --until <ref>',
    ].join('\n'),
    patch: [
        'bitbucket repo patch',
        '',
        'Usage:',
        '  bitbucket repo patch --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --since <ref>',
        '  --until <ref>',
    ].join('\n'),
    'recent-repos': [
        'bitbucket repo recent-repos',
        '',
        'Usage:',
        '  bitbucket repo recent-repos',
    ].join('\n'),
    'branch-info': [
        'bitbucket repo branch-info',
        '',
        'Usage:',
        '  bitbucket repo branch-info --project <KEY> --repo <slug> --commit <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
    ].join('\n'),
    'ref-change-activities': [
        'bitbucket repo ref-change-activities',
        '',
        'Usage:',
        '  bitbucket repo ref-change-activities --project <KEY> --repo <slug> [--ref <ref>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --ref <ref>',
    ].join('\n'),
    'ref-change-activities-branches': [
        'bitbucket repo ref-change-activities-branches',
        '',
        'Usage:',
        '  bitbucket repo ref-change-activities-branches --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'hook-scripts': [
        'bitbucket repo hook-scripts',
        '',
        'Usage:',
        '  bitbucket repo hook-scripts --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'hook-script-set': [
        'bitbucket repo hook-script-set',
        '',
        'Usage:',
        "  bitbucket repo hook-script-set --project <KEY> --repo <slug> --script-id <ID> --data '<json>'",
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --script-id <ID>',
        "  --data '<json>'",
    ].join('\n'),
    'hook-script-remove': [
        'bitbucket repo hook-script-remove',
        '',
        'Usage:',
        '  bitbucket repo hook-script-remove --project <KEY> --repo <slug> --script-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --script-id <ID>',
    ].join('\n'),
    'default-branch-get': [
        'bitbucket repo default-branch-get',
        '',
        'Usage:',
        '  bitbucket repo default-branch-get --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'default-branch-set': [
        'bitbucket repo default-branch-set',
        '',
        'Usage:',
        '  bitbucket repo default-branch-set --project <KEY> --repo <slug> --id <ref>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ref>',
    ].join('\n'),
    recreate: [
        'bitbucket repo recreate',
        '',
        'Usage:',
        '  bitbucket repo recreate --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    related: [
        'bitbucket repo related',
        '',
        'Usage:',
        '  bitbucket repo related --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
};
export function getRepositoryHelp(action) {
    if (!action) {
        return [
            'bitbucket repo',
            '',
            'Usage:',
            '  bitbucket repo <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_REPO_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(28)} ${REPO_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return REPO_ACTION_HELP[action];
}
export async function runRepositoryCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'repo command requires an action');
    }
    const service = createRepositoryService(client);
    if (action === 'list') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'repo list requires --project');
        }
        return service.list({ projectKey });
    }
    if (action === 'get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo get requires --project and --repo');
        }
        return service.get({ projectKey, repoSlug });
    }
    if (action === 'create') {
        assertNoUnsupportedOptions(argv, 'repo', 'create', ['--project', '--name', '--scm', '--forkable', '--public']);
        assertNoStrayArgs(argv, 'repo', 'create', ['--project', '--name', '--scm', '--forkable', '--public']);
        const projectKey = parseOption(argv, '--project');
        const name = parseOption(argv, '--name');
        const scmId = parseOption(argv, '--scm');
        const forkable = (() => {
            const rawValue = parseOption(argv, '--forkable');
            if (rawValue === undefined)
                return undefined;
            if (rawValue !== 'true' && rawValue !== 'false') {
                throw new CliError('VALIDATION_ERROR', 'repo create requires --forkable to be true|false');
            }
            return rawValue === 'true';
        })();
        const isPublic = (() => {
            const rawValue = parseOption(argv, '--public');
            if (rawValue === undefined)
                return undefined;
            if (rawValue !== 'true' && rawValue !== 'false') {
                throw new CliError('VALIDATION_ERROR', 'repo create requires --public to be true|false');
            }
            return rawValue === 'true';
        })();
        if (!projectKey || !name) {
            throw new CliError('VALIDATION_ERROR', 'repo create requires --project and --name');
        }
        return service.create({ projectKey, name, scmId, forkable, public: isPublic });
    }
    if (action === 'update') {
        assertNoUnsupportedOptions(argv, 'repo', 'update', ['--project', '--repo', '--name', '--description']);
        assertNoStrayArgs(argv, 'repo', 'update', ['--project', '--repo', '--name', '--description']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        const description = parseOption(argv, '--description');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo update requires --project and --repo');
        }
        if (name === undefined && description === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo update requires at least one mutable field (--name or --description)');
        }
        return service.update({ projectKey, repoSlug, name, description });
    }
    if (action === 'delete') {
        assertNoUnsupportedOptions(argv, 'repo', 'delete', ['--project', '--repo']);
        assertNoStrayArgs(argv, 'repo', 'delete', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo delete requires --project and --repo');
        }
        return service.delete({ projectKey, repoSlug });
    }
    if (action === 'fork') {
        assertNoUnsupportedOptions(argv, 'repo', 'fork', ['--project', '--repo', '--target-project', '--name']);
        assertNoStrayArgs(argv, 'repo', 'fork', ['--project', '--repo', '--target-project', '--name']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const targetProjectKey = parseOption(argv, '--target-project');
        const name = parseOption(argv, '--name');
        if (!projectKey || !repoSlug || !targetProjectKey) {
            throw new CliError('VALIDATION_ERROR', 'repo fork requires --project, --repo and --target-project');
        }
        return service.fork({ projectKey, repoSlug, targetProjectKey, name });
    }
    if (action === 'setting-get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const settingKey = parseOption(argv, '--key');
        if (!projectKey || !repoSlug || !settingKey) {
            throw new CliError('VALIDATION_ERROR', 'repo setting-get requires --project, --repo and --key');
        }
        return service.getSetting({ projectKey, repoSlug, settingKey });
    }
    if (action === 'setting-create') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const settingKey = parseOption(argv, '--key');
        const value = parseJsonOption(argv, '--value', 'repo', 'setting-create');
        if (!projectKey || !repoSlug || !settingKey || value === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo setting-create requires --project, --repo, --key and --value');
        }
        return service.createSetting({ projectKey, repoSlug, settingKey, value });
    }
    if (action === 'setting-update') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const settingKey = parseOption(argv, '--key');
        const value = parseJsonOption(argv, '--value', 'repo', 'setting-update');
        if (!projectKey || !repoSlug || !settingKey || value === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo setting-update requires --project, --repo, --key and --value');
        }
        return service.updateSetting({ projectKey, repoSlug, settingKey, value });
    }
    if (action === 'setting-delete') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const settingKey = parseOption(argv, '--key');
        if (!projectKey || !repoSlug || !settingKey) {
            throw new CliError('VALIDATION_ERROR', 'repo setting-delete requires --project, --repo and --key');
        }
        await service.deleteSetting({ projectKey, repoSlug, settingKey });
        return { deleted: true, settingKey };
    }
    if (action === 'browse') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const path = parseOption(argv, '--path');
        const at = parseOption(argv, '--at');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo browse requires --project and --repo');
        }
        return service.browse({ projectKey, repoSlug, path, at });
    }
    if (action === 'raw') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const path = parseOption(argv, '--path');
        const at = parseOption(argv, '--at');
        if (!projectKey || !repoSlug || !path) {
            throw new CliError('VALIDATION_ERROR', 'repo raw requires --project, --repo and --path');
        }
        return service.raw({ projectKey, repoSlug, path, at });
    }
    if (action === 'content') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const path = parseOption(argv, '--path');
        const at = parseOption(argv, '--at');
        if (!projectKey || !repoSlug || !path) {
            throw new CliError('VALIDATION_ERROR', 'repo content requires --project, --repo and --path');
        }
        return service.content({ projectKey, repoSlug, path, at });
    }
    if (action === 'file-upsert') {
        assertNoUnsupportedOptions(argv, 'repo', 'file-upsert', ['--project', '--repo', '--branch', '--path', '--content', '--message']);
        assertNoStrayArgs(argv, 'repo', 'file-upsert', ['--project', '--repo', '--branch', '--path', '--content', '--message']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const branch = parseOption(argv, '--branch');
        const path = parseOption(argv, '--path');
        const content = parseOption(argv, '--content');
        const message = parseOption(argv, '--message');
        if (!projectKey ||
            !repoSlug ||
            !branch ||
            !path ||
            content === undefined ||
            content.length === 0 ||
            !message) {
            throw new CliError('VALIDATION_ERROR', 'repo file-upsert requires --project, --repo, --branch, --path, --content and --message');
        }
        return service.fileUpsert({ projectKey, repoSlug, branch, path, content, message });
    }
    if (action === 'files') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const at = parseOption(argv, '--at');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo files requires --project and --repo');
        }
        return service.files({ projectKey, repoSlug, at });
    }
    if (action === 'files-path') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const path = parseOption(argv, '--path');
        const at = parseOption(argv, '--at');
        if (!projectKey || !repoSlug || !path) {
            throw new CliError('VALIDATION_ERROR', 'repo files-path requires --project, --repo and --path');
        }
        return service.filesPath({ projectKey, repoSlug, path, at });
    }
    if (action === 'archive') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const path = parseOption(argv, '--path');
        const filename = parseOption(argv, '--filename');
        const at = parseOption(argv, '--at');
        const prefix = parseOption(argv, '--prefix');
        const format = parseOption(argv, '--format');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo archive requires --project and --repo');
        }
        return service.archive({ projectKey, repoSlug, path, filename, at, prefix, format });
    }
    if (action === 'pr-settings') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo pr-settings requires --project and --repo');
        }
        return service.pullRequestSettings({ projectKey, repoSlug });
    }
    if (action === 'pr-settings-update') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo pr-settings-update requires --project and --repo');
        }
        const requiredApprovers = (() => {
            const optionIndex = argv.findIndex((token) => token === '--required-approvers');
            if (optionIndex === -1)
                return undefined;
            const value = argv[optionIndex + 1];
            if (!value || !/^\d+$/.test(value)) {
                throw new CliError('VALIDATION_ERROR', 'repo pr-settings-update requires --required-approvers to be a non-negative integer');
            }
            return Number.parseInt(value, 10);
        })();
        const requiredAllTasksComplete = (() => {
            const optionIndex = argv.findIndex((token) => token === '--required-all-tasks-complete');
            if (optionIndex === -1)
                return undefined;
            const value = argv[optionIndex + 1];
            if (value !== 'true' && value !== 'false') {
                throw new CliError('VALIDATION_ERROR', 'repo pr-settings-update requires --required-all-tasks-complete to be true|false');
            }
            return value === 'true';
        })();
        const requiredSuccessfulBuilds = (() => {
            const optionIndex = argv.findIndex((token) => token === '--required-successful-builds');
            if (optionIndex === -1)
                return undefined;
            const value = argv[optionIndex + 1];
            if (!value || !/^\d+$/.test(value)) {
                throw new CliError('VALIDATION_ERROR', 'repo pr-settings-update requires --required-successful-builds to be a non-negative integer');
            }
            return Number.parseInt(value, 10);
        })();
        if (requiredApprovers === undefined &&
            requiredAllTasksComplete === undefined &&
            requiredSuccessfulBuilds === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo pr-settings-update requires at least one of --required-approvers, --required-all-tasks-complete or --required-successful-builds');
        }
        return service.updatePullRequestSettings({
            projectKey,
            repoSlug,
            requiredApprovers,
            requiredAllTasksComplete,
            requiredSuccessfulBuilds,
        });
    }
    if (action === 'default-reviewer-conditions') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo default-reviewer-conditions requires --project and --repo');
        }
        return service.defaultReviewerConditions({ projectKey, repoSlug });
    }
    if (action === 'default-reviewer-conditions-create') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const value = parseJsonOption(argv, '--value', 'repo', 'default-reviewer-conditions-create');
        if (!projectKey || !repoSlug || value === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo default-reviewer-conditions-create requires --project, --repo and --value');
        }
        return service.createDefaultReviewerCondition({ projectKey, repoSlug, value });
    }
    if (action === 'project-default-reviewer-conditions') {
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'repo project-default-reviewer-conditions requires --project');
        }
        return service.projectDefaultReviewerConditions({ projectKey });
    }
    if (action === 'project-default-reviewer-conditions-create') {
        const projectKey = parseOption(argv, '--project');
        const value = parseJsonOption(argv, '--value', 'repo', 'project-default-reviewer-conditions-create');
        if (!projectKey || value === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo project-default-reviewer-conditions-create requires --project and --value');
        }
        return service.createProjectDefaultReviewerCondition({ projectKey, value });
    }
    if (action === 'default-reviewer-conditions-update') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const conditionId = parseOption(argv, '--condition-id');
        const value = parseJsonOption(argv, '--value', 'repo', 'default-reviewer-conditions-update');
        if (!projectKey || !repoSlug || !conditionId || value === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo default-reviewer-conditions-update requires --project, --repo, --condition-id and --value');
        }
        return service.updateDefaultReviewerCondition({ projectKey, repoSlug, conditionId, value });
    }
    if (action === 'default-reviewer-conditions-delete') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const conditionId = parseOption(argv, '--condition-id');
        if (!projectKey || !repoSlug || !conditionId) {
            throw new CliError('VALIDATION_ERROR', 'repo default-reviewer-conditions-delete requires --project, --repo and --condition-id');
        }
        return service.deleteDefaultReviewerCondition({ projectKey, repoSlug, conditionId });
    }
    if (action === 'project-default-reviewer-conditions-update') {
        const projectKey = parseOption(argv, '--project');
        const conditionId = parseOption(argv, '--condition-id');
        const value = parseJsonOption(argv, '--value', 'repo', 'project-default-reviewer-conditions-update');
        if (!projectKey || !conditionId || value === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo project-default-reviewer-conditions-update requires --project, --condition-id and --value');
        }
        return service.updateProjectDefaultReviewerCondition({ projectKey, conditionId, value });
    }
    if (action === 'project-default-reviewer-conditions-delete') {
        const projectKey = parseOption(argv, '--project');
        const conditionId = parseOption(argv, '--condition-id');
        if (!projectKey || !conditionId) {
            throw new CliError('VALIDATION_ERROR', 'repo project-default-reviewer-conditions-delete requires --project and --condition-id');
        }
        return service.deleteProjectDefaultReviewerCondition({ projectKey, conditionId });
    }
    if (action === 'branch-restrictions') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'repo branch-restrictions requires --project');
        }
        return service.branchRestrictions({ projectKey, repoSlug });
    }
    if (action === 'branch-restrictions-create') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const value = parseJsonOption(argv, '--value', 'repo', 'branch-restrictions-create');
        if (!projectKey || value === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo branch-restrictions-create requires --project and --value');
        }
        return service.createBranchRestriction({ projectKey, repoSlug, value });
    }
    if (action === 'branch-restriction-get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const restrictionId = parseOption(argv, '--restriction-id');
        if (!projectKey || !repoSlug || !restrictionId) {
            throw new CliError('VALIDATION_ERROR', 'repo branch-restriction-get requires --project, --repo and --restriction-id');
        }
        return service.branchRestrictionGet({ projectKey, repoSlug, restrictionId });
    }
    if (action === 'branch-restriction-delete') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const restrictionId = parseOption(argv, '--restriction-id');
        if (!projectKey || !repoSlug || !restrictionId) {
            throw new CliError('VALIDATION_ERROR', 'repo branch-restriction-delete requires --project, --repo and --restriction-id');
        }
        return service.branchRestrictionDelete({ projectKey, repoSlug, restrictionId });
    }
    if (action === 'default-tasks') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'repo default-tasks requires --project');
        }
        return service.defaultTasks({ projectKey, repoSlug });
    }
    if (action === 'default-tasks-create') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const value = parseJsonOption(argv, '--value', 'repo', 'default-tasks-create');
        if (!projectKey || value === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo default-tasks-create requires --project and --value');
        }
        return service.createDefaultTask({ projectKey, repoSlug, value });
    }
    if (action === 'default-tasks-update') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const taskId = parseOption(argv, '--task-id');
        const value = parseJsonOption(argv, '--value', 'repo', 'default-tasks-update');
        if (!projectKey || !taskId || value === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo default-tasks-update requires --project, --task-id and --value');
        }
        return service.updateDefaultTask({ projectKey, repoSlug, taskId, value });
    }
    if (action === 'default-tasks-delete') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const taskId = parseOption(argv, '--task-id');
        if (!projectKey || !taskId) {
            throw new CliError('VALIDATION_ERROR', 'repo default-tasks-delete requires --project and --task-id');
        }
        return service.deleteDefaultTask({ projectKey, repoSlug, taskId });
    }
    if (action === 'default-tasks-clear') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'repo default-tasks-clear requires --project');
        }
        return service.clearDefaultTasks({ projectKey, repoSlug });
    }
    if (action === 'required-reviewers') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const sourceRefId = parseOption(argv, '--source-ref');
        const targetRefId = parseOption(argv, '--target-ref');
        const sourceRepoId = parseOption(argv, '--source-repo-id');
        const targetRepoId = parseOption(argv, '--target-repo-id');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo required-reviewers requires --project and --repo');
        }
        return service.requiredReviewers({ projectKey, repoSlug, sourceRefId, targetRefId, sourceRepoId, targetRepoId });
    }
    if (action === 'diff') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const since = parseOption(argv, '--since');
        const until = parseOption(argv, '--until');
        const path = parseOption(argv, '--path');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo diff requires --project and --repo');
        }
        return service.diff({ projectKey, repoSlug, since, until, path });
    }
    if (action === 'diff-path') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const path = parseOption(argv, '--path');
        const since = parseOption(argv, '--since');
        const until = parseOption(argv, '--until');
        if (!projectKey || !repoSlug || !path) {
            throw new CliError('VALIDATION_ERROR', 'repo diff-path requires --project, --repo and --path');
        }
        return service.diffPath({ projectKey, repoSlug, path, since, until });
    }
    if (action === 'auto-decline-get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo auto-decline-get requires --project and --repo');
        }
        return service.autoDeclineGet({ projectKey, repoSlug });
    }
    if (action === 'auto-decline-set') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const enabledRaw = parseOption(argv, '--enabled');
        const inactivityWeeksRaw = parseOption(argv, '--inactivity-weeks');
        if (!projectKey || !repoSlug || enabledRaw === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo auto-decline-set requires --project, --repo and --enabled');
        }
        if (enabledRaw !== 'true' && enabledRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'repo auto-decline-set requires --enabled to be true|false');
        }
        const inactivityWeeks = (() => {
            if (inactivityWeeksRaw === undefined)
                return undefined;
            if (!/^\d+$/.test(inactivityWeeksRaw)) {
                throw new CliError('VALIDATION_ERROR', 'repo auto-decline-set requires --inactivity-weeks to be a non-negative integer');
            }
            return Number.parseInt(inactivityWeeksRaw, 10);
        })();
        return service.autoDeclineSet({ projectKey, repoSlug, enabled: enabledRaw === 'true', inactivityWeeks });
    }
    if (action === 'auto-decline-delete') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo auto-decline-delete requires --project and --repo');
        }
        return service.autoDeclineDelete({ projectKey, repoSlug });
    }
    if (action === 'auto-merge-get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo auto-merge-get requires --project and --repo');
        }
        return service.autoMergeGet({ projectKey, repoSlug });
    }
    if (action === 'auto-merge-set') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const enabledRaw = parseOption(argv, '--enabled');
        if (!projectKey || !repoSlug || enabledRaw === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo auto-merge-set requires --project, --repo and --enabled');
        }
        if (enabledRaw !== 'true' && enabledRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'repo auto-merge-set requires --enabled to be true|false');
        }
        return service.autoMergeSet({ projectKey, repoSlug, enabled: enabledRaw === 'true' });
    }
    if (action === 'auto-merge-delete') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo auto-merge-delete requires --project and --repo');
        }
        return service.autoMergeDelete({ projectKey, repoSlug });
    }
    if (action === 'watch') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo watch requires --project and --repo');
        }
        return service.watch({ projectKey, repoSlug });
    }
    if (action === 'unwatch') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo unwatch requires --project and --repo');
        }
        return service.unwatch({ projectKey, repoSlug });
    }
    if (action === 'label-list') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo label-list requires --project and --repo');
        }
        return service.labelList({ projectKey, repoSlug });
    }
    if (action === 'label-add') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        if (!projectKey || !repoSlug || !name) {
            throw new CliError('VALIDATION_ERROR', 'repo label-add requires --project, --repo and --name');
        }
        return service.labelAdd({ projectKey, repoSlug, name });
    }
    if (action === 'label-remove') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const labelName = parseOption(argv, '--label-name');
        if (!projectKey || !repoSlug || !labelName) {
            throw new CliError('VALIDATION_ERROR', 'repo label-remove requires --project, --repo and --label-name');
        }
        return service.labelRemove({ projectKey, repoSlug, labelName });
    }
    if (action === 'last-modified') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const at = parseOption(argv, '--at');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo last-modified requires --project and --repo');
        }
        return service.lastModified({ projectKey, repoSlug, at });
    }
    if (action === 'last-modified-path') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const path = parseOption(argv, '--path');
        const at = parseOption(argv, '--at');
        if (!projectKey || !repoSlug || !path) {
            throw new CliError('VALIDATION_ERROR', 'repo last-modified-path requires --project, --repo and --path');
        }
        return service.lastModifiedPath({ projectKey, repoSlug, path, at });
    }
    if (action === 'attachment-get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const attachmentId = parseOption(argv, '--attachment-id');
        if (!projectKey || !repoSlug || !attachmentId) {
            throw new CliError('VALIDATION_ERROR', 'repo attachment-get requires --project, --repo and --attachment-id');
        }
        return service.attachmentGet({ projectKey, repoSlug, attachmentId });
    }
    if (action === 'attachment-delete') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const attachmentId = parseOption(argv, '--attachment-id');
        if (!projectKey || !repoSlug || !attachmentId) {
            throw new CliError('VALIDATION_ERROR', 'repo attachment-delete requires --project, --repo and --attachment-id');
        }
        return service.attachmentDelete({ projectKey, repoSlug, attachmentId });
    }
    if (action === 'attachment-metadata-get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const attachmentId = parseOption(argv, '--attachment-id');
        if (!projectKey || !repoSlug || !attachmentId) {
            throw new CliError('VALIDATION_ERROR', 'repo attachment-metadata-get requires --project, --repo and --attachment-id');
        }
        return service.attachmentMetadataGet({ projectKey, repoSlug, attachmentId });
    }
    if (action === 'attachment-metadata-set') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const attachmentId = parseOption(argv, '--attachment-id');
        const data = parseJsonOption(argv, '--data', 'repo', 'attachment-metadata-set');
        if (!projectKey || !repoSlug || !attachmentId || data === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo attachment-metadata-set requires --project, --repo, --attachment-id and --data');
        }
        return service.attachmentMetadataSet({ projectKey, repoSlug, attachmentId, data });
    }
    if (action === 'attachment-metadata-delete') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const attachmentId = parseOption(argv, '--attachment-id');
        if (!projectKey || !repoSlug || !attachmentId) {
            throw new CliError('VALIDATION_ERROR', 'repo attachment-metadata-delete requires --project, --repo and --attachment-id');
        }
        return service.attachmentMetadataDelete({ projectKey, repoSlug, attachmentId });
    }
    if (action === 'reviewer-group-list') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo reviewer-group-list requires --project and --repo');
        }
        return service.reviewerGroupList({ projectKey, repoSlug });
    }
    if (action === 'reviewer-group-create') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const name = parseOption(argv, '--name');
        const description = parseOption(argv, '--description');
        const avatarUrl = parseOption(argv, '--avatar-url');
        if (!projectKey || !repoSlug || !name) {
            throw new CliError('VALIDATION_ERROR', 'repo reviewer-group-create requires --project, --repo and --name');
        }
        return service.reviewerGroupCreate({ projectKey, repoSlug, name, description, avatarUrl });
    }
    if (action === 'reviewer-group-get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const groupId = parseOption(argv, '--group-id');
        if (!projectKey || !repoSlug || !groupId) {
            throw new CliError('VALIDATION_ERROR', 'repo reviewer-group-get requires --project, --repo and --group-id');
        }
        return service.reviewerGroupGet({ projectKey, repoSlug, groupId });
    }
    if (action === 'reviewer-group-update') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const groupId = parseOption(argv, '--group-id');
        const name = parseOption(argv, '--name');
        const description = parseOption(argv, '--description');
        const avatarUrl = parseOption(argv, '--avatar-url');
        if (!projectKey || !repoSlug || !groupId) {
            throw new CliError('VALIDATION_ERROR', 'repo reviewer-group-update requires --project, --repo and --group-id');
        }
        return service.reviewerGroupUpdate({ projectKey, repoSlug, groupId, name, description, avatarUrl });
    }
    if (action === 'reviewer-group-delete') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const groupId = parseOption(argv, '--group-id');
        if (!projectKey || !repoSlug || !groupId) {
            throw new CliError('VALIDATION_ERROR', 'repo reviewer-group-delete requires --project, --repo and --group-id');
        }
        return service.reviewerGroupDelete({ projectKey, repoSlug, groupId });
    }
    if (action === 'reviewer-group-users') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const groupId = parseOption(argv, '--group-id');
        if (!projectKey || !repoSlug || !groupId) {
            throw new CliError('VALIDATION_ERROR', 'repo reviewer-group-users requires --project, --repo and --group-id');
        }
        return service.reviewerGroupUsers({ projectKey, repoSlug, groupId });
    }
    if (action === 'search') {
        assertNoUnsupportedOptions(argv, 'repo', 'search', ['--name', '--project', '--permission', '--visibility']);
        const name = parseOption(argv, '--name');
        const projectname = parseOption(argv, '--project');
        const permission = parseOption(argv, '--permission');
        const visibility = parseOption(argv, '--visibility');
        return service.search({ name, projectname, permission, visibility });
    }
    if (action === 'readme') {
        assertNoUnsupportedOptions(argv, 'repo', 'readme', ['--project', '--repo', '--at']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const at = parseOption(argv, '--at');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo readme requires --project and --repo');
        }
        return service.readme({ projectKey, repoSlug, at });
    }
    if (action === 'contributing') {
        assertNoUnsupportedOptions(argv, 'repo', 'contributing', ['--project', '--repo', '--at']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const at = parseOption(argv, '--at');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo contributing requires --project and --repo');
        }
        return service.contributing({ projectKey, repoSlug, at });
    }
    if (action === 'license') {
        assertNoUnsupportedOptions(argv, 'repo', 'license', ['--project', '--repo', '--at']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const at = parseOption(argv, '--at');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo license requires --project and --repo');
        }
        return service.license({ projectKey, repoSlug, at });
    }
    if (action === 'forks') {
        assertNoUnsupportedOptions(argv, 'repo', 'forks', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo forks requires --project and --repo');
        }
        return service.forks({ projectKey, repoSlug });
    }
    if (action === 'project-branch-restriction-get') {
        const projectKey = parseOption(argv, '--project');
        const restrictionId = parseOption(argv, '--restriction-id');
        if (!projectKey || !restrictionId) {
            throw new CliError('VALIDATION_ERROR', 'repo project-branch-restriction-get requires --project and --restriction-id');
        }
        return service.projectBranchRestrictionGet({ projectKey, restrictionId });
    }
    if (action === 'project-branch-restriction-delete') {
        const projectKey = parseOption(argv, '--project');
        const restrictionId = parseOption(argv, '--restriction-id');
        if (!projectKey || !restrictionId) {
            throw new CliError('VALIDATION_ERROR', 'repo project-branch-restriction-delete requires --project and --restriction-id');
        }
        return service.projectBranchRestrictionDelete({ projectKey, restrictionId });
    }
    if (action === 'sync-status') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo sync-status requires --project and --repo');
        }
        return service.syncStatus({ projectKey, repoSlug });
    }
    if (action === 'sync-disable') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo sync-disable requires --project and --repo');
        }
        return service.syncDisable({ projectKey, repoSlug });
    }
    if (action === 'sync') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const syncAction = parseOption(argv, '--action');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo sync requires --project and --repo');
        }
        return service.sync({ projectKey, repoSlug, action: syncAction });
    }
    if (action === 'changes') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const since = parseOption(argv, '--since');
        const until = parseOption(argv, '--until');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo changes requires --project and --repo');
        }
        return service.changes({ projectKey, repoSlug, since, until });
    }
    if (action === 'patch') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const since = parseOption(argv, '--since');
        const until = parseOption(argv, '--until');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo patch requires --project and --repo');
        }
        return service.patch({ projectKey, repoSlug, since, until });
    }
    if (action === 'recent-repos') {
        return service.recentRepos();
    }
    if (action === 'branch-info') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'repo branch-info requires --project, --repo and --commit');
        }
        return service.branchInfo({ projectKey, repoSlug, commitId });
    }
    if (action === 'ref-change-activities') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const ref = parseOption(argv, '--ref');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo ref-change-activities requires --project and --repo');
        }
        return service.refChangeActivities({ projectKey, repoSlug, ref });
    }
    if (action === 'ref-change-activities-branches') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo ref-change-activities-branches requires --project and --repo');
        }
        return service.refChangeActivitiesBranches({ projectKey, repoSlug });
    }
    if (action === 'hook-scripts') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo hook-scripts requires --project and --repo');
        }
        return service.hookScripts({ projectKey, repoSlug });
    }
    if (action === 'hook-script-set') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const scriptId = parseOption(argv, '--script-id');
        const data = parseJsonOption(argv, '--data', 'repo', 'hook-script-set');
        if (!projectKey || !repoSlug || !scriptId || data === undefined) {
            throw new CliError('VALIDATION_ERROR', 'repo hook-script-set requires --project, --repo, --script-id and --data');
        }
        return service.hookScriptSet({ projectKey, repoSlug, scriptId, data });
    }
    if (action === 'hook-script-remove') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const scriptId = parseOption(argv, '--script-id');
        if (!projectKey || !repoSlug || !scriptId) {
            throw new CliError('VALIDATION_ERROR', 'repo hook-script-remove requires --project, --repo and --script-id');
        }
        return service.hookScriptRemove({ projectKey, repoSlug, scriptId });
    }
    if (action === 'default-branch-get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo default-branch-get requires --project and --repo');
        }
        return service.defaultBranchGet({ projectKey, repoSlug });
    }
    if (action === 'default-branch-set') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'repo default-branch-set requires --project, --repo and --id');
        }
        return service.defaultBranchSet({ projectKey, repoSlug, id });
    }
    if (action === 'recreate') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo recreate requires --project and --repo');
        }
        return service.recreate({ projectKey, repoSlug });
    }
    if (action === 'related') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'repo related requires --project and --repo');
        }
        return service.related({ projectKey, repoSlug });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported repo action: ${action}`);
}
