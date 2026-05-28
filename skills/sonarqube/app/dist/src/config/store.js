import { mkdir, open, readFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { CliError } from '../lib/errors.js';
const DEFAULT_CONFIG_PATH = join(homedir(), '.config', 'sonarqube-cli', 'config.json');
function ensureRequiredString(value, message) {
    if (typeof value !== 'string' || value.trim().length === 0) {
        throw new CliError('CONFIG_ERROR', message);
    }
    return value.trim();
}
export async function readStoredConfig(configPath = DEFAULT_CONFIG_PATH) {
    let raw;
    try {
        raw = await readFile(configPath, 'utf8');
    }
    catch (error) {
        if (error.code === 'ENOENT') {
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
    return {
        baseUrl: ensureRequiredString(record.baseUrl, 'stored config is invalid: baseUrl is required'),
        token: ensureRequiredString(record.token, 'stored config is invalid: token is required'),
    };
}
export async function writeStoredConfig(params) {
    const configPath = params.configPath ?? DEFAULT_CONFIG_PATH;
    try {
        await mkdir(dirname(configPath), { recursive: true });
        const file = await open(configPath, 'w', process.platform === 'win32' ? undefined : 0o600);
        try {
            await file.writeFile(`${JSON.stringify(params.config, null, 2)}\n`, 'utf8');
        }
        finally {
            await file.close();
        }
    }
    catch {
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
        const stored = await readStoredConfig(configPath);
        return {
            ok: true,
            baseUrl: stored.baseUrl,
            hasToken: Boolean(stored.token),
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
        throw error;
    }
}
