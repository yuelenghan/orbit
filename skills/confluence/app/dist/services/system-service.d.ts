import type { ConfluenceClient } from '../confluence/client.js';
export declare function createSystemService(client: ConfluenceClient): {
    serverInfo(): Promise<{
        baseUrl: string | undefined;
        version: string | undefined;
        buildNumber: string | number | undefined;
        deploymentType: string | undefined;
        serverTime: string | undefined;
        defaultLocale: string | undefined;
    }>;
    metrics(params: {
        names?: string[];
    }): Promise<{
        results: {
            name: string | undefined;
            value: number | undefined;
            timestamp: string | undefined;
            tags: Record<string, string> | undefined;
        }[];
        count: number;
    }>;
    cluster(): Promise<{
        nodes: {
            id: string | undefined;
            name: string | undefined;
            state: string | undefined;
            local: boolean | undefined;
        }[];
        count: number;
    }>;
};
