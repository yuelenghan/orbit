export type CliErrorCode = 'CONFIG_ERROR' | 'VALIDATION_ERROR' | 'AUTH_ERROR' | 'NOT_FOUND' | 'CONFLICT_ERROR' | 'REQUEST_FAILED';
export declare class CliError extends Error {
    readonly code: CliErrorCode;
    constructor(code: CliErrorCode, message: string);
}
