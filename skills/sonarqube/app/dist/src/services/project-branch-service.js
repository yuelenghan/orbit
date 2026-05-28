import { resolveProjectKey } from './project-service.js';
export function createProjectBranchService(client) {
    return {
        async listBranches(input) {
            return client.get('/api/project_branches/list', {
                project: await resolveProjectKey(client, input.project),
            });
        },
        async deleteBranch(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/project_branches/delete', undefined, {
                project,
                branch: input.branch,
            });
            return {
                action: 'delete',
                project,
                branch: input.branch,
            };
        },
        async renameMainBranch(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/project_branches/rename', undefined, {
                project,
                name: input.name,
            });
            return {
                action: 'rename',
                project,
                name: input.name,
            };
        },
        async setAutomaticDeletionProtection(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/project_branches/set_automatic_deletion_protection', undefined, {
                project,
                branch: input.branch,
                value: input.value,
            });
            return {
                action: 'set-automatic-deletion-protection',
                project,
                branch: input.branch,
                value: input.value,
            };
        },
        async setMainBranch(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/project_branches/set_main', undefined, {
                project,
                branch: input.branch,
            });
            return {
                action: 'set-main',
                project,
                branch: input.branch,
            };
        },
    };
}
