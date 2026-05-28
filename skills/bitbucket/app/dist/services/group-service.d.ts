import type { BitbucketClient } from '../bitbucket/client.js';
type ListGroupsParams = {
    filter?: string;
};
type ListGroupMembersParams = {
    groupName: string;
    filter?: string;
};
type AdminGroupMutationParams = {
    groupName: string;
};
type AdminGroupUserMembershipParams = {
    groupName: string;
    userSlug: string;
};
export declare function createGroupService(client: BitbucketClient): {
    list(params: ListGroupsParams): Promise<unknown[]>;
    members(params: ListGroupMembersParams): Promise<unknown[]>;
    adminList(params: ListGroupsParams): Promise<unknown[]>;
    adminCreate(params: AdminGroupMutationParams): Promise<{}>;
    adminDelete(params: AdminGroupMutationParams): Promise<{
        deleted: boolean;
        groupName: string;
    }>;
    adminAddUser(params: AdminGroupUserMembershipParams): Promise<unknown>;
    adminRemoveUser(params: AdminGroupUserMembershipParams): Promise<unknown>;
    adminAddUsers(params: {
        group: string;
        users: string[];
    }): Promise<unknown>;
    moreNonMembers(params: {
        context: string;
        filter?: string;
    }): Promise<unknown[]>;
    adminAddUserDeprecated(params: {
        group: string;
        user: string;
    }): Promise<unknown>;
    adminRemoveUserDeprecated(params: {
        group: string;
        user: string;
    }): Promise<unknown>;
};
export {};
