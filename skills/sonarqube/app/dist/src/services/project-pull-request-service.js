import { resolveProjectKey } from './project-service.js';
export function createProjectPullRequestService(client) {
    return {
        async listPullRequests(input) {
            return client.get('/api/project_pull_requests/list', {
                project: await resolveProjectKey(client, input.project),
            });
        },
        async deletePullRequest(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/project_pull_requests/delete', undefined, {
                project,
                pullRequest: input.pullRequest,
            });
            return {
                action: 'delete',
                project,
                pullRequest: input.pullRequest,
            };
        },
    };
}
