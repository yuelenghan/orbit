import { parseNextStart } from '../lib/pagination.js';
function mapLabel(label) {
    return {
        id: label.id,
        prefix: label.prefix,
        name: label.name,
        label: label.label,
    };
}
function buildPath(params) {
    return `/rest/api/space/${encodeURIComponent(params.key)}/labels?start=${params.start}&limit=${params.limit}`;
}
export function createSpaceLabelService(client) {
    return {
        async listPage(params) {
            const response = await client.get(buildPath(params));
            const results = (response.results ?? []).map(mapLabel);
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
    };
}
