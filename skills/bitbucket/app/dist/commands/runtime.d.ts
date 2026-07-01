export declare const SUPPORTED_RUNTIME_ACTIONS: readonly ["version", "doctor"];
type RuntimeAction = (typeof SUPPORTED_RUNTIME_ACTIONS)[number];
type RuntimeCommandOptions = {
    configPath?: string;
};
export declare function getRuntimeHelp(action: RuntimeAction): string;
export declare function getRuntimeSummary(action: RuntimeAction): string;
export declare function runRuntimeCommand(argv: string[], options?: RuntimeCommandOptions): Promise<{
    command: string;
    packageName: string;
    version: string;
    currentTarget: string;
    supportedTargets: ("darwin-arm64" | "darwin-x64" | "linux-arm64" | "linux-x64" | "win32-x64")[];
    checks?: undefined;
} | {
    command: string;
    checks: ({
        name: string;
        ok: boolean;
        target: string;
    } | {
        mode?: string | undefined;
        name: string;
        ok: boolean;
        target?: undefined;
    } | {
        path?: string | undefined;
        name: string;
        ok: boolean;
        target?: undefined;
    } | {
        baseUrl: string;
        hasToken: boolean;
        name: string;
        ok: boolean;
        target?: undefined;
    } | {
        code: string;
        message: string;
        name: string;
        ok: boolean;
        target?: undefined;
    })[];
    packageName?: undefined;
    version?: undefined;
    currentTarget?: undefined;
    supportedTargets?: undefined;
} | undefined>;
export {};
