import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createCommitService } from '../services/commit-service.js';
export const SUPPORTED_COMMIT_ACTIONS = ['list', 'get', 'changes', 'comments', 'comment-create', 'comment-get', 'comment-update', 'comment-delete', 'pull-requests', 'build-status', 'build-status-create', 'diff-path', 'diff-stats-summary', 'merge-base', 'watch', 'unwatch', 'comment-react', 'comment-unreact'];
const COMMIT_ACTION_SUMMARIES = {
    list: 'List commits in a repository',
    get: 'Get one commit',
    changes: 'List commit changed files',
    comments: 'List commit comments',
    'comment-create': 'Create a commit comment',
    'comment-get': 'Get a single commit comment',
    'comment-update': 'Update a commit comment',
    'comment-delete': 'Delete a commit comment',
    'pull-requests': 'List pull requests containing a commit',
    'build-status': 'Get build status summary for a commit',
    'build-status-create': 'Create a build status for a commit',
    'diff-path': 'Get diff for a specific path at a commit',
    'diff-stats-summary': 'Get diff stats summary for a path at a commit',
    'merge-base': 'Get common ancestor of two commits',
    'watch': 'Watch a commit',
    'unwatch': 'Stop watching a commit',
    'comment-react': 'React to a commit comment',
    'comment-unreact': 'Remove reaction from a commit comment',
};
const COMMIT_ACTION_HELP = {
    list: [
        'bitbucket commit list',
        '',
        'Usage:',
        '  bitbucket commit list --project <KEY> --repo <slug>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
    ].join('\n'),
    get: [
        'bitbucket commit get',
        '',
        'Usage:',
        '  bitbucket commit get --project <KEY> --repo <slug> --id <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
    ].join('\n'),
    changes: [
        'bitbucket commit changes',
        '',
        'Usage:',
        '  bitbucket commit changes --project <KEY> --repo <slug> --id <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
    ].join('\n'),
    comments: [
        'bitbucket commit comments',
        '',
        'Usage:',
        '  bitbucket commit comments --project <KEY> --repo <slug> --id <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
    ].join('\n'),
    'comment-create': [
        'bitbucket commit comment-create',
        '',
        'Usage:',
        '  bitbucket commit comment-create --project <KEY> --repo <slug> --id <COMMIT> --text <TEXT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
        '  --text <TEXT>',
    ].join('\n'),
    'comment-get': [
        'bitbucket commit comment-get',
        '',
        'Usage:',
        '  bitbucket commit comment-get --project <KEY> --repo <slug> --id <COMMIT> --comment-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
        '  --comment-id <ID>',
    ].join('\n'),
    'comment-update': [
        'bitbucket commit comment-update',
        '',
        'Usage:',
        '  bitbucket commit comment-update --project <KEY> --repo <slug> --id <COMMIT> --comment-id <ID> --text <TEXT> --version <N>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
        '  --comment-id <ID>',
        '  --text <TEXT>',
        '  --version <N>',
    ].join('\n'),
    'comment-delete': [
        'bitbucket commit comment-delete',
        '',
        'Usage:',
        '  bitbucket commit comment-delete --project <KEY> --repo <slug> --id <COMMIT> --comment-id <ID> --version <N>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
        '  --comment-id <ID>',
        '  --version <N>',
    ].join('\n'),
    'pull-requests': [
        'bitbucket commit pull-requests',
        '',
        'Usage:',
        '  bitbucket commit pull-requests --project <KEY> --repo <slug> --id <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
    ].join('\n'),
    'build-status': [
        'bitbucket commit build-status',
        '',
        'Usage:',
        '  bitbucket commit build-status --project <KEY> --repo <slug> --id <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
    ].join('\n'),
    'build-status-create': [
        'bitbucket commit build-status-create',
        '',
        'Usage:',
        '  bitbucket commit build-status-create --project <KEY> --repo <slug> --id <COMMIT> --key <KEY> --state <STATE> --url <URL> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
        '  --key <KEY>',
        '  --state <STATE>',
        '  --url <URL>',
        '',
        'Optional options:',
        '  --name <TEXT>',
        '  --description <TEXT>',
    ].join('\n'),
    'diff-path': [
        'bitbucket commit diff-path',
        '',
        'Usage:',
        '  bitbucket commit diff-path --project <KEY> --repo <slug> --id <COMMIT> --path <path>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
        '  --path <path>',
    ].join('\n'),
    'diff-stats-summary': [
        'bitbucket commit diff-stats-summary',
        '',
        'Usage:',
        '  bitbucket commit diff-stats-summary --project <KEY> --repo <slug> --id <COMMIT> --path <path>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
        '  --path <path>',
    ].join('\n'),
    'merge-base': [
        'bitbucket commit merge-base',
        '',
        'Usage:',
        '  bitbucket commit merge-base --project <KEY> --repo <slug> --id <COMMIT> --other-id <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
        '  --other-id <COMMIT>',
    ].join('\n'),
    'watch': [
        'bitbucket commit watch',
        '',
        'Usage:',
        '  bitbucket commit watch --project <KEY> --repo <slug> --id <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
    ].join('\n'),
    'unwatch': [
        'bitbucket commit unwatch',
        '',
        'Usage:',
        '  bitbucket commit unwatch --project <KEY> --repo <slug> --id <COMMIT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
    ].join('\n'),
    'comment-react': [
        'bitbucket commit comment-react',
        '',
        'Usage:',
        '  bitbucket commit comment-react --project <KEY> --repo <slug> --id <COMMIT> --comment-id <ID> --emoticon <EMOTICON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
        '  --comment-id <ID>',
        '  --emoticon <EMOTICON>',
    ].join('\n'),
    'comment-unreact': [
        'bitbucket commit comment-unreact',
        '',
        'Usage:',
        '  bitbucket commit comment-unreact --project <KEY> --repo <slug> --id <COMMIT> --comment-id <ID> --emoticon <EMOTICON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <COMMIT>',
        '  --comment-id <ID>',
        '  --emoticon <EMOTICON>',
    ].join('\n'),
};
export function getCommitHelp(action) {
    if (!action) {
        return [
            'bitbucket commit',
            '',
            'Usage:',
            '  bitbucket commit <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_COMMIT_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(22)} ${COMMIT_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return COMMIT_ACTION_HELP[action];
}
export async function runCommitCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'commit command requires an action');
    }
    const service = createCommitService(client);
    if (action === 'list') {
        assertNoUnsupportedOptions(argv, 'commit', 'list', ['--project', '--repo']);
        assertNoStrayArgs(argv, 'commit', 'list', ['--project', '--repo']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'commit list requires --project and --repo');
        }
        return service.list({ projectKey, repoSlug });
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'commit', 'get', ['--project', '--repo', '--id']);
        assertNoStrayArgs(argv, 'commit', 'get', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'commit get requires --project, --repo and --id');
        }
        return service.get({ projectKey, repoSlug, commitId });
    }
    if (action === 'changes') {
        assertNoUnsupportedOptions(argv, 'commit', 'changes', ['--project', '--repo', '--id']);
        assertNoStrayArgs(argv, 'commit', 'changes', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'commit changes requires --project, --repo and --id');
        }
        return service.changes({ projectKey, repoSlug, commitId });
    }
    if (action === 'comments') {
        assertNoUnsupportedOptions(argv, 'commit', 'comments', ['--project', '--repo', '--id']);
        assertNoStrayArgs(argv, 'commit', 'comments', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'commit comments requires --project, --repo and --id');
        }
        return service.comments({ projectKey, repoSlug, commitId });
    }
    if (action === 'comment-create') {
        assertNoUnsupportedOptions(argv, 'commit', 'comment-create', ['--project', '--repo', '--id', '--text']);
        assertNoStrayArgs(argv, 'commit', 'comment-create', ['--project', '--repo', '--id', '--text']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        const text = parseOption(argv, '--text');
        if (!projectKey || !repoSlug || !commitId || !text) {
            throw new CliError('VALIDATION_ERROR', 'commit comment-create requires --project, --repo, --id and --text');
        }
        return service.commentCreate({ projectKey, repoSlug, commitId, text });
    }
    if (action === 'pull-requests') {
        assertNoUnsupportedOptions(argv, 'commit', 'pull-requests', ['--project', '--repo', '--id']);
        assertNoStrayArgs(argv, 'commit', 'pull-requests', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'commit pull-requests requires --project, --repo and --id');
        }
        return service.pullRequests({ projectKey, repoSlug, commitId });
    }
    if (action === 'build-status') {
        assertNoUnsupportedOptions(argv, 'commit', 'build-status', ['--project', '--repo', '--id']);
        assertNoStrayArgs(argv, 'commit', 'build-status', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'commit build-status requires --project, --repo and --id');
        }
        return service.buildStatus({ projectKey, repoSlug, commitId });
    }
    if (action === 'build-status-create') {
        assertNoUnsupportedOptions(argv, 'commit', 'build-status-create', ['--project', '--repo', '--id', '--key', '--state', '--url', '--name', '--description']);
        assertNoStrayArgs(argv, 'commit', 'build-status-create', ['--project', '--repo', '--id', '--key', '--state', '--url', '--name', '--description']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        const key = parseOption(argv, '--key');
        const state = parseOption(argv, '--state');
        const url = parseOption(argv, '--url');
        const name = parseOption(argv, '--name');
        const description = parseOption(argv, '--description');
        if (!projectKey || !repoSlug || !commitId || !key || !state || !url) {
            throw new CliError('VALIDATION_ERROR', 'commit build-status-create requires --project, --repo, --id, --key, --state and --url');
        }
        return service.buildStatusCreate({ projectKey, repoSlug, commitId, key, state, url, name, description });
    }
    if (action === 'comment-get') {
        assertNoUnsupportedOptions(argv, 'commit', 'comment-get', ['--project', '--repo', '--id', '--comment-id']);
        assertNoStrayArgs(argv, 'commit', 'comment-get', ['--project', '--repo', '--id', '--comment-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        if (!projectKey || !repoSlug || !commitId || !commentId) {
            throw new CliError('VALIDATION_ERROR', 'commit comment-get requires --project, --repo, --id and --comment-id');
        }
        return service.commentGet({ projectKey, repoSlug, commitId, commentId });
    }
    if (action === 'comment-update') {
        assertNoUnsupportedOptions(argv, 'commit', 'comment-update', ['--project', '--repo', '--id', '--comment-id', '--text', '--version']);
        assertNoStrayArgs(argv, 'commit', 'comment-update', ['--project', '--repo', '--id', '--comment-id', '--text', '--version']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const text = parseOption(argv, '--text');
        const versionRaw = parseOption(argv, '--version');
        if (!projectKey || !repoSlug || !commitId || !commentId || !text || versionRaw === undefined) {
            throw new CliError('VALIDATION_ERROR', 'commit comment-update requires --project, --repo, --id, --comment-id, --text and --version');
        }
        if (!/^\d+$/.test(versionRaw)) {
            throw new CliError('VALIDATION_ERROR', 'commit comment-update requires --version to be a non-negative integer');
        }
        return service.commentUpdate({ projectKey, repoSlug, commitId, commentId, text, version: Number.parseInt(versionRaw, 10) });
    }
    if (action === 'comment-delete') {
        assertNoUnsupportedOptions(argv, 'commit', 'comment-delete', ['--project', '--repo', '--id', '--comment-id', '--version']);
        assertNoStrayArgs(argv, 'commit', 'comment-delete', ['--project', '--repo', '--id', '--comment-id', '--version']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const versionRaw = parseOption(argv, '--version');
        if (!projectKey || !repoSlug || !commitId || !commentId || versionRaw === undefined) {
            throw new CliError('VALIDATION_ERROR', 'commit comment-delete requires --project, --repo, --id, --comment-id and --version');
        }
        if (!/^\d+$/.test(versionRaw)) {
            throw new CliError('VALIDATION_ERROR', 'commit comment-delete requires --version to be a non-negative integer');
        }
        return service.commentDelete({ projectKey, repoSlug, commitId, commentId, version: Number.parseInt(versionRaw, 10) });
    }
    if (action === 'diff-path') {
        assertNoUnsupportedOptions(argv, 'commit', 'diff-path', ['--project', '--repo', '--id', '--path']);
        assertNoStrayArgs(argv, 'commit', 'diff-path', ['--project', '--repo', '--id', '--path']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        const path = parseOption(argv, '--path');
        if (!projectKey || !repoSlug || !commitId || !path) {
            throw new CliError('VALIDATION_ERROR', 'commit diff-path requires --project, --repo, --id and --path');
        }
        return service.diffPath({ projectKey, repoSlug, commitId, path });
    }
    if (action === 'diff-stats-summary') {
        assertNoUnsupportedOptions(argv, 'commit', 'diff-stats-summary', ['--project', '--repo', '--id', '--path']);
        assertNoStrayArgs(argv, 'commit', 'diff-stats-summary', ['--project', '--repo', '--id', '--path']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        const path = parseOption(argv, '--path');
        if (!projectKey || !repoSlug || !commitId || !path) {
            throw new CliError('VALIDATION_ERROR', 'commit diff-stats-summary requires --project, --repo, --id and --path');
        }
        return service.diffStatsSummary({ projectKey, repoSlug, commitId, path });
    }
    if (action === 'merge-base') {
        assertNoUnsupportedOptions(argv, 'commit', 'merge-base', ['--project', '--repo', '--id', '--other-id']);
        assertNoStrayArgs(argv, 'commit', 'merge-base', ['--project', '--repo', '--id', '--other-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        const otherCommitId = parseOption(argv, '--other-id');
        if (!projectKey || !repoSlug || !commitId || !otherCommitId) {
            throw new CliError('VALIDATION_ERROR', 'commit merge-base requires --project, --repo, --id and --other-id');
        }
        return service.mergeBase({ projectKey, repoSlug, commitId, otherCommitId });
    }
    if (action === 'watch') {
        assertNoUnsupportedOptions(argv, 'commit', 'watch', ['--project', '--repo', '--id']);
        assertNoStrayArgs(argv, 'commit', 'watch', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'commit watch requires --project, --repo and --id');
        }
        return service.watch({ projectKey, repoSlug, commitId });
    }
    if (action === 'unwatch') {
        assertNoUnsupportedOptions(argv, 'commit', 'unwatch', ['--project', '--repo', '--id']);
        assertNoStrayArgs(argv, 'commit', 'unwatch', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !commitId) {
            throw new CliError('VALIDATION_ERROR', 'commit unwatch requires --project, --repo and --id');
        }
        return service.unwatch({ projectKey, repoSlug, commitId });
    }
    if (action === 'comment-react') {
        assertNoUnsupportedOptions(argv, 'commit', 'comment-react', ['--project', '--repo', '--id', '--comment-id', '--emoticon']);
        assertNoStrayArgs(argv, 'commit', 'comment-react', ['--project', '--repo', '--id', '--comment-id', '--emoticon']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const emoticon = parseOption(argv, '--emoticon');
        if (!projectKey || !repoSlug || !commitId || !commentId || !emoticon) {
            throw new CliError('VALIDATION_ERROR', 'commit comment-react requires --project, --repo, --id, --comment-id and --emoticon');
        }
        return service.commentReact({ projectKey, repoSlug, commitId, commentId, emoticon });
    }
    if (action === 'comment-unreact') {
        assertNoUnsupportedOptions(argv, 'commit', 'comment-unreact', ['--project', '--repo', '--id', '--comment-id', '--emoticon']);
        assertNoStrayArgs(argv, 'commit', 'comment-unreact', ['--project', '--repo', '--id', '--comment-id', '--emoticon']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const commitId = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const emoticon = parseOption(argv, '--emoticon');
        if (!projectKey || !repoSlug || !commitId || !commentId || !emoticon) {
            throw new CliError('VALIDATION_ERROR', 'commit comment-unreact requires --project, --repo, --id, --comment-id and --emoticon');
        }
        return service.commentUnreact({ projectKey, repoSlug, commitId, commentId, emoticon });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported commit action: ${action}`);
}
