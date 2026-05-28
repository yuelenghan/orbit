import { fileURLToPath } from 'node:url';
import { getStoredConfigStatus } from '../config/store.js';
import { CliError } from '../lib/errors.js';
import { readNearestPackageVersion } from '../lib/package-version.js';
import { SUPPORTED_RUNTIME_TARGET_IDS } from '../runtime/metadata.js';
function getCurrentTargetId() {
    return `${process.platform}-${process.arch}`;
}
export async function runRuntimeCommand(argv, options) {
    const action = argv[0];
    if (action === 'version') {
        return {
            command: 'version',
            packageName: 'sonarqube',
            version: await readNearestPackageVersion(fileURLToPath(import.meta.url)),
            currentTarget: getCurrentTargetId(),
            supportedTargets: [...SUPPORTED_RUNTIME_TARGET_IDS],
        };
    }
    if (action === 'doctor') {
        const storedConfigStatus = await getStoredConfigStatus(options?.configPath);
        const runtimePath = process.env.SONARQUBE_SKILL_RUNTIME;
        const appEntrypointPath = process.env.SONARQUBE_SKILL_ENTRYPOINT;
        return {
            command: 'doctor',
            checks: [
                {
                    name: 'runtime-target',
                    ok: SUPPORTED_RUNTIME_TARGET_IDS.includes(getCurrentTargetId()),
                    target: getCurrentTargetId(),
                },
                {
                    name: 'runtime-mode',
                    ok: Boolean(process.env.SONARQUBE_RUNTIME_MODE),
                    ...(process.env.SONARQUBE_RUNTIME_MODE ? { mode: process.env.SONARQUBE_RUNTIME_MODE } : {}),
                },
                {
                    name: 'resolved-runtime-path',
                    ok: Boolean(runtimePath),
                    ...(runtimePath ? { path: runtimePath } : {}),
                },
                {
                    name: 'app-entrypoint-path',
                    ok: Boolean(appEntrypointPath),
                    ...(appEntrypointPath ? { path: appEntrypointPath } : {}),
                },
                {
                    name: 'runtime-cache-dir',
                    ok: Boolean(process.env.SONARQUBE_RUNTIME_CACHE_DIR),
                    ...(process.env.SONARQUBE_RUNTIME_CACHE_DIR ? { path: process.env.SONARQUBE_RUNTIME_CACHE_DIR } : {}),
                },
                {
                    name: 'runtime-mirror-url',
                    ok: Boolean(process.env.SONARQUBE_RUNTIME_MIRROR_URL),
                    ...(process.env.SONARQUBE_RUNTIME_MIRROR_URL ? { url: process.env.SONARQUBE_RUNTIME_MIRROR_URL } : {}),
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
    throw new CliError('VALIDATION_ERROR', 'runtime command requires an action: version | doctor');
}
