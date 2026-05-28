import { CliError } from '../lib/errors.js';
function buildUrl(options) {
    const baseUrl = options.baseUrl.endsWith('/') ? options.baseUrl : `${options.baseUrl}/`;
    const normalizedPath = options.path.startsWith('/') ? options.path.slice(1) : options.path;
    const url = new URL(normalizedPath, baseUrl);
    for (const [key, value] of Object.entries(options.query ?? {})) {
        if (value !== undefined)
            url.searchParams.set(key, String(value));
    }
    return url.toString();
}
async function getErrorDetails(response) {
    try {
        const body = (await response.json());
        return body.errors?.[0]?.msg ?? body.errors?.[0]?.message ?? body.message;
    }
    catch {
        return undefined;
    }
}
function errorCodeForStatus(status) {
    if (status === 401 || status === 403)
        return 'AUTH_ERROR';
    return 'HTTP_ERROR';
}
export async function request(options) {
    const headers = {
        Authorization: `Bearer ${options.token}`,
    };
    const body = options.formData ?? (options.body === undefined ? undefined : JSON.stringify(options.body));
    if (options.formData === undefined) {
        headers['Content-Type'] = 'application/json';
    }
    const response = await fetch(buildUrl(options), {
        method: options.method,
        headers,
        body,
    });
    if (!response.ok) {
        const details = await getErrorDetails(response);
        const message = details
            ? `request failed (status ${response.status}): ${details}`
            : `request failed (status ${response.status})`;
        throw new CliError(errorCodeForStatus(response.status), message);
    }
    return response;
}
export async function requestJson(options) {
    const response = await request(options);
    if (response.status === 204)
        return undefined;
    return (await response.json());
}
export async function requestText(options) {
    const response = await request(options);
    return response.text();
}
