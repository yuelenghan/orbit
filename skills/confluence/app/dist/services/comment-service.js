import { parseNextStart } from '../lib/pagination.js';
function mapComment(item) {
    return {
        id: item.id,
        type: item.type,
        status: item.status,
        title: item.title,
        body: {
            storage: {
                value: item.body?.storage?.value,
                representation: item.body?.storage?.representation,
            },
        },
        version: item.version?.number,
        url: item._links?.webui,
        created: item.created ?? item.history?.createdDate,
        author: item.author ?? item.history?.createdBy ?? item.version?.by,
        parent: item.ancestors?.length ? item.ancestors[item.ancestors.length - 1] : undefined,
        container: item.container,
    };
}
function buildListQuery(params) {
    const searchParams = new URLSearchParams({
        expand: 'body.storage,version,history',
        start: String(params.start),
        limit: String(params.limit),
    });
    if (params.depth) {
        searchParams.set('depth', params.depth);
    }
    return searchParams.toString();
}
function mapPagedCommentCollection(response, params) {
    const results = (response.results ?? []).map(mapComment);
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
}
export function createCommentService(client) {
    return {
        async listPage(params) {
            const response = await client.get(`/rest/api/content/${encodeURIComponent(params.pageId)}/child/comment?${buildListQuery(params)}`);
            return mapPagedCommentCollection(response, params);
        },
        async listAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.listPage({ pageId: params.pageId, start, limit: params.batchSize, depth: params.depth });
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
            const comment = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}?expand=${encodeURIComponent('body.storage,version,history,ancestors,container')}`);
            return mapComment(comment);
        },
        async create(params) {
            const comment = await client.post('/rest/api/content', {
                type: 'comment',
                container: {
                    id: params.pageId,
                    type: 'page',
                },
                body: {
                    storage: {
                        value: params.body,
                        representation: 'storage',
                    },
                },
            });
            return mapComment(comment);
        },
        async reply(params) {
            const comment = await client.post('/rest/api/content', {
                type: 'comment',
                container: {
                    id: params.parentId,
                    type: 'comment',
                },
                body: {
                    storage: {
                        value: params.body,
                        representation: 'storage',
                    },
                },
            });
            return mapComment(comment);
        },
        async update(params) {
            const current = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}?expand=version`);
            const comment = await client.put(`/rest/api/content/${encodeURIComponent(params.id)}`, {
                id: params.id,
                type: 'comment',
                title: current.title ?? 'Re: comment',
                body: {
                    storage: {
                        value: params.body,
                        representation: 'storage',
                    },
                },
                version: {
                    number: params.version,
                },
            });
            return mapComment(comment);
        },
        async descendantsPage(params) {
            const response = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}/child/comment?expand=${encodeURIComponent('body.storage,version,history')}&start=${params.start}&limit=${params.limit}`);
            return mapPagedCommentCollection(response, params);
        },
        async descendantsAll(params) {
            const results = [];
            const pendingParentIds = [params.id];
            while (pendingParentIds.length > 0) {
                const parentId = pendingParentIds.shift();
                if (!parentId) {
                    continue;
                }
                let start = 0;
                while (true) {
                    const page = await this.descendantsPage({ id: parentId, start, limit: params.batchSize });
                    results.push(...page.results);
                    for (const comment of page.results) {
                        if (comment.id) {
                            pendingParentIds.push(comment.id);
                        }
                    }
                    if (!page.hasMore) {
                        break;
                    }
                    start = page.nextStart ?? page.start + page.limit;
                }
            }
            return {
                results,
                count: results.length,
                fetchedAll: true,
            };
        },
        async delete(params) {
            await client.delete(`/rest/api/content/${encodeURIComponent(params.id)}`);
            return { id: params.id, deleted: true };
        },
    };
}
