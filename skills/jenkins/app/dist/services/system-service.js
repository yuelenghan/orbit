import { encodeTree } from '../lib/jenkins-paths.js';
const SYSTEM_INFO_TREE = [
    'mode',
    'nodeDescription',
    'numExecutors',
    'quietingDown',
    'useCrumbs',
    'primaryView[name,url]',
    'views[name,url]',
    'jobs[name,fullName,url,color]',
].join(',');
export function createSystemService(client) {
    return {
        async info() {
            return client.get(`/api/json?tree=${encodeTree(SYSTEM_INFO_TREE)}`);
        },
    };
}
