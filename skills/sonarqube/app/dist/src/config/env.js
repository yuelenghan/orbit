import { CliError } from '../lib/errors.js';
import { readStoredConfig } from './store.js';
function withConfigGuidance(message) {
    if (message.includes('sonarqube config set --base-url <URL> --token <TOKEN>')) {
        return message;
    }
    return [
        message,
        '',
        'Configure SonarQube first with `sonarqube config set --base-url <URL> --token <TOKEN>`.',
        'Or set `SONARQUBE_BASE_URL` and `SONARQUBE_TOKEN` in the environment.',
        'Run `sonarqube runtime doctor` to verify the runtime and config state.',
    ].join('\n');
}
function createConfigError(message) {
    return new CliError('CONFIG_ERROR', withConfigGuidance(message));
}
export async function loadConfig(options) {
    const env = options?.env ?? process.env;
    const hasBaseUrlKey = Object.prototype.hasOwnProperty.call(env, 'SONARQUBE_BASE_URL');
    const hasTokenKey = Object.prototype.hasOwnProperty.call(env, 'SONARQUBE_TOKEN');
    const baseUrl = env.SONARQUBE_BASE_URL?.trim();
    const token = env.SONARQUBE_TOKEN?.trim();
    if (hasBaseUrlKey || hasTokenKey) {
        if (!baseUrl)
            throw createConfigError('SONARQUBE_BASE_URL is required');
        if (!token)
            throw createConfigError('SONARQUBE_TOKEN is required');
        return { baseUrl, token };
    }
    try {
        return await readStoredConfig(options?.configPath);
    }
    catch (error) {
        if (error instanceof CliError) {
            throw createConfigError(error.message);
        }
        throw error;
    }
}
