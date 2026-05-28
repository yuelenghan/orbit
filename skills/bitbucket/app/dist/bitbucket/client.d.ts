export type BitbucketClient = {
    get: <T>(path: string) => Promise<T>;
    getText: (path: string) => Promise<string>;
    post: <T>(path: string, body: unknown) => Promise<T>;
    put: <T>(path: string, body: unknown) => Promise<T>;
    putForm: <T>(path: string, formData: FormData) => Promise<T>;
    patch: <T>(path: string, body: unknown) => Promise<T>;
    delete: (path: string, body?: unknown) => Promise<void>;
};
export declare function createBitbucketClient(config: {
    baseUrl: string;
    token: string;
}): BitbucketClient;
