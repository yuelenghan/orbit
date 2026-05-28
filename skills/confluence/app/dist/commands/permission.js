import { parseOption, parseIntegerOption } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createPermissionService } from '../services/permission-service.js';
function parseUserSelector(argv, context) {
    const accountId = parseOption(argv, '--account-id')?.trim();
    const username = parseOption(argv, '--username')?.trim();
    const userKey = parseOption(argv, '--user-key')?.trim();
    if (argv.includes('--account-id') && accountId === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --account-id requires a value`);
    }
    if (argv.includes('--username') && username === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --username requires a value`);
    }
    if (argv.includes('--user-key') && userKey === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --user-key requires a value`);
    }
    const count = Number(Boolean(accountId)) + Number(Boolean(username)) + Number(Boolean(userKey));
    if (count === 0) {
        throw new CliError('VALIDATION_ERROR', `${context} requires one of: --account-id, --username, --user-key`);
    }
    if (count > 1) {
        throw new CliError('VALIDATION_ERROR', `${context} accepts only one of: --account-id, --username, --user-key`);
    }
    return {
        ...(accountId ? { accountId } : {}),
        ...(username ? { username } : {}),
        ...(userKey ? { userKey } : {}),
    };
}
function parseGroupSelector(argv, context) {
    const groupName = parseOption(argv, '--group-name')?.trim();
    const groupId = parseOption(argv, '--group-id')?.trim();
    if (argv.includes('--group-name') && groupName === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --group-name requires a value`);
    }
    if (argv.includes('--group-id') && groupId === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --group-id requires a value`);
    }
    const count = Number(Boolean(groupName)) + Number(Boolean(groupId));
    if (count === 0) {
        throw new CliError('VALIDATION_ERROR', `${context} requires one of: --group-name, --group-id`);
    }
    if (count > 1) {
        throw new CliError('VALIDATION_ERROR', `${context} accepts only one of: --group-name, --group-id`);
    }
    return {
        ...(groupName ? { groupName } : {}),
        ...(groupId ? { groupId } : {}),
    };
}
function parsePagination(argv, context) {
    const all = argv.includes('--all');
    const limitValue = parseOption(argv, '--limit');
    const startValue = parseOption(argv, '--start');
    if (argv.includes('--limit') && limitValue === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --limit requires a value`);
    }
    if (argv.includes('--start') && startValue === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --start requires a value`);
    }
    const limit = parseIntegerOption(limitValue);
    const start = parseIntegerOption(startValue);
    if (all && start !== undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --all cannot be used with --start`);
    }
    if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
        throw new CliError('VALIDATION_ERROR', `${context} --limit must be a positive integer`);
    }
    if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
        throw new CliError('VALIDATION_ERROR', `${context} --start must be a non-negative integer`);
    }
    return {
        all,
        limit: limit ?? 25,
        start: start ?? 0,
    };
}
export async function runPermissionCommand(argv, client) {
    const [action, subjectType] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'permission command requires an action');
    }
    if (action !== 'check') {
        throw new CliError('VALIDATION_ERROR', `unsupported permission action: ${action}`);
    }
    if (!subjectType) {
        throw new CliError('VALIDATION_ERROR', 'permission check requires a subject type');
    }
    if (subjectType !== 'user' && subjectType !== 'group') {
        throw new CliError('VALIDATION_ERROR', `unsupported permission check subject type: ${subjectType}`);
    }
    const service = createPermissionService(client);
    if (subjectType === 'user') {
        const selector = parseUserSelector(argv, 'permission check user');
        const pagination = parsePagination(argv, 'permission check user');
        if (pagination.all) {
            return service.checkUserAll({
                ...selector,
                batchSize: pagination.limit,
            });
        }
        return service.checkUserPage({
            ...selector,
            start: pagination.start,
            limit: pagination.limit,
        });
    }
    const selector = parseGroupSelector(argv, 'permission check group');
    const pagination = parsePagination(argv, 'permission check group');
    if (pagination.all) {
        return service.checkGroupAll({
            ...selector,
            batchSize: pagination.limit,
        });
    }
    return service.checkGroupPage({
        ...selector,
        start: pagination.start,
        limit: pagination.limit,
    });
}
