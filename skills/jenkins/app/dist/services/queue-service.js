import { encodeTree } from '../lib/jenkins-paths.js';
const QUEUE_ITEMS_TREE = 'items[id,why,blocked,buildable,stuck,task[name,url,color],params,inQueueSince,cancelled,executable[number,url]]';
const QUEUE_ITEM_TREE = 'id,why,blocked,buildable,stuck,task[name,url,color],params,inQueueSince,cancelled,executable[number,url]';
export function createQueueService(client) {
    return {
        async list() {
            const response = await client.get(`/queue/api/json?tree=${encodeTree(QUEUE_ITEMS_TREE)}`);
            return {
                items: response?.items ?? [],
            };
        },
        async get(params) {
            return client.get(`/queue/item/${encodeURIComponent(params.id)}/api/json?tree=${encodeTree(QUEUE_ITEM_TREE)}`);
        },
        async cancel(params) {
            const response = await client.postRaw(`/queue/cancelItem?id=${encodeURIComponent(params.id)}`, {
                redirect: 'manual',
                acceptableStatuses: [302],
            });
            return {
                cancelled: true,
                id: params.id,
                status: response.status,
            };
        },
    };
}
