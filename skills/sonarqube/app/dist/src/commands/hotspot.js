import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from '../lib/cli-helpers.js';
import { CliError } from '../lib/errors.js';
import { parsePagination } from '../lib/pagination.js';
function parseBooleanFlag(argv, name) {
    const raw = parseOption(argv, name);
    if (raw === undefined)
        return undefined;
    if (raw === 'true')
        return true;
    if (raw === 'false')
        return false;
    throw new CliError('VALIDATION_ERROR', `${name} must be true or false`);
}
export async function runHotspotCommand(argv, deps) {
    const [action] = argv;
    if (!action)
        throw new CliError('VALIDATION_ERROR', 'hotspot command requires an action');
    if (action === 'search') {
        const allowed = ['--project', '--branch', '--status', '--resolution', '--only-mine', '--page', '--page-size'];
        assertNoUnsupportedOptions(argv, 'hotspot', 'search', allowed);
        assertNoStrayArgs(argv, 'hotspot', 'search', allowed);
        const project = parseOption(argv, '--project');
        if (!project)
            throw new CliError('VALIDATION_ERROR', 'hotspot search requires --project');
        const { page, pageSize } = parsePagination(argv);
        return deps.hotspotService.searchHotspots({
            project,
            branch: parseOption(argv, '--branch'),
            status: parseOption(argv, '--status'),
            resolution: parseOption(argv, '--resolution'),
            onlyMine: parseBooleanFlag(argv, '--only-mine'),
            page,
            pageSize,
        });
    }
    if (action === 'get') {
        assertNoUnsupportedOptions(argv, 'hotspot', 'get', ['--key']);
        assertNoStrayArgs(argv, 'hotspot', 'get', ['--key']);
        const key = parseOption(argv, '--key');
        if (!key)
            throw new CliError('VALIDATION_ERROR', 'hotspot get requires --key');
        return deps.hotspotService.getHotspot({ key });
    }
    throw new CliError('VALIDATION_ERROR', `unsupported hotspot action: ${action}`);
}
