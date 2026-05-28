export declare class CliError extends Error {
    readonly code: string;
    constructor(code: string, message: string);
}
