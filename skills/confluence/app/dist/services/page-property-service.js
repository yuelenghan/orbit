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
function buildPagedPropertyPath(params) {
    return `/rest/api/content/${encodeURIComponent(params.id)}/property?start=${params.start}&limit=${params.limit}`;
}
export function createPagePropertyService(client) {
    return {
        async listPage(params) {
            const response = await client.get(buildPagedPropertyPath(params));
            const results = (response.results ?? []).map(mapProperty);
            const hasMore = Boolean(response._links?.next);
            const nextStart = parseNextStart(response._links?.next);
            return {
                results,
                count: results.length,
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
                const page = await this.listPage({ id: params.id, start, limit: params.batchSize });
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
        async list(params) {
            return this.listPage({ id: params.id, start: 0, limit: 25 });
        },
        async get(params) {
            const property = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}/property/${encodeURIComponent(params.key)}`);
            return mapProperty(property);
        },
        async set(params) {
            try {
                await this.get({ id: params.id, key: params.key });
                const updated = await client.put(`/rest/api/content/${encodeURIComponent(params.id)}/property/${encodeURIComponent(params.key)}`, { value: params.value });
                return { ...mapProperty(updated), updated: true };
            }
            catch (error) {
                if (!isNotFoundError(error)) {
                    throw error;
                }
                const created = await client.post(`/rest/api/content/${encodeURIComponent(params.id)}/property`, { key: params.key, value: params.value });
                return { ...mapProperty(created), updated: false };
            }
        },
        async delete(params) {
            await client.delete(`/rest/api/content/${encodeURIComponent(params.id)}/property/${encodeURIComponent(params.key)}`);
            return {
                id: params.id,
                key: params.key,
                deleted: true,
            };
        },
    };
}
