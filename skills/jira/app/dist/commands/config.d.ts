export declare const SUPPORTED_CONFIG_ACTIONS: readonly ["set", "get", "clear"];
export declare function getConfigHelp(action?: string): string;
type ConfigCommandDeps = {
    configPath?: string;
};
export declare function runConfigCommand(argv: string[], deps?: ConfigCommandDeps): Promise<{
    baseUrl: string;
    hasToken: boolean;
    cleared?: undefined;
} | {
    cleared: boolean;
    baseUrl?: undefined;
    hasToken?: undefined;
}>;
export {};
