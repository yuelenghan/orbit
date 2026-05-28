export const CLI_HELP = {
    space: {
        summary: 'Space commands',
        actions: {
            list: { summary: 'List spaces', usage: ['confluence space list [--type <global|personal>] [--status <current|archived>] [--label <label>] [--favourite <true|false>] [--expand <csv>] [--limit <n>] [--start <n>] [--all]'] },
            get: { summary: 'Get one space', usage: ['confluence space get --key <spaceKey> [--expand <csv>]'] },
            create: { summary: 'Create a space', usage: ['confluence space create --key <spaceKey> --name <name>'] },
            update: { summary: 'Update a space', usage: ['confluence space update --key <spaceKey> --name <name>'] },
            delete: { summary: 'Delete a space', usage: ['confluence space delete --key <spaceKey>'] },
            archive: { summary: 'Archive a space', usage: ['confluence space archive --key <spaceKey>'] },
            status: { summary: 'Get space status', usage: ['confluence space status --key <spaceKey>'] },
            content: { summary: 'List space content', usage: ['confluence space content list --key <spaceKey> [--type <page|blogpost>] [--limit <n>] [--start <n>] [--all]'] },
            labels: { summary: 'List space labels', usage: ['confluence space labels list --key <spaceKey> [--limit <n>] [--start <n>] [--all]'] },
            properties: { summary: 'Manage space properties', usage: ['confluence space properties list --key <spaceKey> [--limit <n>] [--start <n>] [--all]', 'confluence space properties get --key <spaceKey> --property-key <key>', 'confluence space properties set --key <spaceKey> --property-key <key> --value <json-or-string>', 'confluence space properties delete --key <spaceKey> --property-key <key>'] },
            categories: { summary: 'Manage space categories', usage: ['confluence space categories list --key <spaceKey> [--limit <n>] [--start <n>] [--all]', 'confluence space categories add --key <spaceKey> --name <name>', 'confluence space categories remove --key <spaceKey> --name <name>'] },
            permissions: { summary: 'Manage space permissions', usage: ['confluence space permissions list --key <spaceKey> [--operation-key <key>] [--target-type <type>] [--subject-type <user|group>] [--subject-value <value>] [--limit <n>] [--start <n>] [--all]', 'confluence space permissions add --key <spaceKey> --operation <op> --target <target> (--username <name> | --group-name <name>)', 'confluence space permissions remove --key <spaceKey> --permission-id <id>'] },
            theme: { summary: 'Read space theme', usage: ['confluence space theme get --key <spaceKey>'] },
            'color-scheme': { summary: 'Manage space color scheme', usage: ['confluence space color-scheme get --key <spaceKey>', 'confluence space color-scheme set --key <spaceKey> --light <json> --dark <json>'] },
            watch: { summary: 'Manage space watch state', usage: ['confluence space watch get --key <spaceKey>', 'confluence space watch add --key <spaceKey>', 'confluence space watch remove --key <spaceKey>', 'confluence space watch watch --key <spaceKey>', 'confluence space watch unwatch --key <spaceKey>'] },
        },
    },
    page: {
        summary: 'Page commands',
        actions: {
            get: { summary: 'Get one page', usage: ['confluence page get --id <id> [--expand <space,version,body.storage,ancestors,children.page,descendants.page,metadata.labels>]'] },
            create: { summary: 'Create a page', usage: ['confluence page create --space <spaceKey> --title <title> --body <storageBody> [--parent-id <id>]'] },
            update: { summary: 'Update a page', usage: ['confluence page update --id <id> [--space <spaceKey>] --title <title> --body <storageBody> --version <nextVersion>'] },
            move: { summary: 'Move a page under a new parent', usage: ['confluence page move --id <id> --parent-id <parentId> --version <currentVersion>'] },
            reorder: { summary: 'Reorder a page relative to another page', usage: ['confluence page reorder --id <id> --position <before|after|append> --target-id <targetId>'] },
            delete: { summary: 'Delete a page', usage: ['confluence page delete --id <id> [--purge-trashed]'] },
            copy: { summary: 'Copy a page', usage: ['confluence page copy --id <id> --space <targetSpaceKey> [--parent-id <parentId>] [--title <newTitle>] [--no-copy-attachments] [--no-copy-permissions] [--no-copy-properties] [--no-copy-labels]'] },
            trash: { summary: 'List or restore trashed pages', usage: ['confluence page trash list --space <spaceKey> [--limit <n>] [--start <n>] [--all]', 'confluence page trash restore --id <id>'] },
            children: { summary: 'List child pages', usage: ['confluence page children --id <id> [--limit <n>] [--start <n>] [--all]'] },
            descendants: { summary: 'List descendant pages', usage: ['confluence page descendants --id <id> [--limit <n>] [--start <n>] [--all]'] },
            ancestors: { summary: 'List ancestor pages', usage: ['confluence page ancestors --id <id>'] },
            labels: { summary: 'Manage page labels', usage: ['confluence page labels list --id <id> [--prefix <prefix>] [--limit <n>] [--start <n>] [--all]', 'confluence page labels add --id <id> --name <name>', 'confluence page labels remove --id <id> --name <name>'] },
            properties: { summary: 'Manage page properties', usage: ['confluence page properties list --id <id> [--limit <n>] [--start <n>] [--all]', 'confluence page properties get --id <id> --key <key>', 'confluence page properties set --id <id> --key <key> --value <json-or-string>', 'confluence page properties delete --id <id> --key <key>'] },
            history: { summary: 'Read page history', usage: ['confluence page history --id <id>'] },
            versions: { summary: 'Read page versions', usage: ['confluence page versions list --id <id> [--limit <n>] [--start <n>] [--all]', 'confluence page versions get --id <id> --version <n>'] },
            restrictions: { summary: 'Manage page restrictions', usage: ['confluence page restrictions list --id <id>', 'confluence page restrictions get --id <id> --operation <read|update>', 'confluence page restrictions set --id <id> --operation <read|update> [--users <json-array>] [--groups <json-array>]', 'confluence page restrictions add-user --id <id> --operation <read|update> (--account-id <id> | --username <name> | --user-key <key>)', 'confluence page restrictions remove-user --id <id> --operation <read|update> (--account-id <id> | --username <name> | --user-key <key>)', 'confluence page restrictions add-group --id <id> --operation <read|update> (--group-name <name> | --group-id <id>)', 'confluence page restrictions remove-group --id <id> --operation <read|update> (--group-name <name> | --group-id <id>)'] },
            watch: { summary: 'Manage page watch state', usage: ['confluence page watch status --id <id>', 'confluence page watch add --id <id>', 'confluence page watch remove --id <id>'] },
        },
    },
    blogpost: {
        summary: 'Blogpost commands',
        actions: {
            get: { summary: 'Get one blogpost', usage: ['confluence blogpost get --id <id> [--expand <space,version,body.storage,metadata.labels>]'] },
            create: { summary: 'Create a blogpost', usage: ['confluence blogpost create --space <spaceKey> --title <title> --body <storageBody>'] },
            update: { summary: 'Update a blogpost', usage: ['confluence blogpost update --id <id> [--space <spaceKey>] --title <title> --body <storageBody> --version <nextVersion>'] },
            delete: { summary: 'Delete a blogpost', usage: ['confluence blogpost delete --id <id> [--purge-trashed]'] },
            history: { summary: 'Read blogpost history', usage: ['confluence blogpost history --id <id>'] },
            versions: { summary: 'Read blogpost versions', usage: ['confluence blogpost versions list --id <id> [--limit <n>] [--start <n>] [--all]', 'confluence blogpost versions get --id <id> --version <n>'] },
            labels: { summary: 'Manage blogpost labels', usage: ['confluence blogpost labels list --id <id> [--prefix <prefix>] [--limit <n>] [--start <n>] [--all]', 'confluence blogpost labels add --id <id> --name <name>', 'confluence blogpost labels remove --id <id> --name <name>'] },
            properties: { summary: 'Manage blogpost properties', usage: ['confluence blogpost properties list --id <id> [--limit <n>] [--start <n>] [--all]', 'confluence blogpost properties get --id <id> --key <key>', 'confluence blogpost properties set --id <id> --key <key> --value <json-or-string>', 'confluence blogpost properties delete --id <id> --key <key>'] },
            restrictions: { summary: 'Manage blogpost restrictions', usage: ['confluence blogpost restrictions list --id <id>', 'confluence blogpost restrictions get --id <id> --operation <read|update>', 'confluence blogpost restrictions set --id <id> --operation <read|update> [--users <json-array>] [--groups <json-array>]', 'confluence blogpost restrictions add-user --id <id> --operation <read|update> (--account-id <id> | --username <name> | --user-key <key>)', 'confluence blogpost restrictions remove-user --id <id> --operation <read|update> (--account-id <id> | --username <name> | --user-key <key>)', 'confluence blogpost restrictions add-group --id <id> --operation <read|update> (--group-name <name> | --group-id <id>)', 'confluence blogpost restrictions remove-group --id <id> --operation <read|update> (--group-name <name> | --group-id <id>)'] },
            watch: { summary: 'Manage blogpost watch state', usage: ['confluence blogpost watch status --id <id>', 'confluence blogpost watch add --id <id>', 'confluence blogpost watch remove --id <id>'] },
        },
    },
    attachment: {
        summary: 'Attachment commands',
        actions: {
            list: { summary: 'List attachments', usage: ['confluence attachment list --page-id <id> [--limit <n>] [--start <n>] [--all]'] },
            get: { summary: 'Get one attachment', usage: ['confluence attachment get --page-id <id> --attachment-id <id>'] },
            upload: { summary: 'Upload an attachment', usage: ['confluence attachment upload --page-id <id> --file <path> [--comment <text>]'] },
            'update-data': { summary: 'Update attachment data', usage: ['confluence attachment update-data --page-id <id> --attachment-id <id> --file <path> [--comment <text>]'] },
            replace: { summary: 'Replace attachment data', usage: ['confluence attachment replace --page-id <id> --attachment-id <id> --file <path> [--comment <text>]'] },
            delete: { summary: 'Delete an attachment', usage: ['confluence attachment delete --page-id <id> --attachment-id <id>'] },
            download: { summary: 'Download an attachment', usage: ['confluence attachment download --page-id <id> --attachment-id <id> --output-dir <dir>'] },
            versions: { summary: 'Read attachment versions', usage: ['confluence attachment versions list --page-id <id> --attachment-id <id> [--limit <n>] [--start <n>] [--all]', 'confluence attachment versions get --page-id <id> --attachment-id <id> --version <n>'] },
        },
    },
    comment: {
        summary: 'Comment commands',
        actions: {
            list: { summary: 'List comments', usage: ['confluence comment list --page-id <id> [--depth all] [--limit <n>] [--start <n>] [--all]'] },
            get: { summary: 'Get one comment', usage: ['confluence comment get --id <id>'] },
            create: { summary: 'Create a comment', usage: ['confluence comment create --page-id <id> --body <storageBody>'] },
            reply: { summary: 'Reply to a comment', usage: ['confluence comment reply --parent-id <id> --body <storageBody>'] },
            update: { summary: 'Update a comment', usage: ['confluence comment update --id <id> --body <storageBody> --version <nextVersion>'] },
            descendants: { summary: 'List descendant comments', usage: ['confluence comment descendants --id <id> [--limit <n>] [--start <n>] [--all]'] },
            delete: { summary: 'Delete a comment', usage: ['confluence comment delete --id <id>'] },
        },
    },
    content: {
        summary: 'Content workflow commands',
        actions: {
            convert: { summary: 'Convert content body representations', usage: ['confluence content convert sync --from <representation> --to <representation> --value <storageBody> [--content-id <id>] [--expand <csv>]', 'confluence content convert async --from <representation> --to <representation> --value <storageBody> [--content-id <id>] [--expand <csv>] [--allow-cache]', 'confluence content convert status --id <taskId>'] },
            templates: { summary: 'Read content templates', usage: ['confluence content templates list --type <page|blogpost> [--space <spaceKey>] [--limit <n>] [--start <n>] [--all]', 'confluence content templates get --id <id>'] },
            blueprints: { summary: 'Read and instantiate blueprints', usage: ['confluence content blueprints list [--space <spaceKey>] [--limit <n>] [--start <n>] [--all]', 'confluence content blueprints instantiate --draft-id <id> --title <title> --space <spaceKey> [--parent-id <id>] [--expand <csv>]'] },
            draft: { summary: 'Manage drafts', usage: ['confluence content draft get --id <id>', 'confluence content draft update --id <id> --title <title> --body <storageBody> --version <nextVersion>', 'confluence content draft publish --id <id> --title <title> --body <storageBody> --version <nextVersion>', 'confluence content draft discard --id <id>'] },
            'shared-draft': { summary: 'Manage shared drafts', usage: ['confluence content shared-draft get --id <id>', 'confluence content shared-draft update --id <id> --title <title> --body <storageBody> --version <nextVersion>', 'confluence content shared-draft publish --id <id> --title <title> --body <storageBody> --version <nextVersion>', 'confluence content shared-draft discard --id <id>'] },
        },
    },
    search: {
        summary: 'Search commands',
        actions: {
            pages: { summary: 'Search pages', usage: ['confluence search pages --cql <cql> [--limit <n>] [--start <n>] [--all]'] },
            content: { summary: 'Search content', usage: ['confluence search content --cql <cql> [--type <page|blogpost>] [--limit <n>] [--start <n>] [--all]'] },
            all: { summary: 'Search all result types', usage: ['confluence search all --cql <cql> [--limit <n>] [--start <n>] [--all]'] },
        },
    },
    user: {
        summary: 'User commands',
        actions: {
            current: { summary: 'Get current user', usage: ['confluence user current'] },
            get: { summary: 'Get a user', usage: ['confluence user get (--account-id <id> | --username <name>)'] },
            groups: { summary: 'List user groups', usage: ['confluence user groups (--account-id <id> | --username <name>)'] },
        },
    },
    group: {
        summary: 'Group commands',
        actions: {
            get: { summary: 'Get a group', usage: ['confluence group get --name <groupName>'] },
            list: { summary: 'List groups', usage: ['confluence group list [--limit <n>] [--start <n>] [--all]'] },
            members: { summary: 'List group members', usage: ['confluence group members --name <groupName> [--limit <n>] [--start <n>] [--all]'] },
            'add-member': { summary: 'Add a user to a group', usage: ['confluence group add-member --name <groupName> --username <username>'] },
            'remove-member': { summary: 'Remove a user from a group', usage: ['confluence group remove-member --name <groupName> --username <username>'] },
        },
    },
    permission: {
        summary: 'Permission commands',
        actions: {
            check: { summary: 'Check user or group permissions', usage: ['confluence permission check user (--account-id <id> | --username <name> | --user-key <key>) [--limit <n>] [--start <n>] [--all]', 'confluence permission check group (--group-name <name> | --group-id <id>) [--limit <n>] [--start <n>] [--all]'] },
        },
    },
    system: {
        summary: 'System diagnostics commands',
        actions: {
            'server-info': { summary: 'Read server information', usage: ['confluence system server-info'] },
            metrics: { summary: 'Read instance metrics', usage: ['confluence system metrics [--names <csv>]'] },
            cluster: { summary: 'Read cluster nodes', usage: ['confluence system cluster'] },
        },
    },
    admin: {
        summary: 'Admin operations commands',
        actions: {
            'access-mode': { summary: 'Read access mode', usage: ['confluence admin access-mode get'] },
            longtask: { summary: 'Read long tasks', usage: ['confluence admin longtask list [--limit <n>] [--start <n>] [--all]', 'confluence admin longtask get --id <id>', 'confluence admin longtask wait --id <id> [--interval-ms <n>] [--timeout-ms <n>]'] },
            audit: { summary: 'Search audit records', usage: ['confluence admin audit search [--text <text>] [--start-date <iso>] [--end-date <iso>] [--author <name>] [--category <name>] [--limit <n>] [--start <n>] [--all]'] },
        },
    },
    webhook: {
        summary: 'Webhook commands',
        actions: {
            list: { summary: 'List webhooks', usage: ['confluence webhook list [--event <name>] [--statistics <true|false>] [--limit <n>] [--start <n>]'] },
            get: { summary: 'Get a webhook', usage: ['confluence webhook get --id <id> [--statistics <true|false>]'] },
            create: { summary: 'Create a webhook', usage: ['confluence webhook create --name <name> --url <url> --events <csv> [--description <text>] [--filters <json>] [--configuration <json>]'] },
            update: { summary: 'Update a webhook', usage: ['confluence webhook update --id <id> [--name <name>] [--url <url>] [--events <csv>] [--description <text>] [--enabled <true|false>] [--filters <json>] [--configuration <json>]'] },
            delete: { summary: 'Delete a webhook', usage: ['confluence webhook delete --id <id>'] },
        },
    },
};
export function getTopLevelHelpOutput() {
    const lines = [
        'confluence-cli',
        '',
        'Usage:',
        '  confluence <command-group> <command> [options]',
        '',
        'Command groups:',
    ];
    for (const [group, help] of Object.entries(CLI_HELP)) {
        lines.push(`  ${group.padEnd(11)}${help.summary}`);
    }
    lines.push('  config      Local config commands');
    lines.push('  version     Runtime version diagnostics');
    lines.push('  doctor      Runtime health diagnostics');
    return lines.join('\n');
}
export function getGroupHelpOutput(group) {
    const help = CLI_HELP[group];
    if (!help) {
        return undefined;
    }
    const lines = [
        `confluence ${group}`,
        '',
        'Usage:',
        `  confluence ${group} <action> [options]`,
        '',
        'Actions:',
    ];
    for (const [action, actionHelp] of Object.entries(help.actions)) {
        lines.push(`  ${action.padEnd(15)}${actionHelp.summary}`);
    }
    return lines.join('\n');
}
export function getActionHelpOutput(group, action) {
    const groupHelp = CLI_HELP[group];
    const actionHelp = groupHelp?.actions[action];
    if (!groupHelp || !actionHelp) {
        return undefined;
    }
    return [`confluence ${group} ${action}`, '', 'Usage:', ...actionHelp.usage.map((line) => `  ${line}`)].join('\n');
}
export function isSupportedGroup(group) {
    return group in CLI_HELP;
}
export function isSupportedAction(group, action) {
    return Boolean(CLI_HELP[group]?.actions[action]);
}
