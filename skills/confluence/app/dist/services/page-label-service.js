import { parseNextStart } from '../lib/pagination.js';
function mapLabel(label) {
    return {
        id: label.id,
        prefix: label.prefix,
        name: label.name,
    };
}
function buildPagedLabelPath(params) {
    const query = new URLSearchParams();
    if (params.prefix) {
        query.set('prefix', params.prefix);
    }
    query.set('start', String(params.start));
    query.set('limit', String(params.limit));
    return `/rest/api/content/${encodeURIComponent(params.id)}/label?${query.toString()}`;
}
export function createPageLabelService(client) {
    return {
        async listPage(params) {
            const response = await client.get(buildPagedLabelPath(params));
            const results = (response.results ?? []).map(mapLabel);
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
                const page = await this.listPage({ id: params.id, prefix: params.prefix, start, limit: params.batchSize });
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
            return this.listPage({ id: params.id, prefix: params.prefix, start: 0, limit: 25 });
        },
        async add(params) {
            const response = await client.post(`/rest/api/content/${encodeURIComponent(params.id)}/label`, [{ prefix: 'global', name: params.name }]);
            return {
                id: params.id,
                results: (response.results ?? []).map(mapLabel),
                count: (response.results ?? []).length,
            };
        },
        async remove(params) {
            await client.delete(`/rest/api/content/${encodeURIComponent(params.id)}/label/${encodeURIComponent(params.name)}`);
            return {
                id: params.id,
                name: params.name,
                removed: true,
            };
        },
    };
}
