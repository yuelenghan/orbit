function asRecord(value) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return undefined;
    }
    return value;
}
function sanitizeWebhookUrl(value) {
    if (typeof value !== 'string' || value.trim().length === 0) {
        return undefined;
    }
    try {
        const parsed = new URL(value);
        parsed.username = '';
        parsed.password = '';
        parsed.search = '';
        parsed.hash = '';
        return parsed.toString();
    }
    catch {
        return undefined;
    }
}
function extractWebhookUrl(webhook) {
    const configuration = asRecord(webhook.configuration);
    const configurationUrl = sanitizeWebhookUrl(configuration?.url);
    if (configurationUrl) {
        return configurationUrl;
    }
    return sanitizeWebhookUrl(webhook.url);
}
function normalizeWebhook(webhook) {
    const events = Array.isArray(webhook.events)
        ? webhook.events.filter((event) => typeof event === 'string')
        : [];
    const active = typeof webhook.active === 'boolean'
        ? webhook.active
        : typeof webhook.enabled === 'boolean'
            ? webhook.enabled
            : undefined;
    return {
        id: webhook.id,
        name: webhook.name,
        scopeType: webhook.scopeType,
        active,
        events,
        url: extractWebhookUrl(webhook),
        createdDate: webhook.createdDate,
        updatedDate: webhook.updatedDate,
    };
}
function toWebhookCollectionPath(params) {
    const projectPath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}`;
    if (params.repoSlug) {
        return `${projectPath}/repos/${encodeURIComponent(params.repoSlug)}/webhooks`;
    }
    return `${projectPath}/webhooks`;
}
export function createWebhookService(client) {
    function toWebhookItemPath(params) {
        return `${toWebhookCollectionPath(params)}/${encodeURIComponent(params.webhookId)}`;
    }
    function toWebhookBody(params) {
        return {
            name: params.name,
            url: params.url,
            events: params.events,
            configuration: { url: params.url },
            ...(params.active !== undefined ? { active: params.active } : {}),
        };
    }
    return {
        async list(params) {
            const response = await client.get(toWebhookCollectionPath(params));
            return (response.values ?? []).map(normalizeWebhook);
        },
        async get(params) {
            const response = await client.get(toWebhookItemPath(params));
            return normalizeWebhook(response);
        },
        async create(params) {
            const response = await client.post(toWebhookCollectionPath(params), toWebhookBody(params));
            return normalizeWebhook(response);
        },
        async update(params) {
            const response = await client.put(toWebhookItemPath(params), toWebhookBody(params));
            return normalizeWebhook(response);
        },
        async delete(params) {
            await client.delete(toWebhookItemPath(params));
            return {
                deleted: true,
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                webhookId: params.webhookId,
            };
        },
        async test(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/webhooks/test`, {
                url: params.url,
                ...(params.secret !== undefined ? { secret: params.secret } : {}),
            });
        },
        async latestEvent(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/webhooks/${encodeURIComponent(params.webhookId)}/latest`);
        },
        async statistics(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/webhooks/${encodeURIComponent(params.webhookId)}/statistics`);
        },
        async summary(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/webhooks/${encodeURIComponent(params.webhookId)}/statistics/summary`);
        },
        async repoSearch(params) {
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/webhooks/search`;
            const query = new URLSearchParams();
            if (params.event)
                query.set('event', params.event);
            const queryString = query.toString();
            const response = await client.get(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
            return (response.values ?? []).map(normalizeWebhook);
        },
        async repoTest(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/webhooks/test`, {
                url: params.url,
                ...(params.secret !== undefined ? { secret: params.secret } : {}),
            });
        },
        async repoLatestEvent(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/webhooks/${encodeURIComponent(params.webhookId)}/latest`);
        },
        async repoStatistics(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/webhooks/${encodeURIComponent(params.webhookId)}/statistics`);
        },
        async repoSummary(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/webhooks/${encodeURIComponent(params.webhookId)}/statistics/summary`);
        },
    };
}
