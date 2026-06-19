import { readFile } from 'node:fs/promises';
import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
export const SUPPORTED_JOB_ACTIONS = [
    'list',
    'get',
    'get-config',
    'build',
    'build-with-params',
    'create',
    'create-folder',
    'create-multi-branch',
    'copy',
    'reconfig',
    'delete',
];
const JOB_ACTION_SUMMARIES = {
    list: 'List jobs at the root or inside a folder',
    get: 'Read one job summary',
    'get-config': 'Read the config.xml of a job',
    build: 'Trigger a non-parameterized job',
    'build-with-params': 'Trigger a parameterized job from JSON input',
    create: 'Create a freestyle job from a config.xml file or a built-in default',
    'create-folder': 'Create a folder from a config.xml file or a built-in default',
    'create-multi-branch': 'Create a multi-branch pipeline from a config.xml file or a Git repo URL',
    copy: 'Copy an existing job to a new name within the same parent folder',
    reconfig: 'Update a job config.xml from a file',
    delete: 'Delete a job',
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
    create: [
        'jenkins job create',
        '',
        'Usage:',
        '  jenkins job create --job <path> [--config-xml-file <path>]',
        '',
        'Notes:',
        '  When --config-xml-file is omitted, a minimal freestyle config.xml is used.',
        '  --job uses slash-separated Jenkins paths; the leaf segment is the new job name.',
    ].join('\n'),
    'create-folder': [
        'jenkins job create-folder',
        '',
        'Usage:',
        '  jenkins job create-folder --folder <path> [--config-xml-file <path>]',
        '',
        'Notes:',
        '  When --config-xml-file is omitted, a minimal CloudBees Folder config.xml is used.',
        '  --folder uses slash-separated Jenkins paths; the leaf segment is the new folder name.',
    ].join('\n'),
    'create-multi-branch': [
        'jenkins job create-multi-branch',
        '',
        'Usage:',
        '  jenkins job create-multi-branch --job <path> --config-xml-file <path>',
        '  jenkins job create-multi-branch --job <path> --repo-url <url> [--credentials-id <id>]',
        '',
        'Notes:',
        '  Either --config-xml-file or --repo-url is required.',
        '  --repo-url generates a Workflow multi-branch pipeline scanning Jenkinsfile on every branch.',
    ].join('\n'),
    copy: [
        'jenkins job copy',
        '',
        'Usage:',
        '  jenkins job copy --from <path> --to <path>',
        '',
        'Notes:',
        '  --from and --to must share the same parent folder; only the leaf name may differ.',
    ].join('\n'),
    'get-config': [
        'jenkins job get-config',
        '',
        'Usage:',
        '  jenkins job get-config --job <path>',
    ].join('\n'),
    reconfig: [
        'jenkins job reconfig',
        '',
        'Usage:',
        '  jenkins job reconfig --job <path> --config-xml-file <path>',
    ].join('\n'),
    delete: [
        'jenkins job delete',
        '',
        'Usage:',
        '  jenkins job delete --job <path>',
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
async function readConfigXmlFile(argv, action) {
    const filePath = parseOption(argv, '--config-xml-file');
    if (!filePath) {
        return undefined;
    }
    try {
        return await readFile(filePath, 'utf8');
    }
    catch (error) {
        if (error instanceof CliError) {
            throw error;
        }
        throw new CliError('VALIDATION_ERROR', `job ${action} could not read --config-xml-file: ${error instanceof Error ? error.message : String(error)}`);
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
            ...SUPPORTED_JOB_ACTIONS.map((supportedAction) => `  ${supportedAction.padEnd(20)} ${JOB_ACTION_SUMMARIES[supportedAction]}`),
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
    if (action === 'create') {
        assertNoUnsupportedOptions(argv, 'job', 'create', ['--job', '--config-xml-file']);
        assertNoStrayArgs(argv, 'job', 'create', ['--job', '--config-xml-file']);
        const job = parseOption(argv, '--job')?.trim();
        if (!job) {
            throw new CliError('VALIDATION_ERROR', 'job create requires --job');
        }
        const configXml = await readConfigXmlFile(argv, 'create');
        return deps.jobService.create({ job, configXml });
    }
    if (action === 'create-folder') {
        assertNoUnsupportedOptions(argv, 'job', 'create-folder', ['--folder', '--config-xml-file']);
        assertNoStrayArgs(argv, 'job', 'create-folder', ['--folder', '--config-xml-file']);
        const folder = parseOption(argv, '--folder')?.trim();
        if (!folder) {
            throw new CliError('VALIDATION_ERROR', 'job create-folder requires --folder');
        }
        const configXml = await readConfigXmlFile(argv, 'create-folder');
        return deps.jobService.createFolder({ folder, configXml });
    }
    if (action === 'create-multi-branch') {
        assertNoUnsupportedOptions(argv, 'job', 'create-multi-branch', ['--job', '--config-xml-file', '--repo-url', '--credentials-id']);
        assertNoStrayArgs(argv, 'job', 'create-multi-branch', ['--job', '--config-xml-file', '--repo-url', '--credentials-id']);
        const job = parseOption(argv, '--job')?.trim();
        if (!job) {
            throw new CliError('VALIDATION_ERROR', 'job create-multi-branch requires --job');
        }
        const configXml = await readConfigXmlFile(argv, 'create-multi-branch');
        const repoUrl = parseOption(argv, '--repo-url')?.trim();
        const credentialsId = parseOption(argv, '--credentials-id')?.trim();
        if (!configXml && !repoUrl) {
            throw new CliError('VALIDATION_ERROR', 'job create-multi-branch requires --config-xml-file or --repo-url');
        }
        return deps.jobService.createMultiBranch({ job, configXml, repoUrl, credentialsId });
    }
    if (action === 'copy') {
        assertNoUnsupportedOptions(argv, 'job', 'copy', ['--from', '--to']);
        assertNoStrayArgs(argv, 'job', 'copy', ['--from', '--to']);
        const from = parseOption(argv, '--from')?.trim();
        const to = parseOption(argv, '--to')?.trim();
        if (!from) {
            throw new CliError('VALIDATION_ERROR', 'job copy requires --from');
        }
        if (!to) {
            throw new CliError('VALIDATION_ERROR', 'job copy requires --to');
        }
        return deps.jobService.copy({ from, to });
    }
    if (action === 'get-config') {
        assertNoUnsupportedOptions(argv, 'job', 'get-config', ['--job']);
        assertNoStrayArgs(argv, 'job', 'get-config', ['--job']);
        const job = parseOption(argv, '--job')?.trim();
        if (!job) {
            throw new CliError('VALIDATION_ERROR', 'job get-config requires --job');
        }
        return deps.jobService.getConfig({ job });
    }
    if (action === 'reconfig') {
        assertNoUnsupportedOptions(argv, 'job', 'reconfig', ['--job', '--config-xml-file']);
        assertNoStrayArgs(argv, 'job', 'reconfig', ['--job', '--config-xml-file']);
        const job = parseOption(argv, '--job')?.trim();
        if (!job) {
            throw new CliError('VALIDATION_ERROR', 'job reconfig requires --job');
        }
        const configXml = await readConfigXmlFile(argv, 'reconfig');
        if (!configXml) {
            throw new CliError('VALIDATION_ERROR', 'job reconfig requires --config-xml-file');
        }
        return deps.jobService.reconfig({ job, configXml });
    }
    if (action === 'delete') {
        assertNoUnsupportedOptions(argv, 'job', 'delete', ['--job']);
        assertNoStrayArgs(argv, 'job', 'delete', ['--job']);
        const job = parseOption(argv, '--job')?.trim();
        if (!job) {
            throw new CliError('VALIDATION_ERROR', 'job delete requires --job');
        }
        return deps.jobService.deleteJob({ job });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported job action: ${action}`);
}
