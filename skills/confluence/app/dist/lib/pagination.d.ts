export declare function parseNextStart(nextLink?: string): number | undefined;
export declare function buildPagedPath(basePath: string, params: {
    start: number;
    limit: number;
}): string;
