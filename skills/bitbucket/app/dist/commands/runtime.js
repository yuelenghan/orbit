import { fileURLToPath } from 'node:url';
import { getStoredConfigStatus } from '../config/store.js';
import { readNearestPackageVersion } from '../lib/package-version.js';
import { SUPPORTED_RUNTIME_TARGET_IDS } from '../runtime/metadata.js';
export const SUPPORTED_RUNTIME_ACTIONS = ['version', 'doctor'];
const RUNTIME_ACTION_SUMMARIES = {
    version: 'Print runtime and build version information',
    doctor: 'Run local environment and configuration diagnostics',
};
const RUNTIME_ACTION_HELP = {
    version: [
        'bitbucket version',
        '',
        'Usage:',
        '  bitbucket version',
        '',
        'Description:',
        '  Print runtime and build version information.',
    ].join('\n'),
    doctor: [
        'bitbucket doctor',
        '',
        'Usage:',
        '  bitbucket doctor',
        '',
        'Description:',
        '  Run local environment and configuration diagnostics.',
    ].join('\n'),
};
function getCurrentTargetId() {
    return `${process.platform}-${process.arch}`;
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
        return {
            command: 'version',
            packageName: 'bitbucket',
            version: await readNearestPackageVersion(fileURLToPath(import.meta.url)),
            currentTarget: getCurrentTargetId(),
            supportedTargets: [...SUPPORTED_RUNTIME_TARGET_IDS],
        };
    }
    if (action === 'doctor') {
        const targetId = getCurrentTargetId();
        const storedConfigStatus = await getStoredConfigStatus(options?.configPath);
        const bundledRuntimePath = process.env.BITBUCKET_SKILL_RUNTIME;
        const appEntrypointPath = process.env.BITBUCKET_SKILL_ENTRYPOINT;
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
                    ok: Boolean(process.env.BITBUCKET_RUNTIME_MODE),
                    ...(process.env.BITBUCKET_RUNTIME_MODE ? { mode: process.env.BITBUCKET_RUNTIME_MODE } : {}),
                },
                {
                    name: 'resolved-runtime-path',
                    ok: Boolean(bundledRuntimePath),
                    ...(bundledRuntimePath ? { path: bundledRuntimePath } : {}),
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
