type IdentityUserRecord = {
    type?: string;
    accountId?: string;
    username?: string;
    userKey?: string;
    displayName?: string;
};
export declare function mapIdentityUser(user?: IdentityUserRecord): {
    type: string | undefined;
    accountId: string | undefined;
    username: string | undefined;
    userKey: string | undefined;
    displayName: string | undefined;
};
export {};
