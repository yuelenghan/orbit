type JiraConfig = {
    baseUrl: string;
    token: string;
};
type QueryValue = string | number | boolean | null | undefined;
export type RequestOptions = {
    method?: string;
    path: string;
    query?: Record<string, QueryValue>;
    headers?: HeadersInit;
    json?: unknown;
    body?: BodyInit;
};
export type MultipartRequestOptions = {
    method?: string;
    path: string;
    query?: Record<string, QueryValue>;
    headers?: HeadersInit;
    filePath: string;
};
export declare function request(config: JiraConfig, options: RequestOptions): Promise<Response>;
export declare function requestJson<T>(config: JiraConfig, options: RequestOptions): Promise<T>;
export declare function requestText(config: JiraConfig, options: RequestOptions): Promise<string>;
export declare function requestPutNoBody(config: JiraConfig, options: Pick<RequestOptions, 'path' | 'query' | 'headers'>): Promise<void>;
export declare function requestMultipart<T>(config: JiraConfig, options: MultipartRequestOptions): Promise<T>;
export {};
