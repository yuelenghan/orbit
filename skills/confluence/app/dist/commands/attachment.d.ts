import type { ConfluenceClient } from '../confluence/client.js';
export declare function runAttachmentCommand(argv: string[], client: ConfluenceClient): Promise<{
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
} | {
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
} | {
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
} | {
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
} | {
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
} | {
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
} | {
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
} | {
    pageId: string;
    attachmentId: string;
    deleted: true;
} | {
    filename: string;
    path: string;
    size: number;
}>;
