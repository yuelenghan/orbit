export type RequestOptions = {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    baseUrl: string;
    token: string;
    path: string;
    body?: unknown;
};
export type RequestFormOptions = {
    method: 'POST';
    baseUrl: string;
    token: string;
    path: string;
    body: FormData;
    headers?: Record<string, string>;
};
export type RequestUrlEncodedOptions = {
    method: 'POST';
    baseUrl: string;
    token: string;
    path: string;
    body: URLSearchParams;
    headers?: Record<string, string>;
};
export type RequestUrlEncodedJsonOptions = RequestUrlEncodedOptions;
export declare function request(options: RequestOptions): Promise<Response>;
export declare function requestForm(options: RequestFormOptions): Promise<Response>;
export declare function requestUrlEncoded(options: RequestUrlEncodedOptions): Promise<Response>;
export declare function requestJson<T>(options: RequestOptions): Promise<T>;
export declare function requestFormJson<T>(options: RequestFormOptions): Promise<T>;
export declare function requestUrlEncodedJson<T>(options: RequestUrlEncodedJsonOptions): Promise<T>;
