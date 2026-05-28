import type { BitbucketClient } from '../bitbucket/client.js';
export declare function getPaginatedValues<T>(client: BitbucketClient, basePath: string): Promise<T[]>;
