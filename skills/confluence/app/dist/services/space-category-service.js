import { CliError } from '../lib/errors.js';
function mapCategory(category) {
    return {
        id: category.id,
        prefix: category.prefix,
        name: category.name,
        label: category.label,
    };
}
function buildListPath(key) {
    return `/rest/api/space/${encodeURIComponent(key)}?expand=${encodeURIComponent('metadata.labels')}`;
}
function buildRemovePath(params) {
    return `/rest/api/space/${encodeURIComponent(params.key)}/category/${encodeURIComponent(params.name)}`;
}
function isCategoryRecord(record) {
    return record.prefix === 'my';
}
function mapExpandedCategories(space) {
    return (space.metadata?.labels?.results ?? []).filter(isCategoryRecord).map(mapCategory);
}
function unsupportedCategoryMutation(action, key) {
    return new CliError('REQUEST_FAILED', `space categories ${action} is not supported by Confluence space ${key} on this instance`);
}
function isUnsupportedRemoveError(error) {
    return (error instanceof CliError &&
        (error.code === 'NOT_FOUND' || (error.code === 'REQUEST_FAILED' && error.message.includes('status 405'))));
}
export function createSpaceCategoryService(client) {
    return {
        async listPage(params) {
            const space = await client.get(buildListPath(params.key));
            const allResults = mapExpandedCategories(space);
            const results = allResults.slice(params.start, params.start + params.limit);
            const hasMore = allResults.length > params.start + params.limit;
            const nextStart = hasMore ? params.start + results.length : undefined;
            return {
                results,
                count: results.length,
                start: params.start,
                limit: params.limit,
                hasMore,
                ...(nextStart !== undefined ? { nextStart } : {}),
            };
        },
        async listAll(params) {
            const space = await client.get(buildListPath(params.key));
            const results = mapExpandedCategories(space);
            return {
                results,
                count: results.length,
                fetchedAll: true,
            };
        },
        async add(params) {
            throw unsupportedCategoryMutation('add', params.key);
        },
        async remove(params) {
            try {
                await client.delete(buildRemovePath(params));
            }
            catch (error) {
                if (isUnsupportedRemoveError(error)) {
                    throw unsupportedCategoryMutation('remove', params.key);
                }
                throw error;
            }
            return {
                key: params.key,
                name: params.name,
                removed: true,
            };
        },
    };
}
