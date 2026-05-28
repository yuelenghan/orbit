import { resolveProjectKey } from './project-service.js';
const DEFAULT_METRICS = 'bugs,vulnerabilities,code_smells,coverage,duplicated_lines_density';
export function createAnalysisService(client) {
    return {
        async getAnalysisResult(input) {
            const projectKey = await resolveProjectKey(client, input.project);
            const [qualityGate, measures, analyses] = await Promise.all([
                client.get('/api/qualitygates/project_status', { projectKey }),
                client.get('/api/measures/component', { component: projectKey, metricKeys: DEFAULT_METRICS }),
                client.get('/api/project_analyses/search', { project: projectKey, ps: 1 }),
            ]);
            return {
                project: { key: projectKey },
                analysis: analyses.analyses?.[0] ?? null,
                qualityGate: qualityGate.projectStatus,
                measures: measures.component?.measures ?? [],
                sourceApis: ['/api/components/search', '/api/qualitygates/project_status', '/api/measures/component', '/api/project_analyses/search'],
            };
        },
        async getAnalysisStatus(input) {
            const result = await this.getAnalysisResult(input);
            return {
                project: result.project,
                analysis: result.analysis,
                qualityGateStatus: result.qualityGate?.status ?? null,
            };
        },
        async getBackgroundTask(input) {
            return client.get('/api/ce/task', { id: input.id });
        },
    };
}
