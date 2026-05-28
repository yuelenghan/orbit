import { getPaginatedValues } from '../lib/pagination.js';
export function createBuildService(client) {
    return {
        async statusList(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/builds`);
        },
        async statusCreate(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/builds`, {
                key: params.key,
                state: params.state,
                url: params.url,
                ...(params.name !== undefined ? { name: params.name } : {}),
                ...(params.description !== undefined ? { description: params.description } : {}),
            });
        },
        async statusDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/builds?key=${encodeURIComponent(params.key)}`);
            return {
                deleted: true,
                commitId: params.commitId,
                key: params.key,
            };
        },
        async stats(params) {
            return client.post(`/rest/build-status/latest/commits/stats`, params.commitIds);
        },
        async statsGet(params) {
            return client.get(`/rest/build-status/latest/commits/stats/${encodeURIComponent(params.commitId)}`);
        },
        async insightReportList(params) {
            return getPaginatedValues(client, `/rest/insights/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/reports`);
        },
        async insightReportGet(params) {
            return client.get(`/rest/insights/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/reports/${encodeURIComponent(params.reportKey)}`);
        },
        async insightReportCreate(params) {
            return client.put(`/rest/insights/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/reports/${encodeURIComponent(params.reportKey)}`, {
                title: params.title,
                ...(params.details !== undefined ? { details: params.details } : {}),
                ...(params.result !== undefined ? { result: params.result } : {}),
                ...(params.data !== undefined ? { data: params.data } : {}),
                ...(params.reporter !== undefined ? { reporter: params.reporter } : {}),
                ...(params.link !== undefined ? { link: params.link } : {}),
                ...(params.logoUrl !== undefined ? { logoUrl: params.logoUrl } : {}),
            });
        },
        async insightReportDelete(params) {
            await client.delete(`/rest/insights/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/reports/${encodeURIComponent(params.reportKey)}`);
            return {
                deleted: true,
                commitId: params.commitId,
                reportKey: params.reportKey,
            };
        },
        async insightAnnotationList(params) {
            return getPaginatedValues(client, `/rest/insights/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/reports/${encodeURIComponent(params.reportKey)}/annotations`);
        },
        async insightAnnotationCreate(params) {
            return client.post(`/rest/insights/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/reports/${encodeURIComponent(params.reportKey)}/annotations`, { annotations: params.annotations });
        },
        async insightAnnotationDelete(params) {
            await client.delete(`/rest/insights/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/reports/${encodeURIComponent(params.reportKey)}/annotations`);
            return {
                deleted: true,
                commitId: params.commitId,
                reportKey: params.reportKey,
            };
        },
        async insightAnnotationSet(params) {
            return client.put(`/rest/insights/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/reports/${encodeURIComponent(params.reportKey)}/annotations/${encodeURIComponent(params.externalId)}`, params.annotation);
        },
        async requiredList(params) {
            return getPaginatedValues(client, `/rest/required-builds/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/conditions`);
        },
        async jenkinsTrigger(params) {
            await client.post(`/rest/jenkins/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/branch/branch-trigger-jenkins-build`, { branch: params.branch });
            return {
                triggered: true,
                branch: params.branch,
            };
        },
        async requiredCreate(params) {
            return client.post(`/rest/required-builds/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/condition`, {
                refMatcher: params.refMatcher,
                requiredCount: params.requiredCount,
                ...(params.buildParentKeys !== undefined ? { buildParentKeys: params.buildParentKeys } : {}),
            });
        },
        async requiredUpdate(params) {
            return client.put(`/rest/required-builds/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/condition/${encodeURIComponent(params.conditionId)}`, {
                refMatcher: params.refMatcher,
                requiredCount: params.requiredCount,
                ...(params.buildParentKeys !== undefined ? { buildParentKeys: params.buildParentKeys } : {}),
            });
        },
        async requiredDelete(params) {
            await client.delete(`/rest/required-builds/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/condition/${encodeURIComponent(params.conditionId)}`);
            return {
                deleted: true,
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                conditionId: params.conditionId,
            };
        },
        async deploymentGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/deployments`);
        },
        async deploymentCreate(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/deployments`, {
                key: params.key,
                environment: params.environment,
                url: params.url,
                ...(params.state !== undefined ? { state: params.state } : {}),
                ...(params.description !== undefined ? { description: params.description } : {}),
            });
        },
        async deploymentDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/deployments?key=${encodeURIComponent(params.key)}`);
            return {
                deleted: true,
                commitId: params.commitId,
                key: params.key,
            };
        },
        async commitAnnotations(params) {
            return getPaginatedValues(client, `/rest/insights/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/commits/${encodeURIComponent(params.commitId)}/annotations`);
        },
    };
}
