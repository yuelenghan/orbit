export type StoredConfig = {
    baseUrl: string;
    token: string;
};
export declare const DEFAULT_CONFIG_PATH: string;
export declare function getDefaultConfigPath(): string;
export declare function readStoredConfig(configPath?: string): Promise<StoredConfig>;
export declare function writeStoredConfig(params: {
    config: StoredConfig;
    configPath?: string;
}): Promise<void>;
export declare function clearStoredConfig(configPath?: string): Promise<void>;
export declare function getStoredConfigStatus(configPath?: string): Promise<{
    ok: true;
    baseUrl: string;
    hasToken: boolean;
    code?: undefined;
    message?: undefined;
} | {
    ok: false;
    code: string;
    message: string;
    baseUrl?: undefined;
    hasToken?: undefined;
}>;
