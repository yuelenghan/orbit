#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { createBitbucketClient } from './bitbucket/client.js';
import { getBranchHelp, runBranchCommand, SUPPORTED_BRANCH_ACTIONS } from './commands/branch.js';
import { getCommitHelp, runCommitCommand, SUPPORTED_COMMIT_ACTIONS } from './commands/commit.js';
import { getCompareHelp, runCompareCommand, SUPPORTED_COMPARE_ACTIONS } from './commands/compare.js';
import { getConfigHelp, runConfigCommand } from './commands/config.js';
import { getHookHelp, runHookCommand, SUPPORTED_HOOK_ACTIONS } from './commands/hook.js';
import { getPermissionHelp, runPermissionCommand, SUPPORTED_PERM_ACTIONS } from './commands/permission.js';
import { getProjectHelp, runProjectCommand, SUPPORTED_PROJECT_ACTIONS } from './commands/project.js';
import { getPullRequestHelp, runPullRequestCommand, SUPPORTED_PR_ACTIONS } from './commands/pull-request.js';
import { getRepositoryHelp, runRepositoryCommand, SUPPORTED_REPO_ACTIONS } from './commands/repository.js';
import { getRuntimeHelp, runRuntimeCommand } from './commands/runtime.js';
import { getSystemHelp, runSystemCommand, SUPPORTED_SYSTEM_ACTIONS } from './commands/system.js';
import { getTagHelp, runTagCommand, SUPPORTED_TAG_ACTIONS } from './commands/tag.js';
import { getUserHelp, runUserCommand, SUPPORTED_USER_ACTIONS } from './commands/user.js';
import { getWebhookHelp, runWebhookCommand, SUPPORTED_WEBHOOK_ACTIONS } from './commands/webhook.js';
import { getGroupHelp, runGroupCommand, SUPPORTED_GROUP_ACTIONS } from './commands/group.js';
import { getBuildHelp, runBuildCommand, SUPPORTED_BUILD_ACTIONS } from './commands/build.js';
import { getAuthHelp, runAuthCommand, SUPPORTED_AUTH_ACTIONS } from './commands/auth.js';
import { getJiraHelp, runJiraCommand, SUPPORTED_JIRA_ACTIONS } from './commands/jira.js';
import { getSecurityHelp, runSecurityCommand, SUPPORTED_SECURITY_ACTIONS } from './commands/security.js';
import { getMirrorHelp, runMirrorCommand, SUPPORTED_MIRROR_ACTIONS } from './commands/mirror.js';
import { getAdminHelp, runAdminCommand, SUPPORTED_ADMIN_ACTIONS } from './commands/admin.js';
import { loadConfig } from './config/env.js';
import { CliError } from './lib/errors.js';
import { printError, printSuccess } from './lib/output.js';
const HELP_OUTPUT = [
    'bitbucket-cli',
    '',
    'Usage:',
    '  bitbucket <command-group> <command> [options]',
    '',
    'Command groups:',
    '  repo     Repository commands',
    '  branch   Branch commands',
    '  tag      Tag commands',
    '  project  Project commands',
    '  pr       Pull request commands',
    '  commit   Commit commands',
    '  compare  Repository compare commands',
    '  perm     Permission read commands',
    '  webhook  Webhook commands',
    '  hook     Hook commands',
    '  user     User read commands',
    '  group    Group read commands',
    '  system   System read commands',
    '  config   Local config commands',
    '  build    Build status and code insights commands',
    '  auth     Access token commands',
    '  jira     Jira integration commands',
    '  security Secret scanning and signing commands',
    '  mirror   Mirroring commands',
    '  admin    Administration commands',
    '  version  Runtime version diagnostics',
    '  doctor   Runtime health diagnostics',
].join('\n');
const HELP_TOKENS = new Set(['--help', '-h']);
function isHelpToken(token) {
    return token !== undefined && HELP_TOKENS.has(token);
}
async function withEnv(env, fn) {
    if (!env)
        return fn();
    const previous = process.env;
    process.env = { ...process.env, ...env };
    try {
        return await fn();
    }
    finally {
        process.env = previous;
    }
}
function parseOption(argv, name) {
    const index = argv.indexOf(name);
    if (index === -1)
        return undefined;
    const value = argv[index + 1];
    return value?.startsWith('--') ? undefined : value;
}
function validateArgs(argv) {
    const [group, ...commandArgv] = argv;
    if (!group || group === '--help' || group === '-h' || group === 'config') {
        return;
    }
    const action = commandArgv[0];
    if (group === 'repo') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'repo command requires an action');
        }
        if (!SUPPORTED_REPO_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported repo action: ${action}`);
        }
        return;
    }
    if (group === 'branch') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'branch command requires an action');
        }
        if (!SUPPORTED_BRANCH_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported branch action: ${action}`);
        }
        const project = parseOption(argv, '--project');
        const repo = parseOption(argv, '--repo');
        if (action === 'list' && (!project || !repo)) {
            throw new CliError('VALIDATION_ERROR', 'branch list requires --project and --repo');
        }
        if (action === 'create') {
            const name = parseOption(argv, '--name');
            const startPoint = parseOption(argv, '--start-point');
            if (!project || !repo || !name || !startPoint) {
                throw new CliError('VALIDATION_ERROR', 'branch create requires --project, --repo, --name and --start-point');
            }
        }
        if (action === 'default-get' && (!project || !repo)) {
            throw new CliError('VALIDATION_ERROR', 'branch default-get requires --project and --repo');
        }
        if (action === 'default-set') {
            const id = parseOption(argv, '--id');
            if (!project || !repo || !id) {
                throw new CliError('VALIDATION_ERROR', 'branch default-set requires --project, --repo and --id');
            }
        }
        return;
    }
    if (group === 'tag') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'tag command requires an action');
        }
        if (!SUPPORTED_TAG_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported tag action: ${action}`);
        }
        const project = parseOption(argv, '--project');
        const repo = parseOption(argv, '--repo');
        if (action === 'list' && (!project || !repo)) {
            throw new CliError('VALIDATION_ERROR', 'tag list requires --project and --repo');
        }
        if (action === 'get') {
            const name = parseOption(argv, '--name');
            if (!project || !repo || !name) {
                throw new CliError('VALIDATION_ERROR', 'tag get requires --project, --repo and --name');
            }
        }
        return;
    }
    if (group === 'commit') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'commit command requires an action');
        }
        if (!SUPPORTED_COMMIT_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported commit action: ${action}`);
        }
        return;
    }
    if (group === 'compare') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'compare command requires an action');
        }
        if (!SUPPORTED_COMPARE_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported compare action: ${action}`);
        }
        return;
    }
    if (group === 'project') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'project command requires an action');
        }
        if (!SUPPORTED_PROJECT_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported project action: ${action}`);
        }
        return;
    }
    if (group === 'pr') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'pr command requires an action');
        }
        if (!SUPPORTED_PR_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported pr action: ${action}`);
        }
        return;
    }
    if (group === 'perm') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'perm command requires an action');
        }
        if (!SUPPORTED_PERM_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported perm action: ${action}`);
        }
        const project = parseOption(argv, '--project');
        const repo = parseOption(argv, '--repo');
        if (action === 'project-user-list' && !project) {
            throw new CliError('VALIDATION_ERROR', 'perm project-user-list requires --project');
        }
        if (action === 'repo-user-list' && (!project || !repo)) {
            throw new CliError('VALIDATION_ERROR', 'perm repo-user-list requires --project and --repo');
        }
        return;
    }
    if (group === 'webhook') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'webhook command requires an action');
        }
        if (!SUPPORTED_WEBHOOK_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported webhook action: ${action}`);
        }
        return;
    }
    if (group === 'hook') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'hook command requires an action');
        }
        if (!SUPPORTED_HOOK_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported hook action: ${action}`);
        }
        return;
    }
    if (group === 'system') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'system command requires an action');
        }
        if (!SUPPORTED_SYSTEM_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported system action: ${action}`);
        }
        return;
    }
    if (group === 'user') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'user command requires an action');
        }
        if (!SUPPORTED_USER_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported user action: ${action}`);
        }
        return;
    }
    if (group === 'group') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'group command requires an action');
        }
        if (!SUPPORTED_GROUP_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported group action: ${action}`);
        }
        return;
    }
    if (group === 'build') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'build command requires an action');
        }
        if (!SUPPORTED_BUILD_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported build action: ${action}`);
        }
        return;
    }
    if (group === 'auth') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'auth command requires an action');
        }
        if (!SUPPORTED_AUTH_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported auth action: ${action}`);
        }
        return;
    }
    if (group === 'jira') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'jira command requires an action');
        }
        if (!SUPPORTED_JIRA_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported jira action: ${action}`);
        }
        return;
    }
    if (group === 'security') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'security command requires an action');
        }
        if (!SUPPORTED_SECURITY_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported security action: ${action}`);
        }
        return;
    }
    if (group === 'mirror') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'mirror command requires an action');
        }
        if (!SUPPORTED_MIRROR_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported mirror action: ${action}`);
        }
        return;
    }
    if (group === 'admin') {
        if (!action) {
            throw new CliError('VALIDATION_ERROR', 'admin command requires an action');
        }
        if (!SUPPORTED_ADMIN_ACTIONS.includes(action)) {
            throw new CliError('VALIDATION_ERROR', `unsupported admin action: ${action}`);
        }
        return;
    }
    throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group}`);
}
export async function runCli(argv, deps) {
    let effectiveToken = deps?.env?.BITBUCKET_TOKEN?.trim() || process.env.BITBUCKET_TOKEN?.trim();
    try {
        return await withEnv(deps?.env, async () => {
            const [group, ...commandArgv] = argv;
            if (!group || isHelpToken(group)) {
                process.stdout.write(`${HELP_OUTPUT}\n`);
                return;
            }
            if (group === 'repo' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getRepositoryHelp() ?? ''}\n`);
                return;
            }
            if (group === 'repo' && isHelpToken(commandArgv[1])) {
                const help = getRepositoryHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'branch' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getBranchHelp() ?? ''}\n`);
                return;
            }
            if (group === 'branch' && isHelpToken(commandArgv[1])) {
                const help = getBranchHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'tag' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getTagHelp() ?? ''}\n`);
                return;
            }
            if (group === 'tag' && isHelpToken(commandArgv[1])) {
                const help = getTagHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'project' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getProjectHelp() ?? ''}\n`);
                return;
            }
            if (group === 'project' && isHelpToken(commandArgv[1])) {
                const help = getProjectHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'commit' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getCommitHelp() ?? ''}\n`);
                return;
            }
            if (group === 'commit' && isHelpToken(commandArgv[1])) {
                const help = getCommitHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'compare' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getCompareHelp() ?? ''}\n`);
                return;
            }
            if (group === 'compare' && isHelpToken(commandArgv[1])) {
                const help = getCompareHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'perm' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getPermissionHelp() ?? ''}\n`);
                return;
            }
            if (group === 'perm' && isHelpToken(commandArgv[1])) {
                const help = getPermissionHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'pr' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getPullRequestHelp() ?? ''}\n`);
                return;
            }
            if (group === 'pr' && isHelpToken(commandArgv[1])) {
                const help = getPullRequestHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'webhook' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getWebhookHelp() ?? ''}\n`);
                return;
            }
            if (group === 'webhook' && isHelpToken(commandArgv[1])) {
                const help = getWebhookHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'hook' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getHookHelp() ?? ''}\n`);
                return;
            }
            if (group === 'hook' && isHelpToken(commandArgv[1])) {
                const help = getHookHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'system' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getSystemHelp() ?? ''}\n`);
                return;
            }
            if (group === 'system' && isHelpToken(commandArgv[1])) {
                const help = getSystemHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'user' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getUserHelp() ?? ''}\n`);
                return;
            }
            if (group === 'user' && isHelpToken(commandArgv[1])) {
                const help = getUserHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'group' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getGroupHelp() ?? ''}\n`);
                return;
            }
            if (group === 'group' && isHelpToken(commandArgv[1])) {
                const help = getGroupHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'config' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getConfigHelp() ?? ''}\n`);
                return;
            }
            if (group === 'config' && isHelpToken(commandArgv[1])) {
                const help = getConfigHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'build' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getBuildHelp() ?? ''}\n`);
                return;
            }
            if (group === 'build' && isHelpToken(commandArgv[1])) {
                const help = getBuildHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'auth' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getAuthHelp() ?? ''}\n`);
                return;
            }
            if (group === 'auth' && isHelpToken(commandArgv[1])) {
                const help = getAuthHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'jira' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getJiraHelp() ?? ''}\n`);
                return;
            }
            if (group === 'jira' && isHelpToken(commandArgv[1])) {
                const help = getJiraHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'security' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getSecurityHelp() ?? ''}\n`);
                return;
            }
            if (group === 'security' && isHelpToken(commandArgv[1])) {
                const help = getSecurityHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'mirror' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getMirrorHelp() ?? ''}\n`);
                return;
            }
            if (group === 'mirror' && isHelpToken(commandArgv[1])) {
                const help = getMirrorHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'admin' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getAdminHelp() ?? ''}\n`);
                return;
            }
            if (group === 'admin' && isHelpToken(commandArgv[1])) {
                const help = getAdminHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if ((group === 'version' || group === 'doctor') && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getRuntimeHelp(group)}\n`);
                return;
            }
            if (group === 'config') {
                const data = await runConfigCommand(commandArgv, { configPath: deps?.configPath });
                printSuccess(data);
                return;
            }
            if (group === 'version' || group === 'doctor') {
                const data = await runRuntimeCommand([group, ...commandArgv], { configPath: deps?.configPath });
                if (!data) {
                    throw new CliError('VALIDATION_ERROR', `unsupported runtime action: ${group}`);
                }
                printSuccess(data);
                return;
            }
            validateArgs(argv);
            let config;
            try {
                config = await loadConfig({ configPath: deps?.configPath });
            }
            catch (error) {
                if (error instanceof CliError) {
                    throw error;
                }
                const message = error instanceof Error ? error.message : 'Unknown error';
                throw new CliError('CONFIG_ERROR', message);
            }
            effectiveToken = config.token;
            if (deps?.failWith) {
                throw deps.failWith;
            }
            const client = createBitbucketClient(config);
            if (group === 'repo') {
                const data = await runRepositoryCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'branch') {
                const data = await runBranchCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'tag') {
                const data = await runTagCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'pr') {
                const data = await runPullRequestCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'project') {
                const data = await runProjectCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'perm') {
                const data = await runPermissionCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'webhook') {
                const data = await runWebhookCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'hook') {
                const data = await runHookCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'commit') {
                const data = await runCommitCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'compare') {
                const data = await runCompareCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'system') {
                const data = await runSystemCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'user') {
                const data = await runUserCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'group') {
                const data = await runGroupCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'build') {
                const data = await runBuildCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'auth') {
                const data = await runAuthCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'jira') {
                const data = await runJiraCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'security') {
                const data = await runSecurityCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'mirror') {
                const data = await runMirrorCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'admin') {
                const data = await runAdminCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group ?? 'unknown'}`);
        });
    }
    catch (error) {
        process.exitCode = 1;
        if (error instanceof CliError) {
            printError({ code: error.code, message: error.message }, { token: effectiveToken });
            return;
        }
        const message = error instanceof Error ? error.message : 'Unknown error';
        printError({ code: 'REQUEST_FAILED', message }, { token: effectiveToken });
    }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    void runCli(process.argv.slice(2)).then(() => {
        if (process.exitCode === undefined) {
            process.exitCode = 0;
        }
    });
}
