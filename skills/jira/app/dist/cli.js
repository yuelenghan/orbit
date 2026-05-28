#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { getAdminHelp, runAdminCommand } from './commands/admin.js';
import { getAgileHelp, runAgileCommand } from './commands/agile.js';
import { getConfigHelp, runConfigCommand } from './commands/config.js';
import { getIssueHelp, runIssueCommand } from './commands/issue.js';
import { getMetaHelp, runMetaCommand } from './commands/meta.js';
import { getPlatformHelp, runPlatformCommand } from './commands/platform.js';
import { getRuntimeHelp, runRuntimeCommand } from './commands/runtime.js';
import { CliError } from './lib/errors.js';
import { printError, printSuccess } from './lib/output.js';
import { loadConfig } from './config/env.js';
import { createJiraClient } from './jira/client.js';
import { createAgileService } from './services/agile-service.js';
const HELP_OUTPUT = [
    'jira-cli',
    '',
    'Usage:',
    '  jira <command-group> <command> [options]',
    '',
    'Command groups:',
    '  issue     Issue workflow commands',
    '  agile     Jira Software board and sprint commands',
    '  meta      Metadata lookup commands',
    '  admin     DC admin and management commands',
    '  platform  Platform and admin read commands',
    '  config    Local config commands',
    '  version   Runtime version diagnostics',
    '  doctor    Runtime health diagnostics',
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
export async function runCli(argv, deps) {
    let effectiveToken = deps?.env?.JIRA_TOKEN?.trim() || process.env.JIRA_TOKEN?.trim();
    try {
        return await withEnv(deps?.env, async () => {
            const [group, ...commandArgv] = argv;
            if (!group || isHelpToken(group)) {
                process.stdout.write(`${HELP_OUTPUT}\n`);
                return;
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
            if (group === 'issue' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getIssueHelp() ?? ''}\n`);
                return;
            }
            if (group === 'issue' && isHelpToken(commandArgv[1])) {
                const help = getIssueHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'issue' && isHelpToken(commandArgv[2])) {
                const help = getIssueHelp(commandArgv[0], commandArgv[1]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'agile' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getAgileHelp() ?? ''}\n`);
                return;
            }
            if (group === 'agile' && isHelpToken(commandArgv[1])) {
                const help = getAgileHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'agile' && isHelpToken(commandArgv[2])) {
                const help = getAgileHelp(commandArgv[0], commandArgv[1]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'meta' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getMetaHelp() ?? ''}\n`);
                return;
            }
            if (group === 'meta' && isHelpToken(commandArgv[1])) {
                const help = getMetaHelp(commandArgv[0]);
                if (help) {
                    process.stdout.write(`${help}\n`);
                    return;
                }
            }
            if (group === 'platform' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getPlatformHelp() ?? ''}\n`);
                return;
            }
            if (group === 'platform' && isHelpToken(commandArgv[1])) {
                const help = getPlatformHelp(commandArgv[0]);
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
            if (group === 'issue') {
                const data = await runIssueCommand(commandArgv, { configPath: deps?.configPath });
                printSuccess(data);
                return;
            }
            if (group === 'agile') {
                const config = await loadConfig({ configPath: deps?.configPath });
                const client = createJiraClient(config);
                const agileService = createAgileService(client);
                const data = await runAgileCommand(commandArgv, { agileService });
                printSuccess(data);
                return;
            }
            if (group === 'meta') {
                const config = await loadConfig({ configPath: deps?.configPath });
                const client = createJiraClient(config);
                const data = await runMetaCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'platform') {
                const config = await loadConfig({ configPath: deps?.configPath });
                const client = createJiraClient(config);
                const data = await runPlatformCommand(commandArgv, client);
                printSuccess(data);
                return;
            }
            if (group === 'admin') {
                const config = await loadConfig({ configPath: deps?.configPath });
                const client = createJiraClient(config);
                const data = await runAdminCommand(commandArgv, client);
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
            if (deps?.failWith) {
                throw deps.failWith;
            }
            throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group}`);
        });
    }
    catch (error) {
        process.exitCode = 1;
        if (error instanceof CliError) {
            printError({ code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) }, { token: effectiveToken });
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
