import { parseOption, parseIntegerOption, parseCsvOption, parseStructuredValue } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createWebhookService } from '../services/webhook-service.js';
export async function runWebhookCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'webhook command requires an action');
    }
    const service = createWebhookService(client);
    if (action === 'list') {
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        if (argv.includes('--limit') && limitValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook list --limit requires a value');
        }
        if (argv.includes('--start') && startValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook list --start requires a value');
        }
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook list --all cannot be used with --start');
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', 'webhook list --limit must be a positive integer');
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', 'webhook list --start must be a non-negative integer');
        }
        const resolvedLimit = limit ?? 25;
        if (all) {
            return service.listAll({ batchSize: resolvedLimit });
        }
        return service.listPage({ start: start ?? 0, limit: resolvedLimit });
    }
    if (action === 'get') {
        const id = parseOption(argv, '--id');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'webhook get requires --id');
        }
        return service.get({ id });
    }
    if (action === 'create') {
        const name = parseOption(argv, '--name');
        const url = parseOption(argv, '--url');
        const eventsValue = parseOption(argv, '--events');
        const enabledValue = parseOption(argv, '--enabled');
        const description = parseOption(argv, '--description');
        const filtersValue = parseOption(argv, '--filters');
        const configurationValue = parseOption(argv, '--configuration');
        if (!name || !url || !eventsValue) {
            throw new CliError('VALIDATION_ERROR', 'webhook create requires --name, --url and --events');
        }
        if (argv.includes('--enabled') && enabledValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook create --enabled requires a value');
        }
        if (enabledValue !== undefined && enabledValue !== 'true' && enabledValue !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'webhook create --enabled must be one of: true, false');
        }
        if (argv.includes('--filters') && filtersValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook create --filters requires a value');
        }
        if (argv.includes('--configuration') && configurationValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook create --configuration requires a value');
        }
        const events = parseCsvOption(argv, '--events');
        if (events.length === 0) {
            throw new CliError('VALIDATION_ERROR', 'webhook create requires --events to include at least one event');
        }
        return service.create({
            name,
            url,
            events,
            ...(enabledValue !== undefined ? { enabled: enabledValue === 'true' } : {}),
            ...(description ? { description } : {}),
            ...(filtersValue !== undefined ? { filters: parseStructuredValue(filtersValue) } : {}),
            ...(configurationValue !== undefined ? { configuration: parseStructuredValue(configurationValue) } : {}),
        });
    }
    if (action === 'update') {
        const id = parseOption(argv, '--id');
        const name = parseOption(argv, '--name');
        const url = parseOption(argv, '--url');
        const eventsValue = parseOption(argv, '--events');
        const enabledValue = parseOption(argv, '--enabled');
        const description = parseOption(argv, '--description');
        const filtersValue = parseOption(argv, '--filters');
        const configurationValue = parseOption(argv, '--configuration');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'webhook update requires --id');
        }
        if (argv.includes('--enabled') && enabledValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook update --enabled requires a value');
        }
        if (enabledValue !== undefined && enabledValue !== 'true' && enabledValue !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'webhook update --enabled must be one of: true, false');
        }
        if (argv.includes('--events') && eventsValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook update --events requires a value');
        }
        if (argv.includes('--filters') && filtersValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook update --filters requires a value');
        }
        if (argv.includes('--configuration') && configurationValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook update --configuration requires a value');
        }
        const events = parseCsvOption(argv, '--events');
        if (name === undefined &&
            url === undefined &&
            eventsValue === undefined &&
            enabledValue === undefined &&
            description === undefined &&
            filtersValue === undefined &&
            configurationValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'webhook update requires at least one of --name, --url, --events, --enabled, --description, --filters or --configuration');
        }
        if (eventsValue !== undefined && events.length === 0) {
            throw new CliError('VALIDATION_ERROR', 'webhook update --events must include at least one event');
        }
        return service.update({
            id,
            ...(name !== undefined ? { name } : {}),
            ...(url !== undefined ? { url } : {}),
            ...(eventsValue !== undefined ? { events } : {}),
            ...(enabledValue !== undefined ? { enabled: enabledValue === 'true' } : {}),
            ...(description !== undefined ? { description } : {}),
            ...(filtersValue !== undefined ? { filters: parseStructuredValue(filtersValue) } : {}),
            ...(configurationValue !== undefined ? { configuration: parseStructuredValue(configurationValue) } : {}),
        });
    }
    if (action === 'delete') {
        const id = parseOption(argv, '--id');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'webhook delete requires --id');
        }
        return service.delete({ id });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported webhook action: ${action}`);
}
