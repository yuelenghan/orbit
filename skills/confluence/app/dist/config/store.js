import { mkdir, open, readFile, rename, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { CliError } from '../lib/errors.js';
export const DEFAULT_CONFIG_PATH = join(homedir(), '.config', 'confluence-cli', 'config.json');
function ensureRequiredString(value, message) {
    if (typeof value !== 'string' || value.trim().length === 0) {
        throw new CliError('CONFIG_ERROR', message);
    }
    return value.trim();
}
export function getDefaultConfigPath() {
    return DEFAULT_CONFIG_PATH;
}
export async function readStoredConfig(configPath = DEFAULT_CONFIG_PATH) {
    let raw;
    try {
        raw = await readFile(configPath, 'utf8');
    }
    catch (error) {
        const code = error?.code;
        if (code === 'ENOENT') {
            throw new CliError('CONFIG_ERROR', 'stored config was not found');
        }
        throw new CliError('CONFIG_ERROR', 'stored config is unreadable');
    }
    let parsed;
    try {
        parsed = JSON.parse(raw);
    }
    catch {
        throw new CliError('CONFIG_ERROR', 'stored config is invalid: malformed JSON');
    }
    if (!parsed || typeof parsed !== 'object') {
        throw new CliError('CONFIG_ERROR', 'stored config is invalid: baseUrl is required');
    }
    const record = parsed;
    const baseUrl = ensureRequiredString(record.baseUrl, 'stored config is invalid: baseUrl is required');
    const token = ensureRequiredString(record.token, 'stored config is invalid: token is required');
    return { baseUrl, token };
}
export async function writeStoredConfig(params) {
    const configPath = params.configPath ?? DEFAULT_CONFIG_PATH;
    const directoryPath = dirname(configPath);
    const tempPath = join(directoryPath, `.config.${process.pid}.${randomUUID()}.tmp`);
    let file;
    try {
        await mkdir(directoryPath, { recursive: true });
        file = await open(tempPath, 'w', process.platform === 'win32' ? undefined : 0o600);
        await file.writeFile(`${JSON.stringify(params.config, null, 2)}\n`, 'utf8');
        await file.close();
        file = undefined;
        await rename(tempPath, configPath);
    }
    catch {
        try {
            if (file) {
                await file.close();
            }
        }
        catch {
            // ignore cleanup failure
        }
        try {
            await rm(tempPath, { force: true });
        }
        catch {
            // ignore cleanup failure
        }
        throw new CliError('CONFIG_ERROR', 'stored config could not be written');
    }
}
export async function clearStoredConfig(configPath = DEFAULT_CONFIG_PATH) {
    try {
        await rm(configPath, { force: true });
    }
    catch {
        throw new CliError('CONFIG_ERROR', 'stored config could not be cleared');
    }
}
export async function getStoredConfigStatus(configPath = DEFAULT_CONFIG_PATH) {
    try {
        const config = await readStoredConfig(configPath);
        return {
            ok: true,
            baseUrl: config.baseUrl,
            hasToken: config.token.trim().length > 0,
        };
    }
    catch (error) {
        if (error instanceof CliError) {
            return {
                ok: false,
                code: error.code,
                message: error.message,
            };
        }
        return {
            ok: false,
            code: 'CONFIG_ERROR',
            message: 'stored config is unreadable',
        };
    }
}
