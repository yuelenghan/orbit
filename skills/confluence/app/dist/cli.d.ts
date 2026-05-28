#!/usr/bin/env node
type RunCliDeps = {
    env?: NodeJS.ProcessEnv;
    failWith?: Error;
    configPath?: string;
};
export declare function runCli(argv: string[], deps?: RunCliDeps): Promise<void>;
export {};
