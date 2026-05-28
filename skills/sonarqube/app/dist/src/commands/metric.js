import { assertNoStrayArgs, assertNoUnsupportedOptions } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { parsePagination } from '../lib/pagination.js';
export async function runMetricCommand(argv, deps) {
    const [action] = argv;
    if (!action)
        throw new CliError('VALIDATION_ERROR', 'metric command requires an action');
    if (action === 'search') {
        assertNoUnsupportedOptions(argv, 'metric', 'search', ['--page', '--page-size']);
        assertNoStrayArgs(argv, 'metric', 'search', ['--page', '--page-size']);
        const { page, pageSize } = parsePagination(argv);
        return deps.metricService.searchMetrics({ page, pageSize });
    }
    if (action === 'types') {
        assertNoUnsupportedOptions(argv, 'metric', 'types', []);
        assertNoStrayArgs(argv, 'metric', 'types', []);
        return deps.metricService.getMetricTypes();
    }
    throw new CliError('VALIDATION_ERROR', `unsupported metric action: ${action}`);
}
