import { getPaginatedValues } from '../lib/pagination.js';
function normalizeChangeFile(change) {
    return {
        path: typeof change.path?.toString === 'function' ? change.path.toString() : change.path?.toString,
        type: change.type,
        executable: change.executable ?? false,
    };
}
function buildComparePath(params) {
    const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/compare/${params.endpoint}`;
    const normalizedPath = params.path
        ? `/${params.path
            .split('/')
            .filter((segment) => segment.length > 0)
            .map((segment) => encodeURIComponent(segment))
            .join('/')}`
        : '';
    const query = new URLSearchParams({
        from: params.from,
        to: params.to,
    });
    return `${basePath}${normalizedPath}?${query.toString()}`;
}
export function createCompareService(client) {
    return {
        async changes(params) {
            const changes = await getPaginatedValues(client, buildComparePath({
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                endpoint: 'changes',
                from: params.from,
                to: params.to,
            }));
            return changes.map(normalizeChangeFile);
        },
        async commits(params) {
            return getPaginatedValues(client, buildComparePath({
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                endpoint: 'commits',
                from: params.from,
                to: params.to,
            }));
        },
        async diff(params) {
            const patch = await client.getText(buildComparePath({
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                endpoint: 'diff',
                from: params.from,
                to: params.to,
                path: params.path,
            }));
            return {
                from: params.from,
                to: params.to,
                path: params.path,
                patch,
            };
        },
        async diffStatsSummary(params) {
            return client.get(buildComparePath({
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                endpoint: 'diff-stats-summary',
                from: params.from,
                to: params.to,
                path: params.path,
            }));
        },
    };
}
