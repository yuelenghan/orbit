export type ErrorDetails = {
    code: string;
    message: string;
    details?: Record<string, unknown>;
};
export declare function sanitizeMessage(message: string, token?: string): string;
export declare function toSuccessEnvelope<T>(data: T): {
    ok: boolean;
    data: T;
};
export declare function toErrorEnvelope(error: ErrorDetails, options?: {
    token?: string;
}): {
    ok: boolean;
    error: {
        details?: Record<string, unknown> | undefined;
        code: string;
        message: string;
    };
};
export declare function printSuccess<T>(data: T): void;
export declare function printError(error: ErrorDetails, options?: {
    token?: string;
}): void;
