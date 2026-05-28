import { createWriteStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { CliError } from '../lib/errors.js';
import { buildPagedPath, parseNextStart } from '../lib/pagination.js';
import { mapIdentityUser } from './identity-user-shape.js';
function mapAttachment(item) {
    return {
        id: item.id,
        title: item.title,
        type: item.type,
        status: item.status,
        download: item._links?.download,
        mediaType: item.metadata?.mediaType ?? item.extensions?.mediaType,
        fileSize: item.extensions?.fileSize === undefined ? undefined : Number(item.extensions.fileSize),
        comment: item.metadata?.comment ?? item.extensions?.comment,
        version: item.version?.number,
        url: item._links?.webui ?? item._links?.self,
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
function mapPagedVersionCollection(response, params) {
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
function buildAttachmentForm(params) {
    return readFile(params.filePath).then((bytes) => {
        const form = new FormData();
        form.set('file', new Blob([bytes]), basename(params.filePath));
        if (params.comment) {
            form.set('comment', params.comment);
        }
        return form;
    });
}
function isAttachmentListResponse(value) {
    return typeof value === 'object' && value !== null && 'results' in value;
}
function mapMutationResponse(response) {
    if (isAttachmentListResponse(response)) {
        return mapAttachment(response.results?.[0] ?? {});
    }
    return mapAttachment(response);
}
export function createAttachmentService(client) {
    return {
        async listPage(params) {
            const response = await client.get(`/rest/api/content/${encodeURIComponent(params.pageId)}/child/attachment?start=${params.start}&limit=${params.limit}`);
            const results = (response.results ?? []).map(mapAttachment);
            const nextStartMatch = response._links?.next?.match(/[?&]start=(\d+)/);
            return {
                results,
                count: results.length,
                start: response.start ?? params.start,
                limit: response.limit ?? params.limit,
                hasMore: Boolean(response._links?.next),
                ...(nextStartMatch ? { nextStart: Number(nextStartMatch[1]) } : {}),
            };
        },
        async listAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.listPage({ pageId: params.pageId, start, limit: params.batchSize });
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
        async get(params) {
            const response = await client.get(`/rest/api/content/${encodeURIComponent(params.attachmentId)}`);
            return {
                pageId: params.pageId,
                ...mapAttachment(response),
            };
        },
        async upload(params) {
            const form = await buildAttachmentForm({ filePath: params.filePath, comment: params.comment });
            const response = await client.postForm(`/rest/api/content/${encodeURIComponent(params.pageId)}/child/attachment`, form);
            return {
                pageId: params.pageId,
                results: (response.results ?? []).map(mapAttachment),
                count: (response.results ?? []).length,
            };
        },
        async versionsPage(params) {
            const response = await client.get(buildPagedPath(`/rest/experimental/content/${encodeURIComponent(params.attachmentId)}/version`, params));
            return mapPagedVersionCollection(response, params);
        },
        async versionsAll(params) {
            const results = [];
            let start = 0;
            while (true) {
                const page = await this.versionsPage({ attachmentId: params.attachmentId, start, limit: params.batchSize });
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
            const response = await client.get(`/rest/experimental/content/${encodeURIComponent(params.attachmentId)}/version/${params.version}?expand=content`);
            const content = mapAttachment(response.content ?? {});
            return {
                ...content,
                version: response.number ?? content.version,
                by: mapIdentityUser(response.by),
                when: response.when,
                message: response.message,
                minorEdit: response.minorEdit,
            };
        },
        async updateData(params) {
            const form = await buildAttachmentForm({ filePath: params.filePath, comment: params.comment });
            const response = await client.postForm(`/rest/api/content/${encodeURIComponent(params.pageId)}/child/attachment/${encodeURIComponent(params.attachmentId)}/data`, form);
            return {
                pageId: params.pageId,
                attachmentId: params.attachmentId,
                ...mapMutationResponse(response),
            };
        },
        async replace(params) {
            const form = await buildAttachmentForm({ filePath: params.filePath, comment: params.comment });
            const response = await client.postForm(`/rest/api/content/${encodeURIComponent(params.pageId)}/child/attachment/${encodeURIComponent(params.attachmentId)}/data`, form);
            return {
                pageId: params.pageId,
                attachmentId: params.attachmentId,
                ...mapMutationResponse(response),
            };
        },
        async delete(params) {
            await client.delete(`/rest/api/content/${encodeURIComponent(params.attachmentId)}`);
            return {
                pageId: params.pageId,
                attachmentId: params.attachmentId,
                deleted: true,
            };
        },
        async download(params) {
            const dirStat = await stat(params.outputDir).catch(() => null);
            if (!dirStat?.isDirectory()) {
                throw new CliError('VALIDATION_ERROR', `attachment download output directory does not exist: ${params.outputDir}`);
            }
            const attachment = await client.get(`/rest/api/content/${encodeURIComponent(params.attachmentId)}`);
            const downloadPath = attachment._links?.download;
            const filename = attachment.title;
            if (!downloadPath) {
                throw new CliError('REQUEST_FAILED', `attachment ${params.attachmentId} has no download link`);
            }
            if (!filename) {
                throw new CliError('REQUEST_FAILED', `attachment ${params.attachmentId} has no filename`);
            }
            const sanitized = basename(filename);
            if (sanitized !== filename || sanitized === '.' || sanitized === '..') {
                throw new CliError('VALIDATION_ERROR', `attachment filename contains unsafe path components: ${filename}`);
            }
            const response = await client.getStream(downloadPath);
            const outputPath = join(params.outputDir, sanitized);
            if (!response.body) {
                throw new CliError('REQUEST_FAILED', `attachment download received empty response body`);
            }
            const nodeStream = Readable.fromWeb(response.body);
            await pipeline(nodeStream, createWriteStream(outputPath));
            const fileStat = await stat(outputPath);
            return {
                filename,
                path: outputPath,
                size: fileStat.size,
            };
        },
    };
}
