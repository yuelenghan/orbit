function isEmptyJsonParseError(error) {
    return error instanceof SyntaxError;
}
export function createSpaceWatchService(client) {
    return {
        async get(params) {
            const response = await client.get(`/rest/api/user/watch/space/${encodeURIComponent(params.key)}`);
            return {
                key: params.key,
                watching: Boolean(response.watching),
            };
        },
        async watch(params) {
            try {
                await client.post(`/rest/api/user/watch/space/${encodeURIComponent(params.key)}`, {});
            }
            catch (error) {
                if (!isEmptyJsonParseError(error)) {
                    throw error;
                }
            }
            return {
                key: params.key,
                watching: true,
            };
        },
        async unwatch(params) {
            await client.delete(`/rest/api/user/watch/space/${encodeURIComponent(params.key)}`);
            return {
                key: params.key,
                watching: false,
            };
        },
    };
}
