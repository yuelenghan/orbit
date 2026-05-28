import type { ConfluenceClient } from '../confluence/client.js';
type SpaceColorScheme = {
    topBarColor?: string;
    topBarMenuSelectedBgColor?: string;
    topBarMenuSelectedTextColor?: string;
    breadcrumbsTextColor?: string;
    headerButtonBgColor?: string;
    headerButtonTextColor?: string;
    searchFieldTextColor?: string;
    searchFieldBgColor?: string;
    menuItemSelectedBgColor?: string;
    menuItemSelectedTextColor?: string;
    menuItemTextColor?: string;
    headingTextColor?: string;
    linkColor?: string;
};
export declare function createSpaceThemeService(client: ConfluenceClient): {
    getTheme(params: {
        key: string;
    }): Promise<{
        key: string;
        theme: {
            key: string | undefined;
            name: string | undefined;
            description: string | undefined;
        };
    }>;
    getColorScheme(params: {
        key: string;
    }): Promise<{
        key: string;
        colorScheme: {
            light: SpaceColorScheme | undefined;
            dark: SpaceColorScheme | undefined;
        };
    }>;
    setColorScheme(params: {
        key: string;
        light: Record<string, unknown>;
        dark: Record<string, unknown>;
    }): Promise<{
        key: string;
        colorScheme: {
            light: SpaceColorScheme | undefined;
            dark: SpaceColorScheme | undefined;
        };
    }>;
};
export {};
