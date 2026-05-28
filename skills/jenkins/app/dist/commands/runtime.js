import { fileURLToPath } from 'node:url';
import { getStoredConfigStatus } from '../config/store.js';
import { readNearestPackageVersion } from '../lib/package-version.js';
import { SUPPORTED_RUNTIME_TARGET_IDS } from '../runtime/metadata.js';
const RUNTIME_ACTION_SUMMARIES = {
    version: 'Print runtime and build version information',
    doctor: 'Run local environment and configuration diagnostics',
};
const RUNTIME_ACTION_HELP = {
    version: [
        'jenkins version',
        '',
        'Usage:',
        '  jenkins version',
        '',
        'Description:',
        '  Print runtime and build version information.',
    ].join('\n'),
    doctor: [
        'jenkins doctor',
        '',
        'Usage:',
        '  jenkins doctor',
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
            packageName: 'jenkins',
            version: await readNearestPackageVersion(fileURLToPath(import.meta.url)),
            currentTarget: getCurrentTargetId(),
            supportedTargets: [...SUPPORTED_RUNTIME_TARGET_IDS],
        };
    }
    if (action === 'doctor') {
        const targetId = getCurrentTargetId();
        const storedConfigStatus = await getStoredConfigStatus(options?.configPath);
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
                    ok: Boolean(process.env.JENKINS_RUNTIME_MODE),
                    ...(process.env.JENKINS_RUNTIME_MODE ? { mode: process.env.JENKINS_RUNTIME_MODE } : {}),
                },
                {
                    name: 'resolved-runtime-path',
                    ok: Boolean(process.env.JENKINS_SKILL_RUNTIME),
                    ...(process.env.JENKINS_SKILL_RUNTIME ? { path: process.env.JENKINS_SKILL_RUNTIME } : {}),
                },
                {
                    name: 'app-entrypoint-path',
                    ok: Boolean(process.env.JENKINS_SKILL_ENTRYPOINT),
                    ...(process.env.JENKINS_SKILL_ENTRYPOINT ? { path: process.env.JENKINS_SKILL_ENTRYPOINT } : {}),
                },
                {
                    name: 'runtime-cache-dir',
                    ok: Boolean(process.env.JENKINS_RUNTIME_CACHE_DIR),
                    ...(process.env.JENKINS_RUNTIME_CACHE_DIR ? { path: process.env.JENKINS_RUNTIME_CACHE_DIR } : {}),
                },
                {
                    name: 'runtime-mirror-url',
                    ok: Boolean(process.env.JENKINS_RUNTIME_MIRROR_URL),
                    ...(process.env.JENKINS_RUNTIME_MIRROR_URL ? { url: process.env.JENKINS_RUNTIME_MIRROR_URL } : {}),
                },
                {
                    name: 'config-readable',
                    ok: storedConfigStatus.ok,
                    ...(storedConfigStatus.ok
                        ? { baseUrl: storedConfigStatus.baseUrl, user: storedConfigStatus.user, hasToken: storedConfigStatus.hasToken }
                        : { code: storedConfigStatus.code, message: storedConfigStatus.message }),
                },
            ],
        };
    }
    return undefined;
}
