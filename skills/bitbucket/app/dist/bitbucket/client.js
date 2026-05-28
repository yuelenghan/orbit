import { request, requestJson, requestText } from './http.js';
export function createBitbucketClient(config) {
    return {
        get: (path) => requestJson({
            method: 'GET',
            baseUrl: config.baseUrl,
            token: config.token,
            path,
        }),
        getText: (path) => requestText({
            method: 'GET',
            baseUrl: config.baseUrl,
            token: config.token,
            path,
        }),
        post: (path, body) => requestJson({
            method: 'POST',
            baseUrl: config.baseUrl,
            token: config.token,
            path,
            body,
        }),
        put: (path, body) => requestJson({
            method: 'PUT',
            baseUrl: config.baseUrl,
            token: config.token,
            path,
            body,
        }),
        putForm: (path, formData) => requestJson({
            method: 'PUT',
            baseUrl: config.baseUrl,
            token: config.token,
            path,
            formData,
        }),
        patch: (path, body) => requestJson({
            method: 'PATCH',
            baseUrl: config.baseUrl,
            token: config.token,
            path,
            body,
        }),
        delete: async (path, body) => {
            await request({
                method: 'DELETE',
                baseUrl: config.baseUrl,
                token: config.token,
                path,
                body,
            });
        },
    };
}
