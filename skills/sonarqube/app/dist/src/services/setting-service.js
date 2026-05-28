import { CliError } from '../lib/errors.js';
import { compactRecord } from '../lib/object.js';
import { resolveOptionalProjectKey } from './project-service.js';
async function resolveComponent(client, input) {
    if (input.project !== undefined && input.component !== undefined) {
        throw new CliError('VALIDATION_ERROR', 'setting commands accept either --project or --component, not both');
    }
    return input.project !== undefined
        ? resolveOptionalProjectKey(client, input.project)
        : input.component;
}
export function createSettingService(client) {
    return {
        async listDefinitions(input) {
            return client.get('/api/settings/list_definitions', compactRecord({
                component: await resolveComponent(client, input),
            }));
        },
        async listValues(input) {
            return client.get('/api/settings/values', compactRecord({
                component: await resolveComponent(client, input),
                keys: input.keys,
            }));
        },
        async setValue(input) {
            const component = await resolveComponent(client, input);
            await client.post('/api/settings/set', undefined, compactRecord({
                component,
                key: input.key,
                value: input.value,
                values: input.values,
                fieldValues: input.fieldValues,
            }));
            return {
                action: 'set',
                component,
                key: input.key,
            };
        },
        async resetValues(input) {
            const component = await resolveComponent(client, input);
            await client.post('/api/settings/reset', undefined, compactRecord({
                component,
                keys: input.keys,
            }));
            return {
                action: 'reset',
                component,
                keys: input.keys,
            };
        },
    };
}
