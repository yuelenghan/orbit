import type { ConfluenceClient } from '../confluence/client.js';
export declare function createAttachmentService(client: ConfluenceClient): {
    listPage(params: {
        pageId: string;
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            id: string | undefined;
            title: string | undefined;
            type: string | undefined;
            status: string | undefined;
            download: string | undefined;
            mediaType: string | undefined;
            fileSize: number | undefined;
            comment: string | undefined;
            version: number | undefined;
            url: string | undefined;
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    listAll(params: {
        pageId: string;
        batchSize: number;
    }): Promise<{
        results: {
            id: string | undefined;
            title: string | undefined;
            type: string | undefined;
            status: string | undefined;
            download: string | undefined;
            mediaType: string | undefined;
            fileSize: number | undefined;
            comment: string | undefined;
            version: number | undefined;
            url: string | undefined;
        }[];
        count: number;
        fetchedAll: true;
    }>;
    get(params: {
        pageId: string;
        attachmentId: string;
    }): Promise<{
        id: string | undefined;
        title: string | undefined;
        type: string | undefined;
        status: string | undefined;
        download: string | undefined;
        mediaType: string | undefined;
        fileSize: number | undefined;
        comment: string | undefined;
        version: number | undefined;
        url: string | undefined;
        pageId: string;
    }>;
    upload(params: {
        pageId: string;
        filePath: string;
        comment?: string;
    }): Promise<{
        pageId: string;
        results: {
            id: string | undefined;
            title: string | undefined;
            type: string | undefined;
            status: string | undefined;
            download: string | undefined;
            mediaType: string | undefined;
            fileSize: number | undefined;
            comment: string | undefined;
            version: number | undefined;
            url: string | undefined;
        }[];
        count: number;
    }>;
    versionsPage(params: {
        attachmentId: string;
        start: number;
        limit: number;
    }): Promise<{
        nextStart?: number | undefined;
        results: {
            number: number | undefined;
            when: string | undefined;
            message: string | undefined;
            minorEdit: boolean | undefined;
            by: {
                type: string | undefined;
                accountId: string | undefined;
                username: string | undefined;
                userKey: string | undefined;
                displayName: string | undefined;
            };
        }[];
        count: number;
        start: number;
        limit: number;
        hasMore: boolean;
    }>;
    versionsAll(params: {
        attachmentId: string;
        batchSize: number;
    }): Promise<{
        results: {
            number: number | undefined;
            when: string | undefined;
            message: string | undefined;
            minorEdit: boolean | undefined;
            by: {
                type: string | undefined;
                accountId: string | undefined;
                username: string | undefined;
                userKey: string | undefined;
                displayName: string | undefined;
            };
        }[];
        count: number;
        fetchedAll: true;
    }>;
    version(params: {
        attachmentId: string;
        version: number;
    }): Promise<{
        version: number | undefined;
        by: {
            type: string | undefined;
            accountId: string | undefined;
            username: string | undefined;
            userKey: string | undefined;
            displayName: string | undefined;
        };
        when: string | undefined;
        message: string | undefined;
        minorEdit: boolean | undefined;
        id: string | undefined;
        title: string | undefined;
        type: string | undefined;
        status: string | undefined;
        download: string | undefined;
        mediaType: string | undefined;
        fileSize: number | undefined;
        comment: string | undefined;
        url: string | undefined;
    }>;
    updateData(params: {
        pageId: string;
        attachmentId: string;
        filePath: string;
        comment?: string;
    }): Promise<{
        id: string | undefined;
        title: string | undefined;
        type: string | undefined;
        status: string | undefined;
        download: string | undefined;
        mediaType: string | undefined;
        fileSize: number | undefined;
        comment: string | undefined;
        version: number | undefined;
        url: string | undefined;
        pageId: string;
        attachmentId: string;
    }>;
    replace(params: {
        pageId: string;
        attachmentId: string;
        filePath: string;
        comment?: string;
    }): Promise<{
        id: string | undefined;
        title: string | undefined;
        type: string | undefined;
        status: string | undefined;
        download: string | undefined;
        mediaType: string | undefined;
        fileSize: number | undefined;
        comment: string | undefined;
        version: number | undefined;
        url: string | undefined;
        pageId: string;
        attachmentId: string;
    }>;
    delete(params: {
        pageId: string;
        attachmentId: string;
    }): Promise<{
        pageId: string;
        attachmentId: string;
        deleted: true;
    }>;
    download(params: {
        pageId: string;
        attachmentId: string;
        outputDir: string;
    }): Promise<{
        filename: string;
        path: string;
        size: number;
    }>;
};
