import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createBuildService } from '../services/build-service.js';
import { createRepositoryService } from '../services/repository-service.js';
export const SUPPORTED_BUILD_ACTIONS = [
    'status-list',
    'status-create',
    'status-delete',
    'stats',
    'stats-get',
    'insight-report-list',
    'insight-report-get',
    'insight-report-create',
    'insight-report-delete',
    'insight-annotation-list',
    'insight-annotation-create',
    'insight-annotation-delete',
    'insight-annotation-set',
    'required-list',
    'required-create',
    'required-update',
    'required-delete',
    'jenkins-trigger',
    'trigger',
    'deployment-get',
    'deployment-create',
    'deployment-delete',
    'commit-annotations',
];
const BUILD_ACTION_SUMMARIES = {
    'status-list': 'List build statuses for a commit',
    'status-create': 'Create or update a build status for a commit',
    'status-delete': 'Delete a build status for a commit',
    'stats': 'Get build status stats for multiple commits',
    'stats-get': 'Get build status stats for a single commit',
    'insight-report-list': 'List code insight reports for a commit',
    'insight-report-get': 'Get a code insight report',
    'insight-report-create': 'Create or update a code insight report',
    'insight-report-delete': 'Delete a code insight report',
    'insight-annotation-list': 'List annotations for a code insight report',
    'insight-annotation-create': 'Bulk create annotations for a code insight report',
    'insight-annotation-delete': 'Delete all annotations for a code insight report',
    'insight-annotation-set': 'Create or update a single annotation',
    'required-list': 'List required build conditions for a repository',
    'required-create': 'Create a required build condition',
    'required-update': 'Update a required build condition',
    'required-delete': 'Delete a required build condition',
    'jenkins-trigger': 'Trigger a Jenkins build for a branch',
    'trigger': 'Trigger a Jenkins build (auto-resolve project key, accept short branch names)',
    'deployment-get': 'Get deployments for a commit',
    'deployment-create': 'Create or update a deployment for a commit',
    'deployment-delete': 'Delete a deployment for a commit',
    'commit-annotations': 'Get all code insight annotations for a commit',
};
const BUILD_ACTION_HELP = {
    'status-list': [
        'bitbucket build status-list',
        '',
        'Usage:',
        '  bitbucket build status-list --project <KEY> --repo <slug> --commit <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
    ].join('\n'),
    'status-create': [
        'bitbucket build status-create',
        '',
        'Usage:',
        '  bitbucket build status-create --project <KEY> --repo <slug> --commit <COMMIT> --key <KEY> --state <STATE> --url <URL> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --key <KEY>',
        '  --state <STATE>',
        '  --url <URL>',
        '',
        'Optional options:',
        '  --name <TEXT>',
        '  --description <TEXT>',
    ].join('\n'),
    'status-delete': [
        'bitbucket build status-delete',
        '',
        'Usage:',
        '  bitbucket build status-delete --project <KEY> --repo <slug> --commit <COMMIT> --key <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --key <KEY>',
    ].join('\n'),
    'stats': [
        'bitbucket build stats',
        '',
        'Usage:',
        '  bitbucket build stats --commit-ids <ID1,ID2,...>',
        '',
        'Required options:',
        '  --commit-ids <ID1,ID2,...>',
    ].join('\n'),
    'stats-get': [
        'bitbucket build stats-get',
        '',
        'Usage:',
        '  bitbucket build stats-get --commit <COMMIT>',
        '',
        'Required options:',
        '  --commit <COMMIT>',
    ].join('\n'),
    'insight-report-list': [
        'bitbucket build insight-report-list',
        '',
        'Usage:',
        '  bitbucket build insight-report-list --project <KEY> --repo <slug> --commit <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
    ].join('\n'),
    'insight-report-get': [
        'bitbucket build insight-report-get',
        '',
        'Usage:',
        '  bitbucket build insight-report-get --project <KEY> --repo <slug> --commit <COMMIT> --report-key <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --report-key <KEY>',
    ].join('\n'),
    'insight-report-create': [
        'bitbucket build insight-report-create',
        '',
        'Usage:',
        '  bitbucket build insight-report-create --project <KEY> --repo <slug> --commit <COMMIT> --report-key <KEY> --title <TITLE> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --report-key <KEY>',
        '  --title <TITLE>',
        '',
        'Optional options:',
        '  --details <TEXT>',
        '  --result <RESULT>',
        '  --reporter <TEXT>',
        '  --link <URL>',
        '  --logo-url <URL>',
        '  --data <JSON>',
    ].join('\n'),
    'insight-report-delete': [
        'bitbucket build insight-report-delete',
        '',
        'Usage:',
        '  bitbucket build insight-report-delete --project <KEY> --repo <slug> --commit <COMMIT> --report-key <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --report-key <KEY>',
    ].join('\n'),
    'insight-annotation-list': [
        'bitbucket build insight-annotation-list',
        '',
        'Usage:',
        '  bitbucket build insight-annotation-list --project <KEY> --repo <slug> --commit <COMMIT> --report-key <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --report-key <KEY>',
    ].join('\n'),
    'insight-annotation-create': [
        'bitbucket build insight-annotation-create',
        '',
        'Usage:',
        '  bitbucket build insight-annotation-create --project <KEY> --repo <slug> --commit <COMMIT> --report-key <KEY> --annotations <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --report-key <KEY>',
        '  --annotations <JSON>',
    ].join('\n'),
    'insight-annotation-delete': [
        'bitbucket build insight-annotation-delete',
        '',
        'Usage:',
        '  bitbucket build insight-annotation-delete --project <KEY> --repo <slug> --commit <COMMIT> --report-key <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --report-key <KEY>',
    ].join('\n'),
    'insight-annotation-set': [
        'bitbucket build insight-annotation-set',
        '',
        'Usage:',
        '  bitbucket build insight-annotation-set --project <KEY> --repo <slug> --commit <COMMIT> --report-key <KEY> --external-id <ID> --annotation <JSON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --report-key <KEY>',
        '  --external-id <ID>',
        '  --annotation <JSON>',
    ].join('\n'),
    'required-list': [
        'bitbucket build required-list',
        '',
        'Usage:',
        '  bitbucket build required-list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    'required-create': [
        'bitbucket build required-create',
        '',
        'Usage:',
        '  bitbucket build required-create --project <KEY> --repo <slug> --ref-matcher <JSON> --required-count <N> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --ref-matcher <JSON>',
        '  --required-count <N>',
        '',
        'Optional options:',
        '  --build-parent-keys <KEY1,KEY2,...>',
    ].join('\n'),
    'required-update': [
        'bitbucket build required-update',
        '',
        'Usage:',
        '  bitbucket build required-update --project <KEY> --repo <slug> --condition-id <ID> --ref-matcher <JSON> --required-count <N> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --condition-id <ID>',
        '  --ref-matcher <JSON>',
        '  --required-count <N>',
        '',
        'Optional options:',
        '  --build-parent-keys <KEY1,KEY2,...>',
    ].join('\n'),
    'required-delete': [
        'bitbucket build required-delete',
        '',
        'Usage:',
        '  bitbucket build required-delete --project <KEY> --repo <slug> --condition-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --condition-id <ID>',
    ].join('\n'),
    'jenkins-trigger': [
        'bitbucket build jenkins-trigger',
        '',
        'Usage:',
        '  bitbucket build jenkins-trigger --project <KEY> --repo <slug> --branch <ref> [--confirm-production <true|false>]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --branch <ref>',
        '',
        'Optional options:',
        '  --confirm-production <true|false>',
    ].join('\n'),
    'trigger': [
        'bitbucket build trigger',
        '',
        'Simplified Jenkins build trigger with auto-resolve project key and short branch names.',
        '',
        'Usage:',
        '  bitbucket build trigger --repo <slug> --branch <name> [--project <KEY>] [--confirm-production <true|false>]',
        '',
        'Required options:',
        '  --repo <slug>',
        '  --branch <name>          Short name (e.g. dev) or full ref (refs/heads/dev)',
        '',
        'Optional options:',
        '  --project <KEY>          Auto-resolved from repo slug if omitted',
        '  --confirm-production <true|false>',
    ].join('\n'),
    'deployment-get': [
        'bitbucket build deployment-get',
        '',
        'Usage:',
        '  bitbucket build deployment-get --project <KEY> --repo <slug> --commit <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
    ].join('\n'),
    'deployment-create': [
        'bitbucket build deployment-create',
        '',
        'Usage:',
        '  bitbucket build deployment-create --project <KEY> --repo <slug> --commit <COMMIT> --key <KEY> --environment <ENV> --url <URL> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --key <KEY>',
        '  --environment <ENV>',
        '  --url <URL>',
        '',
        'Optional options:',
        '  --state <STATE>',
        '  --description <TEXT>',
    ].join('\n'),
    'deployment-delete': [
        'bitbucket build deployment-delete',
        '',
        'Usage:',
        '  bitbucket build deployment-delete --project <KEY> --repo <slug> --commit <COMMIT> --key <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
        '  --key <KEY>',
    ].join('\n'),
    'commit-annotations': [
        'bitbucket build commit-annotations',
        '',
        'Usage:',
        '  bitbucket build commit-annotations --project <KEY> --repo <slug> --commit <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --commit <COMMIT>',
    ].join('\n'),
};
export function getBuildHelp(action) {
    if (!action) {
        return [
            'bitbucket build',
            '',
            'Usage:',
            '  bitbucket build <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_BUILD_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(28)} ${BUILD_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return BUILD_ACTION_HELP[action];
}
export async function runBuildCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'build command requires an action');
    }
    const service = createBuildService(client);
    if (action === 'status-list') {
        assertNoUnsupportedOptions(argv, 'build', 'status-list', ['--project', '--repo', '--commit']);
        assertNoStrayArgs(argv, 'build', 'status-list', ['--project', '--repo', '--commit']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'build status-list requires --project, --repo and --commit');
        }
        return service.statusList({ projectKey, repoSlug, commitId });
    }
    if (action === 'status-create') {
        assertNoUnsupportedOptions(argv, 'build', 'status-create', ['--project', '--repo', '--commit', '--key', '--state', '--url', '--name', '--description']);
        assertNoStrayArgs(argv, 'build', 'status-create', ['--project', '--repo', '--commit', '--key', '--state', '--url', '--name', '--description']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const key = parseOption(argv, '--key');
        const state = parseOption(argv, '--state');
        const url = parseOption(argv, '--url');
        const name = parseOption(argv, '--name');
        const description = parseOption(argv, '--description');
        if (!projectKey || !repoSlug || !commitId || !key || !state || !url) {
            throw new CliError('VALIDATION_ERROR', 'build status-create requires --project, --repo, --commit, --key, --state and --url');
        }
        return service.statusCreate({ projectKey, repoSlug, commitId, key, state, url, name, description });
    }
    if (action === 'status-delete') {
        assertNoUnsupportedOptions(argv, 'build', 'status-delete', ['--project', '--repo', '--commit', '--key']);
        assertNoStrayArgs(argv, 'build', 'status-delete', ['--project', '--repo', '--commit', '--key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const key = parseOption(argv, '--key');
        if (!projectKey || !repoSlug || !commitId || !key) {
            throw new CliError('VALIDATION_ERROR', 'build status-delete requires --project, --repo, --commit and --key');
        }
        return service.statusDelete({ projectKey, repoSlug, commitId, key });
    }
    if (action === 'stats') {
        assertNoUnsupportedOptions(argv, 'build', 'stats', ['--commit-ids']);
        assertNoStrayArgs(argv, 'build', 'stats', ['--commit-ids']);
        const commitIdsRaw = parseOption(argv, '--commit-ids');
        if (!commitIdsRaw) {
            throw new CliError('VALIDATION_ERROR', 'build stats requires --commit-ids');
        }
        const commitIds = commitIdsRaw.split(',').map((id) => id.trim()).filter(Boolean);
        return service.stats({ commitIds });
    }
    if (action === 'stats-get') {
        assertNoUnsupportedOptions(argv, 'build', 'stats-get', ['--commit']);
        assertNoStrayArgs(argv, 'build', 'stats-get', ['--commit']);
        const commitId = parseOption(argv, '--commit');
        if (!commitId) {
            throw new CliError('VALIDATION_ERROR', 'build stats-get requires --commit');
        }
        return service.statsGet({ commitId });
    }
    if (action === 'insight-report-list') {
        assertNoUnsupportedOptions(argv, 'build', 'insight-report-list', ['--project', '--repo', '--commit']);
        assertNoStrayArgs(argv, 'build', 'insight-report-list', ['--project', '--repo', '--commit']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'build insight-report-list requires --project, --repo and --commit');
        }
        return service.insightReportList({ projectKey, repoSlug, commitId });
    }
    if (action === 'insight-report-get') {
        assertNoUnsupportedOptions(argv, 'build', 'insight-report-get', ['--project', '--repo', '--commit', '--report-key']);
        assertNoStrayArgs(argv, 'build', 'insight-report-get', ['--project', '--repo', '--commit', '--report-key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const reportKey = parseOption(argv, '--report-key');
        if (!projectKey || !repoSlug || !commitId || !reportKey) {
            throw new CliError('VALIDATION_ERROR', 'build insight-report-get requires --project, --repo, --commit and --report-key');
        }
        return service.insightReportGet({ projectKey, repoSlug, commitId, reportKey });
    }
    if (action === 'insight-report-create') {
        assertNoUnsupportedOptions(argv, 'build', 'insight-report-create', ['--project', '--repo', '--commit', '--report-key', '--title', '--details', '--result', '--reporter', '--link', '--logo-url', '--data']);
        assertNoStrayArgs(argv, 'build', 'insight-report-create', ['--project', '--repo', '--commit', '--report-key', '--title', '--details', '--result', '--reporter', '--link', '--logo-url', '--data']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const reportKey = parseOption(argv, '--report-key');
        const title = parseOption(argv, '--title');
        const details = parseOption(argv, '--details');
        const result = parseOption(argv, '--result');
        const reporter = parseOption(argv, '--reporter');
        const link = parseOption(argv, '--link');
        const logoUrl = parseOption(argv, '--logo-url');
        const dataRaw = parseOption(argv, '--data');
        if (!projectKey || !repoSlug || !commitId || !reportKey || !title) {
            throw new CliError('VALIDATION_ERROR', 'build insight-report-create requires --project, --repo, --commit, --report-key and --title');
        }
        const data = dataRaw ? JSON.parse(dataRaw) : undefined;
        return service.insightReportCreate({ projectKey, repoSlug, commitId, reportKey, title, details, result, reporter, link, logoUrl, data });
    }
    if (action === 'insight-report-delete') {
        assertNoUnsupportedOptions(argv, 'build', 'insight-report-delete', ['--project', '--repo', '--commit', '--report-key']);
        assertNoStrayArgs(argv, 'build', 'insight-report-delete', ['--project', '--repo', '--commit', '--report-key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const reportKey = parseOption(argv, '--report-key');
        if (!projectKey || !repoSlug || !commitId || !reportKey) {
            throw new CliError('VALIDATION_ERROR', 'build insight-report-delete requires --project, --repo, --commit and --report-key');
        }
        return service.insightReportDelete({ projectKey, repoSlug, commitId, reportKey });
    }
    if (action === 'insight-annotation-list') {
        assertNoUnsupportedOptions(argv, 'build', 'insight-annotation-list', ['--project', '--repo', '--commit', '--report-key']);
        assertNoStrayArgs(argv, 'build', 'insight-annotation-list', ['--project', '--repo', '--commit', '--report-key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const reportKey = parseOption(argv, '--report-key');
        if (!projectKey || !repoSlug || !commitId || !reportKey) {
            throw new CliError('VALIDATION_ERROR', 'build insight-annotation-list requires --project, --repo, --commit and --report-key');
        }
        return service.insightAnnotationList({ projectKey, repoSlug, commitId, reportKey });
    }
    if (action === 'insight-annotation-create') {
        assertNoUnsupportedOptions(argv, 'build', 'insight-annotation-create', ['--project', '--repo', '--commit', '--report-key', '--annotations']);
        assertNoStrayArgs(argv, 'build', 'insight-annotation-create', ['--project', '--repo', '--commit', '--report-key', '--annotations']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const reportKey = parseOption(argv, '--report-key');
        const annotationsRaw = parseOption(argv, '--annotations');
        if (!projectKey || !repoSlug || !commitId || !reportKey || !annotationsRaw) {
            throw new CliError('VALIDATION_ERROR', 'build insight-annotation-create requires --project, --repo, --commit, --report-key and --annotations');
        }
        const annotations = JSON.parse(annotationsRaw);
        return service.insightAnnotationCreate({ projectKey, repoSlug, commitId, reportKey, annotations });
    }
    if (action === 'insight-annotation-delete') {
        assertNoUnsupportedOptions(argv, 'build', 'insight-annotation-delete', ['--project', '--repo', '--commit', '--report-key']);
        assertNoStrayArgs(argv, 'build', 'insight-annotation-delete', ['--project', '--repo', '--commit', '--report-key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const reportKey = parseOption(argv, '--report-key');
        if (!projectKey || !repoSlug || !commitId || !reportKey) {
            throw new CliError('VALIDATION_ERROR', 'build insight-annotation-delete requires --project, --repo, --commit and --report-key');
        }
        return service.insightAnnotationDelete({ projectKey, repoSlug, commitId, reportKey });
    }
    if (action === 'insight-annotation-set') {
        assertNoUnsupportedOptions(argv, 'build', 'insight-annotation-set', ['--project', '--repo', '--commit', '--report-key', '--external-id', '--annotation']);
        assertNoStrayArgs(argv, 'build', 'insight-annotation-set', ['--project', '--repo', '--commit', '--report-key', '--external-id', '--annotation']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const reportKey = parseOption(argv, '--report-key');
        const externalId = parseOption(argv, '--external-id');
        const annotationRaw = parseOption(argv, '--annotation');
        if (!projectKey || !repoSlug || !commitId || !reportKey || !externalId || !annotationRaw) {
            throw new CliError('VALIDATION_ERROR', 'build insight-annotation-set requires --project, --repo, --commit, --report-key, --external-id and --annotation');
        }
        const annotation = JSON.parse(annotationRaw);
        return service.insightAnnotationSet({ projectKey, repoSlug, commitId, reportKey, externalId, annotation });
    }
    if (action === 'required-list') {
        assertNoUnsupportedOptions(argv, 'build', 'required-list', ['--project', '--repo']);
        assertNoStrayArgs(argv, 'build', 'required-list', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'build required-list requires --project and --repo');
        }
        return service.requiredList({ projectKey, repoSlug });
    }
    if (action === 'required-create') {
        assertNoUnsupportedOptions(argv, 'build', 'required-create', ['--project', '--repo', '--ref-matcher', '--required-count', '--build-parent-keys']);
        assertNoStrayArgs(argv, 'build', 'required-create', ['--project', '--repo', '--ref-matcher', '--required-count', '--build-parent-keys']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const refMatcherRaw = parseOption(argv, '--ref-matcher');
        const requiredCountRaw = parseOption(argv, '--required-count');
        const buildParentKeysRaw = parseOption(argv, '--build-parent-keys');
        if (!projectKey || !repoSlug || !refMatcherRaw || !requiredCountRaw) {
            throw new CliError('VALIDATION_ERROR', 'build required-create requires --project, --repo, --ref-matcher and --required-count');
        }
        const refMatcher = JSON.parse(refMatcherRaw);
        const requiredCount = Number(requiredCountRaw);
        const buildParentKeys = buildParentKeysRaw ? buildParentKeysRaw.split(',').map((k) => k.trim()).filter(Boolean) : undefined;
        return service.requiredCreate({ projectKey, repoSlug, refMatcher, requiredCount, buildParentKeys });
    }
    if (action === 'required-update') {
        assertNoUnsupportedOptions(argv, 'build', 'required-update', ['--project', '--repo', '--condition-id', '--ref-matcher', '--required-count', '--build-parent-keys']);
        assertNoStrayArgs(argv, 'build', 'required-update', ['--project', '--repo', '--condition-id', '--ref-matcher', '--required-count', '--build-parent-keys']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const conditionId = parseOption(argv, '--condition-id');
        const refMatcherRaw = parseOption(argv, '--ref-matcher');
        const requiredCountRaw = parseOption(argv, '--required-count');
        const buildParentKeysRaw = parseOption(argv, '--build-parent-keys');
        if (!projectKey || !repoSlug || !conditionId || !refMatcherRaw || !requiredCountRaw) {
            throw new CliError('VALIDATION_ERROR', 'build required-update requires --project, --repo, --condition-id, --ref-matcher and --required-count');
        }
        const refMatcher = JSON.parse(refMatcherRaw);
        const requiredCount = Number(requiredCountRaw);
        const buildParentKeys = buildParentKeysRaw ? buildParentKeysRaw.split(',').map((k) => k.trim()).filter(Boolean) : undefined;
        return service.requiredUpdate({ projectKey, repoSlug, conditionId, refMatcher, requiredCount, buildParentKeys });
    }
    if (action === 'required-delete') {
        assertNoUnsupportedOptions(argv, 'build', 'required-delete', ['--project', '--repo', '--condition-id']);
        assertNoStrayArgs(argv, 'build', 'required-delete', ['--project', '--repo', '--condition-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const conditionId = parseOption(argv, '--condition-id');
        if (!projectKey || !repoSlug || !conditionId) {
            throw new CliError('VALIDATION_ERROR', 'build required-delete requires --project, --repo and --condition-id');
        }
        return service.requiredDelete({ projectKey, repoSlug, conditionId });
    }
    if (action === 'jenkins-trigger') {
        assertNoUnsupportedOptions(argv, 'build', 'jenkins-trigger', ['--project', '--repo', '--branch', '--confirm-production']);
        assertNoStrayArgs(argv, 'build', 'jenkins-trigger', ['--project', '--repo', '--branch', '--confirm-production']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const branch = parseOption(argv, '--branch');
        const confirmProductionRaw = parseOption(argv, '--confirm-production');
        if (!projectKey || !repoSlug || !branch) {
            throw new CliError('VALIDATION_ERROR', 'build jenkins-trigger requires --project, --repo and --branch');
        }
        if (!branch.startsWith('refs/heads/')) {
            throw new CliError('VALIDATION_ERROR', 'build jenkins-trigger requires --branch to be a full refs/heads/* ref');
        }
        if (confirmProductionRaw !== undefined && !['true', 'false'].includes(confirmProductionRaw)) {
            throw new CliError('VALIDATION_ERROR', 'build jenkins-trigger requires --confirm-production to be true|false');
        }
        const protectedBranchName = branch.slice('refs/heads/'.length).toLowerCase();
        const isProtectedBranch = ['main', 'master', 'prod', 'production'].includes(protectedBranchName);
        if (isProtectedBranch && confirmProductionRaw !== 'true') {
            throw new CliError('VALIDATION_ERROR', 'build jenkins-trigger requires --confirm-production true when --branch targets a protected production branch');
        }
        return service.jenkinsTrigger({ projectKey, repoSlug, branch });
    }
    if (action === 'trigger') {
        assertNoUnsupportedOptions(argv, 'build', 'trigger', ['--repo', '--branch', '--project', '--confirm-production']);
        assertNoStrayArgs(argv, 'build', 'trigger', ['--repo', '--branch', '--project', '--confirm-production']);
        const repoSlug = parseOption(argv, '--repo');
        let branch = parseOption(argv, '--branch');
        let projectKey = parseOption(argv, '--project');
        const confirmProductionRaw = parseOption(argv, '--confirm-production');
        if (!repoSlug || !branch) {
            throw new CliError('VALIDATION_ERROR', 'build trigger requires --repo and --branch');
        }
        if (!branch.startsWith('refs/heads/')) {
            branch = `refs/heads/${branch}`;
        }
        if (!projectKey) {
            const repoService = createRepositoryService(client);
            const repos = await repoService.search({ name: repoSlug });
            const exactMatches = repos.filter((r) => r.slug === repoSlug);
            if (exactMatches.length === 0) {
                throw new CliError('VALIDATION_ERROR', `no repository found with slug "${repoSlug}"; use --project to specify explicitly`);
            }
            if (exactMatches.length > 1) {
                const projects = exactMatches.map((r) => r.project?.key).filter(Boolean);
                throw new CliError('VALIDATION_ERROR', `multiple repositories found with slug "${repoSlug}" in projects: ${projects.join(', ')}; use --project to disambiguate`);
            }
            projectKey = exactMatches[0].project?.key;
            if (!projectKey) {
                throw new CliError('VALIDATION_ERROR', `could not determine project key for repository "${repoSlug}"; use --project to specify explicitly`);
            }
        }
        if (confirmProductionRaw !== undefined && !['true', 'false'].includes(confirmProductionRaw)) {
            throw new CliError('VALIDATION_ERROR', 'build trigger requires --confirm-production to be true|false');
        }
        const protectedBranchName = branch.slice('refs/heads/'.length).toLowerCase();
        const isProtectedBranch = ['main', 'master', 'prod', 'production'].includes(protectedBranchName);
        if (isProtectedBranch && confirmProductionRaw !== 'true') {
            throw new CliError('VALIDATION_ERROR', 'build trigger requires --confirm-production true when --branch targets a protected production branch');
        }
        return service.jenkinsTrigger({ projectKey, repoSlug, branch });
    }
    if (action === 'deployment-get') {
        assertNoUnsupportedOptions(argv, 'build', 'deployment-get', ['--project', '--repo', '--commit']);
        assertNoStrayArgs(argv, 'build', 'deployment-get', ['--project', '--repo', '--commit']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'build deployment-get requires --project, --repo and --commit');
        }
        return service.deploymentGet({ projectKey, repoSlug, commitId });
    }
    if (action === 'deployment-create') {
        assertNoUnsupportedOptions(argv, 'build', 'deployment-create', ['--project', '--repo', '--commit', '--key', '--environment', '--url', '--state', '--description']);
        assertNoStrayArgs(argv, 'build', 'deployment-create', ['--project', '--repo', '--commit', '--key', '--environment', '--url', '--state', '--description']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const key = parseOption(argv, '--key');
        const environment = parseOption(argv, '--environment');
        const url = parseOption(argv, '--url');
        const state = parseOption(argv, '--state');
        const description = parseOption(argv, '--description');
        if (!projectKey || !repoSlug || !commitId || !key || !environment || !url) {
            throw new CliError('VALIDATION_ERROR', 'build deployment-create requires --project, --repo, --commit, --key, --environment and --url');
        }
        return service.deploymentCreate({ projectKey, repoSlug, commitId, key, environment, url, state, description });
    }
    if (action === 'deployment-delete') {
        assertNoUnsupportedOptions(argv, 'build', 'deployment-delete', ['--project', '--repo', '--commit', '--key']);
        assertNoStrayArgs(argv, 'build', 'deployment-delete', ['--project', '--repo', '--commit', '--key']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        const key = parseOption(argv, '--key');
        if (!projectKey || !repoSlug || !commitId || !key) {
            throw new CliError('VALIDATION_ERROR', 'build deployment-delete requires --project, --repo, --commit and --key');
        }
        return service.deploymentDelete({ projectKey, repoSlug, commitId, key });
    }
    if (action === 'commit-annotations') {
        assertNoUnsupportedOptions(argv, 'build', 'commit-annotations', ['--project', '--repo', '--commit']);
        assertNoStrayArgs(argv, 'build', 'commit-annotations', ['--project', '--repo', '--commit']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--commit');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'build commit-annotations requires --project, --repo and --commit');
        }
        return service.commitAnnotations({ projectKey, repoSlug, commitId });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported build action: ${action}`);
}
