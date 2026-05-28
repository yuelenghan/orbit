import { readFile } from 'node:fs/promises';
import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
export const SUPPORTED_JOB_ACTIONS = ['list', 'get', 'build', 'build-with-params'];
const JOB_ACTION_SUMMARIES = {
    list: 'List jobs at the root or inside a folder',
    get: 'Read one job summary',
    build: 'Trigger a non-parameterized job',
    'build-with-params': 'Trigger a parameterized job from JSON input',
};
const JOB_ACTION_HELP = {
    list: [
        'jenkins job list',
        '',
        'Usage:',
        '  jenkins job list [--folder <path>]',
    ].join('\n'),
    get: [
        'jenkins job get',
        '',
        'Usage:',
        '  jenkins job get --job <path>',
    ].join('\n'),
    build: [
        'jenkins job build',
        '',
        'Usage:',
        '  jenkins job build --job <path>',
    ].join('\n'),
    'build-with-params': [
        'jenkins job build-with-params',
        '',
        'Usage:',
        '  jenkins job build-with-params --job <path> (--params-json <JSON> | --params-file <path>)',
        '',
        'Notes:',
        '  v1 supports scalar parameter payloads represented as a JSON object.',
    ].join('\n'),
};
function ensurePlainObject(value, group, action) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new CliError('VALIDATION_ERROR', `${group} ${action} requires a JSON object of parameter names to values`);
    }
    return value;
}
async function readParameters(argv) {
    const rawJson = parseOption(argv, '--params-json');
    const paramsFile = parseOption(argv, '--params-file');
    if ((rawJson && paramsFile) || (!rawJson && !paramsFile)) {
        throw new CliError('VALIDATION_ERROR', 'job build-with-params requires exactly one of --params-json or --params-file');
    }
    if (rawJson) {
        try {
            return ensurePlainObject(JSON.parse(rawJson), 'job', 'build-with-params');
        }
        catch (error) {
            if (error instanceof CliError) {
                throw error;
            }
            throw new CliError('VALIDATION_ERROR', 'job build-with-params requires --params-json to be valid JSON');
        }
    }
    try {
        const fileContent = await readFile(paramsFile, 'utf8');
        return ensurePlainObject(JSON.parse(fileContent), 'job', 'build-with-params');
    }
    catch (error) {
        if (error instanceof CliError) {
            throw error;
        }
        throw new CliError('VALIDATION_ERROR', 'job build-with-params requires --params-file to contain valid JSON');
    }
}
export function getJobHelp(action) {
    if (!action) {
        return [
            'jenkins job',
            '',
            'Usage:',
            '  jenkins job <action> [options]',
            '',
            'Actions:',
            ...SUPPORTED_JOB_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(17)} ${JOB_ACTION_SUMMARIES[supportedAction]}`),
        ].join('\n');
    }
    return JOB_ACTION_HELP[action];
}
export async function runJobCommand(argv, deps) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', 'job command requires an action');
    }
    if (action === 'list') {
        assertNoUnsupportedOptions(argv, 'job', 'list', ['--folder']);
        assertNoStrayArgs(argv, 'job', 'list', ['--folder']);
        const folder = parseOption(argv, '--folder')?.trim();
        return deps.jobService.list({ folder });
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'job', 'get', ['--job']);
        assertNoStrayArgs(argv, 'job', 'get', ['--job']);
        const job = parseOption(argv, '--job')?.trim();
        if (!job) {
            throw new CliError('VALIDATION_ERROR', 'job get requires --job');
        }
        return deps.jobService.get({ job });
    }
    if (action === 'build') {
        assertNoUnsupportedOptions(argv, 'job', 'build', ['--job']);
        assertNoStrayArgs(argv, 'job', 'build', ['--job']);
        const job = parseOption(argv, '--job')?.trim();
        if (!job) {
            throw new CliError('VALIDATION_ERROR', 'job build requires --job');
        }
        return deps.jobService.build({ job });
    }
    if (action === 'build-with-params') {
        assertNoUnsupportedOptions(argv, 'job', 'build-with-params', ['--job', '--params-json', '--params-file']);
        assertNoStrayArgs(argv, 'job', 'build-with-params', ['--job', '--params-json', '--params-file']);
        const job = parseOption(argv, '--job')?.trim();
        if (!job) {
            throw new CliError('VALIDATION_ERROR', 'job build-with-params requires --job');
        }
        const parameters = await readParameters(argv);
        return deps.jobService.buildWithParameters({ job, parameters });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported job action: ${action}`);
}
