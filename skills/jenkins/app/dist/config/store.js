import { mkdir, open, readFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { CliError } from '../lib/errors.js';
const DEFAULT_CONFIG_PATH = join(homedir(), '.config', 'jenkins-cli', 'config.json');
function buildMissingConfigDetails(configPath = DEFAULT_CONFIG_PATH) {
    return {
        configPath,
        nextStep: 'Run `jenkins config set --base-url <URL> --user <USER> --token <TOKEN>` to create the stored config, then rerun the original command.',
    };
}
function buildInvalidConfigDetails(configPath = DEFAULT_CONFIG_PATH) {
    return {
        configPath,
        nextStep: 'Run `jenkins config clear` and then `jenkins config set --base-url <URL> --user <USER> --token <TOKEN>` to rewrite the stored config.',
    };
}
function ensureRequiredString(value, message) {
    if (typeof value !== 'string' || value.trim().length === 0) {
        throw new CliError('CONFIG_ERROR', message);
    }
    return value.trim();
}
function normalizeBaseUrl(value) {
    return ensureRequiredString(value, 'stored config is invalid: baseUrl is required').replace(/\/+$/, '');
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
            throw new CliError('CONFIG_ERROR', 'stored config was not found', buildMissingConfigDetails(configPath));
        }
        throw new CliError('CONFIG_ERROR', 'stored config is unreadable', buildInvalidConfigDetails(configPath));
    }
    let parsed;
    try {
        parsed = JSON.parse(raw);
    }
    catch {
        throw new CliError('CONFIG_ERROR', 'stored config is invalid: malformed JSON', buildInvalidConfigDetails(configPath));
    }
    if (!parsed || typeof parsed !== 'object') {
        throw new CliError('CONFIG_ERROR', 'stored config is invalid: baseUrl is required', buildInvalidConfigDetails(configPath));
    }
    const record = parsed;
    try {
        const baseUrl = normalizeBaseUrl(record.baseUrl);
        const user = ensureRequiredString(record.user, 'stored config is invalid: user is required');
        const token = ensureRequiredString(record.token, 'stored config is invalid: token is required');
        return { baseUrl, user, token };
    }
    catch (error) {
        if (error instanceof CliError) {
            throw new CliError(error.code, error.message, buildInvalidConfigDetails(configPath));
        }
        throw error;
    }
}
export async function writeStoredConfig(params) {
    const configPath = params.configPath ?? DEFAULT_CONFIG_PATH;
    const normalized = {
        baseUrl: normalizeBaseUrl(params.config.baseUrl),
        user: ensureRequiredString(params.config.user, 'user is required'),
        token: ensureRequiredString(params.config.token, 'token is required'),
    };
    try {
        await mkdir(dirname(configPath), { recursive: true });
        const file = await open(configPath, 'w', process.platform === 'win32' ? undefined : 0o600);
        try {
            await file.writeFile(`${JSON.stringify(normalized, null, 2)}\n`, 'utf8');
        }
        finally {
            await file.close();
        }
    }
    catch {
        throw new CliError('CONFIG_ERROR', 'stored config could not be written', {
            configPath,
        });
    }
}
export async function clearStoredConfig(configPath = DEFAULT_CONFIG_PATH) {
    try {
        await rm(configPath, { force: true });
    }
    catch {
        throw new CliError('CONFIG_ERROR', 'stored config could not be cleared', {
            configPath,
        });
    }
}
export async function getStoredConfigStatus(configPath = DEFAULT_CONFIG_PATH) {
    try {
        const config = await readStoredConfig(configPath);
        return {
            ok: true,
            baseUrl: config.baseUrl,
            user: config.user,
            hasToken: config.token.trim().length > 0,
            configPath,
        };
    }
    catch (error) {
        if (error instanceof CliError) {
            return {
                ok: false,
                code: error.code,
                message: error.message,
                configPath,
                ...(error.details ? { details: error.details } : {}),
            };
        }
        return {
            ok: false,
            code: 'CONFIG_ERROR',
            message: 'stored config is unreadable',
            configPath,
        };
    }
}
