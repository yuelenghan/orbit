import { CliError } from '../lib/errors.js';
function getFailureCode(status) {
    if (status === 401 || status === 403)
        return 'AUTH_ERROR';
    if (status === 404)
        return 'NOT_FOUND';
    if (status === 409)
        return 'CONFLICT_ERROR';
    return 'REQUEST_FAILED';
}
function getFailureReason(status) {
    if (status === 401 || status === 403)
        return 'permission denied';
    if (status === 404)
        return 'resource not found';
    if (status === 409)
        return 'request conflict';
    return 'request failed';
}
async function getErrorDetails(response) {
    try {
        const body = (await response.json());
        return body.data?.errors?.[0]?.message ?? body.message ?? body.reason;
    }
    catch {
        return undefined;
    }
}
async function throwOnHttpError(response) {
    if (!response.ok) {
        const details = await getErrorDetails(response);
        const reason = getFailureReason(response.status);
        const message = details
            ? `${reason} (status ${response.status}): ${details}`
            : `${reason} (status ${response.status})`;
        throw new CliError(getFailureCode(response.status), message);
    }
}
export async function request(options) {
    const response = await fetch(`${options.baseUrl}${options.path}`, {
        method: options.method,
        headers: {
            Authorization: `Bearer ${options.token}`,
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
    await throwOnHttpError(response);
    return response;
}
export async function requestForm(options) {
    const response = await fetch(`${options.baseUrl}${options.path}`, {
        method: options.method,
        headers: {
            Authorization: `Bearer ${options.token}`,
            Accept: 'application/json',
            ...(options.headers ?? {}),
        },
        body: options.body,
    });
    await throwOnHttpError(response);
    return response;
}
export async function requestUrlEncoded(options) {
    const response = await fetch(`${options.baseUrl}${options.path}`, {
        method: options.method,
        headers: {
            Authorization: `Bearer ${options.token}`,
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            ...(options.headers ?? {}),
        },
        body: options.body.toString(),
    });
    await throwOnHttpError(response);
    return response;
}
function throwOnNonJsonContentType(response) {
    const contentType = response.headers?.get('content-type') ?? '';
    if (contentType && !contentType.includes('application/json')) {
        throw new CliError('REQUEST_FAILED', `expected JSON response but received Content-Type: ${contentType}`);
    }
}
export async function requestJson(options) {
    const response = await request(options);
    throwOnNonJsonContentType(response);
    return (await response.json());
}
export async function requestFormJson(options) {
    const response = await requestForm(options);
    throwOnNonJsonContentType(response);
    return (await response.json());
}
export async function requestUrlEncodedJson(options) {
    const response = await requestUrlEncoded(options);
    throwOnNonJsonContentType(response);
    return (await response.json());
}
