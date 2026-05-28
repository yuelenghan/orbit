import { stat } from 'node:fs/promises';
import { parseOption, parseIntegerOption } from '../lib/argv.js';
import { CliError } from '../lib/errors.js';
import { createAttachmentService } from '../services/attachment-service.js';
async function assertFileExists(filePath, action) {
    try {
        const file = await stat(filePath);
        if (!file.isFile())
            throw new Error('not a file');
    }
    catch {
        throw new CliError('VALIDATION_ERROR', `attachment ${action} file does not exist: ${filePath}`);
    }
}
export async function runAttachmentCommand(argv, client) {
    const [action] = argv;
    const service = createAttachmentService(client);
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'attachment command requires an action');
    }
    if (action === 'list') {
        const pageId = parseOption(argv, '--page-id');
        const all = argv.includes('--all');
        const limitValue = parseOption(argv, '--limit');
        const startValue = parseOption(argv, '--start');
        if (!pageId)
            throw new CliError('VALIDATION_ERROR', 'attachment list requires --page-id');
        if (argv.includes('--limit') && limitValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'attachment list --limit requires a value');
        }
        if (argv.includes('--start') && startValue === undefined) {
            throw new CliError('VALIDATION_ERROR', 'attachment list --start requires a value');
        }
        const limit = parseIntegerOption(limitValue);
        const start = parseIntegerOption(startValue);
        if (all && start !== undefined) {
            throw new CliError('VALIDATION_ERROR', 'attachment list --all cannot be used with --start');
        }
        if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
            throw new CliError('VALIDATION_ERROR', 'attachment list --limit must be a positive integer');
        }
        if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
            throw new CliError('VALIDATION_ERROR', 'attachment list --start must be a non-negative integer');
        }
        const resolvedLimit = limit ?? 25;
        if (all) {
            return service.listAll({ pageId, batchSize: resolvedLimit });
        }
        return service.listPage({ pageId, start: start ?? 0, limit: resolvedLimit });
    }
    if (action === 'get') {
        const pageId = parseOption(argv, '--page-id');
        const attachmentId = parseOption(argv, '--attachment-id');
        if (!pageId || !attachmentId) {
            throw new CliError('VALIDATION_ERROR', 'attachment get requires --page-id and --attachment-id');
        }
        return service.get({ pageId, attachmentId });
    }
    if (action === 'versions') {
        const versionAction = argv[1];
        const pageId = parseOption(argv, '--page-id');
        const attachmentId = parseOption(argv, '--attachment-id');
        if (!versionAction)
            throw new CliError('VALIDATION_ERROR', 'attachment versions requires an action');
        if (!pageId || !attachmentId)
            throw new CliError('VALIDATION_ERROR', 'attachment versions requires --page-id and --attachment-id');
        if (versionAction === 'list') {
            const all = argv.includes('--all');
            const limitValue = parseOption(argv, '--limit');
            const startValue = parseOption(argv, '--start');
            if (argv.includes('--limit') && limitValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'attachment versions list --limit requires a value');
            }
            if (argv.includes('--start') && startValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'attachment versions list --start requires a value');
            }
            const limit = parseIntegerOption(limitValue);
            const start = parseIntegerOption(startValue);
            if (all && start !== undefined) {
                throw new CliError('VALIDATION_ERROR', 'attachment versions list --all cannot be used with --start');
            }
            if (limit !== undefined && (!Number.isInteger(limit) || limit <= 0)) {
                throw new CliError('VALIDATION_ERROR', 'attachment versions list --limit must be a positive integer');
            }
            if (start !== undefined && (!Number.isInteger(start) || start < 0)) {
                throw new CliError('VALIDATION_ERROR', 'attachment versions list --start must be a non-negative integer');
            }
            const resolvedLimit = limit ?? 25;
            if (all) {
                return service.versionsAll({ attachmentId, batchSize: resolvedLimit });
            }
            return service.versionsPage({ attachmentId, start: start ?? 0, limit: resolvedLimit });
        }
        if (versionAction === 'get') {
            const versionValue = parseOption(argv, '--version');
            const version = parseIntegerOption(versionValue);
            if (argv.includes('--version') && versionValue === undefined) {
                throw new CliError('VALIDATION_ERROR', 'attachment versions get --version requires a value');
            }
            if (version === undefined) {
                throw new CliError('VALIDATION_ERROR', 'attachment versions get requires --version');
            }
            if (!Number.isInteger(version) || version <= 0) {
                throw new CliError('VALIDATION_ERROR', 'attachment versions get --version must be a positive integer');
            }
            return service.version({ attachmentId, version });
        }
        throw new CliError('VALIDATION_ERROR', `unsupported attachment versions action: ${versionAction}`);
    }
    if (action === 'upload') {
        const pageId = parseOption(argv, '--page-id');
        const filePath = parseOption(argv, '--file');
        const comment = parseOption(argv, '--comment');
        if (!pageId || !filePath)
            throw new CliError('VALIDATION_ERROR', 'attachment upload requires --page-id and --file');
        await assertFileExists(filePath, 'upload');
        return service.upload({ pageId, filePath, comment });
    }
    if (action === 'update-data') {
        const pageId = parseOption(argv, '--page-id');
        const attachmentId = parseOption(argv, '--attachment-id');
        const filePath = parseOption(argv, '--file');
        const comment = parseOption(argv, '--comment');
        if (!pageId || !attachmentId || !filePath) {
            throw new CliError('VALIDATION_ERROR', 'attachment update-data requires --page-id, --attachment-id and --file');
        }
        await assertFileExists(filePath, 'update-data');
        return service.updateData({ pageId, attachmentId, filePath, comment });
    }
    if (action === 'replace') {
        const pageId = parseOption(argv, '--page-id');
        const attachmentId = parseOption(argv, '--attachment-id');
        const filePath = parseOption(argv, '--file');
        const comment = parseOption(argv, '--comment');
        if (!pageId || !attachmentId || !filePath) {
            throw new CliError('VALIDATION_ERROR', 'attachment replace requires --page-id, --attachment-id and --file');
        }
        await assertFileExists(filePath, 'replace');
        return service.replace({ pageId, attachmentId, filePath, comment });
    }
    if (action === 'delete') {
        const pageId = parseOption(argv, '--page-id');
        const attachmentId = parseOption(argv, '--attachment-id');
        if (!pageId || !attachmentId)
            throw new CliError('VALIDATION_ERROR', 'attachment delete requires --page-id and --attachment-id');
        return service.delete({ pageId, attachmentId });
    }
    if (action === 'download') {
        const pageId = parseOption(argv, '--page-id');
        const attachmentId = parseOption(argv, '--attachment-id');
        const outputDir = parseOption(argv, '--output-dir');
        if (!pageId || !attachmentId || !outputDir) {
            throw new CliError('VALIDATION_ERROR', 'attachment download requires --page-id, --attachment-id and --output-dir');
        }
        return service.download({ pageId, attachmentId, outputDir });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported attachment action: ${action}`);
}
