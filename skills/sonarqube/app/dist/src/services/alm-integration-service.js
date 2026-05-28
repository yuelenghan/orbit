import { compactRecord } from '../lib/object.js';
export function createAlmIntegrationService(client) {
    return {
        async importAzureProject(input) {
            await client.post('/api/alm_integrations/import_azure_project', undefined, compactRecord({
                almSetting: input.setting,
                projectName: input.projectName,
                repositoryName: input.repositoryName,
                newCodeDefinitionType: input.newCodeType,
                newCodeDefinitionValue: input.newCodeValue,
            }));
            return { action: 'import-azure-project' };
        },
        async importBitbucketCloudRepo(input) {
            await client.post('/api/alm_integrations/import_bitbucketcloud_repo', undefined, compactRecord({
                almSetting: input.setting,
                repositorySlug: input.repositorySlug,
                newCodeDefinitionType: input.newCodeType,
                newCodeDefinitionValue: input.newCodeValue,
            }));
            return { action: 'import-bitbucketcloud-repo' };
        },
        async importBitbucketServerProject(input) {
            await client.post('/api/alm_integrations/import_bitbucketserver_project', undefined, compactRecord({
                almSetting: input.setting,
                projectKey: input.projectKey,
                repositorySlug: input.repositorySlug,
                newCodeDefinitionType: input.newCodeType,
                newCodeDefinitionValue: input.newCodeValue,
            }));
            return { action: 'import-bitbucketserver-project' };
        },
        async importGithubProject(input) {
            await client.post('/api/alm_integrations/import_github_project', undefined, compactRecord({
                almSetting: input.setting,
                repositoryKey: input.repositoryKey,
                newCodeDefinitionType: input.newCodeType,
                newCodeDefinitionValue: input.newCodeValue,
            }));
            return { action: 'import-github-project' };
        },
        async importGitlabProject(input) {
            await client.post('/api/alm_integrations/import_gitlab_project', undefined, compactRecord({
                almSetting: input.setting,
                gitlabProjectId: input.gitlabProjectId,
                newCodeDefinitionType: input.newCodeType,
                newCodeDefinitionValue: input.newCodeValue,
            }));
            return { action: 'import-gitlab-project' };
        },
        async listAzureProjects(input) {
            return client.get('/api/alm_integrations/list_azure_projects', {
                almSetting: input.setting,
            });
        },
        async listBitbucketServerProjects(input) {
            return client.get('/api/alm_integrations/list_bitbucketserver_projects', compactRecord({
                almSetting: input.setting,
                start: input.start,
                pageSize: input.pageSize,
            }));
        },
        async searchAzureRepos(input) {
            return client.get('/api/alm_integrations/search_azure_repos', compactRecord({
                almSetting: input.setting,
                projectName: input.projectName,
                searchQuery: input.searchQuery,
            }));
        },
        async searchBitbucketCloudRepos(input) {
            return client.get('/api/alm_integrations/search_bitbucketcloud_repos', compactRecord({
                almSetting: input.setting,
                repositoryName: input.repositoryName,
                p: input.page,
                ps: input.pageSize,
            }));
        },
        async searchBitbucketServerRepos(input) {
            return client.get('/api/alm_integrations/search_bitbucketserver_repos', compactRecord({
                almSetting: input.setting,
                projectName: input.projectName,
                repositoryName: input.repositoryName,
                start: input.start,
                pageSize: input.pageSize,
            }));
        },
        async searchGitlabRepos(input) {
            return client.get('/api/alm_integrations/search_gitlab_repos', compactRecord({
                almSetting: input.setting,
                projectName: input.projectName,
                p: input.page,
                ps: input.pageSize,
            }));
        },
        async setPersonalAccessToken(input) {
            await client.post('/api/alm_integrations/set_pat', undefined, compactRecord({
                almSetting: input.setting,
                pat: input.pat,
                username: input.username,
            }));
            return { action: 'set-pat' };
        },
    };
}
