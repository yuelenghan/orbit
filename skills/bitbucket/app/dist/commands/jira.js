import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createJiraService } from '../services/jira-service.js';
export const SUPPORTED_JIRA_ACTIONS = ['create-issue', 'issue-commits', 'entity-link', 'pr-issues'];
const JIRA_ACTION_SUMMARIES = {
    'create-issue': 'Create Jira issue from a commit comment',
    'issue-commits': 'Get commits for a Jira issue key',
    'entity-link': 'Get entity link for a project',
    'pr-issues': 'Get Jira issues for a pull request',
};
const JIRA_ACTION_HELP = {
    'create-issue': [
        'bitbucket jira create-issue',
        '',
        'Usage:',
        '  bitbucket jira create-issue --comment-id <id> --issue-key <key>',
        '',
        'Required options:',
        '  --comment-id <id>',
        '  --issue-key <key>',
    ].join('\n'),
    'issue-commits': [
        'bitbucket jira issue-commits',
        '',
        'Usage:',
        '  bitbucket jira issue-commits --issue-key <key> [--max-changes <n>]',
        '',
        'Required options:',
        '  --issue-key <key>',
        '',
        'Optional options:',
        '  --max-changes <n>',
    ].join('\n'),
    'entity-link': [
        'bitbucket jira entity-link',
        '',
        'Usage:',
        '  bitbucket jira entity-link --project <KEY>',
        '',
        'Required options:',
        '  --project <KEY>',
    ].join('\n'),
    'pr-issues': [
        'bitbucket jira pr-issues',
        '',
        'Usage:',
        '  bitbucket jira pr-issues --project <KEY> --repo <slug> --id <pullRequestId>',
        '',
        'Required options:',
        '  --project <KEY>',
        '  --repo <slug>',
        '  --id <pullRequestId>',
    ].join('\n'),
};
export function getJiraHelp(action) {
    if (!action) {
        return [
            'bitbucket jira',
            '',
            'Usage:',
            '  bitbucket jira <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_JIRA_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(18)} ${JIRA_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return JIRA_ACTION_HELP[action];
}
export async function runJiraCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'jira command requires an action');
    }
    const service = createJiraService(client);
    if (action === 'create-issue') {
        assertNoUnsupportedOptions(argv, 'jira', action, ['--comment-id', '--issue-key']);
        assertNoStrayArgs(argv, 'jira', action, ['--comment-id', '--issue-key']);
        const commentId = parseOption(argv, '--comment-id');
        const issueKey = parseOption(argv, '--issue-key');
        if (!commentId || !issueKey) {
            throw new CliError('VALIDATION_ERROR', 'jira create-issue requires --comment-id and --issue-key');
        }
        return service.createIssue({ commentId, issueKey });
    }
    if (action === 'issue-commits') {
        assertNoUnsupportedOptions(argv, 'jira', action, ['--issue-key', '--max-changes']);
        assertNoStrayArgs(argv, 'jira', action, ['--issue-key', '--max-changes']);
        const issueKey = parseOption(argv, '--issue-key');
        const maxChanges = parseOption(argv, '--max-changes');
        if (!issueKey) {
            throw new CliError('VALIDATION_ERROR', 'jira issue-commits requires --issue-key');
        }
        return service.issueCommits({ issueKey, maxChanges });
    }
    if (action === 'entity-link') {
        assertNoUnsupportedOptions(argv, 'jira', action, ['--project']);
        assertNoStrayArgs(argv, 'jira', action, ['--project']);
        const projectKey = parseOption(argv, '--project');
        if (!projectKey) {
            throw new CliError('VALIDATION_ERROR', 'jira entity-link requires --project');
        }
        return service.entityLink({ projectKey });
    }
    if (action === 'pr-issues') {
        assertNoUnsupportedOptions(argv, 'jira', action, ['--project', '--repo', '--id']);
        assertNoStrayArgs(argv, 'jira', action, ['--project', '--repo', '--id']);
        const projectKey = parseOption(argv, '--project');
        const repoSlug = parseOption(argv, '--repo');
        const id = parseOption(argv, '--id');
        if (!projectKey || !repoSlug || !id) {
            throw new CliError('VALIDATION_ERROR', 'jira pr-issues requires --project, --repo and --id');
        }
        return service.prIssues({ projectKey, repoSlug, id });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported jira action: ${action}`);
}
