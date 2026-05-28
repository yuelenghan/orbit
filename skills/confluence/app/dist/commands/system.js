import { parseOption, parseCsvOption } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createSystemService } from '../services/system-service.js';
export async function runSystemCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'system command requires an action');
    }
    const service = createSystemService(client);
    if (action === 'server-info') {
        return service.serverInfo();
    }
    if (action === 'metrics') {
        const namesValue = parseOption(argv, '--names');
        if (argv.includes('--names') && namesValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'system metrics --names requires a value');
        }
        const names = parseCsvOption(argv, '--names');
        return service.metrics({ ...(names.length > 0 ? { names } : {}) });
    }
    if (action === 'cluster') {
        return service.cluster();
    }
    throw new CliError('VALIDATION_ERROR', `unsupported system action: ${action}`);
}
