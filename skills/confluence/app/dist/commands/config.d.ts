export declare function runConfigCommand(argv: string[], deps?: {
    configPath?: string;
}): Promise<{
    baseUrl: string;
    hasToken: boolean;
    cleared?: undefined;
} | {
    cleared: boolean;
    baseUrl?: undefined;
    hasToken?: undefined;
}>;
