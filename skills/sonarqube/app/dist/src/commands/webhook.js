import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runWebhookCommand(argv, deps) {
    return runConfiguredCommand(argv, 'webhook', {
        list: {
            options: [{ flag: '--project', key: 'project' }],
            run: (service, input) => service.listWebhooks({ project: input.project }),
        },
        create: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--name', key: 'name', required: true },
                { flag: '--url', key: 'url', required: true },
                { flag: '--secret', key: 'secret' },
            ],
            run: (service, input) => service.createWebhook({
                project: input.project,
                name: input.name,
                url: input.url,
                secret: input.secret,
            }),
        },
        update: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--webhook', key: 'webhook', required: true },
                { flag: '--name', key: 'name', required: true },
                { flag: '--url', key: 'url', required: true },
                { flag: '--secret', key: 'secret' },
            ],
            run: (service, input) => service.updateWebhook({
                project: input.project,
                webhook: input.webhook,
                name: input.name,
                url: input.url,
                secret: input.secret,
            }),
        },
        delete: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--webhook', key: 'webhook', required: true },
            ],
            run: (service, input) => service.deleteWebhook({ project: input.project, webhook: input.webhook }),
        },
        deliveries: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--ce-task-id', key: 'ceTaskId' },
                { flag: '--webhook', key: 'webhook' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.listDeliveries({
                project: input.project,
                ceTaskId: input.ceTaskId,
                webhook: input.webhook,
                page: input.page,
                pageSize: input.pageSize,
            }),
        },
        delivery: {
            options: [{ flag: '--delivery-id', key: 'deliveryId', aliases: ['--id'], required: true }],
            run: (service, input) => service.getDelivery({ deliveryId: input.deliveryId }),
        },
    }, deps.webhookService);
}
