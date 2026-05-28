import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runAlmIntegrationCommand(argv, deps) {
    return runConfiguredCommand(argv, 'alm-integration', {
        'import-azure-project': {
            options: [
                { flag: '--setting', key: 'setting' },
                { flag: '--project-name', key: 'projectName', required: true },
                { flag: '--repository-name', key: 'repositoryName', required: true },
                { flag: '--new-code-type', key: 'newCodeType' },
                { flag: '--new-code-value', key: 'newCodeValue' },
            ],
            run: (service, input) => service.importAzureProject({
                setting: input.setting,
                projectName: input.projectName,
                repositoryName: input.repositoryName,
                newCodeType: input.newCodeType,
                newCodeValue: input.newCodeValue,
            }),
        },
        'import-bitbucketcloud-repo': {
            options: [
                { flag: '--setting', key: 'setting' },
                { flag: '--repository-slug', key: 'repositorySlug', required: true },
                { flag: '--new-code-type', key: 'newCodeType' },
                { flag: '--new-code-value', key: 'newCodeValue' },
            ],
            run: (service, input) => service.importBitbucketCloudRepo({
                setting: input.setting,
                repositorySlug: input.repositorySlug,
                newCodeType: input.newCodeType,
                newCodeValue: input.newCodeValue,
            }),
        },
        'import-bitbucketserver-project': {
            options: [
                { flag: '--setting', key: 'setting' },
                { flag: '--project-key', key: 'projectKey', required: true },
                { flag: '--repository-slug', key: 'repositorySlug', required: true },
                { flag: '--new-code-type', key: 'newCodeType' },
                { flag: '--new-code-value', key: 'newCodeValue' },
            ],
            run: (service, input) => service.importBitbucketServerProject({
                setting: input.setting,
                projectKey: input.projectKey,
                repositorySlug: input.repositorySlug,
                newCodeType: input.newCodeType,
                newCodeValue: input.newCodeValue,
            }),
        },
        'import-github-project': {
            options: [
                { flag: '--setting', key: 'setting' },
                { flag: '--repository-key', key: 'repositoryKey', required: true },
                { flag: '--new-code-type', key: 'newCodeType' },
                { flag: '--new-code-value', key: 'newCodeValue' },
            ],
            run: (service, input) => service.importGithubProject({
                setting: input.setting,
                repositoryKey: input.repositoryKey,
                newCodeType: input.newCodeType,
                newCodeValue: input.newCodeValue,
            }),
        },
        'import-gitlab-project': {
            options: [
                { flag: '--setting', key: 'setting' },
                { flag: '--gitlab-project-id', key: 'gitlabProjectId', required: true },
                { flag: '--new-code-type', key: 'newCodeType' },
                { flag: '--new-code-value', key: 'newCodeValue' },
            ],
            run: (service, input) => service.importGitlabProject({
                setting: input.setting,
                gitlabProjectId: input.gitlabProjectId,
                newCodeType: input.newCodeType,
                newCodeValue: input.newCodeValue,
            }),
        },
        'list-azure-projects': {
            options: [{ flag: '--setting', key: 'setting', required: true }],
            run: (service, input) => service.listAzureProjects({ setting: input.setting }),
        },
        'list-bitbucketserver-projects': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--start', key: 'start', type: 'integer', minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', minimum: 1 },
            ],
            run: (service, input) => service.listBitbucketServerProjects({
                setting: input.setting,
                start: input.start,
                pageSize: input.pageSize,
            }),
        },
        'search-azure-repos': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--project-name', key: 'projectName' },
                { flag: '--search-query', key: 'searchQuery' },
            ],
            run: (service, input) => service.searchAzureRepos({
                setting: input.setting,
                projectName: input.projectName,
                searchQuery: input.searchQuery,
            }),
        },
        'search-bitbucketcloud-repos': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--repository-name', key: 'repositoryName' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.searchBitbucketCloudRepos({
                setting: input.setting,
                repositoryName: input.repositoryName,
                page: input.page,
                pageSize: input.pageSize,
            }),
        },
        'search-bitbucketserver-repos': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--project-name', key: 'projectName' },
                { flag: '--repository-name', key: 'repositoryName' },
                { flag: '--start', key: 'start', type: 'integer', minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', minimum: 1 },
            ],
            run: (service, input) => service.searchBitbucketServerRepos({
                setting: input.setting,
                projectName: input.projectName,
                repositoryName: input.repositoryName,
                start: input.start,
                pageSize: input.pageSize,
            }),
        },
        'search-gitlab-repos': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--project-name', key: 'projectName' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.searchGitlabRepos({
                setting: input.setting,
                projectName: input.projectName,
                page: input.page,
                pageSize: input.pageSize,
            }),
        },
        'set-pat': {
            options: [
                { flag: '--setting', key: 'setting' },
                { flag: '--pat', key: 'pat', required: true },
                { flag: '--username', key: 'username' },
            ],
            run: (service, input) => service.setPersonalAccessToken({
                setting: input.setting,
                pat: input.pat,
                username: input.username,
            }),
        },
    }, deps.almIntegrationService);
}
