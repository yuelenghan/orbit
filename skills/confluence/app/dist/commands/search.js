import { parseOption, parseIntegerOption } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createSearchService } from '../services/search-service.js';
export async function runSearchCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'search command requires an action');
    }
    const service = createSearchService(client);
    if (action === 'pages') {
        const cql = parseOption(argv, '--cql');
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        if (!cql?.trim()) {
            throw new CliError('VALIDATION_ERROR', 'search pages requires --cql');
        }
        if (argv.includes('--limit') && limitValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'search pages --limit requires a value');
        }
        if (argv.includes('--start') && startValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'search pages --start requires a value');
        }
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', 'search pages --all cannot be used with --start');
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', 'search pages --limit must be a positive integer');
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', 'search pages --start must be a non-negative integer');
        }
        const resolvedLimit = limit ?? 25;
        if (all) {
            return service.pagesAll({ cql, batchSize: resolvedLimit });
        }
        return service.pagesPage({
            cql,
            start: start ?? 0,
            limit: resolvedLimit,
        });
    }
    if (action === 'content') {
        const cql = parseOption(argv, '--cql');
        const typeValue = parseOption(argv, '--type');
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        if (!cql?.trim()) {
            throw new CliError('VALIDATION_ERROR', 'search content requires --cql');
        }
        if (argv.includes('--type') && typeValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'search content --type requires a value');
        }
        if (typeValue !== undefined && typeValue !== 'page' && typeValue !== 'blogpost') {
            throw new CliError('VALIDATION_ERROR', 'search content --type must be one of: page, blogpost');
        }
        if (argv.includes('--limit') && limitValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'search content --limit requires a value');
        }
        if (argv.includes('--start') && startValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'search content --start requires a value');
        }
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', 'search content --all cannot be used with --start');
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', 'search content --limit must be a positive integer');
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', 'search content --start must be a non-negative integer');
        }
        const resolvedLimit = limit ?? 25;
        if (all) {
            return service.searchContentAll({ cql, type: typeValue, batchSize: resolvedLimit });
        }
        return service.searchContentPage({
            cql,
            type: typeValue,
            start: start ?? 0,
            limit: resolvedLimit,
        });
    }
    if (action === 'all') {
        const cql = parseOption(argv, '--cql');
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        if (!cql)
            throw new CliError('VALIDATION_ERROR', 'search all requires --cql');
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', 'search all --all cannot be used with --start');
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', 'search all --limit must be a positive integer');
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', 'search all --start must be a non-negative integer');
        }
        const resolvedLimit = limit ?? 25;
        if (all) {
            return service.searchAllAll({ cql, batchSize: resolvedLimit });
        }
        return service.searchAllPage({ cql, start: start ?? 0, limit: resolvedLimit });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported search action: ${action}`);
}
