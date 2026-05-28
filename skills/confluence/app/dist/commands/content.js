import { parseOption, parseIntegerOption, parseCsvOption } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createContentService } from '../services/content-service.js';
const ALLOWED_CONVERT_REPRESENTATIONS = new Set([
    'storage',
    'view',
    'export_view',
    'styled_view',
    'editor',
    'wiki',
    'atlas_doc_format',
]);
const ALLOWED_TEMPLATE_TYPES = new Set(['page', 'blogpost']);
function requireConvertRepresentation(value, flagName) {
    if (!value) {
        throw new CliError('VALIDATION_ERROR', `content convert requires ${flagName}`);
    }
    if (!ALLOWED_CONVERT_REPRESENTATIONS.has(value)) {
        throw new CliError('VALIDATION_ERROR', `content convert ${flagName} must be one of: ${Array.from(ALLOWED_CONVERT_REPRESENTATIONS).join(', ')}`);
    }
    return value;
}
function requireTemplateType(value) {
    if (!value) {
        throw new CliError('VALIDATION_ERROR', 'content templates list requires --type');
    }
    if (!ALLOWED_TEMPLATE_TYPES.has(value)) {
        throw new CliError('VALIDATION_ERROR', `content templates list --type must be one of: ${Array.from(ALLOWED_TEMPLATE_TYPES).join(', ')}`);
    }
    return value;
}
function parseListPaging(argv, prefix) {
    const all = argv.includes('--all');
    const limitValue = parseOption(argv, '--limit');
    const startValue = parseOption(argv, '--start');
    if (argv.includes('--limit') && limitValue === undefined) {
        throw new CliError('VALIDATION_ERROR', `${prefix} --limit requires a value`);
    }
    if (argv.includes('--start') && startValue === undefined) {
        throw new CliError('VALIDATION_ERROR', `${prefix} --start requires a value`);
    }
    const limit = parseIntegerOption(limitValue);
    const start = parseIntegerOption(startValue);
    if (all && start !== undefined) {
        throw new CliError('VALIDATION_ERROR', `${prefix} --all cannot be used with --start`);
    }
    if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
        throw new CliError('VALIDATION_ERROR', `${prefix} --limit must be a positive integer`);
    }
    if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
        throw new CliError('VALIDATION_ERROR', `${prefix} --start must be a non-negative integer`);
    }
    return {
        all,
        limit: limit ?? 25,
        start: start ?? 0,
    };
}
function requirePositiveVersion(value, context) {
    const parsed = parseIntegerOption(value);
    if (parsed === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} requires --version`);
    }
    if (!Number.isInteger(parsed) || parsed <= 0) {
        throw new CliError('VALIDATION_ERROR', `${context} --version must be a positive integer`);
    }
    return parsed;
}
export async function runContentCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'content command requires an action');
    }
    const service = createContentService(client);
    if (action === 'convert') {
        const convertAction = argv[1];
        if (!convertAction) {
            throw new CliError('VALIDATION_ERROR', 'content convert requires an action');
        }
        if (convertAction === 'sync' || convertAction === 'async') {
            const to = requireConvertRepresentation(parseOption(argv, '--to'), '--to');
            const from = requireConvertRepresentation(parseOption(argv, '--from'), '--from');
            const value = parseOption(argv, '--value');
            const contentId = parseOption(argv, '--content-id');
            const expand = parseCsvOption(argv, '--expand');
            if (value === undefined) {
                throw new CliError('VALIDATION_ERROR', `content convert ${convertAction} requires --value`);
            }
            if (convertAction === 'sync') {
                return service.convertSync({ to, from, value, contentId, ...(expand.length > 0 ? { expand } : {}) });
            }
            return service.convertAsync({
                to,
                from,
                value,
                contentId,
                ...(expand.length > 0 ? { expand } : {}),
                ...(argv.includes('--allow-cache') ? { allowCache: true } : {}),
            });
        }
        if (convertAction === 'status') {
            const id = parseOption(argv, '--id');
            if (!id) {
                throw new CliError('VALIDATION_ERROR', 'content convert status requires --id');
            }
            return service.convertAsyncStatus({ id });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported content convert action: ${convertAction}`);
    }
    if (action === 'templates') {
        const templateAction = argv[1];
        if (!templateAction) {
            throw new CliError('VALIDATION_ERROR', 'content templates requires an action');
        }
        if (templateAction === 'list') {
            const contentType = requireTemplateType(parseOption(argv, '--type'));
            const spaceKey = parseOption(argv, '--space');
            const paging = parseListPaging(argv, 'content templates list');
            if (paging.all) {
                return service.listTemplatesAll({ contentType, spaceKey, batchSize: paging.limit });
            }
            return service.listTemplatesPage({
                contentType,
                spaceKey,
                start: paging.start,
                limit: paging.limit,
            });
        }
        if (templateAction === 'get') {
            const id = parseOption(argv, '--id');
            if (!id) {
                throw new CliError('VALIDATION_ERROR', 'content templates get requires --id');
            }
            return service.getTemplate({ id });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported content templates action: ${templateAction}`);
    }
    if (action === 'blueprints') {
        const blueprintAction = argv[1];
        if (!blueprintAction) {
            throw new CliError('VALIDATION_ERROR', 'content blueprints requires an action');
        }
        if (blueprintAction === 'list') {
            const spaceKey = parseOption(argv, '--space');
            const paging = parseListPaging(argv, 'content blueprints list');
            if (paging.all) {
                return service.listBlueprintsAll({ spaceKey, batchSize: paging.limit });
            }
            return service.listBlueprintsPage({
                spaceKey,
                start: paging.start,
                limit: paging.limit,
            });
        }
        if (blueprintAction === 'instantiate') {
            const draftId = parseOption(argv, '--draft-id');
            const title = parseOption(argv, '--title');
            const spaceKey = parseOption(argv, '--space');
            const parentId = parseOption(argv, '--parent-id');
            const expand = parseCsvOption(argv, '--expand');
            if (!draftId || !title || !spaceKey) {
                throw new CliError('VALIDATION_ERROR', 'content blueprints instantiate requires --draft-id, --title and --space');
            }
            return service.instantiateBlueprint({
                draftId,
                title,
                spaceKey,
                parentId,
                ...(expand.length > 0 ? { expand } : {}),
            });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported content blueprints action: ${blueprintAction}`);
    }
    if (action === 'draft' || action === 'shared-draft') {
        const draftAction = argv[1];
        const shared = action === 'shared-draft';
        if (!draftAction) {
            throw new CliError('VALIDATION_ERROR', `content ${action} requires an action`);
        }
        if (draftAction === 'get') {
            const id = parseOption(argv, '--id');
            if (!id) {
                throw new CliError('VALIDATION_ERROR', `content ${action} get requires --id`);
            }
            return service.getDraft({ id, shared });
        }
        if (draftAction === 'update') {
            const id = parseOption(argv, '--id');
            const title = parseOption(argv, '--title');
            const body = parseOption(argv, '--body');
            const versionValue = parseOption(argv, '--version');
            if (!id || !title || body === undefined) {
                throw new CliError('VALIDATION_ERROR', `content ${action} update requires --id, --title and --body`);
            }
            const version = requirePositiveVersion(versionValue, `content ${action} update`);
            return service.updateDraft({
                id,
                title,
                body,
                version,
                shared,
            });
        }
        if (draftAction === 'publish') {
            const id = parseOption(argv, '--id');
            const title = parseOption(argv, '--title');
            const body = parseOption(argv, '--body');
            const versionValue = parseOption(argv, '--version');
            if (!id || !title || body === undefined) {
                throw new CliError('VALIDATION_ERROR', `content ${action} publish requires --id, --title and --body`);
            }
            const version = requirePositiveVersion(versionValue, `content ${action} publish`);
            return service.publishDraft({
                id,
                title,
                body,
                version,
                shared,
            });
        }
        if (draftAction === 'discard') {
            const id = parseOption(argv, '--id');
            if (!id) {
                throw new CliError('VALIDATION_ERROR', `content ${action} discard requires --id`);
            }
            return service.discardDraft({ id, shared });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported content ${action} action: ${draftAction}`);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported content action: ${action}`);
}
