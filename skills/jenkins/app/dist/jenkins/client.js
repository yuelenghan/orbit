import { request, requestJson, requestText } from './http.js';
export function createJenkinsClient(config) {
    return {
        get: (path) => requestJson({
            method: 'GET',
            baseUrl: config.baseUrl,
            user: config.user,
            token: config.token,
            path,
        }),
        getText: (path) => requestText({
            method: 'GET',
            baseUrl: config.baseUrl,
            user: config.user,
            token: config.token,
            path,
        }),
        postRaw: (path, options) => request({
            method: 'POST',
            baseUrl: config.baseUrl,
            user: config.user,
            token: config.token,
            path,
            body: options?.body,
            formData: options?.formData,
            rawBody: options?.rawBody,
            contentType: options?.contentType,
            redirect: options?.redirect,
            acceptableStatuses: options?.acceptableStatuses,
        }),
    };
}
