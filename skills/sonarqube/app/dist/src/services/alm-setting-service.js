import { compactRecord } from '../lib/object.js';
import { resolveOptionalProjectKey, resolveProjectKey } from './project-service.js';
export function createAlmSettingService(client) {
    return {
        async listSettings(input) {
            return client.get('/api/alm_settings/list', compactRecord({
                project: await resolveOptionalProjectKey(client, input.project),
            }));
        },
        async listDefinitions() {
            return client.get('/api/alm_settings/list_definitions');
        },
        async validateSetting(input) {
            return client.get('/api/alm_settings/validate', {
                key: input.setting,
            });
        },
        async countBindings(input) {
            return client.get('/api/alm_settings/count_binding', {
                almSetting: input.setting,
            });
        },
        async getBinding(input) {
            return client.get('/api/alm_settings/get_binding', {
                project: await resolveProjectKey(client, input.project),
            });
        },
        async deleteBinding(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/alm_settings/delete_binding', undefined, { project });
            return { action: 'delete-binding', project };
        },
        async deleteSetting(input) {
            await client.post('/api/alm_settings/delete', undefined, { key: input.setting });
            return { action: 'delete-setting', setting: input.setting };
        },
        async createAzureSetting(input) {
            await client.post('/api/alm_settings/create_azure', undefined, {
                key: input.setting,
                personalAccessToken: input.personalAccessToken,
                url: input.url,
            });
            return { action: 'create-azure', setting: input.setting };
        },
        async updateAzureSetting(input) {
            await client.post('/api/alm_settings/update_azure', undefined, compactRecord({
                key: input.setting,
                newKey: input.newSetting,
                personalAccessToken: input.personalAccessToken,
                url: input.url,
            }));
            return { action: 'update-azure', setting: input.setting };
        },
        async setAzureBinding(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/alm_settings/set_azure_binding', undefined, compactRecord({
                almSetting: input.setting,
                project,
                projectName: input.projectName,
                repositoryName: input.repositoryName,
                monorepo: input.monorepo,
                inlineAnnotationsEnabled: input.inlineAnnotationsEnabled,
            }));
            return { action: 'set-azure-binding', project };
        },
        async createBitbucketSetting(input) {
            await client.post('/api/alm_settings/create_bitbucket', undefined, {
                key: input.setting,
                personalAccessToken: input.personalAccessToken,
                url: input.url,
            });
            return { action: 'create-bitbucket', setting: input.setting };
        },
        async updateBitbucketSetting(input) {
            await client.post('/api/alm_settings/update_bitbucket', undefined, compactRecord({
                key: input.setting,
                newKey: input.newSetting,
                personalAccessToken: input.personalAccessToken,
                url: input.url,
            }));
            return { action: 'update-bitbucket', setting: input.setting };
        },
        async setBitbucketBinding(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/alm_settings/set_bitbucket_binding', undefined, {
                almSetting: input.setting,
                project,
                repository: input.repository,
                slug: input.slug,
                monorepo: input.monorepo,
            });
            return { action: 'set-bitbucket-binding', project };
        },
        async createBitbucketCloudSetting(input) {
            await client.post('/api/alm_settings/create_bitbucketcloud', undefined, {
                key: input.setting,
                clientId: input.clientId,
                clientSecret: input.clientSecret,
                workspace: input.workspace,
            });
            return { action: 'create-bitbucketcloud', setting: input.setting };
        },
        async updateBitbucketCloudSetting(input) {
            await client.post('/api/alm_settings/update_bitbucketcloud', undefined, compactRecord({
                key: input.setting,
                newKey: input.newSetting,
                clientId: input.clientId,
                clientSecret: input.clientSecret,
                workspace: input.workspace,
            }));
            return { action: 'update-bitbucketcloud', setting: input.setting };
        },
        async setBitbucketCloudBinding(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/alm_settings/set_bitbucketcloud_binding', undefined, {
                almSetting: input.setting,
                project,
                repository: input.repository,
                monorepo: input.monorepo,
            });
            return { action: 'set-bitbucketcloud-binding', project };
        },
        async createGithubSetting(input) {
            await client.post('/api/alm_settings/create_github', undefined, compactRecord({
                key: input.setting,
                appId: input.appId,
                clientId: input.clientId,
                clientSecret: input.clientSecret,
                privateKey: input.privateKey,
                url: input.url,
                webhookSecret: input.webhookSecret,
            }));
            return { action: 'create-github', setting: input.setting };
        },
        async updateGithubSetting(input) {
            await client.post('/api/alm_settings/update_github', undefined, compactRecord({
                key: input.setting,
                newKey: input.newSetting,
                appId: input.appId,
                clientId: input.clientId,
                clientSecret: input.clientSecret,
                privateKey: input.privateKey,
                url: input.url,
                webhookSecret: input.webhookSecret,
            }));
            return { action: 'update-github', setting: input.setting };
        },
        async setGithubBinding(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/alm_settings/set_github_binding', undefined, compactRecord({
                almSetting: input.setting,
                project,
                repository: input.repository,
                monorepo: input.monorepo,
                summaryCommentEnabled: input.summaryCommentEnabled,
            }));
            return { action: 'set-github-binding', project };
        },
        async createGitlabSetting(input) {
            await client.post('/api/alm_settings/create_gitlab', undefined, {
                key: input.setting,
                personalAccessToken: input.personalAccessToken,
                url: input.url,
            });
            return { action: 'create-gitlab', setting: input.setting };
        },
        async updateGitlabSetting(input) {
            await client.post('/api/alm_settings/update_gitlab', undefined, compactRecord({
                key: input.setting,
                newKey: input.newSetting,
                personalAccessToken: input.personalAccessToken,
                url: input.url,
            }));
            return { action: 'update-gitlab', setting: input.setting };
        },
        async setGitlabBinding(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/alm_settings/set_gitlab_binding', undefined, {
                almSetting: input.setting,
                project,
                repository: input.repository,
                monorepo: input.monorepo,
            });
            return { action: 'set-gitlab-binding', project };
        },
    };
}
