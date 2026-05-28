import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CliError } from '../lib/errors.js';
import { buildPagedPath, parseNextStart } from '../lib/pagination.js';
import { createAttachmentService } from './attachment-service.js';
import { mapIdentityUser } from './identity-user-shape.js';
import { createPageLabelService } from './page-label-service.js';
import { createPagePropertyService } from './page-property-service.js';
import { createPageRestrictionService } from './page-restriction-service.js';
function mapPageSummary(page) {
    return {
        id: page.id,
        title: page.title,
        type: page.type,
        status: page.status,
        space: page.space,
        version: page.version?.number,
        url: page._links?.webui,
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
function mapPagedPageCollection(response, params) {
    const results = (response.results ?? []).map(mapPageSummary);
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
function isNotFoundError(error) {
    return error instanceof CliError && error.code === 'NOT_FOUND';
}
export function createPageService(client) {
    const attachments = createAttachmentService(client);
    const labels = createPageLabelService(client);
    const properties = createPagePropertyService(client);
    const restrictions = createPageRestrictionService(client);
    return {
        async get(params) {
            const expand = params.expand && params.expand.length > 0 ? params.expand.join(',') : 'space,body.storage,version';
            const page = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}?expand=${encodeURIComponent(expand)}`);
            const hasExpand = (value) => params.expand?.includes(value) ?? false;
            return {
                id: page.id,
                title: page.title,
                type: page.type,
                status: page.status,
                space: page.space,
                version: page.version?.number,
                body: {
                    storage: {
                        value: page.body?.storage?.value,
                        representation: page.body?.storage?.representation,
                    },
                },
                ...(page.ancestors ? { ancestors: page.ancestors } : {}),
                ...(hasExpand('metadata.labels')
                    ? {
                        metadata: {
                            labels: {
                                results: (page.metadata?.labels?.results ?? []).map(mapLabel),
                                count: (page.metadata?.labels?.results ?? []).length,
                                start: page.metadata?.labels?.start ?? 0,
                                limit: page.metadata?.labels?.limit ?? (page.metadata?.labels?.results ?? []).length,
                                hasMore: Boolean(page.metadata?.labels?._links?.next),
                                ...(parseNextStart(page.metadata?.labels?._links?.next) !== undefined
                                    ? { nextStart: parseNextStart(page.metadata?.labels?._links?.next) }
                                    : {}),
                            },
                        },
                    }
                    : {}),
                ...(hasExpand('children.page') && page.children?.page
                    ? { children: { page: mapPagedPageCollection(page.children.page, { start: 0, limit: 25 }) } }
                    : {}),
                ...(hasExpand('descendants.page') && page.descendants?.page
                    ? { descendants: { page: mapPagedPageCollection(page.descendants.page, { start: 0, limit: 25 }) } }
                    : {}),
                url: page._links?.webui,
            };
        },
        async create(params) {
            const page = await client.post('/rest/api/content', {
                type: 'page',
                title: params.title,
                ...(params.parentId ? { ancestors: [{ id: params.parentId }] } : {}),
                space: { key: params.spaceKey },
                body: {
                    storage: {
                        value: params.body,
                        representation: 'storage',
                    },
                },
            });
            return mapPageSummary(page);
        },
        async update(params) {
            const page = await client.put(`/rest/api/content/${encodeURIComponent(params.id)}`, {
                id: params.id,
                type: 'page',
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
            return mapPageSummary(page);
        },
        async move(params) {
            const current = await this.get({ id: params.id });
            const currentVersion = current.version;
            if (!Number.isInteger(currentVersion) || currentVersion === undefined) {
                throw new CliError('REQUEST_FAILED', `page move could not determine current version for page ${params.id}`);
            }
            if (params.version !== currentVersion) {
                throw new CliError('CONFLICT_ERROR', `page move version mismatch: expected current version ${params.version} but found ${currentVersion}`);
            }
            const page = await client.put(`/rest/api/content/${encodeURIComponent(params.id)}`, {
                id: params.id,
                type: 'page',
                title: current.title,
                ...(current.space?.key ? { space: { key: current.space.key } } : {}),
                ancestors: [{ id: params.parentId }],
                body: {
                    storage: {
                        value: current.body.storage.value,
                        representation: current.body.storage.representation,
                    },
                },
                version: {
                    number: currentVersion + 1,
                },
            });
            return mapPageSummary(page);
        },
        async reorder(params) {
            const mappedPosition = params.position === 'before' ? 'above' : params.position === 'after' ? 'below' : 'append';
            const body = new URLSearchParams({
                pageId: params.id,
                position: mappedPosition,
                targetId: params.targetId,
                mode: 'LEGACY',
            });
            await client.postUrlEncoded(`/pages/movepage.action`, body, {
                'X-Requested-With': 'XMLHttpRequest',
                'X-Atlassian-Token': 'no-check',
            });
            return {
                id: params.id,
                position: params.position,
                targetId: params.targetId,
                reordered: true,
            };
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
        async copy(params) {
            const destination = params.parentId
                ? { type: 'parent_page', value: params.parentId }
                : { type: 'space', value: params.targetSpaceKey };
            try {
                const response = await client.post(`/rest/api/content/${encodeURIComponent(params.id)}/pagehierarchy/copy`, {
                    copyAttachments: params.copyAttachments,
                    copyPermissions: params.copyPermissions,
                    copyProperties: params.copyProperties,
                    copyLabels: params.copyLabels,
                    destination,
                    ...(params.title ? { pageTitle: params.title } : {}),
                });
                return {
                    taskId: response.id,
                    copiedFrom: params.id,
                    targetSpace: params.targetSpaceKey,
                };
            }
            catch (error) {
                if (!isNotFoundError(error)) {
                    throw error;
                }
            }
            const source = await this.get({ id: params.id });
            if (params.parentId) {
                await this.get({ id: params.parentId });
            }
            const sourceRestrictions = params.copyPermissions ? await restrictions.list({ id: params.id }) : undefined;
            if (sourceRestrictions &&
                sourceRestrictions.operations.some((operation) => operation.users.length > 0 || operation.groups.length > 0)) {
                throw new CliError('REQUEST_FAILED', `page copy fallback cannot copy restrictions for page ${params.id} on this Confluence instance`);
            }
            const sourceLabels = params.copyLabels ? await labels.listAll({ id: params.id, batchSize: 100 }) : undefined;
            const sourceProperties = params.copyProperties ? await properties.listAll({ id: params.id, batchSize: 100 }) : undefined;
            const sourceAttachments = params.copyAttachments ? await attachments.listAll({ pageId: params.id, batchSize: 100 }) : undefined;
            const title = params.title ?? source.title;
            if (!title) {
                throw new CliError('REQUEST_FAILED', `page copy fallback could not determine title for page ${params.id}`);
            }
            const created = await this.create({
                spaceKey: params.targetSpaceKey,
                title,
                body: source.body.storage.value ?? '',
                parentId: params.parentId,
            });
            const createdId = created.id;
            if (!createdId) {
                throw new CliError('REQUEST_FAILED', `page copy fallback created page without id for source ${params.id}`);
            }
            try {
                for (const label of sourceLabels?.results ?? []) {
                    if (label.name) {
                        await labels.add({ id: createdId, name: label.name });
                    }
                }
                for (const property of sourceProperties?.results ?? []) {
                    if (property.key !== undefined) {
                        await properties.set({ id: createdId, key: property.key, value: property.value });
                    }
                }
                if ((sourceAttachments?.results.length ?? 0) > 0) {
                    const outputDir = await mkdtemp(join(tmpdir(), 'confluence-page-copy-'));
                    try {
                        for (const attachment of sourceAttachments?.results ?? []) {
                            if (!attachment.id) {
                                continue;
                            }
                            const downloaded = await attachments.download({
                                pageId: params.id,
                                attachmentId: attachment.id,
                                outputDir,
                            });
                            await attachments.upload({
                                pageId: createdId,
                                filePath: downloaded.path,
                                comment: attachment.comment,
                            });
                        }
                    }
                    finally {
                        await rm(outputDir, { recursive: true, force: true });
                    }
                }
            }
            catch (error) {
                try {
                    await this.delete({ id: createdId, purgeTrashed: false });
                    await this.delete({ id: createdId, purgeTrashed: true });
                }
                catch {
                }
                throw error;
            }
            return {
                taskId: createdId,
                copiedFrom: params.id,
                targetSpace: params.targetSpaceKey,
            };
        },
        async trashListPage(params) {
            const response = await client.get(`/rest/api/content?type=page&status=trashed&spaceKey=${encodeURIComponent(params.spaceKey)}&start=${params.start}&limit=${params.limit}`);
            return mapPagedPageCollection(response, params);
        },
        async trashListAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.trashListPage({ spaceKey: params.spaceKey, start, limit: params.batchSize });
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
        async trashRestore(params) {
            const current = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}?status=trashed&expand=${encodeURIComponent('version')}`);
            if (current.status !== 'trashed') {
                throw new CliError('CONFLICT_ERROR', `page ${params.id} is not in trashed status (current status: ${current.status})`);
            }
            const currentVersion = current.version?.number;
            if (!Number.isInteger(currentVersion) || currentVersion === undefined) {
                throw new CliError('REQUEST_FAILED', `page trash restore could not determine current version for page ${params.id}`);
            }
            await client.put(`/rest/api/content/${encodeURIComponent(params.id)}`, {
                id: params.id,
                type: 'page',
                title: current.title,
                status: 'current',
                version: { number: currentVersion + 1 },
            });
            return {
                id: params.id,
                title: current.title,
                status: 'current',
                restored: true,
            };
        },
        async ancestors(params) {
            const page = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}?expand=ancestors`);
            return {
                results: (page.ancestors ?? []).map((item) => ({ id: item.id, title: item.title, type: item.type })),
                count: (page.ancestors ?? []).length,
            };
        },
        async childrenPage(params) {
            const response = await client.get(buildPagedPath(`/rest/api/content/${encodeURIComponent(params.id)}/child/page`, params));
            return mapPagedPageCollection(response, params);
        },
        async childrenAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.childrenPage({ id: params.id, start, limit: params.batchSize });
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
        async descendantsPage(params) {
            const targetCount = params.start + params.limit + 1;
            const collected = [];
            const queue = [params.id];
            while (queue.length > 0 && collected.length < targetCount) {
                const parentId = queue.shift();
                if (!parentId) {
                    continue;
                }
                let start = 0;
                while (collected.length < targetCount) {
                    const page = await this.childrenPage({ id: parentId, start, limit: params.limit });
                    collected.push(...page.results);
                    queue.push(...page.results.map((item) => item.id).filter((id) => Boolean(id)));
                    if (!page.hasMore) {
                        break;
                    }
                    start = page.nextStart ?? page.start + page.limit;
                }
            }
            const results = collected.slice(params.start, params.start + params.limit);
            const hasMore = collected.length > params.start + params.limit;
            const nextStart = hasMore ? params.start + results.length : undefined;
            return {
                results,
                count: results.length,
                start: params.start,
                limit: params.limit,
                hasMore,
                ...(nextStart !== undefined ? { nextStart } : {}),
            };
        },
        async descendantsAll(params) {
            const results = [];
            const queue = [params.id];
            while (queue.length > 0) {
                const parentId = queue.shift();
                if (!parentId) {
                    continue;
                }
                let start = 0;
                while (true) {
                    const page = await this.childrenPage({ id: parentId, start, limit: params.batchSize });
                    results.push(...page.results);
                    queue.push(...page.results.map((item) => item.id).filter((id) => Boolean(id)));
                    if (!page.hasMore) {
                        break;
                    }
                    start = page.nextStart ?? page.start + page.limit;
                }
            }
            return {
                results,
                count: results.length,
                fetchedAll: true,
            };
        },
        async history(params) {
            const page = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}?expand=${encodeURIComponent('history,version')}`);
            return {
                id: page.id,
                title: page.title,
                type: page.type,
                status: page.status,
                latestVersion: page.version?.number,
                created: {
                    when: page.history?.createdDate,
                    by: mapIdentityUser(page.history?.createdBy),
                },
                lastUpdated: {
                    number: page.history?.lastUpdated?.number,
                    when: page.history?.lastUpdated?.when,
                    message: page.history?.lastUpdated?.message,
                    minorEdit: page.history?.lastUpdated?.minorEdit,
                    by: mapIdentityUser(page.history?.lastUpdated?.by),
                },
                contributors: (page.history?.contributors?.publishers?.users ?? []).map(mapIdentityUser),
                url: page._links?.webui,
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
            const page = await client.get(`/rest/experimental/content/${encodeURIComponent(params.id)}/version/${params.version}?expand=${encodeURIComponent('content.body.storage')}`);
            return {
                id: page.content?.id,
                title: page.content?.title,
                type: page.content?.type,
                status: page.content?.status,
                version: page.number,
                body: {
                    storage: {
                        value: page.content?.body?.storage?.value,
                        representation: page.content?.body?.storage?.representation,
                    },
                },
                by: mapIdentityUser(page.by),
                when: page.when,
                message: page.message,
                url: page.content?._links?.webui,
            };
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
