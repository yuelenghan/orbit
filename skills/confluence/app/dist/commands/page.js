import { parseOption, parseIntegerOption, parseCsvOption, parseStructuredValue } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createPageLabelService } from '../services/page-label-service.js';
import { createPagePropertyService } from '../services/page-property-service.js';
import { createPageService } from '../services/page-service.js';
const ALLOWED_PAGE_EXPANDS = new Set([
    'space',
    'version',
    'body.storage',
    'ancestors',
    'children.page',
    'descendants.page',
    'metadata.labels',
]);
function validatePageExpands(expands) {
    const unsupported = expands.filter((item) => !ALLOWED_PAGE_EXPANDS.has(item));
    if (unsupported.length > 0) {
        throw new CliError('VALIDATION_ERROR', `page get --expand contains unsupported fields: ${unsupported.join(', ')}`);
    }
}
function parseRestrictionOperation(operation, context) {
    if (operation === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} requires --operation`);
    }
    if (operation !== 'read' && operation !== 'update') {
        throw new CliError('VALIDATION_ERROR', `${context} --operation must be one of: read, update`);
    }
    return operation;
}
function parseSingleUserSelector(argv, context) {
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
function parseSingleGroupSelector(argv, context) {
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
        ...(groupName ? { name: groupName } : {}),
        ...(groupId ? { id: groupId } : {}),
    };
}
function normalizeRestrictionUsers(users, context) {
    return users.map((item, index) => {
        if (typeof item !== 'object' || item === null) {
            throw new CliError('VALIDATION_ERROR', `${context} --users[${index}] must be an object`);
        }
        const user = item;
        if (!user.accountId && !user.username && !user.userKey) {
            throw new CliError('VALIDATION_ERROR', `${context} --users[${index}] requires one of: accountId, username, userKey`);
        }
        return {
            ...(user.type ? { type: user.type } : {}),
            ...(user.accountId ? { accountId: user.accountId } : {}),
            ...(user.username ? { username: user.username } : {}),
            ...(user.userKey ? { userKey: user.userKey } : {}),
        };
    });
}
function normalizeRestrictionGroups(groups, context) {
    return groups.map((item, index) => {
        if (typeof item !== 'object' || item === null) {
            throw new CliError('VALIDATION_ERROR', `${context} --groups[${index}] must be an object`);
        }
        const group = item;
        if (!group.id && !group.name) {
            throw new CliError('VALIDATION_ERROR', `${context} --groups[${index}] requires one of: id, name`);
        }
        return {
            ...(group.type ? { type: group.type } : {}),
            ...(group.id ? { id: group.id } : {}),
            ...(group.name ? { name: group.name } : {}),
        };
    });
}
function normalizeRestrictionArrayOptionValue(raw, optionName, context) {
    if (raw === undefined) {
        return undefined;
    }
    const parsed = parseStructuredValue(raw);
    if (!Array.isArray(parsed)) {
        throw new CliError('VALIDATION_ERROR', `${context} ${optionName} must be a JSON array`);
    }
    return parsed;
}
function normalizeRestrictionSetPayload(argv, context) {
    const usersRaw = parseOption(argv, '--users');
    const groupsRaw = parseOption(argv, '--groups');
    if (argv.includes('--users') && usersRaw === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --users requires a value`);
    }
    if (argv.includes('--groups') && groupsRaw === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --groups requires a value`);
    }
    if (usersRaw === undefined && groupsRaw === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} requires at least one of: --users, --groups`);
    }
    const usersInput = normalizeRestrictionArrayOptionValue(usersRaw, '--users', context) ?? [];
    const groupsInput = normalizeRestrictionArrayOptionValue(groupsRaw, '--groups', context) ?? [];
    return {
        users: normalizeRestrictionUsers(usersInput, context),
        groups: normalizeRestrictionGroups(groupsInput, context),
    };
}
function ensureWatchSubAction(subAction, context) {
    if (!subAction) {
        throw new CliError('VALIDATION_ERROR', `${context} requires an action`);
    }
    if (subAction !== 'status' && subAction !== 'add' && subAction !== 'remove') {
        throw new CliError('VALIDATION_ERROR', `unsupported ${context} action: ${subAction}`);
    }
    return subAction;
}
export async function runPageCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'page command requires an action');
    }
    const service = createPageService(client);
    if (action === 'get') {
        const id = parseOption(argv, '--id');
        const expands = parseCsvOption(argv, '--expand');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'page get requires --id');
        }
        validatePageExpands(expands);
        return service.get({ id, ...(expands.length > 0 ? { expand: expands } : {}) });
    }
    if (action === 'create') {
        const spaceKey = parseOption(argv, '--space');
        const title = parseOption(argv, '--title');
        const body = parseOption(argv, '--body');
        const parentId = parseOption(argv, '--parent-id');
        if (!spaceKey || !title || !body) {
            throw new CliError('VALIDATION_ERROR', 'page create requires --space, --title and --body');
        }
        return service.create({ spaceKey, title, body, parentId });
    }
    if (action === 'update') {
        const id = parseOption(argv, '--id');
        const spaceKey = parseOption(argv, '--space');
        const title = parseOption(argv, '--title');
        const body = parseOption(argv, '--body');
        const version = parseOption(argv, '--version');
        if (!id || !title || !body || !version) {
            throw new CliError('VALIDATION_ERROR', 'page update requires --id, --title, --body and --version');
        }
        const parsedVersion = Number(version);
        if (!Number.isInteger(parsedVersion) || parsedVersion <= 0) {
            throw new CliError('VALIDATION_ERROR', 'page update requires --version to be a positive integer');
        }
        return service.update({
            id,
            spaceKey,
            title,
            body,
            version: parsedVersion,
        });
    }
    if (action === 'move') {
        const id = parseOption(argv, '--id');
        const parentId = parseOption(argv, '--parent-id');
        const version = parseOption(argv, '--version');
        if (!id || !parentId || !version) {
            throw new CliError('VALIDATION_ERROR', 'page move requires --id, --parent-id and --version');
        }
        const parsedVersion = Number(version);
        if (!Number.isInteger(parsedVersion) || parsedVersion <= 0) {
            throw new CliError('VALIDATION_ERROR', 'page move requires --version to be a positive integer');
        }
        return service.move({
            id,
            parentId,
            version: parsedVersion,
        });
    }
    if (action === 'reorder') {
        const id = parseOption(argv, '--id');
        const position = parseOption(argv, '--position');
        const targetId = parseOption(argv, '--target-id');
        if (!id || !position || !targetId) {
            throw new CliError('VALIDATION_ERROR', 'page reorder requires --id, --position and --target-id');
        }
        if (position !== 'before' && position !== 'after' && position !== 'append') {
            throw new CliError('VALIDATION_ERROR', 'page reorder --position must be one of: before, after, append');
        }
        return service.reorder({ id, position, targetId });
    }
    if (action === 'delete') {
        const id = parseOption(argv, '--id');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'page delete requires --id');
        }
        return service.delete({ id, purgeTrashed: argv.includes('--purge-trashed') });
    }
    if (action === 'copy') {
        const id = parseOption(argv, '--id');
        const space = parseOption(argv, '--space');
        const parentId = parseOption(argv, '--parent-id');
        const title = parseOption(argv, '--title');
        if (!id || !space) {
            throw new CliError('VALIDATION_ERROR', 'page copy requires --id and --space');
        }
        return service.copy({
            id,
            targetSpaceKey: space,
            parentId,
            title,
            copyAttachments: !argv.includes('--no-copy-attachments'),
            copyPermissions: !argv.includes('--no-copy-permissions'),
            copyProperties: !argv.includes('--no-copy-properties'),
            copyLabels: !argv.includes('--no-copy-labels'),
        });
    }
    if (action === 'trash') {
        const trashAction = argv[1];
        if (!trashAction) {
            throw new CliError('VALIDATION_ERROR', 'page trash requires an action (list, restore)');
        }
        if (trashAction === 'list') {
            const spaceKey = parseOption(argv, '--space');
            const all = argv.includes('--all');
            const limitValue = parseOption(argv, '--limit');
            const startValue = parseOption(argv, '--start');
            if (!spaceKey) {
                throw new CliError('VALIDATION_ERROR', 'page trash list requires --space');
            }
            const limit = parseIntegerOption(limitValue);
            const start = parseIntegerOption(startValue);
            if (all && start !== undefined) {
                throw new CliError('VALIDATION_ERROR', 'page trash list --all cannot be used with --start');
            }
            if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
                throw new CliError('VALIDATION_ERROR', 'page trash list --limit must be a positive integer');
            }
            if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
                throw new CliError('VALIDATION_ERROR', 'page trash list --start must be a non-negative integer');
            }
            const resolvedLimit = limit ?? 25;
            if (all) {
                return service.trashListAll({ spaceKey, batchSize: resolvedLimit });
            }
            return service.trashListPage({ spaceKey, start: start ?? 0, limit: resolvedLimit });
        }
        if (trashAction === 'restore') {
            const id = parseOption(argv, '--id');
            if (!id) {
                throw new CliError('VALIDATION_ERROR', 'page trash restore requires --id');
            }
            return service.trashRestore({ id });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported page trash action: ${trashAction}`);
    }
    if (action === 'children' || action === 'descendants') {
        const id = parseOption(argv, '--id');
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', `page ${action} requires --id`);
        }
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', `page ${action} --all cannot be used with --start`);
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', `page ${action} --limit must be a positive integer`);
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', `page ${action} --start must be a non-negative integer`);
        }
        const resolvedLimit = limit ?? 25;
        if (action === 'children') {
            if (all) {
                return service.childrenAll({ id, batchSize: resolvedLimit });
            }
            return service.childrenPage({ id, start: start ?? 0, limit: resolvedLimit });
        }
        if (all) {
            return service.descendantsAll({ id, batchSize: resolvedLimit });
        }
        return service.descendantsPage({ id, start: start ?? 0, limit: resolvedLimit });
    }
    if (action === 'ancestors') {
        const id = parseOption(argv, '--id');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'page ancestors requires --id');
        }
        return service.ancestors({ id });
    }
    if (action === 'labels') {
        const labelAction = argv[1];
        const id = parseOption(argv, '--id');
        const name = parseOption(argv, '--name');
        const labels = createPageLabelService(client);
        if (!labelAction)
            throw new CliError('VALIDATION_ERROR', 'page labels requires an action');
        if (!id)
            throw new CliError('VALIDATION_ERROR', 'page labels requires --id');
        if (labelAction === 'list') {
            const prefix = parseOption(argv, '--prefix');
            const all = argv.includes('--all');
            const limitValue = parseOption(argv, '--limit');
            const startValue = parseOption(argv, '--start');
            if (argv.includes('--limit') && limitValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'page labels list --limit requires a value');
            }
            if (argv.includes('--start') && startValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'page labels list --start requires a value');
            }
            const limit = parseIntegerOption(limitValue);
            const start = parseIntegerOption(startValue);
            if (all && start !== undefined) {
                throw new CliError('VALIDATION_ERROR', 'page labels list --all cannot be used with --start');
            }
            if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
                throw new CliError('VALIDATION_ERROR', 'page labels list --limit must be a positive integer');
            }
            if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
                throw new CliError('VALIDATION_ERROR', 'page labels list --start must be a non-negative integer');
            }
            const resolvedLimit = limit ?? 25;
            if (all) {
                return labels.listAll({ id, prefix, batchSize: resolvedLimit });
            }
            return labels.listPage({ id, prefix, start: start ?? 0, limit: resolvedLimit });
        }
        if (labelAction === 'add') {
            if (!name)
                throw new CliError('VALIDATION_ERROR', 'page labels add requires --name');
            return labels.add({ id, name });
        }
        if (labelAction === 'remove') {
            if (!name)
                throw new CliError('VALIDATION_ERROR', 'page labels remove requires --name');
            return labels.remove({ id, name });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported page labels action: ${labelAction}`);
    }
    if (action === 'properties') {
        const propertyAction = argv[1];
        const id = parseOption(argv, '--id');
        const key = parseOption(argv, '--key');
        const rawValue = parseOption(argv, '--value');
        const properties = createPagePropertyService(client);
        if (!propertyAction)
            throw new CliError('VALIDATION_ERROR', 'page properties requires an action');
        if (!id)
            throw new CliError('VALIDATION_ERROR', 'page properties requires --id');
        if (propertyAction === 'list') {
            const all = argv.includes('--all');
            const limitValue = parseOption(argv, '--limit');
            const startValue = parseOption(argv, '--start');
            if (argv.includes('--limit') && limitValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'page properties list --limit requires a value');
            }
            if (argv.includes('--start') && startValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'page properties list --start requires a value');
            }
            const limit = parseIntegerOption(limitValue);
            const start = parseIntegerOption(startValue);
            if (all && start !== undefined) {
                throw new CliError('VALIDATION_ERROR', 'page properties list --all cannot be used with --start');
            }
            if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
                throw new CliError('VALIDATION_ERROR', 'page properties list --limit must be a positive integer');
            }
            if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
                throw new CliError('VALIDATION_ERROR', 'page properties list --start must be a non-negative integer');
            }
            const resolvedLimit = limit ?? 25;
            if (all) {
                return properties.listAll({ id, batchSize: resolvedLimit });
            }
            return properties.listPage({ id, start: start ?? 0, limit: resolvedLimit });
        }
        if (propertyAction === 'get') {
            if (!key)
                throw new CliError('VALIDATION_ERROR', 'page properties get requires --key');
            return properties.get({ id, key });
        }
        if (propertyAction === 'set') {
            if (!key || rawValue === undefined)
                throw new CliError('VALIDATION_ERROR', 'page properties set requires --key and --value');
            return properties.set({ id, key, value: parseStructuredValue(rawValue) });
        }
        if (propertyAction === 'delete') {
            if (!key)
                throw new CliError('VALIDATION_ERROR', 'page properties delete requires --key');
            return properties.delete({ id, key });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported page properties action: ${propertyAction}`);
    }
    if (action === 'history') {
        const id = parseOption(argv, '--id');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'page history requires --id');
        }
        return service.history({ id });
    }
    if (action === 'versions') {
        const versionAction = argv[1];
        const id = parseOption(argv, '--id');
        if (!versionAction)
            throw new CliError('VALIDATION_ERROR', 'page versions requires an action');
        if (!id)
            throw new CliError('VALIDATION_ERROR', 'page versions requires --id');
        if (versionAction === 'list') {
            const all = argv.includes('--all');
            const limitValue = parseOption(argv, '--limit');
            const startValue = parseOption(argv, '--start');
            if (argv.includes('--limit') && limitValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'page versions list --limit requires a value');
            }
            if (argv.includes('--start') && startValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'page versions list --start requires a value');
            }
            const limit = parseIntegerOption(limitValue);
            const start = parseIntegerOption(startValue);
            if (all && start !== undefined) {
                throw new CliError('VALIDATION_ERROR', 'page versions list --all cannot be used with --start');
            }
            if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
                throw new CliError('VALIDATION_ERROR', 'page versions list --limit must be a positive integer');
            }
            if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
                throw new CliError('VALIDATION_ERROR', 'page versions list --start must be a non-negative integer');
            }
            const resolvedLimit = limit ?? 25;
            if (all) {
                return service.versionsAll({ id, batchSize: resolvedLimit });
            }
            return service.versionsPage({ id, start: start ?? 0, limit: resolvedLimit });
        }
        if (versionAction === 'get') {
            const versionValue = parseOption(argv, '--version');
            const version = parseIntegerOption(versionValue);
            if (argv.includes('--version') && versionValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'page versions get --version requires a value');
            }
            if (version === undefined) {
                throw new CliError('VALIDATION_ERROR', 'page versions get requires --version');
            }
            if (!Number.isInteger(version) || version <= 0) {
                throw new CliError('VALIDATION_ERROR', 'page versions get --version must be a positive integer');
            }
            return service.version({ id, version });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported page versions action: ${versionAction}`);
    }
    if (action === 'restrictions') {
        const restrictionAction = argv[1];
        if (!restrictionAction)
            throw new CliError('VALIDATION_ERROR', 'page restrictions requires an action');
        if (restrictionAction !== 'list' &&
            restrictionAction !== 'get' &&
            restrictionAction !== 'set' &&
            restrictionAction !== 'add-user' &&
            restrictionAction !== 'remove-user' &&
            restrictionAction !== 'add-group' &&
            restrictionAction !== 'remove-group') {
            throw new CliError('VALIDATION_ERROR', `unsupported page restrictions action: ${restrictionAction}`);
        }
        const id = parseOption(argv, '--id');
        if (!id)
            throw new CliError('VALIDATION_ERROR', 'page restrictions requires --id');
        if (restrictionAction === 'list') {
            return service.restrictionsList({ id });
        }
        if (restrictionAction === 'get') {
            const operation = parseRestrictionOperation(parseOption(argv, '--operation'), 'page restrictions get');
            return service.restrictionsGet({ id, operation });
        }
        if (restrictionAction === 'set') {
            const operation = parseRestrictionOperation(parseOption(argv, '--operation'), 'page restrictions set');
            const payload = normalizeRestrictionSetPayload(argv, 'page restrictions set');
            return service.restrictionsSet({
                id,
                operation,
                users: payload.users,
                groups: payload.groups,
            });
        }
        if (restrictionAction === 'add-user') {
            const operation = parseRestrictionOperation(parseOption(argv, '--operation'), 'page restrictions add-user');
            const user = parseSingleUserSelector(argv, 'page restrictions add-user');
            return service.restrictionsAddUser({ id, operation, user });
        }
        if (restrictionAction === 'remove-user') {
            const operation = parseRestrictionOperation(parseOption(argv, '--operation'), 'page restrictions remove-user');
            const user = parseSingleUserSelector(argv, 'page restrictions remove-user');
            return service.restrictionsRemoveUser({ id, operation, user });
        }
        if (restrictionAction === 'add-group') {
            const operation = parseRestrictionOperation(parseOption(argv, '--operation'), 'page restrictions add-group');
            const group = parseSingleGroupSelector(argv, 'page restrictions add-group');
            return service.restrictionsAddGroup({ id, operation, group });
        }
        if (restrictionAction === 'remove-group') {
            const operation = parseRestrictionOperation(parseOption(argv, '--operation'), 'page restrictions remove-group');
            const group = parseSingleGroupSelector(argv, 'page restrictions remove-group');
            return service.restrictionsRemoveGroup({ id, operation, group });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported page restrictions action: ${restrictionAction}`);
    }
    if (action === 'watch') {
        const watchAction = ensureWatchSubAction(argv[1], 'page watch');
        const id = parseOption(argv, '--id');
        if (!id) {
            throw new CliError('VALIDATION_ERROR', 'page watch requires --id');
        }
        if (watchAction === 'status') {
            return service.watchStatus({ id });
        }
        if (watchAction === 'add') {
            return service.watchAdd({ id });
        }
        return service.watchRemove({ id });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported page action: ${action}`);
}
