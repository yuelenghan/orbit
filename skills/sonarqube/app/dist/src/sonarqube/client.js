import { request, requestJson, requestText } from './http.js';
export function createSonarQubeClient(config) {
    return {
        get: (path, query) => requestJson({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path, query }),
        post: (path, body, query) => requestJson({ method: 'POST', baseUrl: config.baseUrl, token: config.token, path, body, query }),
        patch: (path, body, query) => requestJson({ method: 'PATCH', baseUrl: config.baseUrl, token: config.token, path, body, query }),
        delete: async (path, query) => {
            await request({ method: 'DELETE', baseUrl: config.baseUrl, token: config.token, path, query });
        },
        getText: (path, query) => requestText({ method: 'GET', baseUrl: config.baseUrl, token: config.token, path, query }),
        postForm: (path, formData, query) => requestJson({ method: 'POST', baseUrl: config.baseUrl, token: config.token, path, formData, query }),
    };
}
