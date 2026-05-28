import { compactRecord } from '../lib/object.js';
import { resolveOptionalProjectKey, resolveOptionalProjectKeys } from './project-service.js';
async function resolveProjectScope(client, input) {
    return compactRecord({
        projectKey: await resolveOptionalProjectKey(client, input.project),
        projectId: input.projectId,
    });
}
async function resolveTemplateScope(input) {
    return compactRecord({
        templateName: input.template,
        templateId: input.templateId,
    });
}
export function createPermissionService(client) {
    return {
        async addGroupPermission(input) {
            await client.post('/api/permissions/add_group', undefined, {
                groupName: input.group,
                permission: input.permission,
                ...(await resolveProjectScope(client, input)),
            });
            return { action: 'add-group', group: input.group, permission: input.permission };
        },
        async removeGroupPermission(input) {
            await client.post('/api/permissions/remove_group', undefined, {
                groupName: input.group,
                permission: input.permission,
                ...(await resolveProjectScope(client, input)),
            });
            return { action: 'remove-group', group: input.group, permission: input.permission };
        },
        async addUserPermission(input) {
            await client.post('/api/permissions/add_user', undefined, {
                login: input.login,
                permission: input.permission,
                ...(await resolveProjectScope(client, input)),
            });
            return { action: 'add-user', login: input.login, permission: input.permission };
        },
        async removeUserPermission(input) {
            await client.post('/api/permissions/remove_user', undefined, {
                login: input.login,
                permission: input.permission,
                ...(await resolveProjectScope(client, input)),
            });
            return { action: 'remove-user', login: input.login, permission: input.permission };
        },
        async listTemplates(input) {
            return client.get('/api/permissions/search_templates', compactRecord({
                q: input.query,
                p: input.page,
                ps: input.pageSize,
            }));
        },
        async createTemplate(input) {
            await client.post('/api/permissions/create_template', undefined, compactRecord({
                name: input.name,
                description: input.description,
                projectKeyPattern: input.projectKeyPattern,
            }));
            return { action: 'create-template', name: input.name };
        },
        async updateTemplate(input) {
            await client.post('/api/permissions/update_template', undefined, compactRecord({
                id: input.templateId,
                name: input.name,
                description: input.description,
                projectKeyPattern: input.projectKeyPattern,
            }));
            return { action: 'update-template', templateId: input.templateId };
        },
        async deleteTemplate(input) {
            await client.post('/api/permissions/delete_template', undefined, await resolveTemplateScope(input));
            return { action: 'delete-template', template: input.template, templateId: input.templateId };
        },
        async setDefaultTemplate(input) {
            await client.post('/api/permissions/set_default_template', undefined, compactRecord({
                qualifier: input.qualifier,
                ...(await resolveTemplateScope(input)),
            }));
            return { action: 'set-default-template' };
        },
        async applyTemplate(input) {
            await client.post('/api/permissions/apply_template', undefined, {
                ...(await resolveProjectScope(client, input)),
                ...(await resolveTemplateScope(input)),
            });
            return { action: 'apply-template' };
        },
        async bulkApplyTemplate(input) {
            await client.post('/api/permissions/bulk_apply_template', undefined, compactRecord({
                analyzedBefore: input.analyzedBefore,
                onProvisionedOnly: input.onProvisionedOnly,
                projects: await resolveOptionalProjectKeys(client, input.projects),
                q: input.query,
                qualifiers: input.qualifiers,
                ...(await resolveTemplateScope(input)),
            }));
            return { action: 'bulk-apply-template' };
        },
        async addGroupToTemplate(input) {
            await client.post('/api/permissions/add_group_to_template', undefined, {
                groupName: input.group,
                permission: input.permission,
                ...(await resolveTemplateScope(input)),
            });
            return { action: 'add-group-to-template' };
        },
        async removeGroupFromTemplate(input) {
            await client.post('/api/permissions/remove_group_from_template', undefined, {
                groupName: input.group,
                permission: input.permission,
                ...(await resolveTemplateScope(input)),
            });
            return { action: 'remove-group-from-template' };
        },
        async addUserToTemplate(input) {
            await client.post('/api/permissions/add_user_to_template', undefined, {
                login: input.login,
                permission: input.permission,
                ...(await resolveTemplateScope(input)),
            });
            return { action: 'add-user-to-template' };
        },
        async removeUserFromTemplate(input) {
            await client.post('/api/permissions/remove_user_from_template', undefined, {
                login: input.login,
                permission: input.permission,
                ...(await resolveTemplateScope(input)),
            });
            return { action: 'remove-user-from-template' };
        },
        async addProjectCreatorToTemplate(input) {
            await client.post('/api/permissions/add_project_creator_to_template', undefined, {
                permission: input.permission,
                ...(await resolveTemplateScope(input)),
            });
            return { action: 'add-project-creator-to-template' };
        },
        async removeProjectCreatorFromTemplate(input) {
            await client.post('/api/permissions/remove_project_creator_from_template', undefined, {
                permission: input.permission,
                ...(await resolveTemplateScope(input)),
            });
            return { action: 'remove-project-creator-from-template' };
        },
    };
}
