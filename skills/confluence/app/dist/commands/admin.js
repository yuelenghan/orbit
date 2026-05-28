import { parseOption, parseIntegerOption, parseCsvOption } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createAdminService } from '../services/admin-service.js';
export async function runAdminCommand(argv, client) {
    const [action, subAction] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'admin command requires an action');
    }
    const service = createAdminService(client);
    if (action === 'access-mode') {
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'admin access-mode requires an action');
        }
        if (subAction !== 'get') {
            throw new CliError('VALIDATION_ERROR', `unsupported admin access-mode action: ${subAction}`);
        }
        return service.accessModeGet();
    }
    if (action === 'longtask') {
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'admin longtask requires an action');
        }
        if (subAction === 'list') {
            const all = argv.includes('--all');
            const limitValue = parseOption(argv, '--limit');
            const startValue = parseOption(argv, '--start');
            if (argv.includes('--limit') && limitValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask list --limit requires a value');
            }
            if (argv.includes('--start') && startValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask list --start requires a value');
            }
            const limit = parseIntegerOption(limitValue);
            const start = parseIntegerOption(startValue);
            if (all && start !== undefined) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask list --all cannot be used with --start');
            }
            if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask list --limit must be a positive integer');
            }
            if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask list --start must be a non-negative integer');
            }
            const resolvedLimit = limit ?? 25;
            if (all) {
                return service.longtaskListAll({ batchSize: resolvedLimit });
            }
            return service.longtaskListPage({ start: start ?? 0, limit: resolvedLimit });
        }
        if (subAction === 'get') {
            const id = parseOption(argv, '--id');
            if (!id) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask get requires --id');
            }
            return service.longtaskGet({ id });
        }
        if (subAction === 'wait') {
            const id = parseOption(argv, '--id');
            const intervalValue = parseOption(argv, '--interval-ms');
            const timeoutValue = parseOption(argv, '--timeout-ms');
            if (!id) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask wait requires --id');
            }
            if (argv.includes('--interval-ms') && intervalValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask wait --interval-ms requires a value');
            }
            if (argv.includes('--timeout-ms') && timeoutValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask wait --timeout-ms requires a value');
            }
            const intervalMs = parseIntegerOption(intervalValue) ?? 1000;
            const timeoutMs = parseIntegerOption(timeoutValue) ?? 60000;
            if (!Number.isInteger(intervalMs) || intervalMs <= 0) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask wait --interval-ms must be a positive integer');
            }
            if (!Number.isInteger(timeoutMs) || timeoutMs <= 0) {
                throw new CliError('VALIDATION_ERROR', 'admin longtask wait --timeout-ms must be a positive integer');
            }
            return service.longtaskWait({ id, intervalMs, timeoutMs });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported admin longtask action: ${subAction}`);
    }
    if (action === 'audit') {
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'admin audit requires an action');
        }
        if (subAction !== 'search') {
            throw new CliError('VALIDATION_ERROR', `unsupported admin audit action: ${subAction}`);
        }
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        const text = parseOption(argv, '--text');
        const author = parseOption(argv, '--author');
        const from = parseOption(argv, '--from');
        const to = parseOption(argv, '--to');
        const categoriesValue = parseOption(argv, '--categories');
        if (argv.includes('--limit') && limitValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'admin audit search --limit requires a value');
        }
        if (argv.includes('--start') && startValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'admin audit search --start requires a value');
        }
        if (argv.includes('--text') && text === undefined) {
            throw new CliError('VALIDATION_ERROR', 'admin audit search --text requires a value');
        }
        if (argv.includes('--author') && author === undefined) {
            throw new CliError('VALIDATION_ERROR', 'admin audit search --author requires a value');
        }
        if (argv.includes('--from') && from === undefined) {
            throw new CliError('VALIDATION_ERROR', 'admin audit search --from requires a value');
        }
        if (argv.includes('--to') && to === undefined) {
            throw new CliError('VALIDATION_ERROR', 'admin audit search --to requires a value');
        }
        if (argv.includes('--categories') && categoriesValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'admin audit search --categories requires a value');
        }
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        const categories = parseCsvOption(argv, '--categories');
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', 'admin audit search --all cannot be used with --start');
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', 'admin audit search --limit must be a positive integer');
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', 'admin audit search --start must be a non-negative integer');
        }
        const resolvedLimit = limit ?? 25;
        if (all) {
            return service.auditSearchAll({
                batchSize: resolvedLimit,
                ...(text ? { text } : {}),
                ...(author ? { author } : {}),
                ...(from ? { from } : {}),
                ...(to ? { to } : {}),
                ...(categories.length > 0 ? { categories } : {}),
            });
        }
        return service.auditSearchPage({
            start: start ?? 0,
            limit: resolvedLimit,
            ...(text ? { text } : {}),
            ...(author ? { author } : {}),
            ...(from ? { from } : {}),
            ...(to ? { to } : {}),
            ...(categories.length > 0 ? { categories } : {}),
        });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported admin action: ${action}`);
}
