import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runAlmSettingCommand(argv, deps) {
    return runConfiguredCommand(argv, 'alm-setting', {
        list: {
            options: [{ flag: '--project', key: 'project' }],
            run: (service, input) => service.listSettings({ project: input.project }),
        },
        'list-definitions': {
            run: (service) => service.listDefinitions(),
        },
        validate: {
            options: [{ flag: '--setting', key: 'setting', required: true }],
            run: (service, input) => service.validateSetting({ setting: input.setting }),
        },
        'count-binding': {
            options: [{ flag: '--setting', key: 'setting', required: true }],
            run: (service, input) => service.countBindings({ setting: input.setting }),
        },
        'get-binding': {
            options: [{ flag: '--project', key: 'project', required: true }],
            run: (service, input) => service.getBinding({ project: input.project }),
        },
        'delete-binding': {
            options: [{ flag: '--project', key: 'project', required: true }],
            run: (service, input) => service.deleteBinding({ project: input.project }),
        },
        delete: {
            options: [{ flag: '--setting', key: 'setting', required: true }],
            run: (service, input) => service.deleteSetting({ setting: input.setting }),
        },
        'create-azure': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--pat', key: 'personalAccessToken', required: true },
                { flag: '--url', key: 'url', required: true },
            ],
            run: (service, input) => service.createAzureSetting({ setting: input.setting, personalAccessToken: input.personalAccessToken, url: input.url }),
        },
        'update-azure': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--new-setting', key: 'newSetting' },
                { flag: '--pat', key: 'personalAccessToken' },
                { flag: '--url', key: 'url', required: true },
            ],
            run: (service, input) => service.updateAzureSetting({ setting: input.setting, newSetting: input.newSetting, personalAccessToken: input.personalAccessToken, url: input.url }),
        },
        'set-azure-binding': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--project', key: 'project', required: true },
                { flag: '--project-name', key: 'projectName', required: true },
                { flag: '--repository-name', key: 'repositoryName', required: true },
                { flag: '--monorepo', key: 'monorepo', required: true },
                { flag: '--inline-annotations-enabled', key: 'inlineAnnotationsEnabled' },
            ],
            run: (service, input) => service.setAzureBinding({
                setting: input.setting,
                project: input.project,
                projectName: input.projectName,
                repositoryName: input.repositoryName,
                monorepo: input.monorepo,
                inlineAnnotationsEnabled: input.inlineAnnotationsEnabled,
            }),
        },
        'create-bitbucket': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--pat', key: 'personalAccessToken', required: true },
                { flag: '--url', key: 'url', required: true },
            ],
            run: (service, input) => service.createBitbucketSetting({ setting: input.setting, personalAccessToken: input.personalAccessToken, url: input.url }),
        },
        'update-bitbucket': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--new-setting', key: 'newSetting' },
                { flag: '--pat', key: 'personalAccessToken' },
                { flag: '--url', key: 'url', required: true },
            ],
            run: (service, input) => service.updateBitbucketSetting({ setting: input.setting, newSetting: input.newSetting, personalAccessToken: input.personalAccessToken, url: input.url }),
        },
        'set-bitbucket-binding': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--project', key: 'project', required: true },
                { flag: '--repository', key: 'repository', required: true },
                { flag: '--slug', key: 'slug', required: true },
                { flag: '--monorepo', key: 'monorepo', required: true },
            ],
            run: (service, input) => service.setBitbucketBinding({ setting: input.setting, project: input.project, repository: input.repository, slug: input.slug, monorepo: input.monorepo }),
        },
        'create-bitbucketcloud': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--client-id', key: 'clientId', required: true },
                { flag: '--client-secret', key: 'clientSecret', required: true },
                { flag: '--workspace', key: 'workspace', required: true },
            ],
            run: (service, input) => service.createBitbucketCloudSetting({ setting: input.setting, clientId: input.clientId, clientSecret: input.clientSecret, workspace: input.workspace }),
        },
        'update-bitbucketcloud': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--new-setting', key: 'newSetting' },
                { flag: '--client-id', key: 'clientId', required: true },
                { flag: '--client-secret', key: 'clientSecret', required: true },
                { flag: '--workspace', key: 'workspace', required: true },
            ],
            run: (service, input) => service.updateBitbucketCloudSetting({ setting: input.setting, newSetting: input.newSetting, clientId: input.clientId, clientSecret: input.clientSecret, workspace: input.workspace }),
        },
        'set-bitbucketcloud-binding': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--project', key: 'project', required: true },
                { flag: '--repository', key: 'repository', required: true },
                { flag: '--monorepo', key: 'monorepo', required: true },
            ],
            run: (service, input) => service.setBitbucketCloudBinding({ setting: input.setting, project: input.project, repository: input.repository, monorepo: input.monorepo }),
        },
        'create-github': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--app-id', key: 'appId', required: true },
                { flag: '--client-id', key: 'clientId', required: true },
                { flag: '--client-secret', key: 'clientSecret', required: true },
                { flag: '--private-key', key: 'privateKey', required: true },
                { flag: '--url', key: 'url', required: true },
                { flag: '--webhook-secret', key: 'webhookSecret' },
            ],
            run: (service, input) => service.createGithubSetting({
                setting: input.setting,
                appId: input.appId,
                clientId: input.clientId,
                clientSecret: input.clientSecret,
                privateKey: input.privateKey,
                url: input.url,
                webhookSecret: input.webhookSecret,
            }),
        },
        'update-github': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--new-setting', key: 'newSetting' },
                { flag: '--app-id', key: 'appId', required: true },
                { flag: '--client-id', key: 'clientId', required: true },
                { flag: '--client-secret', key: 'clientSecret', required: true },
                { flag: '--private-key', key: 'privateKey', required: true },
                { flag: '--url', key: 'url', required: true },
                { flag: '--webhook-secret', key: 'webhookSecret' },
            ],
            run: (service, input) => service.updateGithubSetting({
                setting: input.setting,
                newSetting: input.newSetting,
                appId: input.appId,
                clientId: input.clientId,
                clientSecret: input.clientSecret,
                privateKey: input.privateKey,
                url: input.url,
                webhookSecret: input.webhookSecret,
            }),
        },
        'set-github-binding': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--project', key: 'project', required: true },
                { flag: '--repository', key: 'repository', required: true },
                { flag: '--monorepo', key: 'monorepo', required: true },
                { flag: '--summary-comment-enabled', key: 'summaryCommentEnabled' },
            ],
            run: (service, input) => service.setGithubBinding({
                setting: input.setting,
                project: input.project,
                repository: input.repository,
                monorepo: input.monorepo,
                summaryCommentEnabled: input.summaryCommentEnabled,
            }),
        },
        'create-gitlab': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--pat', key: 'personalAccessToken', required: true },
                { flag: '--url', key: 'url', required: true },
            ],
            run: (service, input) => service.createGitlabSetting({ setting: input.setting, personalAccessToken: input.personalAccessToken, url: input.url }),
        },
        'update-gitlab': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--new-setting', key: 'newSetting' },
                { flag: '--pat', key: 'personalAccessToken' },
                { flag: '--url', key: 'url', required: true },
            ],
            run: (service, input) => service.updateGitlabSetting({ setting: input.setting, newSetting: input.newSetting, personalAccessToken: input.personalAccessToken, url: input.url }),
        },
        'set-gitlab-binding': {
            options: [
                { flag: '--setting', key: 'setting', required: true },
                { flag: '--project', key: 'project', required: true },
                { flag: '--repository', key: 'repository', required: true },
                { flag: '--monorepo', key: 'monorepo', required: true },
            ],
            run: (service, input) => service.setGitlabBinding({ setting: input.setting, project: input.project, repository: input.repository, monorepo: input.monorepo }),
        },
    }, deps.almSettingService);
}
