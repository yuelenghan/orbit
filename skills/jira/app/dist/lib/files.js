import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { CliError } from './errors.js';
export async function readFileForUpload(filePath) {
    try {
        const bytes = await readFile(filePath);
        return new File([bytes], basename(filePath), {
            type: 'application/octet-stream',
        });
    }
    catch (error) {
        const code = error?.code;
        if (code === 'ENOENT') {
            throw new CliError('VALIDATION_ERROR', `attachment file not found: ${filePath}`);
        }
        throw new CliError('VALIDATION_ERROR', `attachment file is unreadable: ${filePath}`);
    }
}
