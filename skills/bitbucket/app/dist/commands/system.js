import { assertNoUnsupportedOptions } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { createSystemService } from '../services/system-service.js';
export const SUPPORTED_SYSTEM_ACTIONS = ['application-properties', 'license', 'license-update', 'default-branch-get', 'default-branch-set', 'default-branch-clear', 'banner-get', 'banner-set', 'banner-clear', 'cluster', 'mesh-nodes', 'mesh-node-register', 'mesh-node-get', 'mesh-node-update', 'mesh-node-delete', 'markup-preview', 'merge-strategies-get', 'merge-strategies-set', 'ssh-admin-get', 'ssh-admin-set', 'ssh-key-types', 'mesh-pem', 'mesh-connectivity', 'mesh-support-zips', 'mesh-support-zip', 'build-capabilities', 'deployment-capabilities'];
const SYSTEM_ACTION_SUMMARIES = {
    'application-properties': 'Read Bitbucket application properties',
    license: 'Read Bitbucket license information',
    'license-update': 'Update Bitbucket license information',
    'default-branch-get': 'Read global default branch settings',
    'default-branch-set': 'Set global default branch settings',
    'default-branch-clear': 'Clear global default branch settings',
    'banner-get': 'Read announcement banner settings',
    'banner-set': 'Set announcement banner settings',
    'banner-clear': 'Clear announcement banner settings',
    cluster: 'Read cluster information',
    'mesh-nodes': 'Read mesh nodes',
    'mesh-node-register': 'Register a mesh node',
    'mesh-node-get': 'Read a mesh node',
    'mesh-node-update': 'Update a mesh node',
    'mesh-node-delete': 'Delete a mesh node',
    'markup-preview': 'Preview markdown rendering',
    'merge-strategies-get': 'Get global merge strategies',
    'merge-strategies-set': 'Update global merge strategies',
    'ssh-admin-get': 'Get SSH admin settings',
    'ssh-admin-set': 'Set SSH admin settings',
    'ssh-key-types': 'List supported SSH key types',
    'mesh-pem': 'Get mesh control plane PEM certificate',
    'mesh-connectivity': 'Get mesh connectivity diagnostics',
    'mesh-support-zips': 'List mesh support zips',
    'mesh-support-zip': 'Get mesh support zip for a node',
    'build-capabilities': 'Get build capabilities',
    'deployment-capabilities': 'Get deployment capabilities',
};
const SYSTEM_ACTION_HELP = {
    'application-properties': [
        'bitbucket system application-properties',
        '',
        'Usage:',
        '  bitbucket system application-properties',
    ].join('\n'),
    license: [
        'bitbucket system license',
        '',
        'Usage:',
        '  bitbucket system license',
    ].join('\n'),
    'license-update': [
        'bitbucket system license-update',
        '',
        'Usage:',
        '  bitbucket system license-update --license <text>',
        '',
        'Required options:',
        '  --license <text>',
    ].join('\n'),
    'default-branch-get': [
        'bitbucket system default-branch-get',
        '',
        'Usage:',
        '  bitbucket system default-branch-get',
    ].join('\n'),
    'default-branch-set': [
        'bitbucket system default-branch-set',
        '',
        'Usage:',
        '  bitbucket system default-branch-set --id <ref>',
        '',
        'Required options:',
        '  --id <ref>',
    ].join('\n'),
    'default-branch-clear': [
        'bitbucket system default-branch-clear',
        '',
        'Usage:',
        '  bitbucket system default-branch-clear',
    ].join('\n'),
    'banner-get': [
        'bitbucket system banner-get',
        '',
        'Usage:',
        '  bitbucket system banner-get',
    ].join('\n'),
    'banner-set': [
        'bitbucket system banner-set',
        '',
        'Usage:',
        '  bitbucket system banner-set --message <text> --active <true|false>',
        '',
        'Required options:',
        '  --message <text>',
        '  --active <true|false>',
    ].join('\n'),
    'banner-clear': [
        'bitbucket system banner-clear',
        '',
        'Usage:',
        '  bitbucket system banner-clear',
    ].join('\n'),
    cluster: [
        'bitbucket system cluster',
        '',
        'Usage:',
        '  bitbucket system cluster',
    ].join('\n'),
    'mesh-nodes': [
        'bitbucket system mesh-nodes',
        '',
        'Usage:',
        '  bitbucket system mesh-nodes',
    ].join('\n'),
    'mesh-node-register': [
        'bitbucket system mesh-node-register',
        '',
        'Usage:',
        '  bitbucket system mesh-node-register --name <text> --rpc-url <url> [options]',
        '',
        'Required options:',
        '  --name <text>',
        '  --rpc-url <url>',
        '',
        'Optional options:',
        '  --rpc-id <id>',
        '  --state <AVAILABLE|DELETING|DISABLED|DRAINING|OFFLINE>',
        '  --offline <true|false>',
        '  --availability-zone <text>',
    ].join('\n'),
    'mesh-node-get': [
        'bitbucket system mesh-node-get',
        '',
        'Usage:',
        '  bitbucket system mesh-node-get --id <id>',
        '',
        'Required options:',
        '  --id <id>',
    ].join('\n'),
    'mesh-node-update': [
        'bitbucket system mesh-node-update',
        '',
        'Usage:',
        '  bitbucket system mesh-node-update --id <id> --name <text> --rpc-url <url> [options]',
        '',
        'Required options:',
        '  --id <id>',
        '  --name <text>',
        '  --rpc-url <url>',
        '',
        'Optional options:',
        '  --rpc-id <id>',
        '  --state <AVAILABLE|DELETING|DISABLED|DRAINING|OFFLINE>',
        '  --offline <true|false>',
        '  --availability-zone <text>',
    ].join('\n'),
    'mesh-node-delete': [
        'bitbucket system mesh-node-delete',
        '',
        'Usage:',
        '  bitbucket system mesh-node-delete --id <id> [--force <true|false>]',
        '',
        'Required options:',
        '  --id <id>',
        '',
        'Optional options:',
        '  --force <true|false>',
    ].join('\n'),
    'markup-preview': [
        'bitbucket system markup-preview',
        '',
        'Usage:',
        '  bitbucket system markup-preview --text <TEXT> [options]',
        '',
        'Required options:',
        '  --text <TEXT>',
        '',
        'Optional options:',
        '  --url-mode <MODE>',
        '  --hardwrap <true|false>',
    ].join('\n'),
    'merge-strategies-get': [
        'bitbucket system merge-strategies-get',
        '',
        'Usage:',
        '  bitbucket system merge-strategies-get --scm-id <ID>',
        '',
        'Required options:',
        '  --scm-id <ID>',
    ].join('\n'),
    'merge-strategies-set': [
        'bitbucket system merge-strategies-set',
        '',
        'Usage:',
        "  bitbucket system merge-strategies-set --scm-id <ID> --data '<json>'",
        '',
        'Required options:',
        '  --scm-id <ID>',
        "  --data '<json>'",
    ].join('\n'),
    'ssh-admin-get': [
        'bitbucket system ssh-admin-get',
        '',
        'Usage:',
        '  bitbucket system ssh-admin-get',
    ].join('\n'),
    'ssh-admin-set': [
        'bitbucket system ssh-admin-set',
        '',
        'Usage:',
        "  bitbucket system ssh-admin-set --data '<json>'",
        '',
        'Required options:',
        "  --data '<json>'",
    ].join('\n'),
    'ssh-key-types': [
        'bitbucket system ssh-key-types',
        '',
        'Usage:',
        '  bitbucket system ssh-key-types',
    ].join('\n'),
    'mesh-pem': [
        'bitbucket system mesh-pem',
        '',
        'Usage:',
        '  bitbucket system mesh-pem',
    ].join('\n'),
    'mesh-connectivity': [
        'bitbucket system mesh-connectivity',
        '',
        'Usage:',
        '  bitbucket system mesh-connectivity',
    ].join('\n'),
    'mesh-support-zips': [
        'bitbucket system mesh-support-zips',
        '',
        'Usage:',
        '  bitbucket system mesh-support-zips',
    ].join('\n'),
    'mesh-support-zip': [
        'bitbucket system mesh-support-zip',
        '',
        'Usage:',
        '  bitbucket system mesh-support-zip --node-id <ID>',
        '',
        'Required options:',
        '  --node-id <ID>',
    ].join('\n'),
    'build-capabilities': [
        'bitbucket system build-capabilities',
        '',
        'Usage:',
        '  bitbucket system build-capabilities',
    ].join('\n'),
    'deployment-capabilities': [
        'bitbucket system deployment-capabilities',
        '',
        'Usage:',
        '  bitbucket system deployment-capabilities',
    ].join('\n'),
};
export function getSystemHelp(action) {
    if (!action) {
        return [
            'bitbucket system',
            '',
            'Usage:',
            '  bitbucket system <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_SYSTEM_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(22)} ${SYSTEM_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return SYSTEM_ACTION_HELP[action];
}
export async function runSystemCommand(argv, client) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'system command requires an action');
    }
    const service = createSystemService(client);
    if (action === 'application-properties') {
        assertNoUnsupportedOptions(argv, 'system', 'application-properties', []);
        return service.applicationProperties();
    }
    if (action === 'license') {
        assertNoUnsupportedOptions(argv, 'system', 'license', []);
        return service.license();
    }
    if (action === 'license-update') {
        const licenseIndex = argv.findIndex((token) => token === '--license');
        const license = licenseIndex === -1 ? undefined : argv[licenseIndex + 1];
        if (!license || license.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system license-update requires --license');
        }
        const unsupported = argv.slice(1).filter((token, index, tokens) => {
            if (token === '--license')
                return false;
            if (index > 0 && tokens[index - 1] === '--license')
                return false;
            return token.startsWith('--');
        });
        if (unsupported.length > 0) {
            throw new CliError('VALIDATION_ERROR', `system license-update received unsupported option(s): ${unsupported.join(', ')}`);
        }
        return service.licenseUpdate({ license });
    }
    if (action === 'default-branch-get') {
        assertNoUnsupportedOptions(argv, 'system', 'default-branch-get', []);
        return service.defaultBranchGet();
    }
    if (action === 'default-branch-set') {
        const idIndex = argv.findIndex((token) => token === '--id');
        const id = idIndex === -1 ? undefined : argv[idIndex + 1];
        if (!id || id.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system default-branch-set requires --id');
        }
        const unsupported = argv.slice(1).filter((token, index, tokens) => {
            if (token === '--id')
                return false;
            if (index > 0 && tokens[index - 1] === '--id')
                return false;
            return token.startsWith('--');
        });
        if (unsupported.length > 0) {
            throw new CliError('VALIDATION_ERROR', `system default-branch-set received unsupported option(s): ${unsupported.join(', ')}`);
        }
        return service.defaultBranchSet({ id });
    }
    if (action === 'default-branch-clear') {
        assertNoUnsupportedOptions(argv, 'system', 'default-branch-clear', []);
        return service.defaultBranchClear();
    }
    if (action === 'banner-get') {
        assertNoUnsupportedOptions(argv, 'system', 'banner-get', []);
        return service.bannerGet();
    }
    if (action === 'banner-set') {
        const messageIndex = argv.findIndex((token) => token === '--message');
        const activeIndex = argv.findIndex((token) => token === '--active');
        const message = messageIndex === -1 ? undefined : argv[messageIndex + 1];
        const activeRaw = activeIndex === -1 ? undefined : argv[activeIndex + 1];
        if (!message || message.startsWith('--') || !activeRaw || activeRaw.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system banner-set requires --message and --active');
        }
        if (activeRaw !== 'true' && activeRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'system banner-set requires --active to be true|false');
        }
        const unsupported = argv.slice(1).filter((token, index, tokens) => {
            if (token === '--message' || token === '--active')
                return false;
            if (index > 0 && (tokens[index - 1] === '--message' || tokens[index - 1] === '--active'))
                return false;
            return token.startsWith('--');
        });
        if (unsupported.length > 0) {
            throw new CliError('VALIDATION_ERROR', `system banner-set received unsupported option(s): ${unsupported.join(', ')}`);
        }
        return service.bannerSet({ message, active: activeRaw === 'true' });
    }
    if (action === 'banner-clear') {
        assertNoUnsupportedOptions(argv, 'system', 'banner-clear', []);
        return service.bannerClear();
    }
    if (action === 'cluster') {
        assertNoUnsupportedOptions(argv, 'system', 'cluster', []);
        return service.cluster();
    }
    if (action === 'mesh-nodes') {
        assertNoUnsupportedOptions(argv, 'system', 'mesh-nodes', []);
        return service.meshNodes();
    }
    if (action === 'mesh-node-register' || action === 'mesh-node-update') {
        const id = (() => {
            const idx = argv.findIndex((token) => token === '--id');
            const value = idx === -1 ? undefined : argv[idx + 1];
            return !value || value.startsWith('--') ? undefined : value;
        })();
        const name = (() => {
            const idx = argv.findIndex((token) => token === '--name');
            const value = idx === -1 ? undefined : argv[idx + 1];
            return !value || value.startsWith('--') ? undefined : value;
        })();
        const rpcUrl = (() => {
            const idx = argv.findIndex((token) => token === '--rpc-url');
            const value = idx === -1 ? undefined : argv[idx + 1];
            return !value || value.startsWith('--') ? undefined : value;
        })();
        const rpcId = (() => {
            const idx = argv.findIndex((token) => token === '--rpc-id');
            const value = idx === -1 ? undefined : argv[idx + 1];
            return !value || value.startsWith('--') ? undefined : value;
        })();
        const state = (() => {
            const idx = argv.findIndex((token) => token === '--state');
            const value = idx === -1 ? undefined : argv[idx + 1];
            return !value || value.startsWith('--') ? undefined : value;
        })();
        const offlineRaw = (() => {
            const idx = argv.findIndex((token) => token === '--offline');
            const value = idx === -1 ? undefined : argv[idx + 1];
            return !value || value.startsWith('--') ? undefined : value;
        })();
        const availabilityZone = (() => {
            const idx = argv.findIndex((token) => token === '--availability-zone');
            const value = idx === -1 ? undefined : argv[idx + 1];
            return !value || value.startsWith('--') ? undefined : value;
        })();
        if (action === 'mesh-node-update' && !id) {
            throw new CliError('VALIDATION_ERROR', 'system mesh-node-update requires --id');
        }
        if (!name || !rpcUrl) {
            throw new CliError('VALIDATION_ERROR', `system ${action} requires --name and --rpc-url`);
        }
        if (offlineRaw !== undefined && offlineRaw !== 'true' && offlineRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', `system ${action} requires --offline to be true|false`);
        }
        return action === 'mesh-node-register'
            ? service.meshNodeRegister({
                name,
                rpcUrl,
                rpcId,
                state,
                offline: offlineRaw === undefined ? undefined : offlineRaw === 'true',
                availabilityZone,
            })
            : service.meshNodeUpdate({
                id: id,
                name,
                rpcUrl,
                rpcId,
                state,
                offline: offlineRaw === undefined ? undefined : offlineRaw === 'true',
                availabilityZone,
            });
    }
    if (action === 'mesh-node-get') {
        const idx = argv.findIndex((token) => token === '--id');
        const id = idx === -1 ? undefined : argv[idx + 1];
        if (!id || id.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system mesh-node-get requires --id');
        }
        return service.meshNodeGet({ id });
    }
    if (action === 'mesh-node-delete') {
        const idx = argv.findIndex((token) => token === '--id');
        const id = idx === -1 ? undefined : argv[idx + 1];
        const forceIdx = argv.findIndex((token) => token === '--force');
        const forceRaw = forceIdx === -1 ? undefined : argv[forceIdx + 1];
        if (!id || id.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system mesh-node-delete requires --id');
        }
        if (forceRaw !== undefined && forceRaw !== 'true' && forceRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'system mesh-node-delete requires --force to be true|false');
        }
        return service.meshNodeDelete({ id, force: forceRaw === undefined ? undefined : forceRaw === 'true' });
    }
    if (action === 'markup-preview') {
        const textIndex = argv.findIndex((token) => token === '--text');
        const text = textIndex === -1 ? undefined : argv[textIndex + 1];
        if (!text || text.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system markup-preview requires --text');
        }
        const urlMode = (() => {
            const idx = argv.findIndex((token) => token === '--url-mode');
            const value = idx === -1 ? undefined : argv[idx + 1];
            return !value || value.startsWith('--') ? undefined : value;
        })();
        const hardwrapRaw = (() => {
            const idx = argv.findIndex((token) => token === '--hardwrap');
            const value = idx === -1 ? undefined : argv[idx + 1];
            return !value || value.startsWith('--') ? undefined : value;
        })();
        if (hardwrapRaw !== undefined && hardwrapRaw !== 'true' && hardwrapRaw !== 'false') {
            throw new CliError('VALIDATION_ERROR', 'system markup-preview requires --hardwrap to be true|false');
        }
        return service.markupPreview({
            text,
            urlMode,
            hardwrap: hardwrapRaw === undefined ? undefined : hardwrapRaw === 'true',
        });
    }
    if (action === 'merge-strategies-get') {
        const scmIdIdx = argv.findIndex((token) => token === '--scm-id');
        const scmId = scmIdIdx === -1 ? undefined : argv[scmIdIdx + 1];
        if (!scmId || scmId.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system merge-strategies-get requires --scm-id');
        }
        return service.mergeStrategiesGet({ scmId });
    }
    if (action === 'merge-strategies-set') {
        const scmIdIdx = argv.findIndex((token) => token === '--scm-id');
        const scmId = scmIdIdx === -1 ? undefined : argv[scmIdIdx + 1];
        const dataIdx = argv.findIndex((token) => token === '--data');
        const dataRaw = dataIdx === -1 ? undefined : argv[dataIdx + 1];
        if (!scmId || scmId.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system merge-strategies-set requires --scm-id');
        }
        if (!dataRaw || dataRaw.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system merge-strategies-set requires --data');
        }
        let data;
        try {
            data = JSON.parse(dataRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'system merge-strategies-set requires --data to be valid JSON');
        }
        return service.mergeStrategiesSet({ scmId, data });
    }
    if (action === 'ssh-admin-get') {
        assertNoUnsupportedOptions(argv, 'system', 'ssh-admin-get', []);
        return service.sshAdminGet();
    }
    if (action === 'ssh-admin-set') {
        const dataIdx = argv.findIndex((token) => token === '--data');
        const dataRaw = dataIdx === -1 ? undefined : argv[dataIdx + 1];
        if (!dataRaw || dataRaw.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system ssh-admin-set requires --data');
        }
        let data;
        try {
            data = JSON.parse(dataRaw);
        }
        catch {
            throw new CliError('VALIDATION_ERROR', 'system ssh-admin-set requires --data to be valid JSON');
        }
        return service.sshAdminSet({ data });
    }
    if (action === 'ssh-key-types') {
        assertNoUnsupportedOptions(argv, 'system', 'ssh-key-types', []);
        return service.sshKeyTypes();
    }
    if (action === 'mesh-pem') {
        assertNoUnsupportedOptions(argv, 'system', 'mesh-pem', []);
        return service.meshPem();
    }
    if (action === 'mesh-connectivity') {
        assertNoUnsupportedOptions(argv, 'system', 'mesh-connectivity', []);
        return service.meshConnectivity();
    }
    if (action === 'mesh-support-zips') {
        assertNoUnsupportedOptions(argv, 'system', 'mesh-support-zips', []);
        return service.meshSupportZips();
    }
    if (action === 'mesh-support-zip') {
        const nodeIdIdx = argv.findIndex((token) => token === '--node-id');
        const nodeId = nodeIdIdx === -1 ? undefined : argv[nodeIdIdx + 1];
        if (!nodeId || nodeId.startsWith('--')) {
            throw new CliError('VALIDATION_ERROR', 'system mesh-support-zip requires --node-id');
        }
        return service.meshSupportZip({ nodeId });
    }
    if (action === 'build-capabilities') {
        assertNoUnsupportedOptions(argv, 'system', 'build-capabilities', []);
        return service.buildCapabilities();
    }
    if (action === 'deployment-capabilities') {
        assertNoUnsupportedOptions(argv, 'system', 'deployment-capabilities', []);
        return service.deploymentCapabilities();
    }
    throw new CliError('VALIDATION_ERROR', `unsupported system action: ${action}`);
}
