import { parseOption, requireJsonOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createMirrorService } from '../services/mirror-service.js';
export const SUPPORTED_MIRROR_ACTIONS = [
    'farm-nodes',
    'clone-urls',
    'progress',
    'out-of-sync',
    'repo-lock-owner',
    'repo-sync-status',
    'ref-queue',
    'ref-queue-count',
    'lock-owners',
    'all-sync-status',
    'sync-settings-get',
    'sync-settings-set',
    'mode-get',
    'mode-set',
    'mirrored-projects',
    'mirror-projects-add',
    'mirror-project-add',
    'mirror-project-remove',
    'upstream-server',
    'zdu-end',
    'zdu-start',
    'preferred-mirror-get',
    'preferred-mirror-set',
    'preferred-mirror-delete',
    'analytics-settings',
    'upstream-authenticate',
    'servers-list',
    'server-get',
    'server-upgrade',
    'server-delete',
    'server-event',
    'upstream-project',
    'upstream-project-repos',
    'upstream-repos',
    'upstream-repo',
    'upstream-repo-mirrors',
    'requests-list',
    'request-create',
    'request-get',
    'request-delete',
    'request-accept',
    'request-reject',
];
const MIRROR_ACTION_SUMMARIES = {
    'farm-nodes': 'List mirror farm nodes',
    'clone-urls': 'Get clone URLs for a mirrored repo',
    progress: 'Get mirroring progress',
    'out-of-sync': 'List out-of-sync repos',
    'repo-lock-owner': 'Get repo lock owner',
    'repo-sync-status': 'Get repo sync status',
    'ref-queue': 'Get ref changes queue',
    'ref-queue-count': 'Get ref changes queue count',
    'lock-owners': 'List repo lock owners',
    'all-sync-status': 'Get all repo sync status',
    'sync-settings-get': 'Get sync settings',
    'sync-settings-set': 'Set sync settings',
    'mode-get': 'Get sync mode',
    'mode-set': 'Set sync mode',
    'mirrored-projects': 'List mirrored projects',
    'mirror-projects-add': 'Add projects to mirror',
    'mirror-project-add': 'Add a project to mirror',
    'mirror-project-remove': 'Remove a project from mirror',
    'upstream-server': 'Get upstream server info',
    'zdu-end': 'End zero-downtime upgrade',
    'zdu-start': 'Start zero-downtime upgrade',
    'preferred-mirror-get': 'Get preferred mirror',
    'preferred-mirror-set': 'Set preferred mirror',
    'preferred-mirror-delete': 'Delete preferred mirror',
    'analytics-settings': 'Get analytics settings',
    'upstream-authenticate': 'Authenticate with upstream',
    'servers-list': 'List mirror servers',
    'server-get': 'Get a mirror server',
    'server-upgrade': 'Upgrade a mirror server',
    'server-delete': 'Delete a mirror server',
    'server-event': 'Send event to mirror server',
    'upstream-project': 'Get upstream project',
    'upstream-project-repos': 'List upstream project repos',
    'upstream-repos': 'List upstream repos',
    'upstream-repo': 'Get upstream repo',
    'upstream-repo-mirrors': 'List mirrors for upstream repo',
    'requests-list': 'List mirror requests',
    'request-create': 'Create a mirror request',
    'request-get': 'Get a mirror request',
    'request-delete': 'Delete a mirror request',
    'request-accept': 'Accept a mirror request',
    'request-reject': 'Reject a mirror request',
};
const MIRROR_ACTION_HELP = {
    'farm-nodes': [
        'bitbucket mirror farm-nodes',
        '',
        'Usage:',
        '  bitbucket mirror farm-nodes',
    ].join('\n'),
    'clone-urls': [
        'bitbucket mirror clone-urls',
        '',
        'Usage:',
        '  bitbucket mirror clone-urls --repo-id <ID>',
        '',
        'Required options:',
        '  --repo-id <ID>',
    ].join('\n'),
    progress: [
        'bitbucket mirror progress',
        '',
        'Usage:',
        '  bitbucket mirror progress',
    ].join('\n'),
    'out-of-sync': [
        'bitbucket mirror out-of-sync',
        '',
        'Usage:',
        '  bitbucket mirror out-of-sync',
    ].join('\n'),
    'repo-lock-owner': [
        'bitbucket mirror repo-lock-owner',
        '',
        'Usage:',
        '  bitbucket mirror repo-lock-owner --project <KEY> --repo <SLUG>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <SLUG>',
    ].join('\n'),
    'repo-sync-status': [
        'bitbucket mirror repo-sync-status',
        '',
        'Usage:',
        '  bitbucket mirror repo-sync-status --project <KEY> --repo <SLUG>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <SLUG>',
    ].join('\n'),
    'ref-queue': [
        'bitbucket mirror ref-queue',
        '',
        'Usage:',
        '  bitbucket mirror ref-queue',
    ].join('\n'),
    'ref-queue-count': [
        'bitbucket mirror ref-queue-count',
        '',
        'Usage:',
        '  bitbucket mirror ref-queue-count',
    ].join('\n'),
    'lock-owners': [
        'bitbucket mirror lock-owners',
        '',
        'Usage:',
        '  bitbucket mirror lock-owners',
    ].join('\n'),
    'all-sync-status': [
        'bitbucket mirror all-sync-status',
        '',
        'Usage:',
        '  bitbucket mirror all-sync-status',
    ].join('\n'),
    'sync-settings-get': [
        'bitbucket mirror sync-settings-get',
        '',
        'Usage:',
        '  bitbucket mirror sync-settings-get',
    ].join('\n'),
    'sync-settings-set': [
        'bitbucket mirror sync-settings-set',
        '',
        'Usage:',
        "  bitbucket mirror sync-settings-set --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'mode-get': [
        'bitbucket mirror mode-get',
        '',
        'Usage:',
        '  bitbucket mirror mode-get',
    ].join('\n'),
    'mode-set': [
        'bitbucket mirror mode-set',
        '',
        'Usage:',
        "  bitbucket mirror mode-set --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'mirrored-projects': [
        'bitbucket mirror mirrored-projects',
        '',
        'Usage:',
        '  bitbucket mirror mirrored-projects',
    ].join('\n'),
    'mirror-projects-add': [
        'bitbucket mirror mirror-projects-add',
        '',
        'Usage:',
        "  bitbucket mirror mirror-projects-add --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'mirror-project-add': [
        'bitbucket mirror mirror-project-add',
        '',
        'Usage:',
        '  bitbucket mirror mirror-project-add --project-id <ID>',
        '',
        'Required options:',
        '  --project-id <ID>',
    ].join('\n'),
    'mirror-project-remove': [
        'bitbucket mirror mirror-project-remove',
        '',
        'Usage:',
        '  bitbucket mirror mirror-project-remove --project-id <ID>',
        '',
        'Required options:',
        '  --project-id <ID>',
    ].join('\n'),
    'upstream-server': [
        'bitbucket mirror upstream-server',
        '',
        'Usage:',
        '  bitbucket mirror upstream-server',
    ].join('\n'),
    'zdu-end': [
        'bitbucket mirror zdu-end',
        '',
        'Usage:',
        '  bitbucket mirror zdu-end',
    ].join('\n'),
    'zdu-start': [
        'bitbucket mirror zdu-start',
        '',
        'Usage:',
        '  bitbucket mirror zdu-start',
    ].join('\n'),
    'preferred-mirror-get': [
        'bitbucket mirror preferred-mirror-get',
        '',
        'Usage:',
        '  bitbucket mirror preferred-mirror-get',
    ].join('\n'),
    'preferred-mirror-set': [
        'bitbucket mirror preferred-mirror-set',
        '',
        'Usage:',
        "  bitbucket mirror preferred-mirror-set --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'preferred-mirror-delete': [
        'bitbucket mirror preferred-mirror-delete',
        '',
        'Usage:',
        '  bitbucket mirror preferred-mirror-delete',
    ].join('\n'),
    'analytics-settings': [
        'bitbucket mirror analytics-settings',
        '',
        'Usage:',
        '  bitbucket mirror analytics-settings',
    ].join('\n'),
    'upstream-authenticate': [
        'bitbucket mirror upstream-authenticate',
        '',
        'Usage:',
        "  bitbucket mirror upstream-authenticate --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'servers-list': [
        'bitbucket mirror servers-list',
        '',
        'Usage:',
        '  bitbucket mirror servers-list',
    ].join('\n'),
    'server-get': [
        'bitbucket mirror server-get',
        '',
        'Usage:',
        '  bitbucket mirror server-get --mirror-id <ID>',
        '',
        'Required options:',
        '  --mirror-id <ID>',
    ].join('\n'),
    'server-upgrade': [
        'bitbucket mirror server-upgrade',
        '',
        'Usage:',
        "  bitbucket mirror server-upgrade --mirror-id <ID> --data '<json>'",
        '',
        'Required options:',
        '  --mirror-id <ID>',
        "  --data '<json>'",
    ].join('\n'),
    'server-delete': [
        'bitbucket mirror server-delete',
        '',
        'Usage:',
        '  bitbucket mirror server-delete --mirror-id <ID>',
        '',
        'Required options:',
        '  --mirror-id <ID>',
    ].join('\n'),
    'server-event': [
        'bitbucket mirror server-event',
        '',
        'Usage:',
        "  bitbucket mirror server-event --mirror-id <ID> --data '<json>'",
        '',
        'Required options:',
        '  --mirror-id <ID>',
        "  --data '<json>'",
    ].join('\n'),
    'upstream-project': [
        'bitbucket mirror upstream-project',
        '',
        'Usage:',
        '  bitbucket mirror upstream-project --project-id <ID>',
        '',
        'Required options:',
        '  --project-id <ID>',
    ].join('\n'),
    'upstream-project-repos': [
        'bitbucket mirror upstream-project-repos',
        '',
        'Usage:',
        '  bitbucket mirror upstream-project-repos --project-id <ID>',
        '',
        'Required options:',
        '  --project-id <ID>',
    ].join('\n'),
    'upstream-repos': [
        'bitbucket mirror upstream-repos',
        '',
        'Usage:',
        '  bitbucket mirror upstream-repos',
    ].join('\n'),
    'upstream-repo': [
        'bitbucket mirror upstream-repo',
        '',
        'Usage:',
        '  bitbucket mirror upstream-repo --repo-id <ID>',
        '',
        'Required options:',
        '  --repo-id <ID>',
    ].join('\n'),
    'upstream-repo-mirrors': [
        'bitbucket mirror upstream-repo-mirrors',
        '',
        'Usage:',
        '  bitbucket mirror upstream-repo-mirrors --repo-id <ID>',
        '',
        'Required options:',
        '  --repo-id <ID>',
    ].join('\n'),
    'requests-list': [
        'bitbucket mirror requests-list',
        '',
        'Usage:',
        '  bitbucket mirror requests-list',
    ].join('\n'),
    'request-create': [
        'bitbucket mirror request-create',
        '',
        'Usage:',
        "  bitbucket mirror request-create --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'request-get': [
        'bitbucket mirror request-get',
        '',
        'Usage:',
        '  bitbucket mirror request-get --request-id <ID>',
        '',
        'Required options:',
        '  --request-id <ID>',
    ].join('\n'),
    'request-delete': [
        'bitbucket mirror request-delete',
        '',
        'Usage:',
        '  bitbucket mirror request-delete --request-id <ID>',
        '',
        'Required options:',
        '  --request-id <ID>',
    ].join('\n'),
    'request-accept': [
        'bitbucket mirror request-accept',
        '',
        'Usage:',
        '  bitbucket mirror request-accept --request-id <ID>',
        '',
        'Required options:',
        '  --request-id <ID>',
    ].join('\n'),
    'request-reject': [
        'bitbucket mirror request-reject',
        '',
        'Usage:',
        '  bitbucket mirror request-reject --request-id <ID>',
        '',
        'Required options:',
        '  --request-id <ID>',
    ].join('\n'),
};
export function getMirrorHelp(action) {
    if (!action) {
        return [
            'bitbucket mirror',
            '',
            'Usage:',
            '  bitbucket mirror <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_MIRROR_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(26)} ${MIRROR_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return MIRROR_ACTION_HELP[action];
}
export async function runMirrorCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'mirror command requires an action');
    }
    const service = createMirrorService(client);
    // ── No-param mirror-side endpoints ──────────────────────────────
    if (action === 'farm-nodes')
        return service.farmNodes();
    if (action === 'progress')
        return service.progress();
    if (action === 'out-of-sync')
        return service.outOfSync();
    if (action === 'ref-queue')
        return service.refQueue();
    if (action === 'ref-queue-count')
        return service.refQueueCount();
    if (action === 'lock-owners')
        return service.lockOwners();
    if (action === 'all-sync-status')
        return service.allSyncStatus();
    if (action === 'sync-settings-get')
        return service.syncSettingsGet();
    if (action === 'mode-get')
        return service.modeGet();
    if (action === 'mirrored-projects')
        return service.mirroredProjects();
    if (action === 'upstream-server')
        return service.upstreamServer();
    // ── No-param upstream-side endpoints ────────────────────────────
    if (action === 'preferred-mirror-get')
        return service.preferredMirrorGet();
    if (action === 'preferred-mirror-delete')
        return service.preferredMirrorDelete();
    if (action === 'analytics-settings')
        return service.analyticsSettings();
    if (action === 'servers-list')
        return service.serversList();
    if (action === 'upstream-repos')
        return service.upstreamRepos();
    if (action === 'requests-list')
        return service.requestsList();
    // ── ZDU ─────────────────────────────────────────────────────────
    if (action === 'zdu-end')
        return service.zduEnd();
    if (action === 'zdu-start')
        return service.zduStart();
    // ── repo-id based ───────────────────────────────────────────────
    if (action === 'clone-urls') {
        const repoId = parseOption(argv, '--repo-id');
        if (!repoId)
            throw new CliError('VALIDATION_ERROR', 'mirror clone-urls requires --repo-id');
        return service.cloneUrls({ repoId });
    }
    if (action === 'upstream-repo') {
        const repoId = parseOption(argv, '--repo-id');
        if (!repoId)
            throw new CliError('VALIDATION_ERROR', 'mirror upstream-repo requires --repo-id');
        return service.upstreamRepo({ repoId });
    }
    if (action === 'upstream-repo-mirrors') {
        const repoId = parseOption(argv, '--repo-id');
        if (!repoId)
            throw new CliError('VALIDATION_ERROR', 'mirror upstream-repo-mirrors requires --repo-id');
        return service.upstreamRepoMirrors({ repoId });
    }
    // ── project+repo based ──────────────────────────────────────────
    if (action === 'repo-lock-owner') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug)
            throw new CliError('VALIDATION_ERROR', 'mirror repo-lock-owner requires --project and --repo');
        return service.repoLockOwner({ projectKey, repoSlug });
    }
    if (action === 'repo-sync-status') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug)
            throw new CliError('VALIDATION_ERROR', 'mirror repo-sync-status requires --project and --repo');
        return service.repoSyncStatus({ projectKey, repoSlug });
    }
    // ── data-only ───────────────────────────────────────────────────
    if (action === 'sync-settings-set') {
        const data = requireJsonOption(argv, '--data', 'mirror', 'sync-settings-set');
        return service.syncSettingsSet({ data });
    }
    if (action === 'mode-set') {
        const data = requireJsonOption(argv, '--data', 'mirror', 'mode-set');
        return service.modeSet({ data });
    }
    if (action === 'mirror-projects-add') {
        const data = requireJsonOption(argv, '--data', 'mirror', 'mirror-projects-add');
        return service.mirrorProjectsAdd({ data });
    }
    if (action === 'preferred-mirror-set') {
        const data = requireJsonOption(argv, '--data', 'mirror', 'preferred-mirror-set');
        return service.preferredMirrorSet({ data });
    }
    if (action === 'upstream-authenticate') {
        const data = requireJsonOption(argv, '--data', 'mirror', 'upstream-authenticate');
        return service.upstreamAuthenticate({ data });
    }
    if (action === 'request-create') {
        const data = requireJsonOption(argv, '--data', 'mirror', 'request-create');
        return service.requestCreate({ data });
    }
    // ── project-id based ────────────────────────────────────────────
    if (action === 'mirror-project-add') {
        const projectId = parseOption(argv, '--project-id');
        if (!projectId)
            throw new CliError('VALIDATION_ERROR', 'mirror mirror-project-add requires --project-id');
        return service.mirrorProjectAdd({ projectId });
    }
    if (action === 'mirror-project-remove') {
        const projectId = parseOption(argv, '--project-id');
        if (!projectId)
            throw new CliError('VALIDATION_ERROR', 'mirror mirror-project-remove requires --project-id');
        return service.mirrorProjectRemove({ projectId });
    }
    if (action === 'upstream-project') {
        const projectId = parseOption(argv, '--project-id');
        if (!projectId)
            throw new CliError('VALIDATION_ERROR', 'mirror upstream-project requires --project-id');
        return service.upstreamProject({ projectId });
    }
    if (action === 'upstream-project-repos') {
        const projectId = parseOption(argv, '--project-id');
        if (!projectId)
            throw new CliError('VALIDATION_ERROR', 'mirror upstream-project-repos requires --project-id');
        return service.upstreamProjectRepos({ projectId });
    }
    // ── mirror-id based ─────────────────────────────────────────────
    if (action === 'server-get') {
        const mirrorId = parseOption(argv, '--mirror-id');
        if (!mirrorId)
            throw new CliError('VALIDATION_ERROR', 'mirror server-get requires --mirror-id');
        return service.serverGet({ mirrorId });
    }
    if (action === 'server-upgrade') {
        const mirrorId = parseOption(argv, '--mirror-id');
        if (!mirrorId)
            throw new CliError('VALIDATION_ERROR', 'mirror server-upgrade requires --mirror-id');
        const data = requireJsonOption(argv, '--data', 'mirror', 'server-upgrade');
        return service.serverUpgrade({ mirrorId, data });
    }
    if (action === 'server-delete') {
        const mirrorId = parseOption(argv, '--mirror-id');
        if (!mirrorId)
            throw new CliError('VALIDATION_ERROR', 'mirror server-delete requires --mirror-id');
        return service.serverDelete({ mirrorId });
    }
    if (action === 'server-event') {
        const mirrorId = parseOption(argv, '--mirror-id');
        if (!mirrorId)
            throw new CliError('VALIDATION_ERROR', 'mirror server-event requires --mirror-id');
        const data = requireJsonOption(argv, '--data', 'mirror', 'server-event');
        return service.serverEvent({ mirrorId, data });
    }
    // ── request-id based ────────────────────────────────────────────
    if (action === 'request-get') {
        const requestId = parseOption(argv, '--request-id');
        if (!requestId)
            throw new CliError('VALIDATION_ERROR', 'mirror request-get requires --request-id');
        return service.requestGet({ requestId });
    }
    if (action === 'request-delete') {
        const requestId = parseOption(argv, '--request-id');
        if (!requestId)
            throw new CliError('VALIDATION_ERROR', 'mirror request-delete requires --request-id');
        return service.requestDelete({ requestId });
    }
    if (action === 'request-accept') {
        const requestId = parseOption(argv, '--request-id');
        if (!requestId)
            throw new CliError('VALIDATION_ERROR', 'mirror request-accept requires --request-id');
        return service.requestAccept({ requestId });
    }
    if (action === 'request-reject') {
        const requestId = parseOption(argv, '--request-id');
        if (!requestId)
            throw new CliError('VALIDATION_ERROR', 'mirror request-reject requires --request-id');
        return service.requestReject({ requestId });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported mirror action: ${action}`);
}
