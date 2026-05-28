#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { runAdminCommand } from './commands/admin.js';
import { runAttachmentCommand } from './commands/attachment.js';
import { runBlogpostCommand } from './commands/blogpost.js';
import { runCommentCommand } from './commands/comment.js';
import { runConfigCommand } from './commands/config.js';
import { runContentCommand } from './commands/content.js';
import { runGroupCommand } from './commands/group.js';
import { runPageCommand } from './commands/page.js';
import { runPermissionCommand } from './commands/permission.js';
import { runRuntimeCommand } from './commands/runtime.js';
import { runSearchCommand } from './commands/search.js';
import { runSpaceCommand } from './commands/space.js';
import { runSystemCommand } from './commands/system.js';
import { runUserCommand } from './commands/user.js';
import { runWebhookCommand } from './commands/webhook.js';
import { getActionHelpOutput, getGroupHelpOutput, getTopLevelHelpOutput, isSupportedAction, isSupportedGroup } from './cli-help.js';
import { readStoredConfig } from './config/store.js';
import { createConfluenceClient } from './confluence/client.js';
import { CliError } from './lib/errors.js';
import { printError, printSuccess } from './lib/output.js';
const HELP_OUTPUT = getTopLevelHelpOutput();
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
async function loadRuntimeConfig(configPath) {
    const envBaseUrl = process.env.CONFLUENCE_BASE_URL?.trim();
    const envToken = process.env.CONFLUENCE_TOKEN?.trim();
    if (envBaseUrl && envToken) {
        return { baseUrl: envBaseUrl, token: envToken };
    }
    const stored = await readStoredConfig(configPath);
    const baseUrl = envBaseUrl || stored.baseUrl;
    const token = envToken || stored.token;
    if (!baseUrl || !token) {
        throw new CliError('CONFIG_ERROR', 'missing CONFLUENCE_BASE_URL / CONFLUENCE_TOKEN');
    }
    return { baseUrl, token };
}
export async function runCli(argv, deps) {
    let effectiveToken = deps?.env?.CONFLUENCE_TOKEN?.trim() || process.env.CONFLUENCE_TOKEN?.trim();
    try {
        await withEnv(deps?.env, async () => {
            const [group, ...commandArgv] = argv;
            const action = commandArgv[0];
            if (!group || group === '--help' || group === '-h') {
                process.stdout.write(`${HELP_OUTPUT}\n`);
                return;
            }
            if (!isSupportedGroup(group) && group !== 'config' && group !== 'version' && group !== 'doctor') {
                throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group}`);
            }
            if (action === '--help' || action === '-h') {
                const help = getGroupHelpOutput(group);
                if (!help) {
                    throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group}`);
                }
                process.stdout.write(`${help}\n`);
                return;
            }
            const actionHelpProbe = commandArgv[1];
            if (action && (actionHelpProbe === '--help' || actionHelpProbe === '-h')) {
                const help = getActionHelpOutput(group, action);
                if (!help) {
                    throw new CliError('VALIDATION_ERROR', `unsupported ${group} action: ${action}`);
                }
                process.stdout.write(`${help}\n`);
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
            if (group !== 'config' && group !== 'version' && group !== 'doctor') {
                if (!action) {
                    throw new CliError('VALIDATION_ERROR', `${group} command requires an action`);
                }
                if (!isSupportedAction(group, action)) {
                    throw new CliError('VALIDATION_ERROR', `unsupported ${group} action: ${action}`);
                }
            }
            const config = await loadRuntimeConfig(deps?.configPath);
            effectiveToken = config.token;
            if (deps?.failWith) {
                throw deps.failWith;
            }
            const client = createConfluenceClient(config);
            if (group === 'space') {
                printSuccess(await runSpaceCommand(commandArgv, client));
                return;
            }
            if (group === 'page') {
                printSuccess(await runPageCommand(commandArgv, client));
                return;
            }
            if (group === 'blogpost') {
                printSuccess(await runBlogpostCommand(commandArgv, client));
                return;
            }
            if (group === 'attachment') {
                printSuccess(await runAttachmentCommand(commandArgv, client));
                return;
            }
            if (group === 'comment') {
                printSuccess(await runCommentCommand(commandArgv, client));
                return;
            }
            if (group === 'content') {
                printSuccess(await runContentCommand(commandArgv, client));
                return;
            }
            if (group === 'user') {
                printSuccess(await runUserCommand(commandArgv, client));
                return;
            }
            if (group === 'group') {
                printSuccess(await runGroupCommand(commandArgv, client));
                return;
            }
            if (group === 'permission') {
                printSuccess(await runPermissionCommand(commandArgv, client));
                return;
            }
            if (group === 'system') {
                printSuccess(await runSystemCommand(commandArgv, client));
                return;
            }
            if (group === 'admin') {
                printSuccess(await runAdminCommand(commandArgv, client));
                return;
            }
            if (group === 'webhook') {
                printSuccess(await runWebhookCommand(commandArgv, client));
                return;
            }
            printSuccess(await runSearchCommand(commandArgv, client));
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
