#!/usr/bin/env node
import { createGithubClient } from './github/client.js';
import { getBranchHelp, runBranchCommand } from './commands/branch.js';
import { getCommitHelp, runCommitCommand } from './commands/commit.js';
import { getConfigHelp, runConfigCommand } from './commands/config.js';
import { getPullRequestHelp, runPullRequestCommand } from './commands/pull-request.js';
import { getRepositoryHelp, runRepositoryCommand } from './commands/repository.js';
import { getRuntimeHelp, runRuntimeCommand } from './commands/runtime.js';
import { loadConfig } from './config/env.js';
import { CliError } from './lib/errors.js';
import { printError, printSuccess } from './lib/output.js';

const HELP_OUTPUT = [
  'github-cli',
  '',
  'Usage:',
  '  github <command-group> <command> [options]',
  '',
  'Command groups:',
  '  repo     Repository commands',
  '  branch   Branch commands',
  '  pr       Pull request commands',
  '  commit   Commit commands',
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
  } finally {
    process.env = previous;
  }
}

function validateArgs(argv) {
  const [group] = argv;

  if (!group || isHelpToken(group) || group === 'config' || group === 'version' || group === 'doctor') {
    return;
  }

  if (group === 'repo') {
    return;
  }

  if (group === 'branch') {
    return;
  }

  if (group === 'pr') {
    return;
  }

  if (group === 'commit') {
    return;
  }

  throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group}`);
}

export async function runCli(argv, deps) {
  let effectiveToken = deps?.env?.GITHUB_TOKEN?.trim() || process.env.GITHUB_TOKEN?.trim();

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

      const config = await loadConfig({ configPath: deps?.configPath });
      effectiveToken = config.token;
      const client = createGithubClient(config);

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

      if (group === 'pr') {
        const data = await runPullRequestCommand(commandArgv, client);
        printSuccess(data);
        return;
      }

      if (group === 'commit') {
        const data = await runCommitCommand(commandArgv, client);
        printSuccess(data);
        return;
      }

      throw new CliError('VALIDATION_ERROR', `unsupported command group: ${group}`);
    });
  } catch (error) {
    process.exitCode = 1;

    if (error instanceof CliError) {
      printError({ code: error.code, message: error.message }, { token: effectiveToken });
      return;
    }

    const message = error instanceof Error ? error.message : 'Unknown error';
    printError({ code: 'REQUEST_FAILED', message }, { token: effectiveToken });
  }
}

void runCli(process.argv.slice(2)).then(() => {
  if (process.exitCode === undefined) {
    process.exitCode = 0;
  }
});
