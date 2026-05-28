import { request, requestFormJson, requestJson, requestUrlEncodedJson } from './http.js';
export function createConfluenceClient(config) {
    return {
        get: (path) => requestJson({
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
        postForm: (path, body) => requestFormJson({
            method: 'POST',
            baseUrl: config.baseUrl,
            token: config.token,
            path,
            body,
            headers: { 'X-Atlassian-Token': 'nocheck' },
        }),
        postUrlEncoded: (path, body, headers) => requestUrlEncodedJson({
            method: 'POST',
            baseUrl: config.baseUrl,
            token: config.token,
            path,
            body,
            headers,
        }),
        put: (path, body) => requestJson({
            method: 'PUT',
            baseUrl: config.baseUrl,
            token: config.token,
            path,
            body,
        }),
        delete: async (path) => {
            await request({
                method: 'DELETE',
                baseUrl: config.baseUrl,
                token: config.token,
                path,
            });
        },
        getStream: (path) => request({
            method: 'GET',
            baseUrl: config.baseUrl,
            token: config.token,
            path,
        }),
    };
}
