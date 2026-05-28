#!/usr/bin/env node
import { pathToFileURL } from 'node:url';
import { getBuildHelp, runBuildCommand } from './commands/build.js';
import { getConfigHelp, runConfigCommand } from './commands/config.js';
import { getJobHelp, runJobCommand } from './commands/job.js';
import { getQueueHelp, runQueueCommand } from './commands/queue.js';
import { getRuntimeHelp, runRuntimeCommand } from './commands/runtime.js';
import { getSystemHelp, runSystemCommand } from './commands/system.js';
import { loadConfig } from './config/env.js';
import { createJenkinsClient } from './jenkins/client.js';
import { CliError } from './lib/errors.js';
import { printError, printSuccess } from './lib/output.js';
import { createBuildService } from './services/build-service.js';
import { createJobService } from './services/job-service.js';
import { createQueueService } from './services/queue-service.js';
import { createSystemService } from './services/system-service.js';
const HELP_OUTPUT = [
    'jenkins-cli',
    '',
    'Usage:',
    '  jenkins <command-group> <command> [options]',
    '',
    'Command groups:',
    '  job      Jenkins job commands',
    '  build    Jenkins build commands',
    '  queue    Jenkins queue commands',
    '  system   Jenkins controller summary commands',
    '  config   Local config commands',
    '  version  Runtime version diagnostics',
    '  doctor   Runtime health diagnostics',
].join('\n');
const HELP_TOKENS = new Set(['--help', '-h']);
function isHelpToken(token) {
    return token !== undefined && HELP_TOKENS.has(token);
}
async function withEnv(env, fn) {
    if (!env) {
        return fn();
    }
    const previous = process.env;
    process.env = { ...process.env, ...env };
    try {
        return await fn();
    }
    finally {
        process.env = previous;
    }
}
function createServices(config) {
    const client = createJenkinsClient(config);
    return {
        jobService: createJobService(client),
        buildService: createBuildService(client),
        queueService: createQueueService(client),
        systemService: createSystemService(client),
    };
}
export async function runCli(argv, deps) {
    const effectiveToken = deps?.env?.JENKINS_TOKEN?.trim() || process.env.JENKINS_TOKEN?.trim();
    try {
        return await withEnv(deps?.env, async () => {
            const [group, ...commandArgv] = argv;
            if (!group || isHelpToken(group)) {
                process.stdout.write(`${HELP_OUTPUT}\n`);
                return;
            }
            if (group === 'config' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getConfigHelp()}\n`);
                return;
            }
            if (group === 'config' && isHelpToken(commandArgv[1])) {
                process.stdout.write(`${getConfigHelp(commandArgv[0])}\n`);
                return;
            }
            if (group === 'job' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getJobHelp()}\n`);
                return;
            }
            if (group === 'job' && isHelpToken(commandArgv[1])) {
                process.stdout.write(`${getJobHelp(commandArgv[0])}\n`);
                return;
            }
            if (group === 'build' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getBuildHelp()}\n`);
                return;
            }
            if (group === 'build' && isHelpToken(commandArgv[1])) {
                process.stdout.write(`${getBuildHelp(commandArgv[0])}\n`);
                return;
            }
            if (group === 'queue' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getQueueHelp()}\n`);
                return;
            }
            if (group === 'queue' && isHelpToken(commandArgv[1])) {
                process.stdout.write(`${getQueueHelp(commandArgv[0])}\n`);
                return;
            }
            if (group === 'system' && isHelpToken(commandArgv[0])) {
                process.stdout.write(`${getSystemHelp()}\n`);
                return;
            }
            if (group === 'system' && isHelpToken(commandArgv[1])) {
                process.stdout.write(`${getSystemHelp(commandArgv[0])}\n`);
                return;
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
            const config = await loadConfig({ configPath: deps?.configPath });
            const services = createServices(config);
            if (group === 'job') {
                printSuccess(await runJobCommand(commandArgv, services));
                return;
            }
            if (group === 'build') {
                printSuccess(await runBuildCommand(commandArgv, services));
                return;
            }
            if (group === 'queue') {
                printSuccess(await runQueueCommand(commandArgv, services));
                return;
            }
            if (group === 'system') {
                printSuccess(await runSystemCommand(commandArgv, services));
                return;
            }
            throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group}`);
        });
    }
    catch (error) {
        process.exitCode = 1;
        if (error instanceof CliError) {
            printError(error, { token: effectiveToken });
            return;
        }
        const message = error instanceof Error ? error.message : 'Unknown error';
        printError(new CliError('REQUEST_FAILED', message), { token: effectiveToken });
    }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    void runCli(process.argv.slice(2)).then(() => {
        if (process.exitCode === undefined) {
            process.exitCode = 0;
        }
    });
}
