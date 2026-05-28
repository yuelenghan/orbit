import { parseOption, parseIntegerOption, parseCsvOption, parseStructuredValue } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createSpaceCategoryService } from '../services/space-category-service.js';
import { createSpaceLabelService } from '../services/space-label-service.js';
import { createSpaceLifecycleService } from '../services/space-lifecycle-service.js';
import { createSpacePermissionService } from '../services/space-permission-service.js';
import { createSpacePropertyService } from '../services/space-property-service.js';
import { createSpaceService } from '../services/space-service.js';
import { createSpaceThemeService } from '../services/space-theme-service.js';
import { createSpaceWatchService } from '../services/space-watch-service.js';
const VALID_SPACE_TYPES = new Set(['global', 'personal']);
const VALID_SPACE_STATUSES = new Set(['current', 'archived']);
const VALID_CONTENT_TYPES = new Set(['page', 'blogpost']);
const VALID_DESCRIPTION_REPRESENTATIONS = new Set(['plain', 'view', 'storage']);
const VALID_PERMISSION_SUBJECT_TYPES = new Set(['user', 'group']);
function parseBooleanOption(value) {
    if (value === undefined)
        return undefined;
    if (value === 'true')
        return true;
    if (value === 'false')
        return false;
    return null;
}
function parseJsonObjectOption(raw, context) {
    let parsed;
    try {
        parsed = JSON.parse(raw);
    }
    catch {
        throw new CliError('VALIDATION_ERROR', `${context} must be valid JSON object`);
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new CliError('VALIDATION_ERROR', `${context} must be valid JSON object`);
    }
    return parsed;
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
        start: start ?? 0,
        limit: limit ?? 25,
    };
}
function requireSpaceKey(argv, context) {
    const keyValue = parseOption(argv, '--key');
    if (argv.includes('--key') && keyValue === undefined) {
        throw new CliError('VALIDATION_ERROR', `${context} --key requires a value`);
    }
    if (!keyValue) {
        throw new CliError('VALIDATION_ERROR', `${context} requires --key`);
    }
    return keyValue;
}
export async function runSpaceCommand(argv, client) {
    const [action, subAction] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'space command requires an action');
    }
    const spaceService = createSpaceService(client);
    const lifecycleService = createSpaceLifecycleService(client);
    if (action === 'list') {
        const { all, start, limit } = parsePagination(argv, 'space list');
        const typeValue = parseOption(argv, '--type');
        const statusValue = parseOption(argv, '--status');
        const labelValue = parseOption(argv, '--label');
        const favouriteValue = parseOption(argv, '--favourite');
        const expand = parseCsvOption(argv, '--expand');
        if (argv.includes('--type') && typeValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'space list --type requires a value');
        }
        if (typeValue && !VALID_SPACE_TYPES.has(typeValue)) {
            throw new CliError('VALIDATION_ERROR', 'space list --type must be one of: global, personal');
        }
        if (argv.includes('--status') && statusValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'space list --status requires a value');
        }
        if (statusValue && !VALID_SPACE_STATUSES.has(statusValue)) {
            throw new CliError('VALIDATION_ERROR', 'space list --status must be one of: current, archived');
        }
        if (argv.includes('--label') && labelValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'space list --label requires a value');
        }
        if (argv.includes('--favourite') && favouriteValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'space list --favourite requires a value');
        }
        const favourite = parseBooleanOption(favouriteValue);
        if (favourite === null) {
            throw new CliError('VALIDATION_ERROR', 'space list --favourite must be one of: true, false');
        }
        if (all) {
            return spaceService.listAll({
                batchSize: limit,
                ...(typeValue ? { type: typeValue } : {}),
                ...(statusValue ? { status: statusValue } : {}),
                ...(labelValue ? { label: labelValue } : {}),
                ...(favourite !== undefined ? { favourite } : {}),
                ...(expand.length > 0 ? { expand } : {}),
            });
        }
        return spaceService.listPage({
            start,
            limit,
            ...(typeValue ? { type: typeValue } : {}),
            ...(statusValue ? { status: statusValue } : {}),
            ...(labelValue ? { label: labelValue } : {}),
            ...(favourite !== undefined ? { favourite } : {}),
            ...(expand.length > 0 ? { expand } : {}),
        });
    }
    if (action === 'get') {
        const key = requireSpaceKey(argv, 'space get');
        const expand = parseCsvOption(argv, '--expand');
        return spaceService.get({ key, ...(expand.length > 0 ? { expand } : {}) });
    }
    if (action === 'create' || action === 'update') {
        const key = requireSpaceKey(argv, `space ${action}`);
        const nameValue = parseOption(argv, '--name');
        const typeValue = parseOption(argv, '--type');
        const description = parseOption(argv, '--description');
        const descriptionRepresentation = parseOption(argv, '--description-format');
        if (argv.includes('--name') && nameValue === undefined) {
            throw new CliError('VALIDATION_ERROR', `space ${action} --name requires a value`);
        }
        if (!nameValue) {
            throw new CliError('VALIDATION_ERROR', `space ${action} requires --name`);
        }
        if (argv.includes('--type') && typeValue === undefined) {
            throw new CliError('VALIDATION_ERROR', `space ${action} --type requires a value`);
        }
        if (typeValue && !VALID_SPACE_TYPES.has(typeValue)) {
            throw new CliError('VALIDATION_ERROR', `space ${action} --type must be one of: global, personal`);
        }
        if (argv.includes('--description') && description === undefined) {
            throw new CliError('VALIDATION_ERROR', `space ${action} --description requires a value`);
        }
        if (argv.includes('--description-format') && descriptionRepresentation === undefined) {
            throw new CliError('VALIDATION_ERROR', `space ${action} --description-format requires a value`);
        }
        if (descriptionRepresentation && !VALID_DESCRIPTION_REPRESENTATIONS.has(descriptionRepresentation)) {
            throw new CliError('VALIDATION_ERROR', `space ${action} --description-format must be one of: plain, view, storage`);
        }
        if (action === 'create') {
            return lifecycleService.create({
                key,
                name: nameValue,
                ...(typeValue ? { type: typeValue } : {}),
                ...(description !== undefined ? { description } : {}),
                ...(descriptionRepresentation ? { descriptionRepresentation: descriptionRepresentation } : {}),
            });
        }
        return lifecycleService.update({
            key,
            name: nameValue,
            ...(typeValue ? { type: typeValue } : {}),
            ...(description !== undefined ? { description } : {}),
            ...(descriptionRepresentation ? { descriptionRepresentation: descriptionRepresentation } : {}),
        });
    }
    if (action === 'delete') {
        const key = requireSpaceKey(argv, 'space delete');
        return lifecycleService.delete({ key });
    }
    if (action === 'archive') {
        const key = requireSpaceKey(argv, 'space archive');
        return lifecycleService.archive({ key });
    }
    if (action === 'status') {
        const key = requireSpaceKey(argv, 'space status');
        return lifecycleService.status({ key });
    }
    if (action === 'content') {
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'space content requires an action');
        }
        if (subAction !== 'list') {
            throw new CliError('VALIDATION_ERROR', `unsupported space content action: ${subAction}`);
        }
        const key = requireSpaceKey(argv, 'space content list');
        const typeValue = parseOption(argv, '--type');
        const { all, start, limit } = parsePagination(argv, 'space content list');
        if (argv.includes('--type') && typeValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'space content list --type requires a value');
        }
        if (typeValue && !VALID_CONTENT_TYPES.has(typeValue)) {
            throw new CliError('VALIDATION_ERROR', 'space content list --type must be one of: page, blogpost');
        }
        if (all) {
            return spaceService.listContentAll({ key, ...(typeValue ? { type: typeValue } : {}), batchSize: limit });
        }
        return spaceService.listContentPage({
            key,
            ...(typeValue ? { type: typeValue } : {}),
            start,
            limit,
        });
    }
    if (action === 'labels') {
        const labelService = createSpaceLabelService(client);
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'space labels requires an action');
        }
        if (subAction !== 'list') {
            throw new CliError('VALIDATION_ERROR', `unsupported space labels action: ${subAction}`);
        }
        const key = requireSpaceKey(argv, 'space labels list');
        const { all, start, limit } = parsePagination(argv, 'space labels list');
        if (all) {
            return labelService.listAll({ key, batchSize: limit });
        }
        return labelService.listPage({ key, start, limit });
    }
    if (action === 'properties') {
        const propertyService = createSpacePropertyService(client);
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'space properties requires an action');
        }
        const key = requireSpaceKey(argv, 'space properties');
        const propertyKeyValue = parseOption(argv, '--property-key');
        if (subAction === 'list') {
            const { all, start, limit } = parsePagination(argv, 'space properties list');
            if (all) {
                return propertyService.listAll({ key, batchSize: limit });
            }
            return propertyService.listPage({ key, start, limit });
        }
        if (argv.includes('--property-key') && propertyKeyValue === undefined) {
            throw new CliError('VALIDATION_ERROR', `space properties ${subAction} --property-key requires a value`);
        }
        if (subAction === 'get') {
            if (!propertyKeyValue) {
                throw new CliError('VALIDATION_ERROR', 'space properties get requires --property-key');
            }
            return propertyService.get({ key, propertyKey: propertyKeyValue });
        }
        if (subAction === 'set') {
            const rawValue = parseOption(argv, '--value');
            if (argv.includes('--value') && rawValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'space properties set --value requires a value');
            }
            if (!propertyKeyValue || rawValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'space properties set requires --property-key and --value');
            }
            return propertyService.set({ key, propertyKey: propertyKeyValue, value: parseStructuredValue(rawValue) });
        }
        if (subAction === 'delete') {
            if (!propertyKeyValue) {
                throw new CliError('VALIDATION_ERROR', 'space properties delete requires --property-key');
            }
            return propertyService.delete({ key, propertyKey: propertyKeyValue });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported space properties action: ${subAction}`);
    }
    if (action === 'categories') {
        const categoryService = createSpaceCategoryService(client);
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'space categories requires an action');
        }
        const key = requireSpaceKey(argv, 'space categories');
        if (subAction === 'list') {
            const { all, start, limit } = parsePagination(argv, 'space categories list');
            if (all) {
                return categoryService.listAll({ key, batchSize: limit });
            }
            return categoryService.listPage({ key, start, limit });
        }
        const nameValue = parseOption(argv, '--name');
        if (argv.includes('--name') && nameValue === undefined) {
            throw new CliError('VALIDATION_ERROR', `space categories ${subAction} --name requires a value`);
        }
        if (subAction === 'add') {
            if (!nameValue) {
                throw new CliError('VALIDATION_ERROR', 'space categories add requires --name');
            }
            return categoryService.add({ key, name: nameValue });
        }
        if (subAction === 'remove') {
            if (!nameValue) {
                throw new CliError('VALIDATION_ERROR', 'space categories remove requires --name');
            }
            return categoryService.remove({ key, name: nameValue });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported space categories action: ${subAction}`);
    }
    if (action === 'permissions') {
        const permissionService = createSpacePermissionService(client);
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'space permissions requires an action');
        }
        if (subAction === 'list') {
            const key = requireSpaceKey(argv, 'space permissions list');
            const { all, start, limit } = parsePagination(argv, 'space permissions list');
            const operationKeyValue = parseOption(argv, '--operation-key');
            const targetTypeValue = parseOption(argv, '--target-type');
            const subjectTypeValue = parseOption(argv, '--subject-type');
            const subjectValue = parseOption(argv, '--subject-value');
            if (argv.includes('--operation-key') && operationKeyValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'space permissions list --operation-key requires a value');
            }
            if (argv.includes('--target-type') && targetTypeValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'space permissions list --target-type requires a value');
            }
            if (argv.includes('--subject-type') && subjectTypeValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'space permissions list --subject-type requires a value');
            }
            if (subjectTypeValue && !VALID_PERMISSION_SUBJECT_TYPES.has(subjectTypeValue)) {
                throw new CliError('VALIDATION_ERROR', 'space permissions list --subject-type must be one of: user, group');
            }
            if (argv.includes('--subject-value') && subjectValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'space permissions list --subject-value requires a value');
            }
            if (subjectValue && !subjectTypeValue) {
                throw new CliError('VALIDATION_ERROR', 'space permissions list --subject-value requires --subject-type');
            }
            if (all) {
                return permissionService.listAll({
                    key,
                    batchSize: limit,
                    ...(operationKeyValue ? { operationKey: operationKeyValue } : {}),
                    ...(targetTypeValue ? { targetType: targetTypeValue } : {}),
                    ...(subjectTypeValue ? { subjectType: subjectTypeValue } : {}),
                    ...(subjectValue ? { subjectValue } : {}),
                });
            }
            return permissionService.listPage({
                key,
                start,
                limit,
                ...(operationKeyValue ? { operationKey: operationKeyValue } : {}),
                ...(targetTypeValue ? { targetType: targetTypeValue } : {}),
                ...(subjectTypeValue ? { subjectType: subjectTypeValue } : {}),
                ...(subjectValue ? { subjectValue } : {}),
            });
        }
        if (subAction === 'add') {
            const key = parseOption(argv, '--key');
            const operation = parseOption(argv, '--operation');
            const target = parseOption(argv, '--target');
            const username = parseOption(argv, '--username');
            const groupName = parseOption(argv, '--group-name');
            if (!key)
                throw new CliError('VALIDATION_ERROR', 'space permissions add requires --key');
            if (!operation)
                throw new CliError('VALIDATION_ERROR', 'space permissions add requires --operation');
            if (!target)
                throw new CliError('VALIDATION_ERROR', 'space permissions add requires --target');
            if (!username && !groupName)
                throw new CliError('VALIDATION_ERROR', 'space permissions add requires --username or --group-name');
            if (username && groupName)
                throw new CliError('VALIDATION_ERROR', 'space permissions add accepts only one of: --username, --group-name');
            return permissionService.add({ key, operation, targetType: target, username, groupName });
        }
        if (subAction === 'remove') {
            const key = parseOption(argv, '--key');
            const permissionIdValue = parseOption(argv, '--permission-id');
            if (!key)
                throw new CliError('VALIDATION_ERROR', 'space permissions remove requires --key');
            if (!permissionIdValue)
                throw new CliError('VALIDATION_ERROR', 'space permissions remove requires --permission-id');
            const permissionId = Number(permissionIdValue);
            if (!Number.isInteger(permissionId) || permissionId <= 0) {
                throw new CliError('VALIDATION_ERROR', 'space permissions remove --permission-id must be a positive integer');
            }
            return permissionService.remove({ key, permissionId });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported space permissions action: ${subAction}`);
    }
    if (action === 'theme') {
        const themeService = createSpaceThemeService(client);
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'space theme requires an action');
        }
        if (subAction !== 'get') {
            throw new CliError('VALIDATION_ERROR', `unsupported space theme action: ${subAction}`);
        }
        const key = requireSpaceKey(argv, 'space theme get');
        return themeService.getTheme({ key });
    }
    if (action === 'color-scheme') {
        const themeService = createSpaceThemeService(client);
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'space color-scheme requires an action');
        }
        const key = requireSpaceKey(argv, `space color-scheme ${subAction}`);
        if (subAction === 'get') {
            return themeService.getColorScheme({ key });
        }
        if (subAction === 'set') {
            const lightValue = parseOption(argv, '--light');
            const darkValue = parseOption(argv, '--dark');
            if (argv.includes('--light') && lightValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'space color-scheme set --light requires a value');
            }
            if (argv.includes('--dark') && darkValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'space color-scheme set --dark requires a value');
            }
            if (!lightValue || !darkValue) {
                throw new CliError('VALIDATION_ERROR', 'space color-scheme set requires --light and --dark');
            }
            return themeService.setColorScheme({
                key,
                light: parseJsonObjectOption(lightValue, 'space color-scheme set --light'),
                dark: parseJsonObjectOption(darkValue, 'space color-scheme set --dark'),
            });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported space color-scheme action: ${subAction}`);
    }
    if (action === 'watch') {
        const watchService = createSpaceWatchService(client);
        if (!subAction) {
            throw new CliError('VALIDATION_ERROR', 'space watch requires an action');
        }
        const key = requireSpaceKey(argv, `space watch ${subAction}`);
        if (subAction === 'get') {
            return watchService.get({ key });
        }
        if (subAction === 'add' || subAction === 'watch') {
            return watchService.watch({ key });
        }
        if (subAction === 'remove' || subAction === 'unwatch') {
            return watchService.unwatch({ key });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported space watch action: ${subAction}`);
    }
    throw new CliError('VALIDATION_ERROR', `unsupported space action: ${action}`);
}
