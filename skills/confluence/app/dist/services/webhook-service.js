import { parseNextStart } from '../lib/pagination.js';
function mapWebhook(item) {
    return {
        id: item.id,
        name: item.name,
        url: item.url,
        events: item.events ?? [],
        enabled: item.enabled,
        description: item.description,
        filters: item.filters,
        configuration: item.configuration,
        createdDate: item.createdDate,
        updatedDate: item.updatedDate,
    };
}
function normalizeListResponse(response) {
    if (Array.isArray(response)) {
        return {
            results: response,
            start: 0,
            limit: response.length,
            next: undefined,
        };
    }
    return {
        results: response.results ?? [],
        start: response.start,
        limit: response.limit,
        next: response._links?.next,
    };
}
export function createWebhookService(client) {
    return {
        async listPage(params) {
            const response = await client.get(`/rest/api/webhooks?start=${params.start}&limit=${params.limit}`);
            const normalized = normalizeListResponse(response);
            const results = normalized.results.map(mapWebhook);
            const hasMore = Boolean(normalized.next);
            const nextStart = parseNextStart(normalized.next);
            return {
                results,
                count: results.length,
                start: normalized.start ?? params.start,
                limit: normalized.limit ?? params.limit,
                hasMore,
                ...(hasMore && nextStart !== undefined ? { nextStart } : {}),
            };
        },
        async listAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.listPage({ start, limit: params.batchSize });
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
            const response = await client.get(`/rest/api/webhooks/${encodeURIComponent(params.id)}`);
            return mapWebhook(response);
        },
        async create(params) {
            const response = await client.post('/rest/api/webhooks', {
                name: params.name,
                url: params.url,
                events: params.events,
                ...(params.enabled !== undefined ? { enabled: params.enabled } : {}),
                ...(params.description ? { description: params.description } : {}),
                ...(params.filters ? { filters: params.filters } : {}),
                ...(params.configuration ? { configuration: params.configuration } : {}),
            });
            return mapWebhook(response);
        },
        async update(params) {
            const response = await client.put(`/rest/api/webhooks/${encodeURIComponent(params.id)}`, {
                ...(params.name ? { name: params.name } : {}),
                ...(params.url ? { url: params.url } : {}),
                ...(params.events ? { events: params.events } : {}),
                ...(params.enabled !== undefined ? { enabled: params.enabled } : {}),
                ...(params.description ? { description: params.description } : {}),
                ...(params.filters ? { filters: params.filters } : {}),
                ...(params.configuration ? { configuration: params.configuration } : {}),
            });
            return mapWebhook(response);
        },
        async delete(params) {
            await client.delete(`/rest/api/webhooks/${encodeURIComponent(params.id)}`);
            return {
                id: params.id,
                deleted: true,
            };
        },
    };
}
