import { CliError } from '../lib/errors.js';
import { readFileForUpload } from '../lib/files.js';
const DEFAULT_ERROR_MESSAGE = 'Jira API request failed';
function normalizeUrl(baseUrl, path) {
    const normalizedBaseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
    return new URL(normalizedPath, normalizedBaseUrl);
}
function appendQuery(url, query) {
    if (!query)
        return;
    for (const [key, value] of Object.entries(query)) {
        if (value === undefined || value === null)
            continue;
        url.searchParams.set(key, String(value));
    }
}
function mapStatusToCode(status) {
    switch (status) {
        case 400:
            return 'VALIDATION_ERROR';
        case 401:
            return 'AUTH_ERROR';
        case 403:
            return 'PERMISSION_ERROR';
        case 404:
            return 'NOT_FOUND';
        case 409:
            return 'CONFLICT_ERROR';
        default:
            return 'JIRA_API_ERROR';
    }
}
function extractErrorMessageFromJson(data) {
    if (!data || typeof data !== 'object')
        return undefined;
    const record = data;
    const messages = [];
    if (Array.isArray(record.errorMessages)) {
        for (const item of record.errorMessages) {
            if (typeof item === 'string' && item.trim()) {
                messages.push(item.trim());
            }
        }
    }
    const errors = record.errors;
    if (errors && typeof errors === 'object' && !Array.isArray(errors)) {
        for (const [field, message] of Object.entries(errors)) {
            if (typeof message === 'string' && message.trim()) {
                messages.push(`${field}: ${message.trim()}`);
            }
        }
    }
    if (typeof record.message === 'string' && record.message.trim()) {
        messages.push(record.message.trim());
    }
    return messages.length > 0 ? messages.join('; ') : undefined;
}
async function parseErrorMessage(response) {
    const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
    if (contentType.includes('application/json')) {
        try {
            const data = await response.json();
            return extractErrorMessageFromJson(data) ?? `${DEFAULT_ERROR_MESSAGE}: HTTP ${response.status}`;
        }
        catch {
            return `${DEFAULT_ERROR_MESSAGE}: HTTP ${response.status}`;
        }
    }
    const text = (await response.text()).trim();
    return text.length > 0 ? text : `${DEFAULT_ERROR_MESSAGE}: HTTP ${response.status}`;
}
async function parseJsonBody(response) {
    const text = await response.text();
    if (!text.trim()) {
        return undefined;
    }
    try {
        return JSON.parse(text);
    }
    catch {
        throw new CliError('JIRA_API_ERROR', 'Jira API returned invalid JSON response');
    }
}
export async function request(config, options) {
    const method = options.method ?? (options.json !== undefined || options.body !== undefined ? 'POST' : 'GET');
    if (options.json !== undefined && options.body !== undefined) {
        throw new CliError('VALIDATION_ERROR', 'request options cannot include both json and body payloads');
    }
    const url = normalizeUrl(config.baseUrl, options.path);
    appendQuery(url, options.query);
    const headers = new Headers(options.headers);
    headers.set('Authorization', `Bearer ${config.token}`);
    let body = options.body;
    if (options.json !== undefined) {
        headers.set('Content-Type', 'application/json');
        body = JSON.stringify(options.json);
    }
    let response;
    try {
        response = await fetch(url, {
            method,
            headers,
            body,
        });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Network request failed';
        throw new CliError('NETWORK_ERROR', message);
    }
    if (!response.ok) {
        const message = await parseErrorMessage(response);
        throw new CliError(mapStatusToCode(response.status), message);
    }
    return response;
}
export async function requestJson(config, options) {
    const response = await request(config, options);
    return parseJsonBody(response);
}
export async function requestText(config, options) {
    const response = await request(config, options);
    return response.text();
}
export async function requestPutNoBody(config, options) {
    await request(config, {
        method: 'PUT',
        path: options.path,
        query: options.query,
        headers: options.headers,
    });
}
export async function requestMultipart(config, options) {
    const file = await readFileForUpload(options.filePath);
    const formData = new FormData();
    formData.append('file', file);
    const headers = new Headers(options.headers);
    headers.set('X-Atlassian-Token', 'no-check');
    const response = await request(config, {
        method: options.method ?? 'POST',
        path: options.path,
        query: options.query,
        headers,
        body: formData,
    });
    return parseJsonBody(response);
}
