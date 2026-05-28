import type { BitbucketClient } from '../bitbucket/client.js';
type CompareParams = {
    projectKey: string;
    repoSlug: string;
    from: string;
    to: string;
};
type CompareDiffParams = CompareParams & {
    path: string;
};
export declare function createCompareService(client: BitbucketClient): {
    changes(params: CompareParams): Promise<{
        path: string | undefined;
        type: string | undefined;
        executable: boolean;
    }[]>;
    commits(params: CompareParams): Promise<unknown[]>;
    diff(params: CompareDiffParams): Promise<{
        from: string;
        to: string;
        path: string;
        patch: string;
    }>;
    diffStatsSummary(params: CompareParams & {
        path?: string;
    }): Promise<unknown>;
};
export {};
