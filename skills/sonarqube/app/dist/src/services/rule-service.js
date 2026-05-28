export function createRuleService(client) {
    return {
        async searchRules(input) {
            return client.get('/api/rules/search', {
                q: input.query,
                languages: input.languages,
                repositories: input.repositories,
                tags: input.tags,
                severities: input.severities,
                types: input.types,
                statuses: input.statuses,
                p: input.page,
                ps: input.pageSize,
            });
        },
        async getRule(input) {
            return client.get('/api/rules/show', {
                key: input.key,
            });
        },
        async searchRuleRepositories(input) {
            return client.get('/api/rules/repositories', {
                language: input.language,
                q: input.query,
            });
        },
        async searchRuleTags(input) {
            return client.get('/api/rules/tags', {
                q: input.query,
                ps: input.pageSize,
            });
        },
    };
}
