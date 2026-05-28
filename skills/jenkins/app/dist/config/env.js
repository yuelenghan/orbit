import { CliError } from '../lib/errors.js';
import { readStoredConfig } from './store.js';
export async function loadConfig(options) {
    const env = options?.env ?? process.env;
    const hasBaseUrlKey = Object.prototype.hasOwnProperty.call(env, 'JENKINS_BASE_URL');
    const hasUserKey = Object.prototype.hasOwnProperty.call(env, 'JENKINS_USER');
    const hasTokenKey = Object.prototype.hasOwnProperty.call(env, 'JENKINS_TOKEN');
    const baseUrl = env.JENKINS_BASE_URL?.trim().replace(/\/+$/, '');
    const user = env.JENKINS_USER?.trim();
    const token = env.JENKINS_TOKEN?.trim();
    if (hasBaseUrlKey || hasUserKey || hasTokenKey) {
        if (!baseUrl) {
            throw new CliError('CONFIG_ERROR', 'JENKINS_BASE_URL is required');
        }
        if (!user) {
            throw new CliError('CONFIG_ERROR', 'JENKINS_USER is required');
        }
        if (!token) {
            throw new CliError('CONFIG_ERROR', 'JENKINS_TOKEN is required');
        }
        return { baseUrl, user, token };
    }
    return readStoredConfig(options?.configPath);
}
