import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { parsePagination } from '../lib/pagination.js';
function parsePageSize(argv) {
    const pageSizeRaw = parseOption(argv, '--page-size');
    const pageSize = pageSizeRaw ? Number(pageSizeRaw) : 50;
    if (!Number.isInteger(pageSize) || pageSize < 1)
        throw new CliError('VALIDATION_ERROR', '--page-size must be a positive integer');
    return pageSize;
}
export async function runRuleCommand(argv, deps) {
    const [action] = argv;
    if (!action)
        throw new CliError('VALIDATION_ERROR', 'rule command requires an action');
    if (action === 'search') {
        const allowed = ['--query', '--languages', '--repositories', '--tags', '--severities', '--types', '--statuses', '--page', '--page-size'];
        assertNoUnsupportedOptions(argv, 'rule', 'search', allowed);
        assertNoStrayArgs(argv, 'rule', 'search', allowed);
        const { page, pageSize } = parsePagination(argv);
        return deps.ruleService.searchRules({
            query: parseOption(argv, '--query'),
            languages: parseOption(argv, '--languages'),
            repositories: parseOption(argv, '--repositories'),
            tags: parseOption(argv, '--tags'),
            severities: parseOption(argv, '--severities'),
            types: parseOption(argv, '--types'),
            statuses: parseOption(argv, '--statuses'),
            page,
            pageSize,
        });
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'rule', 'get', ['--key']);
        assertNoStrayArgs(argv, 'rule', 'get', ['--key']);
        const key = parseOption(argv, '--key');
        if (!key)
            throw new CliError('VALIDATION_ERROR', 'rule get requires --key');
        return deps.ruleService.getRule({ key });
    }
    if (action === 'repositories') {
        const allowed = ['--language', '--query'];
        assertNoUnsupportedOptions(argv, 'rule', 'repositories', allowed);
        assertNoStrayArgs(argv, 'rule', 'repositories', allowed);
        return deps.ruleService.searchRuleRepositories({
            language: parseOption(argv, '--language'),
            query: parseOption(argv, '--query'),
        });
    }
    if (action === 'tags') {
        const allowed = ['--query', '--page-size'];
        assertNoUnsupportedOptions(argv, 'rule', 'tags', allowed);
        assertNoStrayArgs(argv, 'rule', 'tags', allowed);
        return deps.ruleService.searchRuleTags({
            query: parseOption(argv, '--query'),
            pageSize: parsePageSize(argv),
        });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported rule action: ${action}`);
}
