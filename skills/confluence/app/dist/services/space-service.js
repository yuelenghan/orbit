import { parseNextStart } from '../lib/pagination.js';
function mapSpace(space) {
    return {
        key: space.key,
        name: space.name,
        type: space.type,
        status: space.status,
        homepageId: space.homepage?.id,
    };
}
function mapSpaceContent(content) {
    return {
        id: content.id,
        title: content.title,
        type: content.type,
        status: content.status,
        space: content.space,
        version: content.version?.number,
        url: content._links?.webui,
    };
}
function buildSpaceListPath(params) {
    const query = new URLSearchParams({
        start: String(params.start),
        limit: String(params.limit),
    });
    if (params.type) {
        query.set('type', params.type);
    }
    if (params.status) {
        query.set('status', params.status);
    }
    if (params.label) {
        query.set('label', params.label);
    }
    if (params.favourite !== undefined) {
        query.set('favourite', String(params.favourite));
    }
    if (params.expand && params.expand.length > 0) {
        query.set('expand', params.expand.join(','));
    }
    return `/rest/api/space?${query.toString()}`;
}
function buildSpaceGetPath(params) {
    const query = new URLSearchParams();
    if (params.expand && params.expand.length > 0) {
        query.set('expand', params.expand.join(','));
    }
    const basePath = `/rest/api/space/${encodeURIComponent(params.key)}`;
    const queryString = query.toString();
    return queryString.length > 0 ? `${basePath}?${queryString}` : basePath;
}
function buildSpaceContentPath(params) {
    const query = new URLSearchParams({
        spaceKey: params.key,
        start: String(params.start),
        limit: String(params.limit),
        depth: 'all',
    });
    if (params.type) {
        query.set('type', params.type);
    }
    return `/rest/api/content?${query.toString()}`;
}
export function createSpaceService(client) {
    return {
        async list() {
            const response = await client.get('/rest/api/space');
            return (response.results ?? []).map(mapSpace);
        },
        async listPage(params) {
            const response = await client.get(buildSpaceListPath(params));
            const hasMore = Boolean(response._links?.next);
            const nextStart = parseNextStart(response._links?.next);
            return {
                results: (response.results ?? []).map(mapSpace),
                count: response.count ?? (response.results ?? []).length,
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
                const page = await this.listPage({
                    start,
                    limit: params.batchSize,
                    type: params.type,
                    status: params.status,
                    label: params.label,
                    favourite: params.favourite,
                    expand: params.expand,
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
        async get(params) {
            const space = await client.get(buildSpaceGetPath(params));
            return mapSpace(space);
        },
        async listContentPage(params) {
            const response = await client.get(buildSpaceContentPath(params));
            const hasMore = Boolean(response._links?.next);
            const nextStart = parseNextStart(response._links?.next);
            return {
                results: (response.results ?? []).map(mapSpaceContent),
                count: response.count ?? (response.results ?? []).length,
                start: response.start ?? params.start,
                limit: response.limit ?? params.limit,
                hasMore,
                ...(hasMore && nextStart !== undefined ? { nextStart } : {}),
            };
        },
        async listContentAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.listContentPage({ key: params.key, type: params.type, start, limit: params.batchSize });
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
