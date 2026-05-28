export declare function loadConfig(options?: {
    env?: NodeJS.ProcessEnv;
    configPath?: string;
}): Promise<import("./store.js").StoredConfig>;
