import { buildPagedPath, parseNextStart } from '../lib/pagination.js';
import { mapIdentityUser } from './identity-user-shape.js';
import { createPageLabelService } from './page-label-service.js';
import { createPagePropertyService } from './page-property-service.js';
import { createPageRestrictionService } from './page-restriction-service.js';
function mapBlogpostSummary(blogpost) {
    return {
        id: blogpost.id,
        title: blogpost.title,
        type: blogpost.type,
        status: blogpost.status,
        space: blogpost.space,
        version: blogpost.version?.number,
        url: blogpost._links?.webui,
    };
}
function mapLabel(label) {
    return {
        id: label.id,
        prefix: label.prefix,
        name: label.name,
    };
}
function parseWatchStatus(response) {
    if (typeof response === 'boolean') {
        return response;
    }
    return response.watching ?? response.isWatching ?? response.watchingUser ?? false;
}
function buildContentWatchPath(id) {
    return `/rest/api/user/watch/content/${encodeURIComponent(id)}`;
}
function mapVersionSummary(item) {
    return {
        number: item.number,
        when: item.when,
        message: item.message,
        minorEdit: item.minorEdit,
        by: mapIdentityUser(item.by),
    };
}
function mapPagedVersionsCollection(response, params) {
    const results = (response.results ?? []).map(mapVersionSummary);
    const hasMore = Boolean(response._links?.next);
    const nextStart = parseNextStart(response._links?.next);
    return {
        results,
        count: results.length,
        start: response.start ?? params.start,
        limit: response.limit ?? params.limit,
        hasMore,
        ...(hasMore && nextStart !== undefined ? { nextStart } : {}),
    };
}
export function createBlogpostService(client) {
    const labels = createPageLabelService(client);
    const properties = createPagePropertyService(client);
    const restrictions = createPageRestrictionService(client);
    return {
        async get(params) {
            const expand = params.expand && params.expand.length > 0 ? params.expand.join(',') : 'space,body.storage,version';
            const blogpost = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}?expand=${encodeURIComponent(expand)}`);
            return {
                id: blogpost.id,
                title: blogpost.title,
                type: blogpost.type,
                status: blogpost.status,
                space: blogpost.space,
                version: blogpost.version?.number,
                body: {
                    storage: {
                        value: blogpost.body?.storage?.value,
                        representation: blogpost.body?.storage?.representation,
                    },
                },
                ...(params.expand?.includes('metadata.labels')
                    ? {
                        metadata: {
                            labels: {
                                results: (blogpost.metadata?.labels?.results ?? []).map(mapLabel),
                                count: (blogpost.metadata?.labels?.results ?? []).length,
                                start: blogpost.metadata?.labels?.start ?? 0,
                                limit: blogpost.metadata?.labels?.limit ?? (blogpost.metadata?.labels?.results ?? []).length,
                                hasMore: Boolean(blogpost.metadata?.labels?._links?.next),
                                ...(parseNextStart(blogpost.metadata?.labels?._links?.next) !== undefined
                                    ? { nextStart: parseNextStart(blogpost.metadata?.labels?._links?.next) }
                                    : {}),
                            },
                        },
                    }
                    : {}),
                url: blogpost._links?.webui,
            };
        },
        async create(params) {
            const blogpost = await client.post('/rest/api/content', {
                type: 'blogpost',
                title: params.title,
                space: { key: params.spaceKey },
                body: {
                    storage: {
                        value: params.body,
                        representation: 'storage',
                    },
                },
            });
            return mapBlogpostSummary(blogpost);
        },
        async update(params) {
            const blogpost = await client.put(`/rest/api/content/${encodeURIComponent(params.id)}`, {
                id: params.id,
                type: 'blogpost',
                title: params.title,
                ...(params.spaceKey ? { space: { key: params.spaceKey } } : {}),
                body: {
                    storage: {
                        value: params.body,
                        representation: 'storage',
                    },
                },
                version: {
                    number: params.version,
                },
            });
            return mapBlogpostSummary(blogpost);
        },
        async delete(params) {
            const path = params.purgeTrashed
                ? `/rest/api/content/${encodeURIComponent(params.id)}?status=trashed`
                : `/rest/api/content/${encodeURIComponent(params.id)}`;
            await client.delete(path);
            return {
                id: params.id,
                deleted: true,
                purgeTrashed: params.purgeTrashed,
            };
        },
        async history(params) {
            const blogpost = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}?expand=${encodeURIComponent('history,version')}`);
            return {
                id: blogpost.id,
                title: blogpost.title,
                type: blogpost.type,
                status: blogpost.status,
                latestVersion: blogpost.version?.number,
                created: {
                    when: blogpost.history?.createdDate,
                    by: mapIdentityUser(blogpost.history?.createdBy),
                },
                lastUpdated: {
                    number: blogpost.history?.lastUpdated?.number,
                    when: blogpost.history?.lastUpdated?.when,
                    message: blogpost.history?.lastUpdated?.message,
                    minorEdit: blogpost.history?.lastUpdated?.minorEdit,
                    by: mapIdentityUser(blogpost.history?.lastUpdated?.by),
                },
                contributors: (blogpost.history?.contributors?.publishers?.users ?? []).map(mapIdentityUser),
                url: blogpost._links?.webui,
            };
        },
        async versionsPage(params) {
            const response = await client.get(buildPagedPath(`/rest/experimental/content/${encodeURIComponent(params.id)}/version`, params));
            return mapPagedVersionsCollection(response, params);
        },
        async versionsAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.versionsPage({ id: params.id, start, limit: params.batchSize });
                results.push(...page.results);
                if (!page.hasMore) {
                    break;
                }
                start = page.nextStart ?? page.start + page.limit;
            }
            return {
                results,
                count: results.length,
                fetchedAll: true,
            };
        },
        async version(params) {
            const blogpost = await client.get(`/rest/experimental/content/${encodeURIComponent(params.id)}/version/${params.version}?expand=${encodeURIComponent('content.body.storage')}`);
            return {
                id: blogpost.content?.id,
                title: blogpost.content?.title,
                type: blogpost.content?.type,
                status: blogpost.content?.status,
                version: blogpost.number,
                body: {
                    storage: {
                        value: blogpost.content?.body?.storage?.value,
                        representation: blogpost.content?.body?.storage?.representation,
                    },
                },
                by: mapIdentityUser(blogpost.by),
                when: blogpost.when,
                message: blogpost.message,
                url: blogpost.content?._links?.webui,
            };
        },
        async labelsPage(params) {
            return labels.listPage(params);
        },
        async labelsAll(params) {
            return labels.listAll(params);
        },
        async labelsAdd(params) {
            return labels.add(params);
        },
        async labelsRemove(params) {
            return labels.remove(params);
        },
        async propertiesPage(params) {
            return properties.listPage(params);
        },
        async propertiesAll(params) {
            return properties.listAll(params);
        },
        async propertiesGet(params) {
            return properties.get(params);
        },
        async propertiesSet(params) {
            return properties.set(params);
        },
        async propertiesDelete(params) {
            return properties.delete(params);
        },
        async restrictionsList(params) {
            return restrictions.list(params);
        },
        async restrictionsGet(params) {
            return restrictions.get(params);
        },
        async restrictionsSet(params) {
            return restrictions.set(params);
        },
        async restrictionsAddUser(params) {
            return restrictions.addUser(params);
        },
        async restrictionsRemoveUser(params) {
            return restrictions.removeUser(params);
        },
        async restrictionsAddGroup(params) {
            return restrictions.addGroup(params);
        },
        async restrictionsRemoveGroup(params) {
            return restrictions.removeGroup(params);
        },
        async watchStatus(params) {
            const response = await client.get(buildContentWatchPath(params.id));
            return {
                id: params.id,
                watching: parseWatchStatus(response),
            };
        },
        async watchAdd(params) {
            await client.post(buildContentWatchPath(params.id), {});
            return {
                id: params.id,
                watching: true,
            };
        },
        async watchRemove(params) {
            await client.delete(buildContentWatchPath(params.id));
            return {
                id: params.id,
                watching: false,
            };
        },
    };
}
