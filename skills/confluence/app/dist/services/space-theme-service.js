function mapTheme(theme) {
    return {
        key: theme.key,
        name: theme.name,
        description: theme.description,
    };
}
function mapColorScheme(response) {
    return {
        light: response.colorSchemeModelLight,
        dark: response.colorSchemeModelDark,
    };
}
export function createSpaceThemeService(client) {
    return {
        async getTheme(params) {
            const theme = await client.get(`/rest/api/space/${encodeURIComponent(params.key)}/theme`);
            return {
                key: params.key,
                theme: mapTheme(theme),
            };
        },
        async getColorScheme(params) {
            const response = await client.get(`/rest/api/space/${encodeURIComponent(params.key)}/color-scheme`);
            return {
                key: params.key,
                colorScheme: mapColorScheme(response),
            };
        },
        async setColorScheme(params) {
            const response = await client.put(`/rest/api/space/${encodeURIComponent(params.key)}/color-scheme`, {
                colorSchemeModelLight: params.light,
                colorSchemeModelDark: params.dark,
            });
            return {
                key: params.key,
                colorScheme: mapColorScheme(response),
            };
        },
    };
}
