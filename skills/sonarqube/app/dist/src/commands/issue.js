import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { assertMutuallyExclusive } from '../lib/command-parser.js';
import { CliError } from '../lib/errors.js';
import { parsePagination } from '../lib/pagination.js';
function countProjectRefs(raw) {
    return raw
        .split(',')
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0).length;
}
export async function runIssueCommand(argv, deps) {
    const [action] = argv;
    if (!action)
        throw new CliError('VALIDATION_ERROR', 'issue command requires an action');
    if (action === 'search') {
        const allowed = ['--projects', '--assignees', '--statuses', '--severities', '--types', '--resolved', '--query', '--branch', '--pull-request', '--page', '--page-size'];
        assertNoUnsupportedOptions(argv, 'issue', 'search', allowed);
        assertNoStrayArgs(argv, 'issue', 'search', allowed);
        const { page, pageSize } = parsePagination(argv);
        const projects = parseOption(argv, '--projects');
        const branch = parseOption(argv, '--branch');
        const pullRequest = parseOption(argv, '--pull-request');
        assertMutuallyExclusive({ branch, pullRequest }, ['branch', 'pullRequest'], 'issue search accepts either --branch or --pull-request, not both');
        if ((branch || pullRequest) && !projects) {
            throw new CliError('VALIDATION_ERROR', 'issue search with --branch or --pull-request requires --projects');
        }
        if ((branch || pullRequest) && projects && countProjectRefs(projects) !== 1) {
            throw new CliError('VALIDATION_ERROR', 'issue search with --branch or --pull-request requires exactly one project in --projects');
        }
        return deps.issueService.searchIssues({
            projects,
            assignees: parseOption(argv, '--assignees'),
            statuses: parseOption(argv, '--statuses'),
            severities: parseOption(argv, '--severities'),
            types: parseOption(argv, '--types'),
            resolved: parseOption(argv, '--resolved'),
            query: parseOption(argv, '--query'),
            branch,
            pullRequest,
            p: page,
            ps: pageSize,
        });
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'issue', 'get', ['--key']);
        assertNoStrayArgs(argv, 'issue', 'get', ['--key']);
        const key = parseOption(argv, '--key');
        if (!key)
            throw new CliError('VALIDATION_ERROR', 'issue get requires --key');
        return deps.issueService.getIssue({ key });
    }
    if (action === 'assign') {
        const allowed = ['--key', '--assignee'];
        assertNoUnsupportedOptions(argv, 'issue', 'assign', allowed);
        assertNoStrayArgs(argv, 'issue', 'assign', allowed);
        const key = parseOption(argv, '--key');
        const assignee = parseOption(argv, '--assignee');
        if (!key || !assignee)
            throw new CliError('VALIDATION_ERROR', 'issue assign requires --key and --assignee');
        return deps.issueService.assignIssue({ key, assignee });
    }
    if (action === 'add-comment') {
        const allowed = ['--key', '--text'];
        assertNoUnsupportedOptions(argv, 'issue', 'add-comment', allowed);
        assertNoStrayArgs(argv, 'issue', 'add-comment', allowed);
        const key = parseOption(argv, '--key');
        const text = parseOption(argv, '--text');
        if (!key || !text)
            throw new CliError('VALIDATION_ERROR', 'issue add-comment requires --key and --text');
        return deps.issueService.addComment({ key, text });
    }
    if (action === 'accept-risk' || action === 'mark-false-positive' || action === 'reopen') {
        const allowed = ['--key', '--comment'];
        assertNoUnsupportedOptions(argv, 'issue', action, allowed);
        assertNoStrayArgs(argv, 'issue', action, allowed);
        const key = parseOption(argv, '--key');
        const comment = parseOption(argv, '--comment');
        if (!key)
            throw new CliError('VALIDATION_ERROR', `issue ${action} requires --key`);
        if (action === 'accept-risk')
            return deps.issueService.acceptRisk({ key, comment });
        if (action === 'mark-false-positive')
            return deps.issueService.markFalsePositive({ key, comment });
        return deps.issueService.reopen({ key, comment });
    }
    if (action === 'change-status') {
        const allowed = ['--key', '--status', '--comment'];
        assertNoUnsupportedOptions(argv, 'issue', 'change-status', allowed);
        assertNoStrayArgs(argv, 'issue', 'change-status', allowed);
        const key = parseOption(argv, '--key');
        const status = parseOption(argv, '--status');
        const comment = parseOption(argv, '--comment');
        if (!key || !status)
            throw new CliError('VALIDATION_ERROR', 'issue change-status requires --key and --status');
        return deps.issueService.changeStatus({ key, status, comment });
    }
    if (action === 'set-severity') {
        const allowed = ['--key', '--severity'];
        assertNoUnsupportedOptions(argv, 'issue', 'set-severity', allowed);
        assertNoStrayArgs(argv, 'issue', 'set-severity', allowed);
        const key = parseOption(argv, '--key');
        const severity = parseOption(argv, '--severity');
        if (!key || !severity)
            throw new CliError('VALIDATION_ERROR', 'issue set-severity requires --key and --severity');
        return deps.issueService.setSeverity({ key, severity });
    }
    if (action === 'set-type') {
        const allowed = ['--key', '--type'];
        assertNoUnsupportedOptions(argv, 'issue', 'set-type', allowed);
        assertNoStrayArgs(argv, 'issue', 'set-type', allowed);
        const key = parseOption(argv, '--key');
        const type = parseOption(argv, '--type');
        if (!key || !type)
            throw new CliError('VALIDATION_ERROR', 'issue set-type requires --key and --type');
        return deps.issueService.setType({ key, type });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported issue action: ${action}`);
}
