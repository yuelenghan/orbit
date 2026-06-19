import { request, requestJson, requestText } from './http.js';

export function createGithubClient(config) {
  return {
    baseUrl: config.baseUrl,
    get: (path) => requestJson({
      method: 'GET',
      baseUrl: config.baseUrl,
      token: config.token,
      path,
    }),
    getWithMeta: async (path) => {
      const response = await request({
        method: 'GET',
        baseUrl: config.baseUrl,
        token: config.token,
        path,
      });

      let data;
      if (response.status === 204) {
        data = undefined;
      } else {
        data = await response.json();
      }

      return { data, headers: response.headers };
    },
    getText: (path, headers) => requestText({
      method: 'GET',
      baseUrl: config.baseUrl,
      token: config.token,
      path,
      headers,
    }),
    post: (path, body) => requestJson({
      method: 'POST',
      baseUrl: config.baseUrl,
      token: config.token,
      path,
      body,
    }),
    patch: (path, body) => requestJson({
      method: 'PATCH',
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
    delete: async (path) => {
      await request({
        method: 'DELETE',
        baseUrl: config.baseUrl,
        token: config.token,
        path,
      });
    },
  };
}
