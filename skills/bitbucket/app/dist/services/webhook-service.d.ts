import type { BitbucketClient } from '../bitbucket/client.js';
type ListWebhooksParams = {
    projectKey: string;
    repoSlug?: string;
};
type GetWebhookParams = ListWebhooksParams & {
    webhookId: string;
};
type UpsertWebhookParams = ListWebhooksParams & {
    webhookId?: string;
    name: string;
    url: string;
    events: string[];
    active?: boolean;
};
type TestWebhookParams = {
    projectKey: string;
    url: string;
    secret?: string;
};
type RepoTestWebhookParams = {
    projectKey: string;
    repoSlug: string;
    url: string;
    secret?: string;
};
type WebhookIdParams = {
    projectKey: string;
    webhookId: string;
};
type RepoWebhookIdParams = {
    projectKey: string;
    repoSlug: string;
    webhookId: string;
};
type RepoWebhookSearchParams = {
    projectKey: string;
    repoSlug: string;
    event?: string;
};
export declare function createWebhookService(client: BitbucketClient): {
    list(params: ListWebhooksParams): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        scopeType: string | undefined;
        active: boolean | undefined;
        events: string[];
        url: string | undefined;
        createdDate: number | undefined;
        updatedDate: number | undefined;
    }[]>;
    get(params: GetWebhookParams): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        scopeType: string | undefined;
        active: boolean | undefined;
        events: string[];
        url: string | undefined;
        createdDate: number | undefined;
        updatedDate: number | undefined;
    }>;
    create(params: UpsertWebhookParams): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        scopeType: string | undefined;
        active: boolean | undefined;
        events: string[];
        url: string | undefined;
        createdDate: number | undefined;
        updatedDate: number | undefined;
    }>;
    update(params: UpsertWebhookParams & {
        webhookId: string;
    }): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        scopeType: string | undefined;
        active: boolean | undefined;
        events: string[];
        url: string | undefined;
        createdDate: number | undefined;
        updatedDate: number | undefined;
    }>;
    delete(params: GetWebhookParams): Promise<{
        deleted: boolean;
        projectKey: string;
        repoSlug: string | undefined;
        webhookId: string;
    }>;
    test(params: TestWebhookParams): Promise<unknown>;
    latestEvent(params: WebhookIdParams): Promise<unknown>;
    statistics(params: WebhookIdParams): Promise<unknown>;
    summary(params: WebhookIdParams): Promise<unknown>;
    repoSearch(params: RepoWebhookSearchParams): Promise<{
        id: string | number | undefined;
        name: string | undefined;
        scopeType: string | undefined;
        active: boolean | undefined;
        events: string[];
        url: string | undefined;
        createdDate: number | undefined;
        updatedDate: number | undefined;
    }[]>;
    repoTest(params: RepoTestWebhookParams): Promise<unknown>;
    repoLatestEvent(params: RepoWebhookIdParams): Promise<unknown>;
    repoStatistics(params: RepoWebhookIdParams): Promise<unknown>;
    repoSummary(params: RepoWebhookIdParams): Promise<unknown>;
};
export {};
