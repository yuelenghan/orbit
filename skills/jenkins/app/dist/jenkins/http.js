import { Buffer } from 'node:buffer';
import { CliError } from '../lib/errors.js';
function getFailureReason(status) {
    if (status === 400) {
        return 'request invalid';
    }
    if (status === 401) {
        return 'authentication failed';
    }
    if (status === 403) {
        return 'permission denied';
    }
    if (status === 404) {
        return 'resource not found';
    }
    if (status === 409) {
        return 'request conflict';
    }
    if (status === 503) {
        return 'service unavailable';
    }
    return 'request failed';
}
async function getErrorDetails(response) {
    const contentType = response.headers.get('content-type') ?? '';
    try {
        if (contentType.includes('application/json')) {
            const body = await response.json();
            if (typeof body?.message === 'string' && body.message.trim().length > 0) {
                return body.message.trim();
            }
            if (typeof body?.error === 'string' && body.error.trim().length > 0) {
                return body.error.trim();
            }
            return JSON.stringify(body);
        }
        const text = (await response.text()).trim();
        if (!text) {
            return undefined;
        }
        if (text.length > 400) {
            return `${text.slice(0, 397)}...`;
        }
        return text;
    }
    catch {
        return undefined;
    }
}
function buildAuthorizationHeader(user, token) {
    return `Basic ${Buffer.from(`${user}:${token}`, 'utf8').toString('base64')}`;
}
function buildUrl(baseUrl, path) {
    const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');
    return `${normalizedBaseUrl}${path}`;
}
export async function request(options) {
    const headers = {
        Authorization: buildAuthorizationHeader(options.user, options.token),
        ...(options.accept ? { Accept: options.accept } : {}),
    };
    let body;
    if (options.formData) {
        const searchParams = new URLSearchParams();
        for (const [key, value] of Object.entries(options.formData)) {
            searchParams.append(key, value);
        }
        body = searchParams.toString();
        headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
    }
    else if (options.rawBody !== undefined) {
        body = options.rawBody;
        if (options.contentType) {
            headers['Content-Type'] = options.contentType;
        }
    }
    else if (options.body !== undefined) {
        body = JSON.stringify(options.body);
        headers['Content-Type'] = 'application/json';
    }
    const response = await fetch(buildUrl(options.baseUrl, options.path), {
        method: options.method,
        headers,
        body,
        redirect: options.redirect ?? 'follow',
    });
    const acceptableStatuses = new Set(options.acceptableStatuses ?? []);
    if (!response.ok && !acceptableStatuses.has(response.status)) {
        const reason = getFailureReason(response.status);
        const details = await getErrorDetails(response);
        const message = details
            ? `${reason} (status ${response.status}): ${details}`
            : `${reason} (status ${response.status})`;
        throw new CliError('REQUEST_FAILED', message);
    }
    return response;
}
export async function requestJson(options) {
    const response = await request({
        ...options,
        accept: 'application/json',
    });
    if (response.status === 204) {
        return undefined;
    }
    const text = await response.text();
    if (!text.trim()) {
        return undefined;
    }
    try {
        return JSON.parse(text);
    }
    catch {
        throw new CliError('REQUEST_FAILED', 'response was not valid JSON');
    }
}
export async function requestText(options) {
    const response = await request({
        ...options,
        accept: 'text/plain, */*',
    });
    return response.text();
}
