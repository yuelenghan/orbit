import { parseNextStart } from '../lib/pagination.js';
function isNotFoundError(error) {
    return error instanceof Error && error.code === 'NOT_FOUND';
}
function mapProperty(property) {
    return {
        id: property.id,
        key: property.key,
        value: property.value,
        version: property.version?.number,
    };
}
function buildListPath(params) {
    return `/rest/api/space/${encodeURIComponent(params.key)}/property?start=${params.start}&limit=${params.limit}`;
}
function buildPropertyPath(params) {
    return `/rest/api/space/${encodeURIComponent(params.key)}/property/${encodeURIComponent(params.propertyKey)}`;
}
export function createSpacePropertyService(client) {
    return {
        async listPage(params) {
            const response = await client.get(buildListPath(params));
            const results = (response.results ?? []).map(mapProperty);
            const hasMore = Boolean(response._links?.next);
            const nextStart = parseNextStart(response._links?.next);
            return {
                results,
                count: response.count ?? results.length,
                start: response.start ?? params.start,
                limit: response.limit ?? params.limit,
                hasMore,
                ...(hasMore && nextStart !== undefined ? { nextStart } : {}),
            };
        },
        async listAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.listPage({ key: params.key, start, limit: params.batchSize });
                results.push(...page.results);
                if (!page.hasMore) {
                    break;
                }
                start = page.nextStart ?? page.start + page.limit;
            }
            return {
                results,
                count: results.length,
                fetchedAll: true,
            };
        },
        async get(params) {
            const property = await client.get(buildPropertyPath(params));
            return mapProperty(property);
        },
        async set(params) {
            try {
                const current = await this.get({ key: params.key, propertyKey: params.propertyKey });
                const updated = await client.put(buildPropertyPath(params), {
                    value: params.value,
                    ...(current.version !== undefined ? { version: { number: current.version + 1 } } : {}),
                });
                return {
                    ...mapProperty(updated),
                    updated: true,
                };
            }
            catch (error) {
                if (!isNotFoundError(error)) {
                    throw error;
                }
                const created = await client.post(`/rest/api/space/${encodeURIComponent(params.key)}/property`, {
                    key: params.propertyKey,
                    value: params.value,
                });
                return {
                    ...mapProperty(created),
                    updated: false,
                };
            }
        },
        async delete(params) {
            await client.delete(buildPropertyPath(params));
            return {
                key: params.key,
                propertyKey: params.propertyKey,
                deleted: true,
            };
        },
    };
}
