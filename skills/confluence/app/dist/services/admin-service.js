import { CliError } from '../lib/errors.js';
import { parseNextStart } from '../lib/pagination.js';
function mapAccessMode(response) {
    const enabled = response.enabled ?? response.readOnly ?? response.isReadOnlyAccessModeEnabled;
    return {
        enabled,
        mode: response.mode ?? (enabled === true ? 'read-only' : enabled === false ? 'read-write' : undefined),
        status: response.status,
        message: response.message,
    };
}
function mapLongtask(task) {
    return {
        id: task.id,
        name: task.name,
        status: task.status,
        successful: task.successful,
        finished: task.finished,
        elapsedTime: task.elapsedTime,
        percentageComplete: task.percentageComplete,
        messages: task.messages ?? [],
    };
}
function isLongtaskTerminal(task) {
    if (task.finished === true) {
        return true;
    }
    if (task.status) {
        const normalized = task.status.toLowerCase();
        return normalized === 'finished' || normalized === 'successful' || normalized === 'failed' || normalized === 'error' || normalized === 'cancelled';
    }
    return false;
}
function mapAuditRecord(item) {
    return {
        id: item.id,
        summary: item.summary,
        category: item.category,
        createdAt: item.creationDate ?? item.createdDate,
        author: item.author,
        remoteAddress: item.remoteAddress,
        changedValues: item.changedValues ?? [],
    };
}
function buildLongtaskPath(params) {
    return `/rest/api/longtask?start=${params.start}&limit=${params.limit}`;
}
function buildAuditPath(params) {
    const query = new URLSearchParams({
        start: String(params.start),
        limit: String(params.limit),
    });
    if (params.text) {
        query.set('searchString', params.text);
    }
    if (params.author) {
        query.set('user', params.author);
    }
    if (params.from) {
        query.set('startDate', params.from);
    }
    if (params.to) {
        query.set('endDate', params.to);
    }
    if (params.categories && params.categories.length > 0) {
        query.set('category', params.categories.join(','));
    }
    return `/rest/api/audit?${query.toString()}`;
}
function normalizeAuditResponse(response) {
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
export function createAdminService(client) {
    return {
        async accessModeGet() {
            const response = await client.get('/rest/api/accessmode');
            return mapAccessMode(response);
        },
        async longtaskListPage(params) {
            const response = await client.get(buildLongtaskPath(params));
            const results = (response.results ?? []).map(mapLongtask);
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
        async longtaskListAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.longtaskListPage({ start, limit: params.batchSize });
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
        async longtaskGet(params) {
            const response = await client.get(`/rest/api/longtask/${encodeURIComponent(params.id)}`);
            return mapLongtask(response);
        },
        async longtaskWait(params) {
            const startedAt = Date.now();
            let attempts = 0;
            while (true) {
                attempts += 1;
                const task = await this.longtaskGet({ id: params.id });
                if (isLongtaskTerminal(task)) {
                    return {
                        ...task,
                        completed: true,
                        attempts,
                        waitedMs: Date.now() - startedAt,
                    };
                }
                const elapsed = Date.now() - startedAt;
                if (elapsed >= params.timeoutMs) {
                    throw new CliError('REQUEST_FAILED', `admin longtask wait timed out after ${params.timeoutMs}ms for task ${params.id}`);
                }
                await new Promise((resolve) => setTimeout(resolve, params.intervalMs));
            }
        },
        async auditSearchPage(params) {
            const response = await client.get(buildAuditPath(params));
            const normalized = normalizeAuditResponse(response);
            const results = normalized.results.map(mapAuditRecord);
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
        async auditSearchAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.auditSearchPage({
                    start,
                    limit: params.batchSize,
                    text: params.text,
                    author: params.author,
                    from: params.from,
                    to: params.to,
                    categories: params.categories,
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
    };
}
