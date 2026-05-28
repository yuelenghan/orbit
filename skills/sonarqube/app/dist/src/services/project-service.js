import { CliError } from '../lib/errors.js';
import { compactRecord } from '../lib/object.js';
async function searchProjectComponents(client, input) {
    return client.get('/api/components/search', {
        q: input.query,
        qualifiers: input.qualifier ?? 'TRK',
        p: input.page,
        ps: input.pageSize,
    });
}
function normalizeProjectRef(ref) {
    return ref.trim();
}
function normalizeProjectName(name) {
    return name?.trim().toLowerCase();
}
function listMatchedKeys(components) {
    return components
        .map((component) => component.key)
        .filter((key) => typeof key === 'string' && key.length > 0)
        .join(', ');
}
export async function resolveProjectKey(client, ref) {
    const normalizedRef = normalizeProjectRef(ref);
    if (!normalizedRef) {
        throw new CliError('VALIDATION_ERROR', 'project reference cannot be empty');
    }
    const response = await searchProjectComponents(client, {
        query: normalizedRef,
        qualifier: 'TRK',
        page: 1,
        pageSize: 20,
    });
    const components = response.components ?? [];
    const exactKeyMatch = components.find((component) => component.key === normalizedRef);
    if (exactKeyMatch?.key) {
        return exactKeyMatch.key;
    }
    const exactNameMatches = components.filter((component) => normalizeProjectName(component.name) === normalizedRef.toLowerCase());
    if (exactNameMatches.length === 1 && exactNameMatches[0]?.key) {
        return exactNameMatches[0].key;
    }
    if (exactNameMatches.length > 1) {
        throw new CliError('VALIDATION_ERROR', `project name '${normalizedRef}' is ambiguous; matched keys: ${listMatchedKeys(exactNameMatches)}`);
    }
    return normalizedRef;
}
export async function resolveProjectKeys(client, refs) {
    const normalizedRefs = refs
        .split(',')
        .map((ref) => normalizeProjectRef(ref))
        .filter((ref) => ref.length > 0);
    if (normalizedRefs.length === 0) {
        throw new CliError('VALIDATION_ERROR', 'project reference cannot be empty');
    }
    const resolvedKeys = [];
    for (const ref of normalizedRefs) {
        resolvedKeys.push(await resolveProjectKey(client, ref));
    }
    return resolvedKeys.join(',');
}
export async function resolveOptionalProjectKey(client, ref) {
    return ref === undefined ? undefined : resolveProjectKey(client, ref);
}
export async function resolveOptionalProjectKeys(client, refs) {
    return refs === undefined ? undefined : resolveProjectKeys(client, refs);
}
export function createProjectService(client) {
    return {
        async searchProjects(input) {
            return searchProjectComponents(client, input);
        },
        async getProject(input) {
            const projectKey = await resolveProjectKey(client, input.project);
            const response = await client.get('/api/components/show', {
                component: projectKey,
            });
            const component = response.component ?? response;
            return {
                key: component.key,
                name: component.name,
                qualifier: component.qualifier,
            };
        },
        async adminSearchProjects(input) {
            return client.get('/api/projects/search', compactRecord({
                q: input.query,
                analyzedBefore: input.analyzedBefore,
                onProvisionedOnly: input.onProvisionedOnly,
                projectKeys: await resolveOptionalProjectKeys(client, input.projectKeys),
                projects: await resolveOptionalProjectKeys(client, input.projects),
                qualifiers: input.qualifier,
                p: input.page,
                ps: input.pageSize,
            }));
        },
        async createProject(input) {
            await client.post('/api/projects/create', undefined, compactRecord({
                project: input.project,
                name: input.name,
                mainBranch: input.mainBranch,
                visibility: input.visibility,
                newCodeDefinitionType: input.newCodeType,
                newCodeDefinitionValue: input.newCodeValue,
            }));
            return {
                action: 'create',
                project: {
                    key: input.project,
                    name: input.name,
                    mainBranch: input.mainBranch,
                    visibility: input.visibility,
                },
            };
        },
        async deleteProject(input) {
            const projectKey = await resolveProjectKey(client, input.project);
            await client.post('/api/projects/delete', undefined, { project: projectKey });
            return {
                action: 'delete',
                projectKey,
            };
        },
        async bulkDeleteProjects(input) {
            const resolvedProjects = await resolveOptionalProjectKeys(client, input.projects);
            await client.post('/api/projects/bulk_delete', undefined, compactRecord({
                analyzedBefore: input.analyzedBefore,
                onProvisionedOnly: input.onProvisionedOnly,
                projects: resolvedProjects,
                q: input.query,
                qualifiers: input.qualifier,
            }));
            return {
                action: 'bulk-delete',
                filters: {
                    analyzedBefore: input.analyzedBefore,
                    onProvisionedOnly: input.onProvisionedOnly,
                    projects: resolvedProjects,
                    query: input.query,
                    qualifier: input.qualifier,
                },
            };
        },
        async updateProjectKey(input) {
            const from = await resolveProjectKey(client, input.from);
            await client.post('/api/projects/update_key', undefined, {
                from,
                to: input.to,
            });
            return {
                action: 'update-key',
                from,
                to: input.to,
            };
        },
        async updateProjectVisibility(input) {
            const projectKey = await resolveProjectKey(client, input.project);
            await client.post('/api/projects/update_visibility', undefined, {
                project: projectKey,
                visibility: input.visibility,
            });
            return {
                action: 'update-visibility',
                projectKey,
                visibility: input.visibility,
            };
        },
        async exportFindings(input) {
            const projectKey = await resolveProjectKey(client, input.project);
            return client.get('/api/projects/export_findings', compactRecord({
                project: projectKey,
                branch: input.branch,
                pullRequest: input.pullRequest,
            }));
        },
        async getProjectLicenseUsage() {
            return client.get('/api/projects/license_usage');
        },
        async getAiCodeStatus(input) {
            const projectKey = await resolveProjectKey(client, input.project);
            const response = await client.get('/api/projects/get_contains_ai_code', {
                project: projectKey,
            });
            return {
                projectKey,
                containsAiCode: response.contains_ai_code ?? response.containsAiCode ?? false,
            };
        },
        async setAiCodeStatus(input) {
            const projectKey = await resolveProjectKey(client, input.project);
            await client.post('/api/projects/set_contains_ai_code', undefined, {
                project: projectKey,
                contains_ai_code: input.containsAiCode,
            });
            return {
                action: 'set-ai-code-status',
                projectKey,
                containsAiCode: input.containsAiCode,
            };
        },
    };
}
