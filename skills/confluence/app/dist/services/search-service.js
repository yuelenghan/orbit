import { parseNextStart } from '../lib/pagination.js';
function mapSearchResult(item) {
    return {
        id: item.id,
        title: item.title,
        type: item.type,
        status: item.status,
        space: item.space,
        version: item.version?.number,
        url: item._links?.webui,
    };
}
function buildQuery(params) {
    const search = new URLSearchParams({
        cql: params.cql,
        expand: params.expand ?? 'space,version',
    });
    if (params.limit !== undefined)
        search.set('limit', String(params.limit));
    if (params.start !== undefined)
        search.set('start', String(params.start));
    return `/rest/api/content/search?${search.toString()}`;
}
function mapPagedSearchCollection(response, params) {
    const hasMore = Boolean(response._links?.next);
    const nextStart = parseNextStart(response._links?.next);
    return {
        results: (response.results ?? []).map(mapSearchResult),
        count: response.count ?? response.size ?? (response.results ?? []).length,
        start: response.start ?? params.start,
        limit: response.limit ?? params.limit,
        hasMore,
        ...(hasMore ? { nextStart } : {}),
    };
}
function buildGeneralQuery(params) {
    const search = new URLSearchParams({ cql: params.cql });
    if (params.limit !== undefined)
        search.set('limit', String(params.limit));
    if (params.start !== undefined)
        search.set('start', String(params.start));
    return `/rest/api/search?${search.toString()}`;
}
function mapGeneralSearchResult(item) {
    return {
        title: item.title,
        excerpt: item.excerpt,
        url: item.url,
        entityType: item.entityType,
        ...(item.content ? { content: mapSearchResult(item.content) } : {}),
        ...(item.space ? { space: item.space } : {}),
        ...(item.user ? { user: item.user } : {}),
    };
}
export function createSearchService(client) {
    return {
        async searchContentPage(params) {
            const typedCql = params.type ? `${params.cql} and type = ${params.type}` : params.cql;
            const response = await client.get(buildQuery({
                cql: typedCql,
                start: params.start,
                limit: params.limit,
                expand: 'space,version',
            }));
            return mapPagedSearchCollection(response, params);
        },
        async searchContentAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.searchContentPage({
                    cql: params.cql,
                    type: params.type,
                    start,
                    limit: params.batchSize,
                });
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
        async pagesPage(params) {
            return this.searchContentPage({ ...params, type: 'page' });
        },
        async pagesAll(params) {
            return this.searchContentAll({ ...params, type: 'page' });
        },
        async searchAllPage(params) {
            const response = await client.get(buildGeneralQuery({ cql: params.cql, start: params.start, limit: params.limit }));
            const results = (response.results ?? []).map(mapGeneralSearchResult);
            const hasMore = Boolean(response._links?.next);
            const nextStart = parseNextStart(response._links?.next);
            return {
                results,
                count: response.totalSize ?? response.size ?? results.length,
                start: response.start ?? params.start,
                limit: response.limit ?? params.limit,
                hasMore,
                ...(hasMore && nextStart !== undefined ? { nextStart } : {}),
            };
        },
        async searchAllAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.searchAllPage({ cql: params.cql, start, limit: params.batchSize });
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
