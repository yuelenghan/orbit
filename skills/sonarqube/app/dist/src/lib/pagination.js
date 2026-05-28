import { CliError } from './errors.js';
import { parseOption } from './cli-helpers.js';
export function parsePagination(argv) {
    const pageRaw = parseOption(argv, '--page');
    const pageSizeRaw = parseOption(argv, '--page-size');
    const page = pageRaw ? Number(pageRaw) : 1;
    const pageSize = pageSizeRaw ? Number(pageSizeRaw) : 50;
    if (!Number.isInteger(page) || page < 1)
        throw new CliError('VALIDATION_ERROR', '--page must be a positive integer');
    if (!Number.isInteger(pageSize) || pageSize < 1)
        throw new CliError('VALIDATION_ERROR', '--page-size must be a positive integer');
    return { page, pageSize };
}
