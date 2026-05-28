import { compactRecord } from '../lib/object.js';
import { resolveProjectKey } from './project-service.js';
export function createProjectTagService(client) {
    return {
        async searchTags(input) {
            return client.get('/api/project_tags/search', compactRecord({
                q: input.query,
                p: input.page,
                ps: input.pageSize,
            }));
        },
        async setTags(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/project_tags/set', undefined, {
                project,
                tags: input.tags,
            });
            return {
                action: 'set',
                project,
                tags: input.tags,
            };
        },
    };
}
