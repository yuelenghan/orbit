export declare function parseOption(argv: string[], name: string): string | undefined;
export declare function assertNoUnsupportedOptions(argv: string[], group: string, action: string, allowedOptions: string[]): void;
export declare function assertNoStrayArgs(argv: string[], group: string, action: string, allowedOptions: string[]): void;
export declare function parseJsonOption(argv: string[], optionName: string, group: string, action: string): unknown;
export declare function requireJsonOption(argv: string[], optionName: string, group: string, action: string): unknown;
