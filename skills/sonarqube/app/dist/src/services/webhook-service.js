import { CliError } from '../lib/errors.js';
import { compactRecord } from '../lib/object.js';
import { resolveOptionalProjectKey } from './project-service.js';
function normalizeWebhookRef(ref) {
    return ref.trim();
}
function normalizeWebhookName(name) {
    return name?.trim().toLowerCase();
}
async function listWebhookRecords(client, project) {
    return client.get('/api/webhooks/list', compactRecord({
        project: await resolveOptionalProjectKey(client, project),
    }));
}
async function resolveWebhookId(client, input) {
    const normalizedRef = normalizeWebhookRef(input.webhook);
    if (!normalizedRef) {
        throw new CliError('VALIDATION_ERROR', 'webhook reference cannot be empty');
    }
    const response = await listWebhookRecords(client, input.project);
    const webhooks = response.webhooks ?? [];
    const exactId = webhooks.find((webhook) => webhook.key === normalizedRef);
    if (exactId?.key) {
        return exactId.key;
    }
    const exactNameMatches = webhooks.filter((webhook) => normalizeWebhookName(webhook.name) === normalizedRef.toLowerCase());
    if (exactNameMatches.length === 1 && exactNameMatches[0]?.key) {
        return exactNameMatches[0].key;
    }
    if (exactNameMatches.length > 1) {
        throw new CliError('VALIDATION_ERROR', `webhook name '${normalizedRef}' is ambiguous; matched ids: ${exactNameMatches.map((webhook) => webhook.key).filter(Boolean).join(', ')}`);
    }
    return normalizedRef;
}
export function createWebhookService(client) {
    return {
        async listWebhooks(input) {
            return listWebhookRecords(client, input.project);
        },
        async createWebhook(input) {
            await client.post('/api/webhooks/create', undefined, compactRecord({
                project: await resolveOptionalProjectKey(client, input.project),
                name: input.name,
                url: input.url,
                secret: input.secret,
            }));
            return {
                action: 'create',
                name: input.name,
            };
        },
        async updateWebhook(input) {
            const webhook = await resolveWebhookId(client, input);
            await client.post('/api/webhooks/update', undefined, compactRecord({
                webhook,
                name: input.name,
                url: input.url,
                secret: input.secret,
            }));
            return {
                action: 'update',
                webhook,
            };
        },
        async deleteWebhook(input) {
            const webhook = await resolveWebhookId(client, input);
            await client.post('/api/webhooks/delete', undefined, {
                webhook,
            });
            return {
                action: 'delete',
                webhook,
            };
        },
        async listDeliveries(input) {
            const resolvedWebhook = input.webhook
                ? await resolveWebhookId(client, { project: input.project, webhook: input.webhook })
                : undefined;
            return client.get('/api/webhooks/deliveries', compactRecord({
                componentKey: await resolveOptionalProjectKey(client, input.project),
                ceTaskId: input.ceTaskId,
                webhook: resolvedWebhook,
                p: input.page,
                ps: input.pageSize,
            }));
        },
        async getDelivery(input) {
            return client.get('/api/webhooks/delivery', {
                deliveryId: input.deliveryId,
            });
        },
    };
}
