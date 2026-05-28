export function createHookScriptService(client) {
    return {
        async create(params) {
            return client.post('/rest/api/latest/hook-scripts', {
                name: params.name,
                ...(params.description !== undefined ? { description: params.description } : {}),
                type: params.type,
                content: params.content,
            });
        },
        async get(params) {
            return client.get(`/rest/api/latest/hook-scripts/${encodeURIComponent(params.scriptId)}`);
        },
        async update(params) {
            return client.put(`/rest/api/latest/hook-scripts/${encodeURIComponent(params.scriptId)}`, {
                name: params.name,
                content: params.content,
                ...(params.description !== undefined ? { description: params.description } : {}),
                ...(params.type !== undefined ? { type: params.type } : {}),
            });
        },
        async delete(params) {
            await client.delete(`/rest/api/latest/hook-scripts/${encodeURIComponent(params.scriptId)}`);
            return { deleted: true, scriptId: params.scriptId };
        },
        async content(params) {
            return client.getText(`/rest/api/latest/hook-scripts/${encodeURIComponent(params.scriptId)}/content`);
        },
    };
}
