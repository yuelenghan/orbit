import type { ConfluenceClient } from '../confluence/client.js';
export declare function createSpaceWatchService(client: ConfluenceClient): {
    get(params: {
        key: string;
    }): Promise<{
        key: string;
        watching: boolean;
    }>;
    watch(params: {
        key: string;
    }): Promise<{
        key: string;
        watching: true;
    }>;
    unwatch(params: {
        key: string;
    }): Promise<{
        key: string;
        watching: false;
    }>;
};
