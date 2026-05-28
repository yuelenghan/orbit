import { assertAtLeastOne, runConfiguredCommand } from '../lib/command-parser.js';
function validateTemplateRef(input, action) {
    assertAtLeastOne(input, ['template', 'templateId'], `permission ${action} requires --template or --template-id`);
}
export async function runPermissionCommand(argv, deps) {
    return runConfiguredCommand(argv, 'permission', {
        'add-group': {
            options: [
                { flag: '--group', key: 'group', required: true },
                { flag: '--permission', key: 'permission', required: true },
                { flag: '--project', key: 'project' },
                { flag: '--project-id', key: 'projectId' },
            ],
            run: (service, input) => service.addGroupPermission({
                group: input.group,
                permission: input.permission,
                project: input.project,
                projectId: input.projectId,
            }),
        },
        'remove-group': {
            options: [
                { flag: '--group', key: 'group', required: true },
                { flag: '--permission', key: 'permission', required: true },
                { flag: '--project', key: 'project' },
                { flag: '--project-id', key: 'projectId' },
            ],
            run: (service, input) => service.removeGroupPermission({
                group: input.group,
                permission: input.permission,
                project: input.project,
                projectId: input.projectId,
            }),
        },
        'add-user': {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--permission', key: 'permission', required: true },
                { flag: '--project', key: 'project' },
                { flag: '--project-id', key: 'projectId' },
            ],
            run: (service, input) => service.addUserPermission({
                login: input.login,
                permission: input.permission,
                project: input.project,
                projectId: input.projectId,
            }),
        },
        'remove-user': {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--permission', key: 'permission', required: true },
                { flag: '--project', key: 'project' },
                { flag: '--project-id', key: 'projectId' },
            ],
            run: (service, input) => service.removeUserPermission({
                login: input.login,
                permission: input.permission,
                project: input.project,
                projectId: input.projectId,
            }),
        },
        'list-templates': {
            options: [
                { flag: '--query', key: 'query' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.listTemplates({ query: input.query, page: input.page, pageSize: input.pageSize }),
        },
        'create-template': {
            options: [
                { flag: '--name', key: 'name', required: true },
                { flag: '--description', key: 'description' },
                { flag: '--project-key-pattern', key: 'projectKeyPattern' },
            ],
            run: (service, input) => service.createTemplate({
                name: input.name,
                description: input.description,
                projectKeyPattern: input.projectKeyPattern,
            }),
        },
        'update-template': {
            options: [
                { flag: '--template-id', key: 'templateId', required: true },
                { flag: '--name', key: 'name' },
                { flag: '--description', key: 'description' },
                { flag: '--project-key-pattern', key: 'projectKeyPattern' },
            ],
            run: (service, input) => service.updateTemplate({
                templateId: input.templateId,
                name: input.name,
                description: input.description,
                projectKeyPattern: input.projectKeyPattern,
            }),
        },
        'delete-template': {
            options: [
                { flag: '--template', key: 'template' },
                { flag: '--template-id', key: 'templateId' },
            ],
            validate: (input) => validateTemplateRef(input, 'delete-template'),
            run: (service, input) => service.deleteTemplate({ template: input.template, templateId: input.templateId }),
        },
        'set-default-template': {
            options: [
                { flag: '--qualifier', key: 'qualifier' },
                { flag: '--template', key: 'template' },
                { flag: '--template-id', key: 'templateId' },
            ],
            validate: (input) => validateTemplateRef(input, 'set-default-template'),
            run: (service, input) => service.setDefaultTemplate({
                qualifier: input.qualifier,
                template: input.template,
                templateId: input.templateId,
            }),
        },
        'apply-template': {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--project-id', key: 'projectId' },
                { flag: '--template', key: 'template' },
                { flag: '--template-id', key: 'templateId' },
            ],
            validate: (input) => {
                assertAtLeastOne(input, ['project', 'projectId'], 'permission apply-template requires --project or --project-id');
                validateTemplateRef(input, 'apply-template');
            },
            run: (service, input) => service.applyTemplate({
                project: input.project,
                projectId: input.projectId,
                template: input.template,
                templateId: input.templateId,
            }),
        },
        'bulk-apply-template': {
            options: [
                { flag: '--template', key: 'template' },
                { flag: '--template-id', key: 'templateId' },
                { flag: '--analyzed-before', key: 'analyzedBefore' },
                { flag: '--on-provisioned-only', key: 'onProvisionedOnly' },
                { flag: '--projects', key: 'projects' },
                { flag: '--query', key: 'query' },
                { flag: '--qualifiers', key: 'qualifiers' },
            ],
            validate: (input) => validateTemplateRef(input, 'bulk-apply-template'),
            run: (service, input) => service.bulkApplyTemplate({
                template: input.template,
                templateId: input.templateId,
                analyzedBefore: input.analyzedBefore,
                onProvisionedOnly: input.onProvisionedOnly,
                projects: input.projects,
                query: input.query,
                qualifiers: input.qualifiers,
            }),
        },
        'add-group-to-template': {
            options: [
                { flag: '--group', key: 'group', required: true },
                { flag: '--permission', key: 'permission', required: true },
                { flag: '--template', key: 'template' },
                { flag: '--template-id', key: 'templateId' },
            ],
            validate: (input) => validateTemplateRef(input, 'add-group-to-template'),
            run: (service, input) => service.addGroupToTemplate({
                group: input.group,
                permission: input.permission,
                template: input.template,
                templateId: input.templateId,
            }),
        },
        'remove-group-from-template': {
            options: [
                { flag: '--group', key: 'group', required: true },
                { flag: '--permission', key: 'permission', required: true },
                { flag: '--template', key: 'template' },
                { flag: '--template-id', key: 'templateId' },
            ],
            validate: (input) => validateTemplateRef(input, 'remove-group-from-template'),
            run: (service, input) => service.removeGroupFromTemplate({
                group: input.group,
                permission: input.permission,
                template: input.template,
                templateId: input.templateId,
            }),
        },
        'add-user-to-template': {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--permission', key: 'permission', required: true },
                { flag: '--template', key: 'template' },
                { flag: '--template-id', key: 'templateId' },
            ],
            validate: (input) => validateTemplateRef(input, 'add-user-to-template'),
            run: (service, input) => service.addUserToTemplate({
                login: input.login,
                permission: input.permission,
                template: input.template,
                templateId: input.templateId,
            }),
        },
        'remove-user-from-template': {
            options: [
                { flag: '--login', key: 'login', required: true },
                { flag: '--permission', key: 'permission', required: true },
                { flag: '--template', key: 'template' },
                { flag: '--template-id', key: 'templateId' },
            ],
            validate: (input) => validateTemplateRef(input, 'remove-user-from-template'),
            run: (service, input) => service.removeUserFromTemplate({
                login: input.login,
                permission: input.permission,
                template: input.template,
                templateId: input.templateId,
            }),
        },
        'add-project-creator-to-template': {
            options: [
                { flag: '--permission', key: 'permission', required: true },
                { flag: '--template', key: 'template' },
                { flag: '--template-id', key: 'templateId' },
            ],
            validate: (input) => validateTemplateRef(input, 'add-project-creator-to-template'),
            run: (service, input) => service.addProjectCreatorToTemplate({
                permission: input.permission,
                template: input.template,
                templateId: input.templateId,
            }),
        },
        'remove-project-creator-from-template': {
            options: [
                { flag: '--permission', key: 'permission', required: true },
                { flag: '--template', key: 'template' },
                { flag: '--template-id', key: 'templateId' },
            ],
            validate: (input) => validateTemplateRef(input, 'remove-project-creator-from-template'),
            run: (service, input) => service.removeProjectCreatorFromTemplate({
                permission: input.permission,
                template: input.template,
                templateId: input.templateId,
            }),
        },
    }, deps.permissionService);
}
