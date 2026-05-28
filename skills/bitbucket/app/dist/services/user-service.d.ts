import type { BitbucketClient } from '../bitbucket/client.js';
type ListUsersParams = {
    filter?: string;
};
type GetUserParams = {
    userSlug: string;
};
type AdminCreateUserParams = {
    userSlug: string;
    displayName: string;
    emailAddress: string;
    password?: string;
    notify?: boolean;
    addToDefaultGroup?: boolean;
};
type AdminUpdateUserParams = {
    userSlug: string;
    displayName?: string;
    email?: string;
};
type AdminGroupMembershipParams = {
    userSlug: string;
    groupName: string;
};
export declare function createUserService(client: BitbucketClient): {
    list(params: ListUsersParams): Promise<unknown[]>;
    get(params: GetUserParams): Promise<unknown>;
    adminList(params: ListUsersParams): Promise<unknown[]>;
    adminCreate(params: AdminCreateUserParams): Promise<{}>;
    adminDelete(params: GetUserParams): Promise<{
        deleted: boolean;
        userSlug: string;
    }>;
    adminUpdate(params: AdminUpdateUserParams): Promise<unknown>;
    adminAddGroup(params: AdminGroupMembershipParams): Promise<unknown>;
    adminRemoveGroup(params: AdminGroupMembershipParams): Promise<unknown>;
    adminAddGroups(params: {
        name: string;
        groups: string[];
    }): Promise<unknown>;
    adminClearCaptcha(params: {
        name: string;
    }): Promise<{
        cleared: boolean;
        name: string;
    }>;
    adminSetCredentials(params: {
        name: string;
        password: string;
        passwordConfirm: string;
    }): Promise<{
        updated: boolean;
        name: string;
    }>;
    adminErasureGet(params: {
        name: string;
    }): Promise<unknown>;
    adminErasureCreate(params: {
        name: string;
    }): Promise<unknown>;
    adminMoreMembers(params: {
        context: string;
    }): Promise<unknown>;
    adminMoreNonMembers(params: {
        context: string;
    }): Promise<unknown>;
    adminRename(params: {
        name: string;
        newName: string;
    }): Promise<unknown>;
    adminDirectories(): Promise<unknown>;
    update(params: {
        data: unknown;
    }): Promise<unknown>;
    setCredentials(params: {
        data: unknown;
    }): Promise<unknown>;
    avatarUpdate(params: {
        userSlug: string;
    }): Promise<unknown>;
    avatarDelete(params: {
        userSlug: string;
    }): Promise<{
        deleted: boolean;
        userSlug: string;
    }>;
    settingsGet(params: {
        userSlug: string;
    }): Promise<unknown>;
    settingsUpdate(params: {
        userSlug: string;
        data: unknown;
    }): Promise<unknown>;
    adminAddGroupDeprecated(params: {
        name: string;
        group: string;
    }): Promise<unknown>;
};
export {};
