import { fileURLToPath } from 'node:url';
import { getStoredConfigStatus } from '../config/store.js';
import { CliError } from '../lib/errors.js';
import { readNearestPackageVersion } from '../lib/package-version.js';
import { SUPPORTED_RUNTIME_TARGET_IDS } from '../runtime/metadata.js';
const SUPPORTED_RUNTIME_ACTIONS = ['version', 'doctor'];
const RUNTIME_ACTION_SUMMARIES = {
    version: 'Print runtime and build version information',
    doctor: 'Run local environment and configuration diagnostics',
};
const RUNTIME_ACTION_HELP = {
    version: [
        'jira version',
        '',
        'Usage:',
        '  jira version',
        '',
        'Description:',
        '  Print runtime and build version information.',
    ].join('\n'),
    doctor: [
        'jira doctor',
        '',
        'Usage:',
        '  jira doctor',
        '',
        'Description:',
        '  Run local environment and configuration diagnostics.',
    ].join('\n'),
};
function getCurrentTargetId() {
    return `${process.platform}-${process.arch}`;
}
function assertNoStrayArgs(action, argv) {
    const strayArgs = argv.slice(1);
    if (strayArgs.length > 0) {
        throw new CliError('VALIDATION_ERROR', `${action} received stray argument(s): ${strayArgs.join(', ')}`);
    }
}
export function getRuntimeHelp(action) {
    return RUNTIME_ACTION_HELP[action];
}
export function getRuntimeSummary(action) {
    return RUNTIME_ACTION_SUMMARIES[action];
}
export async function runRuntimeCommand(argv, options) {
    const action = argv[0];
    if (action === 'version') {
        assertNoStrayArgs(action, argv);
        return {
            command: 'version',
            packageName: 'jira',
            version: await readNearestPackageVersion(fileURLToPath(import.meta.url)),
            currentTarget: getCurrentTargetId(),
            supportedTargets: [...SUPPORTED_RUNTIME_TARGET_IDS],
        };
    }
    if (action === 'doctor') {
        assertNoStrayArgs(action, argv);
        const targetId = getCurrentTargetId();
        const storedConfigStatus = await getStoredConfigStatus(options?.configPath);
        const runtimeMode = process.env.JIRA_RUNTIME_MODE;
        const resolvedRuntimePath = process.env.JIRA_SKILL_RUNTIME;
        const appEntrypointPath = process.env.JIRA_SKILL_ENTRYPOINT;
        return {
            command: 'doctor',
            checks: [
                {
                    name: 'runtime-target',
                    ok: SUPPORTED_RUNTIME_TARGET_IDS.includes(targetId),
                    target: targetId,
                },
                {
                    name: 'runtime-mode',
                    ok: Boolean(runtimeMode),
                    ...(runtimeMode ? { mode: runtimeMode } : {}),
                },
                {
                    name: 'resolved-runtime-path',
                    ok: Boolean(resolvedRuntimePath),
                    ...(resolvedRuntimePath ? { path: resolvedRuntimePath } : {}),
                },
                {
                    name: 'app-entrypoint-path',
                    ok: Boolean(appEntrypointPath),
                    ...(appEntrypointPath ? { path: appEntrypointPath } : {}),
                },
                {
                    name: 'config-readable',
                    ok: storedConfigStatus.ok,
                    ...(storedConfigStatus.ok
                        ? { baseUrl: storedConfigStatus.baseUrl, hasToken: storedConfigStatus.hasToken }
                        : { code: storedConfigStatus.code, message: storedConfigStatus.message }),
                },
            ],
        };
    }
    return undefined;
}
