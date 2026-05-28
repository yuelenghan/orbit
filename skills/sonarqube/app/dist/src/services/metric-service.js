export function createMetricService(client) {
    return {
        async searchMetrics(input) {
            return client.get('/api/metrics/search', {
                p: input.page,
                ps: input.pageSize,
            });
        },
        async getMetricTypes() {
            return client.get('/api/metrics/types');
        },
    };
}
