export function createTagService(client) {
    const buildApiTagPath = (params) => `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/tags${params.name ? `/${encodeURIComponent(params.name)}` : ''}`;
    const buildGitTagPath = (params) => `/rest/git/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/tags${params.name ? `/${encodeURIComponent(params.name)}` : ''}`;
    return {
        async list(params) {
            const response = await client.get(buildApiTagPath(params));
            return response.values;
        },
        async get(params) {
            return client.get(buildApiTagPath(params));
        },
        async create(params) {
            return client.post(buildGitTagPath({ projectKey: params.projectKey, repoSlug: params.repoSlug }), {
                name: params.name,
                startPoint: params.startPoint,
                ...(params.message !== undefined ? { message: params.message } : {}),
            });
        },
        async delete(params) {
            await client.delete(buildGitTagPath(params));
            return {
                deleted: true,
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                name: params.name,
            };
        },
    };
}
