import { encodeTree, parseQueueLocation, toJobPath } from '../lib/jenkins-paths.js';
import { CliError } from '../lib/errors.js';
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
const DEFAULT_FREESTYLE_CONFIG_XML = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<project>',
    '  <description></description>',
    '  <keepDependencies>false</keepDependencies>',
    '  <properties/>',
    '  <scm class="hudson.scm.NullSCM"/>',
    '  <canRoam>true</canRoam>',
    '  <disabled>false</disabled>',
    '  <blockBuildWhenDownstreamBuilding>false</blockBuildWhenDownstreamBuilding>',
    '  <blockBuildWhenUpstreamBuilding>false</blockBuildWhenUpstreamBuilding>',
    '  <triggers/>',
    '  <concurrentBuild>false</concurrentBuild>',
    '  <builders/>',
    '  <publishers/>',
    '  <buildWrappers/>',
    '</project>',
    '',
].join('\n');
const DEFAULT_FOLDER_CONFIG_XML = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<com.cloudbees.hudson.plugins.folder.Folder>',
    '  <description></description>',
    '  <properties/>',
    '  <folderViews class="com.cloudbees.hudson.plugins.folder.views.DefaultFolderViewHolder"/>',
    '  <healthMetrics/>',
    '</com.cloudbees.hudson.plugins.folder.Folder>',
    '',
].join('\n');
const DEFAULT_MULTI_BRANCH_CONFIG_XML_TEMPLATE = (repoUrl, credentialsId) => [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<org.jenkinsci.plugins.workflow.multibranch.WorkflowMultiBranchProject>',
    '  <description></description>',
    '  <properties/>',
    '  <sources class="jenkins.branch.MultiBranchProject$BranchSourceList">',
    '    <data>',
    '      <jenkins.branch.BranchSource>',
    '        <source class="jenkins.plugins.git.GitSCMSource">',
    `          <remote>${escapeXmlText(repoUrl)}</remote>`,
    credentialsId
        ? `          <credentialsId>${escapeXmlText(credentialsId)}</credentialsId>`
        : '          <credentialsId></credentialsId>',
    '          <traits>',
    '            <jenkins.plugins.git.traits.BranchDiscoveryTrait/>',
    '          </traits>',
    '        </source>',
    '      </jenkins.branch.BranchSource>',
    '    </data>',
    '  </sources>',
    '  <factory class="org.jenkinsci.plugins.workflow.multibranch.WorkflowBranchProjectFactory">',
    '    <scriptPath>Jenkinsfile</scriptPath>',
    '  </factory>',
    '</org.jenkinsci.plugins.workflow.multibranch.WorkflowMultiBranchProject>',
    '',
].join('\n');
function escapeXmlText(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}
function splitParentAndName(value, optionName) {
    const segments = value
        ?.split('/')
        .map((segment) => segment.trim())
        .filter(Boolean);
    if (!segments || segments.length === 0) {
        throw new CliError('VALIDATION_ERROR', `${optionName} requires a slash-separated Jenkins path`);
    }
    const name = segments[segments.length - 1];
    const parentSegments = segments.slice(0, -1);
    const parentBasePath = parentSegments.length === 0
        ? ''
        : `/job/${parentSegments.map((segment) => encodeURIComponent(segment)).join('/job/')}`;
    return { parentBasePath, name };
}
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
async function postCreateItem(client, parentBasePath, name, configXml) {
    const path = `${parentBasePath}/createItem?name=${encodeURIComponent(name)}`;
    return client.postRaw(path, {
        rawBody: configXml,
        contentType: 'application/xml',
        acceptableStatuses: [200],
    });
}
async function postCopyItem(client, parentBasePath, name, fromName) {
    const path = `${parentBasePath}/createItem?name=${encodeURIComponent(name)}&mode=copy&from=${encodeURIComponent(fromName)}`;
    return client.postRaw(path, {
        rawBody: '',
        contentType: 'application/xml',
        acceptableStatuses: [200],
    });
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
        async create(params) {
            const { parentBasePath, name } = splitParentAndName(params.job, '--job');
            const configXml = params.configXml ?? DEFAULT_FREESTYLE_CONFIG_XML;
            await postCreateItem(client, parentBasePath, name, configXml);
            return {
                created: true,
                job: params.job,
                kind: 'freestyle',
                usedDefaultConfig: !params.configXml,
            };
        },
        async createFolder(params) {
            const { parentBasePath, name } = splitParentAndName(params.folder, '--folder');
            const configXml = params.configXml ?? DEFAULT_FOLDER_CONFIG_XML;
            await postCreateItem(client, parentBasePath, name, configXml);
            return {
                created: true,
                folder: params.folder,
                kind: 'folder',
                usedDefaultConfig: !params.configXml,
            };
        },
        async createMultiBranch(params) {
            const { parentBasePath, name } = splitParentAndName(params.job, '--job');
            let configXml = params.configXml;
            if (!configXml) {
                if (!params.repoUrl) {
                    throw new CliError('VALIDATION_ERROR', 'job create-multi-branch requires --repo-url when --config-xml-file is not provided');
                }
                configXml = DEFAULT_MULTI_BRANCH_CONFIG_XML_TEMPLATE(params.repoUrl, params.credentialsId);
            }
            await postCreateItem(client, parentBasePath, name, configXml);
            return {
                created: true,
                job: params.job,
                kind: 'multi-branch-pipeline',
                usedDefaultConfig: !params.configXml,
            };
        },
        async copy(params) {
            const fromSplit = splitParentAndName(params.from, '--from');
            const toSplit = splitParentAndName(params.to, '--to');
            if (fromSplit.parentBasePath !== toSplit.parentBasePath) {
                throw new CliError('VALIDATION_ERROR', 'job copy requires --from and --to to share the same parent folder');
            }
            await postCopyItem(client, toSplit.parentBasePath, toSplit.name, fromSplit.name);
            return {
                copied: true,
                from: params.from,
                to: params.to,
            };
        },
        async getConfig(params) {
            const configXml = await client.getText(`${toJobPath(params.job)}/config.xml`);
            return {
                job: params.job,
                configXml,
            };
        },
        async reconfig(params) {
            const path = `${toJobPath(params.job)}/config.xml`;
            await client.postRaw(path, {
                rawBody: params.configXml,
                contentType: 'application/xml',
                acceptableStatuses: [200],
            });
            return {
                reconfigured: true,
                job: params.job,
            };
        },
        async deleteJob(params) {
            const path = `${toJobPath(params.job)}/doDelete`;
            await client.postRaw(path, {
                redirect: 'manual',
                acceptableStatuses: [200, 302],
            });
            return {
                deleted: true,
                job: params.job,
            };
        },
    };
}
