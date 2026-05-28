import { encodeTree, parseQueueLocation, toJobPath } from '../lib/jenkins-paths.js';
const JOB_LIST_TREE = 'jobs[name,fullName,url,color,_class]';
const JOB_DETAILS_TREE = [
    'name',
    'fullName',
    'fullDisplayName',
    'displayName',
    'description',
    'url',
    'buildable',
    'inQueue',
    'color',
    'nextBuildNumber',
    'lastBuild[number,url,result,building]',
    'lastCompletedBuild[number,url,result]',
    'lastSuccessfulBuild[number,url,result]',
    'lastFailedBuild[number,url,result]',
    'healthReport[description,score]',
].join(',');
function coerceFormValues(params) {
    return Object.fromEntries(Object.entries(params).map(([key, value]) => [
        key,
        typeof value === 'string' ? value : JSON.stringify(value),
    ]));
}
async function triggerBuild(client, path, job, formData) {
    const response = await client.postRaw(path, {
        formData,
        redirect: 'manual',
        acceptableStatuses: [302],
    });
    const location = response.headers.get('location') ?? undefined;
    const queue = parseQueueLocation(location);
    return {
        triggered: true,
        job,
        status: response.status,
        ...(location ? { location } : {}),
        ...(queue.queueUrl ? { queueUrl: queue.queueUrl } : {}),
        ...(queue.queueId ? { queueId: queue.queueId } : {}),
    };
}
export function createJobService(client) {
    return {
        async list(params) {
            const basePath = params.folder ? toJobPath(params.folder, '--folder') : '';
            const response = await client.get(`${basePath}/api/json?tree=${encodeTree(JOB_LIST_TREE)}`);
            return {
                folder: params.folder ?? null,
                jobs: response?.jobs ?? [],
            };
        },
        async get(params) {
            return client.get(`${toJobPath(params.job)}/api/json?tree=${encodeTree(JOB_DETAILS_TREE)}`);
        },
        async build(params) {
            return triggerBuild(client, `${toJobPath(params.job)}/build`, params.job);
        },
        async buildWithParameters(params) {
            return triggerBuild(client, `${toJobPath(params.job)}/buildWithParameters`, params.job, coerceFormValues(params.parameters));
        },
    };
}
