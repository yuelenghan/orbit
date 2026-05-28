export function createBranchService(client) {
    return {
        async list(params) {
            const response = await client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/branches`);
            return response.values;
        },
        async create(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/branches`, {
                name: params.name,
                startPoint: params.startPoint,
            });
        },
        async delete(params) {
            await client.delete(`/rest/branch-utils/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/branches`, {
                name: params.name,
                dryRun: params.dryRun ?? false,
                ...(params.endPoint !== undefined ? { endPoint: params.endPoint } : {}),
            });
            return {
                deleted: true,
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                name: params.name,
            };
        },
        async defaultGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/branches/default`);
        },
        async defaultSet(params) {
            const response = await client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/branches/default`, {
                id: params.id,
            });
            if (response && typeof response === 'object') {
                return response;
            }
            return { id: params.id };
        },
    };
}
