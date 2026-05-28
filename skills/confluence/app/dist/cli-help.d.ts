type CliActionHelp = {
    summary: string;
    usage: string[];
};
type CliGroupHelp = {
    summary: string;
    actions: Record<string, CliActionHelp>;
};
export declare const CLI_HELP: Record<string, CliGroupHelp>;
export declare function getTopLevelHelpOutput(): string;
export declare function getGroupHelpOutput(group: string): string | undefined;
export declare function getActionHelpOutput(group: string, action: string): string | undefined;
export declare function isSupportedGroup(group: string): boolean;
export declare function isSupportedAction(group: string, action: string): boolean;
export {};
