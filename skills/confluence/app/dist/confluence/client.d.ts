export type ConfluenceClient = {
    get: <T>(path: string) => Promise<T>;
    post: <T>(path: string, body: unknown) => Promise<T>;
    postForm: <T>(path: string, body: FormData) => Promise<T>;
    postUrlEncoded: <T>(path: string, body: URLSearchParams, headers?: Record<string, string>) => Promise<T>;
    put: <T>(path: string, body?: unknown) => Promise<T>;
    delete: (path: string) => Promise<void>;
    getStream: (path: string) => Promise<Response>;
};
export declare function createConfluenceClient(config: {
    baseUrl: string;
    token: string;
}): ConfluenceClient;
