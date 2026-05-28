import { parseOption, parseIntegerOption } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createGroupService } from '../services/group-service.js';
export async function runGroupCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'group command requires an action');
    }
    const service = createGroupService(client);
    if (action === 'get') {
        const name = parseOption(argv, '--name');
        if (argv.includes('--name') && name === undefined) {
            throw new CliError('VALIDATION_ERROR', 'group get --name requires a value');
        }
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'group get requires --name');
        }
        return service.getByName({ name });
    }
    if (action === 'list') {
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        if (argv.includes('--limit') && limitValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'group list --limit requires a value');
        }
        if (argv.includes('--start') && startValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'group list --start requires a value');
        }
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', 'group list --all cannot be used with --start');
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', 'group list --limit must be a positive integer');
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', 'group list --start must be a non-negative integer');
        }
        const resolvedLimit = limit ?? 25;
        if (all) {
            return service.listAll({ batchSize: resolvedLimit });
        }
        return service.listPage({ start: start ?? 0, limit: resolvedLimit });
    }
    if (action === 'members') {
        const name = parseOption(argv, '--name');
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        if (argv.includes('--name') && name === undefined) {
            throw new CliError('VALIDATION_ERROR', 'group members --name requires a value');
        }
        if (!name) {
            throw new CliError('VALIDATION_ERROR', 'group members requires --name');
        }
        if (argv.includes('--limit') && limitValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'group members --limit requires a value');
        }
        if (argv.includes('--start') && startValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'group members --start requires a value');
        }
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', 'group members --all cannot be used with --start');
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', 'group members --limit must be a positive integer');
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', 'group members --start must be a non-negative integer');
        }
        const resolvedLimit = limit ?? 25;
        if (all) {
            return service.membersAll({ name, batchSize: resolvedLimit });
        }
        return service.membersPage({ name, start: start ?? 0, limit: resolvedLimit });
    }
    if (action === 'add-member') {
        const name = parseOption(argv, '--name');
        const username = parseOption(argv, '--username');
        if (!name)
            throw new CliError('VALIDATION_ERROR', 'group add-member requires --name');
        if (!username)
            throw new CliError('VALIDATION_ERROR', 'group add-member requires --username');
        return service.addMember({ name, username });
    }
    if (action === 'remove-member') {
        const name = parseOption(argv, '--name');
        const username = parseOption(argv, '--username');
        if (!name)
            throw new CliError('VALIDATION_ERROR', 'group remove-member requires --name');
        if (!username)
            throw new CliError('VALIDATION_ERROR', 'group remove-member requires --username');
        return service.removeMember({ name, username });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported group action: ${action}`);
}
