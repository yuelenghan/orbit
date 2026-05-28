import { resolveProjectKey } from './project-service.js';
export function createHotspotService(client) {
    return {
        async searchHotspots(input) {
            const projectKey = await resolveProjectKey(client, input.project);
            return client.get('/api/hotspots/search', {
                project: projectKey,
                branch: input.branch,
                status: input.status,
                resolution: input.resolution,
                onlyMine: input.onlyMine,
                p: input.page,
                ps: input.pageSize,
            });
        },
        async getHotspot(input) {
            return client.get('/api/hotspots/show', {
                hotspot: input.key,
            });
        },
    };
}
