import { CliError } from '../lib/errors.js';
import { readStoredConfig } from './store.js';
export async function loadConfig(options) {
    const env = options?.env ?? process.env;
    const hasBaseUrlKey = Object.prototype.hasOwnProperty.call(env, 'JIRA_BASE_URL');
    const hasTokenKey = Object.prototype.hasOwnProperty.call(env, 'JIRA_TOKEN');
    const baseUrl = env.JIRA_BASE_URL?.trim();
    const token = env.JIRA_TOKEN?.trim();
    if (hasBaseUrlKey || hasTokenKey) {
        if (!baseUrl) {
            throw new CliError('CONFIG_ERROR', 'JIRA_BASE_URL is required');
        }
        if (!token) {
            throw new CliError('CONFIG_ERROR', 'JIRA_TOKEN is required');
        }
        return { baseUrl, token };
    }
    return readStoredConfig(options?.configPath);
}
