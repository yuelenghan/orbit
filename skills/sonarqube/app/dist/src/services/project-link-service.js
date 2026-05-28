import { CliError } from '../lib/errors.js';
import { resolveProjectKey } from './project-service.js';
function normalizeLinkRef(ref) {
    return ref.trim();
}
function normalizeLinkName(name) {
    return name?.trim().toLowerCase();
}
async function searchProjectLinks(client, project) {
    return client.get('/api/project_links/search', {
        projectKey: project,
    });
}
async function resolveProjectLinkId(client, project, ref) {
    const normalizedRef = normalizeLinkRef(ref);
    if (!normalizedRef) {
        throw new CliError('VALIDATION_ERROR', 'project link reference cannot be empty');
    }
    const response = await searchProjectLinks(client, project);
    const links = response.links ?? [];
    const exactId = links.find((link) => link.id === normalizedRef);
    if (exactId?.id) {
        return exactId.id;
    }
    const exactNameMatches = links.filter((link) => normalizeLinkName(link.name) === normalizedRef.toLowerCase());
    if (exactNameMatches.length === 1 && exactNameMatches[0]?.id) {
        return exactNameMatches[0].id;
    }
    if (exactNameMatches.length > 1) {
        throw new CliError('VALIDATION_ERROR', `project link name '${normalizedRef}' is ambiguous; matched ids: ${exactNameMatches.map((link) => link.id).filter(Boolean).join(', ')}`);
    }
    return normalizedRef;
}
export function createProjectLinkService(client) {
    return {
        async listLinks(input) {
            return searchProjectLinks(client, await resolveProjectKey(client, input.project));
        },
        async createLink(input) {
            const project = await resolveProjectKey(client, input.project);
            await client.post('/api/project_links/create', undefined, {
                projectKey: project,
                name: input.name,
                url: input.url,
            });
            return {
                action: 'create',
                project,
                name: input.name,
                url: input.url,
            };
        },
        async deleteLink(input) {
            const project = await resolveProjectKey(client, input.project);
            const id = await resolveProjectLinkId(client, project, input.link);
            await client.post('/api/project_links/delete', undefined, { id });
            return {
                action: 'delete',
                project,
                id,
            };
        },
    };
}
