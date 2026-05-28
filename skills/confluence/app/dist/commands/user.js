import { parseOption } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createUserService } from '../services/user-service.js';
export async function runUserCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'user command requires an action');
    }
    const service = createUserService(client);
    if (action === 'current') {
        return service.getCurrent();
    }
    if (action === 'get') {
        const accountId = parseOption(argv, '--account-id')?.trim() || undefined;
        const username = parseOption(argv, '--username')?.trim() || undefined;
        if (argv.includes('--account-id') && accountId === undefined) {
            throw new CliError('VALIDATION_ERROR', 'user get --account-id requires a value');
        }
        if (argv.includes('--username') && username === undefined) {
            throw new CliError('VALIDATION_ERROR', 'user get --username requires a value');
        }
        const lookupCount = Number(accountId !== undefined) + Number(username !== undefined);
        if (lookupCount === 0) {
            throw new CliError('VALIDATION_ERROR', 'user get requires one of: --account-id, --username');
        }
        if (lookupCount > 1) {
            throw new CliError('VALIDATION_ERROR', 'user get accepts only one of: --account-id, --username');
        }
        if (accountId !== undefined) {
            return service.getByAccountId({ accountId });
        }
        return service.getByUsername({ username: username });
    }
    if (action === 'groups') {
        const accountId = parseOption(argv, '--account-id')?.trim() || undefined;
        const username = parseOption(argv, '--username')?.trim() || undefined;
        if (argv.includes('--account-id') && accountId === undefined) {
            throw new CliError('VALIDATION_ERROR', 'user groups --account-id requires a value');
        }
        if (argv.includes('--username') && username === undefined) {
            throw new CliError('VALIDATION_ERROR', 'user groups --username requires a value');
        }
        const lookupCount = Number(accountId !== undefined) + Number(username !== undefined);
        if (lookupCount === 0) {
            throw new CliError('VALIDATION_ERROR', 'user groups requires one of: --account-id, --username');
        }
        if (lookupCount > 1) {
            throw new CliError('VALIDATION_ERROR', 'user groups accepts only one of: --account-id, --username');
        }
        if (accountId !== undefined) {
            return service.groupsByAccountId({ accountId });
        }
        return service.groupsByUsername({ username: username });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported user action: ${action}`);
}
