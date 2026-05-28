import type { ConfluenceClient } from '../confluence/client.js';
export declare function runSystemCommand(argv: string[], client: ConfluenceClient): Promise<{
    baseUrl: string | undefined;
    version: string | undefined;
    buildNumber: string | number | undefined;
    deploymentType: string | undefined;
    serverTime: string | undefined;
    defaultLocale: string | undefined;
} | {
    results: {
        name: string | undefined;
        value: number | undefined;
        timestamp: string | undefined;
        tags: Record<string, string> | undefined;
    }[];
    count: number;
} | {
    nodes: {
        id: string | undefined;
        name: string | undefined;
        state: string | undefined;
        local: boolean | undefined;
    }[];
    count: number;
}>;
