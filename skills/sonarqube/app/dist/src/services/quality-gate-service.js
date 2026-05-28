import { compactRecord } from '../lib/object.js';
import { resolveProjectKey } from './project-service.js';
export function createQualityGateService(client) {
    return {
        async listQualityGates() {
            return client.get('/api/qualitygates/list');
        },
        async showQualityGate(input) {
            return client.get('/api/qualitygates/show', { name: input.name });
        },
        async getProjectQualityGate(input) {
            const projectKey = await resolveProjectKey(client, input.project);
            const projectStatus = await client.get('/api/qualitygates/project_status', compactRecord({
                projectKey,
                branch: input.branch,
                pullRequest: input.pullRequest,
            }));
            return compactRecord({ project: projectKey, branch: input.branch, pullRequest: input.pullRequest, ...projectStatus });
        },
        async selectProjectQualityGate(input) {
            const projectKey = await resolveProjectKey(client, input.project);
            await client.post('/api/qualitygates/select', undefined, {
                projectKey,
                gateName: input.name,
            });
            return {
                project: projectKey,
                gateName: input.name,
                selected: true,
            };
        },
    };
}
