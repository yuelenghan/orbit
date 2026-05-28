export function mapIdentityUser(user) {
    return {
        type: user?.type,
        accountId: user?.accountId,
        username: user?.username,
        userKey: user?.userKey,
        displayName: user?.displayName,
    };
}
