import { parseOption, parseIntegerOption } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createCommentService } from '../services/comment-service.js';
export async function runCommentCommand(argv, client) {
    const [action] = argv;
    const service = createCommentService(client);
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'comment command requires an action');
    }
    if (action === 'list') {
        const pageId = parseOption(argv, '--page-id');
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        const depthValue = parseOption(argv, '--depth');
        if (!pageId)
            throw new CliError('VALIDATION_ERROR', 'comment list requires --page-id');
        if (argv.includes('--limit') && limitValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'comment list --limit requires a value');
        }
        if (argv.includes('--start') && startValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'comment list --start requires a value');
        }
        if (argv.includes('--depth') && depthValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'comment list --depth requires a value');
        }
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', 'comment list --all cannot be used with --start');
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', 'comment list --limit must be a positive integer');
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', 'comment list --start must be a non-negative integer');
        }
        if (depthValue !== undefined && depthValue !== 'all') {
            throw new CliError('VALIDATION_ERROR', 'comment list --depth must be "all"');
        }
        const resolvedLimit = limit ?? 25;
        const depth = depthValue;
        if (all) {
            return service.listAll({ pageId, batchSize: resolvedLimit, depth });
        }
        return service.listPage({ pageId, start: start ?? 0, limit: resolvedLimit, depth });
    }
    if (action === 'get') {
        const id = parseOption(argv, '--id');
        if (!id)
            throw new CliError('VALIDATION_ERROR', 'comment get requires --id');
        return service.get({ id });
    }
    if (action === 'create') {
        const pageId = parseOption(argv, '--page-id');
        const body = parseOption(argv, '--body');
        if (!pageId || !body)
            throw new CliError('VALIDATION_ERROR', 'comment create requires --page-id and --body');
        return service.create({ pageId, body });
    }
    if (action === 'reply') {
        const parentId = parseOption(argv, '--parent-id');
        const body = parseOption(argv, '--body');
        if (!parentId || !body)
            throw new CliError('VALIDATION_ERROR', 'comment reply requires --parent-id and --body');
        return service.reply({ parentId, body });
    }
    if (action === 'update') {
        const id = parseOption(argv, '--id');
        const body = parseOption(argv, '--body');
        const version = parseOption(argv, '--version');
        if (!id || !body || !version)
            throw new CliError('VALIDATION_ERROR', 'comment update requires --id, --body and --version');
        const parsedVersion = Number(version);
        if (!Number.isInteger(parsedVersion) || parsedVersion <= 0) {
            throw new CliError('VALIDATION_ERROR', 'comment update requires --version to be a positive integer');
        }
        return service.update({ id, body, version: parsedVersion });
    }
    if (action === 'descendants') {
        const id = parseOption(argv, '--id');
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'comment descendants requires --id');
        }
        if (argv.includes('--limit') && limitValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'comment descendants --limit requires a value');
        }
        if (argv.includes('--start') && startValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'comment descendants --start requires a value');
        }
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', 'comment descendants --all cannot be used with --start');
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', 'comment descendants --limit must be a positive integer');
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', 'comment descendants --start must be a non-negative integer');
        }
        const resolvedLimit = limit ?? 25;
        if (all) {
            return service.descendantsAll({ id, batchSize: resolvedLimit });
        }
        return service.descendantsPage({ id, start: start ?? 0, limit: resolvedLimit });
    }
    if (action === 'delete') {
        const id = parseOption(argv, '--id');
        if (!id)
            throw new CliError('VALIDATION_ERROR', 'comment delete requires --id');
        return service.delete({ id });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported comment action: ${action}`);
}
