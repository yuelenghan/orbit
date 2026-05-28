import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
export async function runAnalysisCommand(argv, deps) {
    const [action] = argv;
    if (!action)
        throw new CliError('VALIDATION_ERROR', 'analysis command requires an action');
    if (action === 'result' || action === 'status') {
        assertNoUnsupportedOptions(argv, 'analysis', action, ['--project']);
        assertNoStrayArgs(argv, 'analysis', action, ['--project']);
        const project = parseOption(argv, '--project');
        if (!project)
            throw new CliError('VALIDATION_ERROR', `analysis ${action} requires --project`);
        return action === 'result'
            ? deps.analysisService.getAnalysisResult({ project })
            : deps.analysisService.getAnalysisStatus({ project });
    }
    if (action === 'background-task') {
        assertNoUnsupportedOptions(argv, 'analysis', 'background-task', ['--id']);
        assertNoStrayArgs(argv, 'analysis', 'background-task', ['--id']);
        const id = parseOption(argv, '--id');
        if (!id)
            throw new CliError('VALIDATION_ERROR', 'analysis background-task requires --id');
        return deps.analysisService.getBackgroundTask({ id });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported analysis action: ${action}`);
}
