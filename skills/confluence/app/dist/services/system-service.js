import { CliError } from '../lib/errors.js';
function mapMetric(metric) {
    return {
        name: metric.name,
        value: metric.value,
        timestamp: metric.timestamp,
        tags: metric.tags,
    };
}
function mapClusterNode(node) {
    return {
        id: node.id ?? node.nodeId,
        name: node.nodeName ?? node.name,
        state: node.state ?? node.status,
        local: node.local,
    };
}
function normalizeMetrics(response) {
    if (Array.isArray(response)) {
        return response;
    }
    return response.metrics ?? response.results ?? [];
}
function normalizeClusterNodes(response) {
    if (Array.isArray(response)) {
        return response;
    }
    return response.nodes ?? response.results ?? [];
}
function buildMetricsPath(params) {
    const query = new URLSearchParams();
    if (params.names && params.names.length > 0) {
        query.set('name', params.names.join(','));
    }
    const queryString = query.toString();
    return queryString ? `/rest/api/instance-metrics?${queryString}` : '/rest/api/instance-metrics';
}
function normalizeMetricsError(error) {
    if (error instanceof CliError && error.code === 'AUTH_ERROR') {
        throw error;
    }
    if (error instanceof Error && error.message.includes('expected JSON response but received Content-Type: text/html')) {
        throw new CliError('AUTH_ERROR', 'permission denied (status 403): Client must be authenticated as a system administrator to access this resource.');
    }
    throw error;
}
export function createSystemService(client) {
    return {
        async serverInfo() {
            const info = await client.get('/rest/api/server-information');
            return {
                baseUrl: info.baseUrl,
                version: info.version ?? info.confluenceVersion,
                buildNumber: info.buildNumber,
                deploymentType: info.deploymentType,
                serverTime: info.serverTime ?? info.currentTime,
                defaultLocale: info.defaultLocale,
            };
        },
        async metrics(params) {
            try {
                const response = await client.get(buildMetricsPath(params));
                const results = normalizeMetrics(response).map(mapMetric);
                return {
                    results,
                    count: results.length,
                };
            }
            catch (error) {
                normalizeMetricsError(error);
            }
        },
        async cluster() {
            const response = await client.get('/rest/api/cluster');
            const nodes = normalizeClusterNodes(response).map(mapClusterNode);
            return {
                nodes,
                count: nodes.length,
            };
        },
    };
}
