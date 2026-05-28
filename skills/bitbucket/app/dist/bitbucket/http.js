import { CliError } from '../lib/errors.js';
function shouldLogReviewCommentDiagnostics(options) {
    return process.env.BITBUCKET_DEBUG_REVIEW_COMMENT === '1'
        && options.method === 'POST'
        && /\/pull-requests\/[^/]+\/comments$/.test(options.path);
}
function writeReviewCommentDiagnostics(options) {
    process.stderr.write(`[BITBUCKET_DEBUG_REVIEW_COMMENT] request ${JSON.stringify({
        method: options.method,
        path: options.path,
        body: options.body,
    })}\n`);
}
function getFailureReason(status) {
    if (status === 403)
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
        const message = body.errors?.[0]?.message ?? body.message;
        return typeof message === 'string' && message.trim().length > 0 ? message : undefined;
    }
    catch {
        return undefined;
    }
}
export async function request(options) {
    if (shouldLogReviewCommentDiagnostics(options)) {
        writeReviewCommentDiagnostics(options);
    }
    const headers = {
        Authorization: `Bearer ${options.token}`,
    };
    const requestBody = options.formData ?? (options.body === undefined ? undefined : JSON.stringify(options.body));
    if (!options.formData) {
        headers['Content-Type'] = 'application/json';
    }
    const response = await fetch(`${options.baseUrl}${options.path}`, {
        method: options.method,
        headers,
        body: requestBody,
    });
    if (!response.ok) {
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
    const response = await request(options);
    if (response.status === 204) {
        return undefined;
    }
    return (await response.json());
}
export async function requestText(options) {
    const response = await request(options);
    return response.text();
}
