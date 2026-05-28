import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseNextStart } from '../lib/pagination.js';
const SYNC_COMPAT_ASYNC_ID_PREFIX = 'sync:';
const DEFAULT_COMPATIBILITY_CACHE_DIR = join(tmpdir(), 'confluence-cli', 'content-convert-compat');
const COMPATIBILITY_CACHE_TTL_MS = 15 * 60 * 1000;
const COMPATIBILITY_CACHE_MAX_ENTRIES = 100;
function getCompatibilityCacheFilePath(cacheDir, id) {
    return join(cacheDir, `${id}.json`);
}
async function pruneCompatibilityCache(cacheDir) {
    await mkdir(cacheDir, { recursive: true });
    let entries;
    try {
        entries = await readdir(cacheDir, { withFileTypes: true, encoding: 'utf8' });
    }
    catch (error) {
        if (shouldIgnoreCompatibilityCacheReaddirError(error)) {
            return;
        }
        throw error;
    }
    const now = Date.now();
    const files = await Promise.all(entries
        .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
        .map(async (entry) => {
        const path = join(cacheDir, entry.name);
        try {
            const fileStat = await stat(path);
            return {
                path,
                modifiedTimeMs: fileStat.mtimeMs,
                expired: now - fileStat.mtimeMs > COMPATIBILITY_CACHE_TTL_MS,
            };
        }
        catch (error) {
            if (shouldIgnoreCompatibilityCacheStatError(error)) {
                return undefined;
            }
            throw error;
        }
    }));
    const existingFiles = files.filter((file) => file !== undefined);
    await Promise.all(existingFiles.filter((file) => file.expired).map(async (file) => {
        try {
            await rm(file.path, { force: true });
        }
        catch (error) {
            if (!shouldIgnoreCompatibilityCacheDeleteError(error)) {
                throw error;
            }
        }
    }));
    const remaining = existingFiles.filter((file) => !file.expired).sort((left, right) => right.modifiedTimeMs - left.modifiedTimeMs);
    const overflow = remaining.slice(COMPATIBILITY_CACHE_MAX_ENTRIES);
    await Promise.all(overflow.map(async (file) => {
        try {
            await rm(file.path, { force: true });
        }
        catch (error) {
            if (!shouldIgnoreCompatibilityCacheDeleteError(error)) {
                throw error;
            }
        }
    }));
}
async function writeCompatibilityCacheRecord(cacheDir, record) {
    await pruneCompatibilityCache(cacheDir);
    await mkdir(cacheDir, { recursive: true });
    const cachePath = getCompatibilityCacheFilePath(cacheDir, record.id);
    const tempPath = join(cacheDir, `.${record.id}.${process.pid}.${randomUUID()}.tmp`);
    try {
        await writeFile(tempPath, `${JSON.stringify(record)}\n`, 'utf8');
        await rename(tempPath, cachePath);
    }
    catch (error) {
        try {
            await rm(tempPath, { force: true });
        }
        catch (cleanupError) {
            if (!shouldIgnoreCompatibilityCacheDeleteError(cleanupError)) {
                throw cleanupError;
            }
        }
        if (shouldIgnoreCompatibilityCacheWriteError(error)
            || shouldIgnoreCompatibilityCacheRenameError(error)
            || shouldIgnoreCompatibilityCacheMkdirError(error)) {
            return;
        }
        throw error;
    }
}
async function readCompatibilityCacheRecord(cacheDir, id) {
    const cachePath = getCompatibilityCacheFilePath(cacheDir, id);
    let fileStat;
    try {
        fileStat = await stat(cachePath);
    }
    catch (error) {
        if (shouldIgnoreCompatibilityCacheReadError(error) || shouldIgnoreCompatibilityCacheStatError(error)) {
            return undefined;
        }
        throw error;
    }
    if (Date.now() - fileStat.mtimeMs > COMPATIBILITY_CACHE_TTL_MS) {
        try {
            await rm(cachePath, { force: true });
        }
        catch (error) {
            if (!shouldIgnoreCompatibilityCacheDeleteError(error)) {
                throw error;
            }
        }
        return undefined;
    }
    let raw;
    try {
        raw = await readFile(cachePath, 'utf8');
    }
    catch (error) {
        if (shouldIgnoreCompatibilityCacheReadError(error)) {
            return undefined;
        }
        throw error;
    }
    try {
        const parsed = JSON.parse(raw);
        if (parsed.id !== id || !parsed.result || typeof parsed.result !== 'object') {
            try {
                await rm(cachePath, { force: true });
            }
            catch (error) {
                if (!shouldIgnoreCompatibilityCacheDeleteError(error)) {
                    throw error;
                }
            }
            return undefined;
        }
        return parsed;
    }
    catch {
        try {
            await rm(cachePath, { force: true });
        }
        catch (error) {
            if (!shouldIgnoreCompatibilityCacheDeleteError(error)) {
                throw error;
            }
        }
        return undefined;
    }
}
function mapCompatibilityRecordAsAsync(record) {
    return {
        id: record.id,
        status: 'COMPLETE',
        value: record.result.value,
        representation: record.result.representation,
        completed: true,
        async: true,
    };
}
function createSyncCompatAsyncId() {
    return `${SYNC_COMPAT_ASYNC_ID_PREFIX}${randomUUID()}`;
}
async function mapSyncResultAsAsync(params) {
    const id = createSyncCompatAsyncId();
    await writeCompatibilityCacheRecord(params.cacheDir, {
        id,
        result: {
            representation: params.result.representation,
            value: params.result.value,
        },
    });
    return {
        id,
        status: 'COMPLETE',
        value: params.result.value,
        representation: params.result.representation,
        completed: true,
        async: true,
    };
}
async function readSyncCompatAsyncResult(params) {
    if (!params.id.startsWith(SYNC_COMPAT_ASYNC_ID_PREFIX)) {
        return undefined;
    }
    const record = await readCompatibilityCacheRecord(params.cacheDir, params.id);
    return record ? mapCompatibilityRecordAsAsync(record) : undefined;
}
function getCompatibilityCacheDir(options) {
    return options?.compatibilityCacheDir ?? DEFAULT_COMPATIBILITY_CACHE_DIR;
}
function normalizeCompatibilityId(response, requestedId) {
    if (response.id ?? response.asyncId ?? response.renderTaskId) {
        return response;
    }
    return {
        ...response,
        id: requestedId,
    };
}
function mapLegacyAsyncConversion(response, requestedId) {
    return mapAsyncConversion(normalizeCompatibilityId(response, requestedId));
}
function isErrnoException(error) {
    return typeof error === 'object' && error !== null && 'code' in error;
}
function shouldIgnoreCompatibilityCacheReadError(error) {
    return isErrnoException(error) && error.code === 'ENOENT';
}
function shouldIgnoreCompatibilityCacheDeleteError(error) {
    return isErrnoException(error) && error.code === 'ENOENT';
}
function shouldIgnoreCompatibilityCacheStatError(error) {
    return isErrnoException(error) && error.code === 'ENOENT';
}
function shouldIgnoreCompatibilityCacheWriteError(error) {
    return isErrnoException(error) && error.code === 'ENOENT';
}
function shouldIgnoreCompatibilityCacheRenameError(error) {
    return isErrnoException(error) && error.code === 'ENOENT';
}
function shouldIgnoreCompatibilityCacheMkdirError(error) {
    return isErrnoException(error) && error.code === 'ENOENT';
}
function shouldIgnoreCompatibilityCacheReaddirError(error) {
    return isErrnoException(error) && error.code === 'ENOENT';
}
function mapTemplate(template) {
    return {
        id: template.templateId ?? template.contentTemplateId ?? template.id,
        name: template.name,
        contentType: template.templateType,
        description: template.description,
        space: template.space,
        body: template.body,
    };
}
function mapContent(content) {
    return {
        id: content.id,
        title: content.title,
        type: content.type,
        status: content.status,
        space: content.space,
        version: content.version?.number,
        body: {
            storage: {
                value: content.body?.storage?.value,
                representation: content.body?.storage?.representation,
            },
        },
        url: content._links?.webui,
    };
}
function isConversionComplete(status) {
    if (!status) {
        return false;
    }
    return status === 'COMPLETE' || status === 'COMPLETED' || status === 'SUCCESS' || status === 'FINISHED';
}
function buildTemplateListPath(basePath, params) {
    const query = new URLSearchParams();
    if (params.spaceKey) {
        query.set('spaceKey', params.spaceKey);
    }
    query.set('start', String(params.start));
    query.set('limit', String(params.limit));
    return `${basePath}?${query.toString()}`;
}
function buildConvertPath(basePath, params) {
    const query = new URLSearchParams();
    if (params.expand && params.expand.length > 0) {
        query.set('expand', params.expand.join(','));
    }
    if (params.allowCache !== undefined) {
        query.set('allowCache', String(params.allowCache));
    }
    const queryString = query.toString();
    return queryString.length > 0 ? `${basePath}?${queryString}` : basePath;
}
function toConvertBody(params) {
    return {
        representation: params.from,
        value: params.value,
        ...(params.contentId ? { content: { id: params.contentId } } : {}),
    };
}
function mapAsyncConversion(response) {
    return {
        id: response.id ?? response.asyncId ?? response.renderTaskId,
        status: response.status,
        value: response.value,
        representation: response.representation,
        completed: isConversionComplete(response.status),
        async: true,
    };
}
function buildLegacyAsyncConvertPath(basePath, params) {
    const query = new URLSearchParams();
    if (params.expand && params.expand.length > 0) {
        query.set('expand', params.expand.join(','));
    }
    if (params.allowCache !== undefined) {
        query.set('allowCache', String(params.allowCache));
    }
    const queryString = query.toString();
    return queryString.length > 0 ? `${basePath}?${queryString}` : basePath;
}
function buildSyncCompatConvertPath(basePath, params) {
    const query = new URLSearchParams();
    if (params.allowCache !== undefined) {
        query.set('allowCache', String(params.allowCache));
    }
    if (params.expand && params.expand.length > 0) {
        query.set('expand', params.expand.join(','));
    }
    const queryString = query.toString();
    return queryString.length > 0 ? `${basePath}?${queryString}` : basePath;
}
export function createContentService(client, options) {
    const compatibilityCacheDir = getCompatibilityCacheDir(options);
    return {
        async convertSync(params) {
            const result = await client.post(buildConvertPath(`/rest/api/contentbody/convert/${encodeURIComponent(params.to)}`, {
                expand: params.expand,
            }), toConvertBody(params));
            return {
                representation: result.representation,
                value: result.value,
                webresource: result.webresource,
                async: false,
            };
        },
        async convertAsync(params) {
            const result = await client.post(buildSyncCompatConvertPath(`/rest/api/contentbody/convert/${encodeURIComponent(params.to)}`, {
                allowCache: params.allowCache,
                expand: params.expand,
            }), toConvertBody(params));
            return mapSyncResultAsAsync({
                result,
                cacheDir: compatibilityCacheDir,
            });
        },
        async convertAsyncStatus(params) {
            const compatibilityResult = await readSyncCompatAsyncResult({
                cacheDir: compatibilityCacheDir,
                id: params.id,
            });
            if (compatibilityResult) {
                return compatibilityResult;
            }
            const result = await client.get(buildLegacyAsyncConvertPath(`/rest/api/contentbody/convert/async/${encodeURIComponent(params.id)}`, {}));
            return mapLegacyAsyncConversion(result, params.id);
        },
        async listTemplatesPage(params) {
            const response = await client.get(buildTemplateListPath(`/rest/api/template/${params.contentType}`, params));
            const results = (response.results ?? []).map(mapTemplate);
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
        },
        async listTemplatesAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.listTemplatesPage({
                    contentType: params.contentType,
                    spaceKey: params.spaceKey,
                    start,
                    limit: params.batchSize,
                });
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
        async getTemplate(params) {
            const template = await client.get(`/rest/api/template/${encodeURIComponent(params.id)}`);
            return mapTemplate(template);
        },
        async listBlueprintsPage(params) {
            const response = await client.get(buildTemplateListPath('/rest/api/template/blueprint', params));
            const results = (response.results ?? []).map((item) => mapTemplate({ ...item, templateType: item.templateType ?? 'blueprint' }));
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
        },
        async listBlueprintsAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.listBlueprintsPage({
                    spaceKey: params.spaceKey,
                    start,
                    limit: params.batchSize,
                });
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
        async instantiateBlueprint(params) {
            const query = new URLSearchParams();
            if (params.expand && params.expand.length > 0) {
                query.set('expand', params.expand.join(','));
            }
            const path = `/rest/api/content/blueprint/instance/${encodeURIComponent(params.draftId)}${query.toString() ? `?${query.toString()}` : ''}`;
            const content = await client.post(path, {
                title: params.title,
                space: { key: params.spaceKey },
                ...(params.parentId ? { ancestors: [{ id: params.parentId }] } : {}),
            });
            return {
                ...mapContent(content),
                published: true,
            };
        },
        async getDraft(params) {
            const content = await client.get(`/rest/api/content/${encodeURIComponent(params.id)}?status=draft&expand=${encodeURIComponent('space,version,body.storage')}`);
            return {
                ...mapContent(content),
                draft: true,
                sharedDraft: params.shared,
            };
        },
        async updateDraft(params) {
            const current = await this.getDraft({ id: params.id, shared: params.shared });
            const content = await client.put(`/rest/api/content/${encodeURIComponent(params.id)}?status=draft`, {
                id: params.id,
                type: current.type ?? 'page',
                status: 'draft',
                title: params.title,
                ...(current.space?.key ? { space: { key: current.space.key } } : {}),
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
            return {
                ...mapContent(content),
                draft: true,
                sharedDraft: params.shared,
            };
        },
        async publishDraft(params) {
            const current = await this.getDraft({ id: params.id, shared: params.shared });
            const content = await client.put(`/rest/api/content/${encodeURIComponent(params.id)}`, {
                id: params.id,
                type: current.type ?? 'page',
                status: 'current',
                title: params.title,
                ...(current.space?.key ? { space: { key: current.space.key } } : {}),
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
            return {
                ...mapContent(content),
                published: true,
                sharedDraft: params.shared,
            };
        },
        async discardDraft(params) {
            await client.delete(`/rest/api/content/${encodeURIComponent(params.id)}?status=draft`);
            return {
                id: params.id,
                discarded: true,
                status: 'draft',
                sharedDraft: params.shared,
            };
        },
    };
}
