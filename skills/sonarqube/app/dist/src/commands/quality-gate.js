import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { assertMutuallyExclusive } from '../lib/command-parser.js';
import { CliError } from '../lib/errors.js';
export async function runQualityGateCommand(argv, deps) {
    const [action] = argv;
    if (!action)
        throw new CliError('VALIDATION_ERROR', 'quality-gate command requires an action');
    if (action === 'list') {
        assertNoUnsupportedOptions(argv, 'quality-gate', 'list', []);
        assertNoStrayArgs(argv, 'quality-gate', 'list', []);
        return deps.qualityGateService.listQualityGates();
    }
    if (action === 'show') {
        assertNoUnsupportedOptions(argv, 'quality-gate', 'show', ['--name']);
        assertNoStrayArgs(argv, 'quality-gate', 'show', ['--name']);
        const name = parseOption(argv, '--name');
        if (!name)
            throw new CliError('VALIDATION_ERROR', 'quality-gate show requires --name');
        return deps.qualityGateService.showQualityGate({ name });
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'quality-gate', 'get', ['--project', '--branch', '--pull-request']);
        assertNoStrayArgs(argv, 'quality-gate', 'get', ['--project', '--branch', '--pull-request']);
        const project = parseOption(argv, '--project');
        const branch = parseOption(argv, '--branch');
        const pullRequest = parseOption(argv, '--pull-request');
        if (!project)
            throw new CliError('VALIDATION_ERROR', 'quality-gate get requires --project');
        assertMutuallyExclusive({ branch, pullRequest }, ['branch', 'pullRequest'], 'quality-gate get accepts either --branch or --pull-request, not both');
        return deps.qualityGateService.getProjectQualityGate({ project, branch, pullRequest });
    }
    if (action === 'select') {
        assertNoUnsupportedOptions(argv, 'quality-gate', 'select', ['--project', '--name']);
        assertNoStrayArgs(argv, 'quality-gate', 'select', ['--project', '--name']);
        const project = parseOption(argv, '--project');
        const name = parseOption(argv, '--name');
        if (!project || !name)
            throw new CliError('VALIDATION_ERROR', 'quality-gate select requires --project and --name');
        return deps.qualityGateService.selectProjectQualityGate({ project, name });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported quality-gate action: ${action}`);
}
