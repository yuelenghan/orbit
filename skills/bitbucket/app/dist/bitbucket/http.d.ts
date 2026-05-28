export type RequestOptions = {
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    baseUrl: string;
    token: string;
    path: string;
    body?: unknown;
    formData?: FormData;
};
export declare function request(options: RequestOptions): Promise<Response>;
export declare function requestJson<T>(options: RequestOptions): Promise<T>;
export declare function requestText(options: RequestOptions): Promise<string>;
