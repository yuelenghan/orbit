import { compactRecord } from '../lib/object.js';
import { resolveOptionalProjectKey } from './project-service.js';
export function createNewCodeService(client) {
    return {
        async listNewCodePeriods(input) {
            return client.get('/api/new_code_periods/list', {
                project: await resolveOptionalProjectKey(client, input.project),
            });
        },
        async showNewCodePeriod(input) {
            return client.get('/api/new_code_periods/show', compactRecord({
                project: await resolveOptionalProjectKey(client, input.project),
                branch: input.branch,
            }));
        },
        async setNewCodePeriod(input) {
            const project = await resolveOptionalProjectKey(client, input.project);
            await client.post('/api/new_code_periods/set', undefined, compactRecord({
                project,
                branch: input.branch,
                type: input.type,
                value: input.value,
            }));
            return {
                action: 'set',
                project,
                branch: input.branch,
                type: input.type,
                value: input.value,
            };
        },
        async unsetNewCodePeriod(input) {
            const project = await resolveOptionalProjectKey(client, input.project);
            await client.post('/api/new_code_periods/unset', undefined, compactRecord({
                project,
                branch: input.branch,
            }));
            return {
                action: 'unset',
                project,
                branch: input.branch,
            };
        },
    };
}
