import { assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createPullRequestService } from '../services/pull-request-service.js';
import { isPullRequestState } from '../services/pull-request-state.js';
import { createRepositoryService } from '../services/repository-service.js';
function parseCsvValues(raw) {
    return [...new Set(raw.split(',').map((entry) => entry.trim()).filter(Boolean))];
}
export const SUPPORTED_PR_ACTIONS = [
    'list',
    'get',
    'comments',
    'activities',
    'commits',
    'create',
    'update',
    'changes',
    'diff',
    'patch',
    'file-diff',
    'review-comment',
    'comment',
    'update-comment',
    'reply-comment',
    'delete-comment',
    'resolve-thread',
    'unresolve-thread',
    'merge-check',
    'build-status',
    'merge',
    'decline',
    'reopen',
    'delete',
    'reviewer-list',
    'reviewer-add',
    'reviewer-add-put',
    'reviewer-remove',
    'participant-read',
    'approve',
    'unapprove',
    'auto-merge-get',
    'auto-merge-enable',
    'auto-merge-disable',
    'blocker-comments',
    'blocker-comment-create',
    'blocker-comment-get',
    'blocker-comment-update',
    'blocker-comment-delete',
    'rebase-check',
    'rebase',
    'diff-path',
    'diff-stats-summary',
    'merge-base',
    'watch',
    'unwatch',
    'participant-add',
    'apply-suggestion',
    'commit-message-suggestion',
    'dashboard-suggestions',
    'dashboard-list',
    'review-get',
    'review-submit',
    'review-discard',
    'inbox',
    'inbox-count',
    'participant-search',
    'comment-react',
    'comment-unreact',
    'participant-unassign-deprecated',
];
const PR_ACTION_SUMMARIES = {
    list: 'List pull requests',
    get: 'Get pull request details',
    comments: 'List pull request comments',
    activities: 'List pull request activities',
    commits: 'List pull request commits',
    create: 'Create a pull request',
    update: 'Update pull request metadata',
    changes: 'List changed files',
    diff: 'Get pull request diff',
    patch: 'Get pull request patch',
    'file-diff': 'Get diff for one file',
    'review-comment': 'Add an inline review comment',
    comment: 'Add a PR or file comment',
    'update-comment': 'Update an existing comment',
    'reply-comment': 'Reply to a comment',
    'delete-comment': 'Delete a comment',
    'resolve-thread': 'Resolve a comment thread',
    'unresolve-thread': 'Unresolve a comment thread',
    'merge-check': 'Get mergeability status',
    'build-status': 'Get build status summary',
    merge: 'Merge a pull request',
    decline: 'Decline a pull request',
    reopen: 'Reopen a pull request',
    delete: 'Delete a pull request',
    'reviewer-list': 'List reviewers',
    'reviewer-add': 'Add a reviewer',
    'reviewer-add-put': 'Add a reviewer with PUT semantics',
    'reviewer-remove': 'Remove a reviewer',
    'participant-read': 'Mark participant status as read',
    approve: 'Approve a pull request',
    unapprove: 'Remove approval from a pull request',
    'auto-merge-get': 'Get auto-merge status',
    'auto-merge-enable': 'Enable auto-merge',
    'auto-merge-disable': 'Disable auto-merge',
    'blocker-comments': 'List blocker comments',
    'blocker-comment-create': 'Create a blocker comment',
    'blocker-comment-get': 'Get a blocker comment',
    'blocker-comment-update': 'Update a blocker comment',
    'blocker-comment-delete': 'Delete a blocker comment',
    'rebase-check': 'Check if PR can be rebased',
    rebase: 'Rebase a pull request',
    'diff-path': 'Get diff for a specific path',
    'diff-stats-summary': 'Get diff stats summary for a path',
    'merge-base': 'Get merge base commit',
    watch: 'Watch a pull request',
    unwatch: 'Unwatch a pull request',
    'participant-add': 'Add a participant',
    'apply-suggestion': 'Apply a code suggestion',
    'commit-message-suggestion': 'Get commit message suggestion',
    'dashboard-suggestions': 'List dashboard PR suggestions',
    'dashboard-list': 'List dashboard pull requests',
    'review-get': 'Get draft review for a pull request',
    'review-submit': 'Submit a pull request review',
    'review-discard': 'Discard a draft review',
    inbox: 'List pull requests in user inbox',
    'inbox-count': 'Get count of pull requests in inbox',
    'participant-search': 'Search PR participants',
    'comment-react': 'React to a PR comment',
    'comment-unreact': 'Remove a reaction from a PR comment',
    'participant-unassign-deprecated': 'Unassign a participant (deprecated)',
};
const PR_ACTION_HELP = {
    list: [
        'bitbucket pr list',
        '',
        'Usage:',
        '  bitbucket pr list --project <KEY> [--repo <SLUG>] [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '',
        'Optional options:',
        '  --repo <SLUG>            omit to aggregate across all repos in the project',
        '  --state <OPEN|MERGED|DECLINED|ALL>',
        '  --target <ref>           requires --repo',
        '  --source <ref>           requires --repo',
        '  --draft <true|false>',
        '  --query <text>',
        '  --order <NEWEST|OLDEST>',
        '  --after <YYYY-MM-DD>     filter by date (closedDate for MERGED/DECLINED, updatedDate otherwise)',
        '  --before <YYYY-MM-DD>    filter by date',
    ].join('\n'),
    get: [
        'bitbucket pr get',
        '',
        'Usage:',
        '  bitbucket pr get --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    comments: [
        'bitbucket pr comments',
        '',
        'Usage:',
        '  bitbucket pr comments --project <KEY> --repo <slug> --id <ID> --path <FILE>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --path <FILE>',
    ].join('\n'),
    activities: [
        'bitbucket pr activities',
        '',
        'Usage:',
        '  bitbucket pr activities --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    commits: [
        'bitbucket pr commits',
        '',
        'Usage:',
        '  bitbucket pr commits --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    create: [
        'bitbucket pr create',
        '',
        'Usage:',
        '  bitbucket pr create --project <KEY> --repo <slug> --title <TEXT> --from <REF> --to <REF> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --title <TEXT>',
        '  --from <REF>',
        '  --to <REF>',
        '',
        'Optional options:',
        '  --description <TEXT>',
        '  --reviewers <u1,u2,...>',
    ].join('\n'),
    update: [
        'bitbucket pr update',
        '',
        'Usage:',
        '  bitbucket pr update --project <KEY> --repo <slug> --id <ID> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '',
        'Optional options (at least one required):',
        '  --title <TEXT>',
        '  --description <TEXT>',
        '  --to <REF>',
    ].join('\n'),
    changes: [
        'bitbucket pr changes',
        '',
        'Usage:',
        '  bitbucket pr changes --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    diff: [
        'bitbucket pr diff',
        '',
        'Usage:',
        '  bitbucket pr diff --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    patch: [
        'bitbucket pr patch',
        '',
        'Usage:',
        '  bitbucket pr patch --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'file-diff': [
        'bitbucket pr file-diff',
        '',
        'Usage:',
        '  bitbucket pr file-diff --project <KEY> --repo <slug> --id <ID> --path <FILE>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --path <FILE>',
    ].join('\n'),
    'review-comment': [
        'bitbucket pr review-comment',
        '',
        'Usage:',
        '  bitbucket pr review-comment --project <KEY> --repo <slug> --id <ID> --path <FILE> --line <N> --side new --line-type ADDED --from-hash <HASH> --to-hash <HASH> --diff-type <TYPE> --text <TEXT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --path <FILE>',
        '  --line <N>',
        '  --side new',
        '  --line-type ADDED',
        '  --from-hash <HASH>',
        '  --to-hash <HASH>',
        '  --diff-type <TYPE>',
        '  --text <TEXT>',
    ].join('\n'),
    comment: [
        'bitbucket pr comment',
        '',
        'Usage:',
        '  bitbucket pr comment --project <KEY> --repo <slug> --id <ID> --text <TEXT> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --text <TEXT>',
        '',
        'Optional options:',
        '  --path <FILE>',
    ].join('\n'),
    'update-comment': [
        'bitbucket pr update-comment',
        '',
        'Usage:',
        '  bitbucket pr update-comment --project <KEY> --repo <slug> --id <ID> --comment-id <ID> --text <TEXT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
        '  --text <TEXT>',
    ].join('\n'),
    'reply-comment': [
        'bitbucket pr reply-comment',
        '',
        'Usage:',
        '  bitbucket pr reply-comment --project <KEY> --repo <slug> --id <ID> --comment-id <ID> --text <TEXT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
        '  --text <TEXT>',
    ].join('\n'),
    'delete-comment': [
        'bitbucket pr delete-comment',
        '',
        'Usage:',
        '  bitbucket pr delete-comment --project <KEY> --repo <slug> --id <ID> --comment-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
    ].join('\n'),
    'resolve-thread': [
        'bitbucket pr resolve-thread',
        '',
        'Usage:',
        '  bitbucket pr resolve-thread --project <KEY> --repo <slug> --id <ID> --comment-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
    ].join('\n'),
    'unresolve-thread': [
        'bitbucket pr unresolve-thread',
        '',
        'Usage:',
        '  bitbucket pr unresolve-thread --project <KEY> --repo <slug> --id <ID> --comment-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
    ].join('\n'),
    'merge-check': [
        'bitbucket pr merge-check',
        '',
        'Usage:',
        '  bitbucket pr merge-check --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'build-status': [
        'bitbucket pr build-status',
        '',
        'Usage:',
        '  bitbucket pr build-status --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    merge: [
        'bitbucket pr merge',
        '',
        'Usage:',
        '  bitbucket pr merge --project <KEY> --repo <slug> --id <ID> --version <N>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --version <N>',
    ].join('\n'),
    decline: [
        'bitbucket pr decline',
        '',
        'Usage:',
        '  bitbucket pr decline --project <KEY> --repo <slug> --id <ID> --version <N>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --version <N>',
    ].join('\n'),
    reopen: [
        'bitbucket pr reopen',
        '',
        'Usage:',
        '  bitbucket pr reopen --project <KEY> --repo <slug> --id <ID> --version <N>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --version <N>',
    ].join('\n'),
    delete: [
        'bitbucket pr delete',
        '',
        'Usage:',
        '  bitbucket pr delete --project <KEY> --repo <slug> --id <ID> --version <N>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --version <N>',
    ].join('\n'),
    'reviewer-list': [
        'bitbucket pr reviewer-list',
        '',
        'Usage:',
        '  bitbucket pr reviewer-list --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'reviewer-add': [
        'bitbucket pr reviewer-add',
        '',
        'Usage:',
        '  bitbucket pr reviewer-add --project <KEY> --repo <slug> --id <ID> --user <NAME>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --user <NAME>',
    ].join('\n'),
    'reviewer-add-put': [
        'bitbucket pr reviewer-add-put',
        '',
        'Usage:',
        '  bitbucket pr reviewer-add-put --project <KEY> --repo <slug> --id <ID> --user <NAME>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --user <NAME>',
    ].join('\n'),
    'reviewer-remove': [
        'bitbucket pr reviewer-remove',
        '',
        'Usage:',
        '  bitbucket pr reviewer-remove --project <KEY> --repo <slug> --id <ID> --user <NAME>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --user <NAME>',
    ].join('\n'),
    'participant-read': [
        'bitbucket pr participant-read',
        '',
        'Usage:',
        '  bitbucket pr participant-read --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    approve: [
        'bitbucket pr approve',
        '',
        'Usage:',
        '  bitbucket pr approve --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    unapprove: [
        'bitbucket pr unapprove',
        '',
        'Usage:',
        '  bitbucket pr unapprove --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'auto-merge-get': [
        'bitbucket pr auto-merge-get',
        '',
        'Usage:',
        '  bitbucket pr auto-merge-get --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'auto-merge-enable': [
        'bitbucket pr auto-merge-enable',
        '',
        'Usage:',
        '  bitbucket pr auto-merge-enable --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'auto-merge-disable': [
        'bitbucket pr auto-merge-disable',
        '',
        'Usage:',
        '  bitbucket pr auto-merge-disable --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'blocker-comments': [
        'bitbucket pr blocker-comments',
        '',
        'Usage:',
        '  bitbucket pr blocker-comments --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'blocker-comment-create': [
        'bitbucket pr blocker-comment-create',
        '',
        'Usage:',
        '  bitbucket pr blocker-comment-create --project <KEY> --repo <slug> --id <ID> --text <TEXT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --text <TEXT>',
    ].join('\n'),
    'blocker-comment-get': [
        'bitbucket pr blocker-comment-get',
        '',
        'Usage:',
        '  bitbucket pr blocker-comment-get --project <KEY> --repo <slug> --id <ID> --comment-id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
    ].join('\n'),
    'blocker-comment-update': [
        'bitbucket pr blocker-comment-update',
        '',
        'Usage:',
        '  bitbucket pr blocker-comment-update --project <KEY> --repo <slug> --id <ID> --comment-id <ID> --text <TEXT> --version <N>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
        '  --text <TEXT>',
        '  --version <N>',
    ].join('\n'),
    'blocker-comment-delete': [
        'bitbucket pr blocker-comment-delete',
        '',
        'Usage:',
        '  bitbucket pr blocker-comment-delete --project <KEY> --repo <slug> --id <ID> --comment-id <ID> --version <N>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
        '  --version <N>',
    ].join('\n'),
    'rebase-check': [
        'bitbucket pr rebase-check',
        '',
        'Usage:',
        '  bitbucket pr rebase-check --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    rebase: [
        'bitbucket pr rebase',
        '',
        'Usage:',
        '  bitbucket pr rebase --project <KEY> --repo <slug> --id <ID> --version <N>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --version <N>',
    ].join('\n'),
    'diff-path': [
        'bitbucket pr diff-path',
        '',
        'Usage:',
        '  bitbucket pr diff-path --project <KEY> --repo <slug> --id <ID> --path <FILE>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --path <FILE>',
    ].join('\n'),
    'diff-stats-summary': [
        'bitbucket pr diff-stats-summary',
        '',
        'Usage:',
        '  bitbucket pr diff-stats-summary --project <KEY> --repo <slug> --id <ID> --path <FILE>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --path <FILE>',
    ].join('\n'),
    'merge-base': [
        'bitbucket pr merge-base',
        '',
        'Usage:',
        '  bitbucket pr merge-base --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    watch: [
        'bitbucket pr watch',
        '',
        'Usage:',
        '  bitbucket pr watch --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    unwatch: [
        'bitbucket pr unwatch',
        '',
        'Usage:',
        '  bitbucket pr unwatch --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'participant-add': [
        'bitbucket pr participant-add',
        '',
        'Usage:',
        '  bitbucket pr participant-add --project <KEY> --repo <slug> --id <ID> --user <NAME> --role <ROLE>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --user <NAME>',
        '  --role <ROLE>',
    ].join('\n'),
    'apply-suggestion': [
        'bitbucket pr apply-suggestion',
        '',
        'Usage:',
        '  bitbucket pr apply-suggestion --project <KEY> --repo <slug> --id <ID> --comment-id <ID> --commit-message <TEXT>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
        '  --commit-message <TEXT>',
    ].join('\n'),
    'commit-message-suggestion': [
        'bitbucket pr commit-message-suggestion',
        '',
        'Usage:',
        '  bitbucket pr commit-message-suggestion --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'dashboard-suggestions': [
        'bitbucket pr dashboard-suggestions',
        '',
        'Usage:',
        '  bitbucket pr dashboard-suggestions',
        '',
        'No required options.',
    ].join('\n'),
    'dashboard-list': [
        'bitbucket pr dashboard-list',
        '',
        'Usage:',
        '  bitbucket pr dashboard-list [options]',
        '',
        'Optional options:',
        '  --state <OPEN|MERGED|DECLINED|ALL>',
        '  --role <AUTHOR|REVIEWER|PARTICIPANT>',
        '  --participant-status <APPROVED|UNAPPROVED|NEEDS_WORK>',
    ].join('\n'),
    'review-get': [
        'bitbucket pr review-get',
        '',
        'Usage:',
        '  bitbucket pr review-get --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'review-submit': [
        'bitbucket pr review-submit',
        '',
        'Usage:',
        '  bitbucket pr review-submit --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    'review-discard': [
        'bitbucket pr review-discard',
        '',
        'Usage:',
        '  bitbucket pr review-discard --project <KEY> --repo <slug> --id <ID>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
    ].join('\n'),
    inbox: [
        'bitbucket pr inbox',
        '',
        'Usage:',
        '  bitbucket pr inbox [options]',
        '',
        'Optional options:',
        '  --role <REVIEWER|AUTHOR>',
    ].join('\n'),
    'inbox-count': [
        'bitbucket pr inbox-count',
        '',
        'Usage:',
        '  bitbucket pr inbox-count',
        '',
        'No required options.',
    ].join('\n'),
    'participant-search': [
        'bitbucket pr participant-search',
        '',
        'Usage:',
        '  bitbucket pr participant-search --project <KEY> --repo <slug> [options]',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '',
        'Optional options:',
        '  --filter <text>',
    ].join('\n'),
    'comment-react': [
        'bitbucket pr comment-react',
        '',
        'Usage:',
        '  bitbucket pr comment-react --project <KEY> --repo <slug> --id <ID> --comment-id <ID> --emoticon <EMOTICON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
        '  --emoticon <EMOTICON>',
    ].join('\n'),
    'comment-unreact': [
        'bitbucket pr comment-unreact',
        '',
        'Usage:',
        '  bitbucket pr comment-unreact --project <KEY> --repo <slug> --id <ID> --comment-id <ID> --emoticon <EMOTICON>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --comment-id <ID>',
        '  --emoticon <EMOTICON>',
    ].join('\n'),
    'participant-unassign-deprecated': [
        'bitbucket pr participant-unassign-deprecated',
        '',
        'Usage:',
        '  bitbucket pr participant-unassign-deprecated --project <KEY> --repo <slug> --id <ID> --user <NAME>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <ID>',
        '  --user <NAME>',
    ].join('\n'),
};
export function getPullRequestHelp(action) {
    if (!action) {
        return [
            'bitbucket pr',
            '',
            'Usage:',
            '  bitbucket pr <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_PR_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(18)} ${PR_ACTION_SUMMARIES[supportedAction]}`),
            '',
            "Run 'bitbucket pr <action> --help' for action-specific help when available",
        ].join('\n');
    }
    return PR_ACTION_HELP[action];
}
function parseDateToEpochMs(value) {
    if (/^\d+$/.test(value))
        return Number(value);
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        throw new CliError('VALIDATION_ERROR', `invalid date value: ${value} (expected YYYY-MM-DD or epoch ms)`);
    }
    return date.getTime();
}
function filterByDate(prs, state, afterMs, beforeMs) {
    if (afterMs === undefined && beforeMs === undefined)
        return prs;
    const useClosedDate = state === 'MERGED' || state === 'DECLINED';
    return prs.filter((pr) => {
        const record = pr;
        const timestamp = (useClosedDate ? record.closedDate : record.updatedDate);
        if (timestamp === undefined)
            return false;
        if (afterMs !== undefined && timestamp < afterMs)
            return false;
        if (beforeMs !== undefined && timestamp > beforeMs)
            return false;
        return true;
    });
}
export async function runPullRequestCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'pr command requires an action');
    }
    const service = createPullRequestService(client);
    if (action === 'list') {
        const hasStateEqualsToken = argv.some((token) => token.startsWith('--state='));
        if (hasStateEqualsToken) {
            const unsupportedStateTokens = argv.filter((token) => token.startsWith('--state='));
            throw new CliError('VALIDATION_ERROR', `pr list received unsupported option(s): ${unsupportedStateTokens.join(', ')}`);
        }
        assertNoUnsupportedOptions(argv, 'pr', 'list', ['--project', '--repo', '--state', '--target', '--source', '--draft', '--query', '--order', '--after', '--before']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const targetOptionIndex = argv.findIndex((token) => token === '--target');
        const target = parseOption(argv, '--target');
        const sourceOptionIndex = argv.findIndex((token) => token === '--source');
        const source = parseOption(argv, '--source');
        const queryOptionIndex = argv.findIndex((token) => token === '--query');
        const query = parseOption(argv, '--query');
        const stateOptionIndices = argv
            .map((token, index) => (token === '--state' ? index : -1))
            .filter((index) => index !== -1);
        if (stateOptionIndices.length > 1) {
            throw new CliError('VALIDATION_ERROR', 'pr list received duplicate option: --state');
        }
        let state;
        if (stateOptionIndices.length === 1) {
            const stateValue = argv[stateOptionIndices[0] + 1];
            if (!stateValue || stateValue.startsWith('--')) {
                throw new CliError('VALIDATION_ERROR', 'pr list requires --state to be one of OPEN|MERGED|DECLINED|ALL');
            }
            if (!isPullRequestState(stateValue)) {
                throw new CliError('VALIDATION_ERROR', 'pr list requires --state to be one of OPEN|MERGED|DECLINED|ALL');
            }
            state = stateValue;
        }
        if (targetOptionIndex !== -1 && !target) {
            throw new CliError('VALIDATION_ERROR', 'pr list requires --target to be a fully qualified ref');
        }
        if (sourceOptionIndex !== -1 && !source) {
            throw new CliError('VALIDATION_ERROR', 'pr list requires --source to be a fully qualified ref');
        }
        if (queryOptionIndex !== -1 && !query) {
            throw new CliError('VALIDATION_ERROR', 'pr list requires --query to be non-empty');
        }
        const orderOptionIndex = argv.findIndex((token) => token === '--order');
        let order;
        if (orderOptionIndex !== -1) {
            const orderValue = argv[orderOptionIndex + 1];
            if (orderValue !== 'NEWEST' && orderValue !== 'OLDEST') {
                throw new CliError('VALIDATION_ERROR', 'pr list requires --order to be one of NEWEST|OLDEST');
            }
            order = orderValue;
        }
        const draftOptionIndex = argv.findIndex((token) => token === '--draft');
        let draft;
        if (draftOptionIndex !== -1) {
            const draftValue = argv[draftOptionIndex + 1];
            if (draftValue !== 'true' && draftValue !== 'false') {
                throw new CliError('VALIDATION_ERROR', 'pr list requires --draft to be true|false');
            }
            draft = draftValue === 'true';
        }
        if (source && target) {
            throw new CliError('VALIDATION_ERROR', 'pr list --source and --target cannot be used together');
        }
        const afterValue = parseOption(argv, '--after');
        const beforeValue = parseOption(argv, '--before');
        const afterMs = afterValue ? parseDateToEpochMs(afterValue) : undefined;
        const beforeMs = beforeValue ? parseDateToEpochMs(beforeValue) : undefined;
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'pr list requires --project');
        }
        if (!repoSlug && (target || source)) {
            throw new CliError('VALIDATION_ERROR', 'pr list --target and --source require --repo');
        }
        if (repoSlug) {
            const results = await service.list({ projectKey, repoSlug, state, target, source, draft, query, order });
            return filterByDate(results, state, afterMs, beforeMs);
        }
        const repoService = createRepositoryService(client);
        const repos = await repoService.list({ projectKey });
        const allPrs = await Promise.all(repos.map(async (repo) => {
            const prs = await service.list({ projectKey, repoSlug: repo.slug, state, draft, query, order });
            return filterByDate(prs, state, afterMs, beforeMs);
        }));
        return allPrs.flat();
    }
    if (action === 'get') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr get requires --project, --repo and --id');
        }
        return service.get({ projectKey, repoSlug, id });
    }
    if (action === 'comments') {
        assertNoUnsupportedOptions(argv, 'pr', 'comments', ['--project', '--repo', '--id', '--path']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const path = parseOption(argv, '--path');
        if (!projectKey || !repoSlug || !id || !path) {
            throw new CliError('VALIDATION_ERROR', 'pr comments requires --project, --repo, --id and --path');
        }
        return service.comments({ projectKey, repoSlug, id, path });
    }
    if (action === 'activities') {
        assertNoUnsupportedOptions(argv, 'pr', 'activities', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr activities requires --project, --repo and --id');
        }
        return service.activities({ projectKey, repoSlug, id });
    }
    if (action === 'commits') {
        assertNoUnsupportedOptions(argv, 'pr', 'commits', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr commits requires --project, --repo and --id');
        }
        return service.commits({ projectKey, repoSlug, id });
    }
    if (action === 'create') {
        assertNoUnsupportedOptions(argv, 'pr', 'create', ['--project', '--repo', '--title', '--from', '--to', '--description', '--reviewers']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const title = parseOption(argv, '--title');
        const fromRef = parseOption(argv, '--from');
        const toRef = parseOption(argv, '--to');
        const description = parseOption(argv, '--description');
        const reviewersRaw = parseOption(argv, '--reviewers');
        const reviewers = reviewersRaw === undefined ? undefined : parseCsvValues(reviewersRaw);
        if (!projectKey || !repoSlug || !title || !fromRef || !toRef) {
            throw new CliError('VALIDATION_ERROR', 'pr create requires --project, --repo, --title, --from and --to');
        }
        if (reviewersRaw !== undefined && reviewers.length === 0) {
            throw new CliError('VALIDATION_ERROR', 'pr create requires --reviewers to include at least one reviewer when provided');
        }
        return service.create({
            projectKey,
            repoSlug,
            title,
            fromRef,
            toRef,
            description,
            reviewers,
        });
    }
    if (action === 'update') {
        assertNoUnsupportedOptions(argv, 'pr', 'update', ['--project', '--repo', '--id', '--title', '--description', '--to']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const title = parseOption(argv, '--title');
        const description = parseOption(argv, '--description');
        const toRef = parseOption(argv, '--to');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr update requires --project, --repo and --id');
        }
        if (title === undefined && description === undefined && toRef === undefined) {
            throw new CliError('VALIDATION_ERROR', 'pr update requires at least one of --title, --description or --to');
        }
        return service.update({
            projectKey,
            repoSlug,
            id,
            title,
            description,
            toRef,
        });
    }
    if (action === 'changes') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr changes requires --project, --repo and --id');
        }
        return service.changes({ projectKey, repoSlug, id });
    }
    if (action === 'diff') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr diff requires --project, --repo and --id');
        }
        return service.diff({ projectKey, repoSlug, id });
    }
    if (action === 'patch') {
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr patch requires --project, --repo and --id');
        }
        return service.patch({ projectKey, repoSlug, id });
    }
    if (action === 'file-diff') {
        assertNoUnsupportedOptions(argv, 'pr', 'file-diff', ['--project', '--repo', '--id', '--path']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const path = parseOption(argv, '--path');
        if (!projectKey || !repoSlug || !id || !path) {
            throw new CliError('VALIDATION_ERROR', 'pr file-diff requires --project, --repo, --id and --path');
        }
        return service.fileDiff({ projectKey, repoSlug, id, path });
    }
    if (action === 'review-comment') {
        assertNoUnsupportedOptions(argv, 'pr', 'review-comment', [
            '--project',
            '--repo',
            '--id',
            '--path',
            '--line',
            '--side',
            '--line-type',
            '--from-hash',
            '--to-hash',
            '--diff-type',
            '--text',
        ]);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const path = parseOption(argv, '--path');
        const line = parseOption(argv, '--line');
        const side = parseOption(argv, '--side');
        const lineType = parseOption(argv, '--line-type');
        const fromHash = parseOption(argv, '--from-hash');
        const toHash = parseOption(argv, '--to-hash');
        const diffType = parseOption(argv, '--diff-type');
        const text = parseOption(argv, '--text');
        if (!projectKey || !repoSlug || !id || !path || !line || !text) {
            throw new CliError('VALIDATION_ERROR', 'pr review-comment requires --project, --repo, --id, --path, --line and --text');
        }
        if (!side || !lineType || !fromHash || !toHash || !diffType) {
            throw new CliError('VALIDATION_ERROR', 'pr review-comment requires --side, --line-type, --from-hash, --to-hash and --diff-type');
        }
        let narrowedDiffType;
        if (diffType === 'EFFECTIVE' || diffType === 'RANGE' || diffType === 'COMMIT') {
            narrowedDiffType = diffType;
        }
        else {
            throw new CliError('VALIDATION_ERROR', 'pr review-comment supports only --side new, --line-type ADDED|REMOVED|CONTEXT, and --diff-type EFFECTIVE|RANGE|COMMIT');
        }
        let narrowedLineType;
        if (lineType === 'ADDED' || lineType === 'REMOVED' || lineType === 'CONTEXT') {
            narrowedLineType = lineType;
        }
        else {
            throw new CliError('VALIDATION_ERROR', 'pr review-comment supports only --side new, --line-type ADDED|REMOVED|CONTEXT, and --diff-type EFFECTIVE|RANGE|COMMIT');
        }
        if (side !== 'new') {
            throw new CliError('VALIDATION_ERROR', 'pr review-comment supports only --side new, --line-type ADDED|REMOVED|CONTEXT, and --diff-type EFFECTIVE|RANGE|COMMIT');
        }
        return service.reviewComment({
            projectKey,
            repoSlug,
            id,
            path,
            line,
            side,
            lineType: narrowedLineType,
            fromHash,
            toHash,
            diffType: narrowedDiffType,
            text,
        });
    }
    if (action === 'comment') {
        assertNoUnsupportedOptions(argv, 'pr', 'comment', ['--project', '--repo', '--id', '--path', '--text']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const path = parseOption(argv, '--path');
        const text = parseOption(argv, '--text');
        if (!projectKey || !repoSlug || !id || !text) {
            throw new CliError('VALIDATION_ERROR', 'pr comment requires --project, --repo, --id and --text');
        }
        return service.comment({
            projectKey,
            repoSlug,
            id,
            path,
            text,
        });
    }
    if (action === 'update-comment') {
        assertNoUnsupportedOptions(argv, 'pr', 'update-comment', ['--project', '--repo', '--id', '--comment-id', '--text']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const text = parseOption(argv, '--text');
        if (!projectKey || !repoSlug || !id || !commentId || !text) {
            throw new CliError('VALIDATION_ERROR', 'pr update-comment requires --project, --repo, --id, --comment-id and --text');
        }
        return service.updateComment({
            projectKey,
            repoSlug,
            id,
            commentId,
            text,
        });
    }
    if (action === 'reply-comment') {
        assertNoUnsupportedOptions(argv, 'pr', 'reply-comment', ['--project', '--repo', '--id', '--comment-id', '--text']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const text = parseOption(argv, '--text');
        if (!projectKey || !repoSlug || !id || !commentId || !text) {
            throw new CliError('VALIDATION_ERROR', 'pr reply-comment requires --project, --repo, --id, --comment-id and --text');
        }
        return service.replyComment({
            projectKey,
            repoSlug,
            id,
            commentId,
            text,
        });
    }
    if (action === 'delete-comment') {
        assertNoUnsupportedOptions(argv, 'pr', 'delete-comment', ['--project', '--repo', '--id', '--comment-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        if (!projectKey || !repoSlug || !id || !commentId) {
            throw new CliError('VALIDATION_ERROR', 'pr delete-comment requires --project, --repo, --id and --comment-id');
        }
        return service.deleteComment({
            projectKey,
            repoSlug,
            id,
            commentId,
        });
    }
    if (action === 'resolve-thread') {
        assertNoUnsupportedOptions(argv, 'pr', 'resolve-thread', ['--project', '--repo', '--id', '--comment-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        if (!projectKey || !repoSlug || !id || !commentId) {
            throw new CliError('VALIDATION_ERROR', 'pr resolve-thread requires --project, --repo, --id and --comment-id');
        }
        return service.resolveThread({
            projectKey,
            repoSlug,
            id,
            commentId,
        });
    }
    if (action === 'unresolve-thread') {
        assertNoUnsupportedOptions(argv, 'pr', 'unresolve-thread', ['--project', '--repo', '--id', '--comment-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        if (!projectKey || !repoSlug || !id || !commentId) {
            throw new CliError('VALIDATION_ERROR', 'pr unresolve-thread requires --project, --repo, --id and --comment-id');
        }
        return service.unresolveThread({
            projectKey,
            repoSlug,
            id,
            commentId,
        });
    }
    if (action === 'merge-check') {
        assertNoUnsupportedOptions(argv, 'pr', 'merge-check', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr merge-check requires --project, --repo and --id');
        }
        return service.mergeCheck({
            projectKey,
            repoSlug,
            id,
        });
    }
    if (action === 'build-status') {
        assertNoUnsupportedOptions(argv, 'pr', 'build-status', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr build-status requires --project, --repo and --id');
        }
        return service.buildStatus({
            projectKey,
            repoSlug,
            id,
        });
    }
    if (action === 'merge') {
        assertNoUnsupportedOptions(argv, 'pr', 'merge', ['--project', '--repo', '--id', '--version']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const version = parseOption(argv, '--version');
        if (!projectKey || !repoSlug || !id || !version) {
            throw new CliError('VALIDATION_ERROR', 'pr merge requires --project, --repo, --id and --version');
        }
        return service.merge({
            projectKey,
            repoSlug,
            id,
            version,
        });
    }
    if (action === 'decline') {
        assertNoUnsupportedOptions(argv, 'pr', 'decline', ['--project', '--repo', '--id', '--version']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const version = parseOption(argv, '--version');
        if (!projectKey || !repoSlug || !id || !version) {
            throw new CliError('VALIDATION_ERROR', 'pr decline requires --project, --repo, --id and --version');
        }
        return service.decline({
            projectKey,
            repoSlug,
            id,
            version,
        });
    }
    if (action === 'reopen') {
        assertNoUnsupportedOptions(argv, 'pr', 'reopen', ['--project', '--repo', '--id', '--version']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const version = parseOption(argv, '--version');
        if (!projectKey || !repoSlug || !id || !version) {
            throw new CliError('VALIDATION_ERROR', 'pr reopen requires --project, --repo, --id and --version');
        }
        return service.reopen({
            projectKey,
            repoSlug,
            id,
            version,
        });
    }
    if (action === 'delete') {
        assertNoUnsupportedOptions(argv, 'pr', 'delete', ['--project', '--repo', '--id', '--version']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const version = parseOption(argv, '--version');
        if (!projectKey || !repoSlug || !id || !version) {
            throw new CliError('VALIDATION_ERROR', 'pr delete requires --project, --repo, --id and --version');
        }
        return service.deletePullRequest({
            projectKey,
            repoSlug,
            id,
            version,
        });
    }
    if (action === 'reviewer-list') {
        assertNoUnsupportedOptions(argv, 'pr', 'reviewer-list', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr reviewer-list requires --project, --repo and --id');
        }
        return service.reviewerList({
            projectKey,
            repoSlug,
            id,
        });
    }
    if (action === 'reviewer-add') {
        assertNoUnsupportedOptions(argv, 'pr', 'reviewer-add', ['--project', '--repo', '--id', '--user']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const user = parseOption(argv, '--user');
        if (!projectKey || !repoSlug || !id || !user) {
            throw new CliError('VALIDATION_ERROR', 'pr reviewer-add requires --project, --repo, --id and --user');
        }
        return service.reviewerAdd({
            projectKey,
            repoSlug,
            id,
            user,
        });
    }
    if (action === 'reviewer-add-put') {
        assertNoUnsupportedOptions(argv, 'pr', 'reviewer-add-put', ['--project', '--repo', '--id', '--user']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const user = parseOption(argv, '--user');
        if (!projectKey || !repoSlug || !id || !user) {
            throw new CliError('VALIDATION_ERROR', 'pr reviewer-add-put requires --project, --repo, --id and --user');
        }
        return service.reviewerAddPut({
            projectKey,
            repoSlug,
            id,
            user,
        });
    }
    if (action === 'reviewer-remove') {
        assertNoUnsupportedOptions(argv, 'pr', 'reviewer-remove', ['--project', '--repo', '--id', '--user']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const user = parseOption(argv, '--user');
        if (!projectKey || !repoSlug || !id || !user) {
            throw new CliError('VALIDATION_ERROR', 'pr reviewer-remove requires --project, --repo, --id and --user');
        }
        return service.reviewerRemove({
            projectKey,
            repoSlug,
            id,
            user,
        });
    }
    if (action === 'participant-read') {
        assertNoUnsupportedOptions(argv, 'pr', 'participant-read', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr participant-read requires --project, --repo and --id');
        }
        return service.participantRead({
            projectKey,
            repoSlug,
            id,
        });
    }
    if (action === 'approve') {
        assertNoUnsupportedOptions(argv, 'pr', 'approve', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr approve requires --project, --repo and --id');
        }
        return service.approve({
            projectKey,
            repoSlug,
            id,
        });
    }
    if (action === 'unapprove') {
        assertNoUnsupportedOptions(argv, 'pr', 'unapprove', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr unapprove requires --project, --repo and --id');
        }
        return service.unapprove({
            projectKey,
            repoSlug,
            id,
        });
    }
    if (action === 'auto-merge-get') {
        assertNoUnsupportedOptions(argv, 'pr', 'auto-merge-get', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr auto-merge-get requires --project, --repo and --id');
        }
        return service.autoMergeGet({ projectKey, repoSlug, id });
    }
    if (action === 'auto-merge-enable') {
        assertNoUnsupportedOptions(argv, 'pr', 'auto-merge-enable', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr auto-merge-enable requires --project, --repo and --id');
        }
        return service.autoMergeEnable({ projectKey, repoSlug, id });
    }
    if (action === 'auto-merge-disable') {
        assertNoUnsupportedOptions(argv, 'pr', 'auto-merge-disable', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr auto-merge-disable requires --project, --repo and --id');
        }
        return service.autoMergeDisable({ projectKey, repoSlug, id });
    }
    if (action === 'blocker-comments') {
        assertNoUnsupportedOptions(argv, 'pr', 'blocker-comments', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr blocker-comments requires --project, --repo and --id');
        }
        return service.blockerComments({ projectKey, repoSlug, id });
    }
    if (action === 'blocker-comment-create') {
        assertNoUnsupportedOptions(argv, 'pr', 'blocker-comment-create', ['--project', '--repo', '--id', '--text']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const text = parseOption(argv, '--text');
        if (!projectKey || !repoSlug || !id || !text) {
            throw new CliError('VALIDATION_ERROR', 'pr blocker-comment-create requires --project, --repo, --id and --text');
        }
        return service.blockerCommentCreate({ projectKey, repoSlug, id, text });
    }
    if (action === 'blocker-comment-get') {
        assertNoUnsupportedOptions(argv, 'pr', 'blocker-comment-get', ['--project', '--repo', '--id', '--comment-id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        if (!projectKey || !repoSlug || !id || !commentId) {
            throw new CliError('VALIDATION_ERROR', 'pr blocker-comment-get requires --project, --repo, --id and --comment-id');
        }
        return service.blockerCommentGet({ projectKey, repoSlug, id, commentId });
    }
    if (action === 'blocker-comment-update') {
        assertNoUnsupportedOptions(argv, 'pr', 'blocker-comment-update', ['--project', '--repo', '--id', '--comment-id', '--text', '--version']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const text = parseOption(argv, '--text');
        const version = parseOption(argv, '--version');
        if (!projectKey || !repoSlug || !id || !commentId || !text || !version) {
            throw new CliError('VALIDATION_ERROR', 'pr blocker-comment-update requires --project, --repo, --id, --comment-id, --text and --version');
        }
        return service.blockerCommentUpdate({ projectKey, repoSlug, id, commentId, text, version });
    }
    if (action === 'blocker-comment-delete') {
        assertNoUnsupportedOptions(argv, 'pr', 'blocker-comment-delete', ['--project', '--repo', '--id', '--comment-id', '--version']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const version = parseOption(argv, '--version');
        if (!projectKey || !repoSlug || !id || !commentId || !version) {
            throw new CliError('VALIDATION_ERROR', 'pr blocker-comment-delete requires --project, --repo, --id, --comment-id and --version');
        }
        return service.blockerCommentDelete({ projectKey, repoSlug, id, commentId, version });
    }
    if (action === 'rebase-check') {
        assertNoUnsupportedOptions(argv, 'pr', 'rebase-check', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr rebase-check requires --project, --repo and --id');
        }
        return service.rebaseCheck({ projectKey, repoSlug, id });
    }
    if (action === 'rebase') {
        assertNoUnsupportedOptions(argv, 'pr', 'rebase', ['--project', '--repo', '--id', '--version']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const version = parseOption(argv, '--version');
        if (!projectKey || !repoSlug || !id || !version) {
            throw new CliError('VALIDATION_ERROR', 'pr rebase requires --project, --repo, --id and --version');
        }
        return service.rebase({ projectKey, repoSlug, id, version });
    }
    if (action === 'diff-path') {
        assertNoUnsupportedOptions(argv, 'pr', 'diff-path', ['--project', '--repo', '--id', '--path']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const path = parseOption(argv, '--path');
        if (!projectKey || !repoSlug || !id || !path) {
            throw new CliError('VALIDATION_ERROR', 'pr diff-path requires --project, --repo, --id and --path');
        }
        return service.diffPath({ projectKey, repoSlug, id, path });
    }
    if (action === 'diff-stats-summary') {
        assertNoUnsupportedOptions(argv, 'pr', 'diff-stats-summary', ['--project', '--repo', '--id', '--path']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const path = parseOption(argv, '--path');
        if (!projectKey || !repoSlug || !id || !path) {
            throw new CliError('VALIDATION_ERROR', 'pr diff-stats-summary requires --project, --repo, --id and --path');
        }
        return service.diffStatsSummary({ projectKey, repoSlug, id, path });
    }
    if (action === 'merge-base') {
        assertNoUnsupportedOptions(argv, 'pr', 'merge-base', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr merge-base requires --project, --repo and --id');
        }
        return service.mergeBase({ projectKey, repoSlug, id });
    }
    if (action === 'watch') {
        assertNoUnsupportedOptions(argv, 'pr', 'watch', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr watch requires --project, --repo and --id');
        }
        return service.watch({ projectKey, repoSlug, id });
    }
    if (action === 'unwatch') {
        assertNoUnsupportedOptions(argv, 'pr', 'unwatch', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr unwatch requires --project, --repo and --id');
        }
        return service.unwatch({ projectKey, repoSlug, id });
    }
    if (action === 'participant-add') {
        assertNoUnsupportedOptions(argv, 'pr', 'participant-add', ['--project', '--repo', '--id', '--user', '--role']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const user = parseOption(argv, '--user');
        const role = parseOption(argv, '--role');
        if (!projectKey || !repoSlug || !id || !user || !role) {
            throw new CliError('VALIDATION_ERROR', 'pr participant-add requires --project, --repo, --id, --user and --role');
        }
        return service.participantAdd({ projectKey, repoSlug, id, user, role });
    }
    if (action === 'apply-suggestion') {
        assertNoUnsupportedOptions(argv, 'pr', 'apply-suggestion', ['--project', '--repo', '--id', '--comment-id', '--commit-message']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const commitMessage = parseOption(argv, '--commit-message');
        if (!projectKey || !repoSlug || !id || !commentId || !commitMessage) {
            throw new CliError('VALIDATION_ERROR', 'pr apply-suggestion requires --project, --repo, --id, --comment-id and --commit-message');
        }
        return service.applySuggestion({ projectKey, repoSlug, id, commentId, commitMessage });
    }
    if (action === 'commit-message-suggestion') {
        assertNoUnsupportedOptions(argv, 'pr', 'commit-message-suggestion', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr commit-message-suggestion requires --project, --repo and --id');
        }
        return service.commitMessageSuggestion({ projectKey, repoSlug, id });
    }
    if (action === 'dashboard-suggestions') {
        assertNoUnsupportedOptions(argv, 'pr', 'dashboard-suggestions', []);
        return service.dashboardSuggestions();
    }
    if (action === 'dashboard-list') {
        assertNoUnsupportedOptions(argv, 'pr', 'dashboard-list', ['--state', '--role', '--participant-status']);
        const state = parseOption(argv, '--state');
        const role = parseOption(argv, '--role');
        const participantStatus = parseOption(argv, '--participant-status');
        return service.dashboardList({ state, role, participantStatus });
    }
    if (action === 'review-get') {
        assertNoUnsupportedOptions(argv, 'pr', 'review-get', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr review-get requires --project, --repo and --id');
        }
        return service.reviewGet({ projectKey, repoSlug, id });
    }
    if (action === 'review-submit') {
        assertNoUnsupportedOptions(argv, 'pr', 'review-submit', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr review-submit requires --project, --repo and --id');
        }
        return service.reviewSubmit({ projectKey, repoSlug, id });
    }
    if (action === 'review-discard') {
        assertNoUnsupportedOptions(argv, 'pr', 'review-discard', ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'pr review-discard requires --project, --repo and --id');
        }
        return service.reviewDiscard({ projectKey, repoSlug, id });
    }
    if (action === 'inbox') {
        assertNoUnsupportedOptions(argv, 'pr', 'inbox', ['--role']);
        const role = parseOption(argv, '--role');
        return service.inbox({ role });
    }
    if (action === 'inbox-count') {
        assertNoUnsupportedOptions(argv, 'pr', 'inbox-count', []);
        return service.inboxCount();
    }
    if (action === 'participant-search') {
        assertNoUnsupportedOptions(argv, 'pr', 'participant-search', ['--project', '--repo', '--filter']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const filter = parseOption(argv, '--filter');
        if (!projectKey || !repoSlug) {
            throw new CliError('VALIDATION_ERROR', 'pr participant-search requires --project and --repo');
        }
        return service.participantSearch({ projectKey, repoSlug, filter });
    }
    if (action === 'comment-react') {
        assertNoUnsupportedOptions(argv, 'pr', 'comment-react', ['--project', '--repo', '--id', '--comment-id', '--emoticon']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const emoticon = parseOption(argv, '--emoticon');
        if (!projectKey || !repoSlug || !id || !commentId || !emoticon) {
            throw new CliError('VALIDATION_ERROR', 'pr comment-react requires --project, --repo, --id, --comment-id and --emoticon');
        }
        return service.commentReact({ projectKey, repoSlug, id, commentId, emoticon });
    }
    if (action === 'comment-unreact') {
        assertNoUnsupportedOptions(argv, 'pr', 'comment-unreact', ['--project', '--repo', '--id', '--comment-id', '--emoticon']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const commentId = parseOption(argv, '--comment-id');
        const emoticon = parseOption(argv, '--emoticon');
        if (!projectKey || !repoSlug || !id || !commentId || !emoticon) {
            throw new CliError('VALIDATION_ERROR', 'pr comment-unreact requires --project, --repo, --id, --comment-id and --emoticon');
        }
        return service.commentUnreact({ projectKey, repoSlug, id, commentId, emoticon });
    }
    if (action === 'participant-unassign-deprecated') {
        assertNoUnsupportedOptions(argv, 'pr', 'participant-unassign-deprecated', ['--project', '--repo', '--id', '--user']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        const user = parseOption(argv, '--user');
        if (!projectKey || !repoSlug || !id || !user) {
            throw new CliError('VALIDATION_ERROR', 'pr participant-unassign-deprecated requires --project, --repo, --id and --user');
        }
        return service.participantUnassignDeprecated({ projectKey, repoSlug, id, user });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported pr action: ${action}`);
}
