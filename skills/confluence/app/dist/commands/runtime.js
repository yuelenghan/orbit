import { fileURLToPath } from 'node:url';
import { getStoredConfigStatus } from '../config/store.js';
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
            packageName: 'confluence',
            version: await readNearestPackageVersion(fileURLToPath(import.meta.url)),
            currentTarget: getCurrentTargetId(),
            supportedTargets: [...SUPPORTED_RUNTIME_TARGET_IDS],
        };
    }
    if (action === 'doctor') {
        const targetId = getCurrentTargetId();
        const storedConfigStatus = await getStoredConfigStatus(options?.configPath);
        const resolvedRuntimePath = process.env.CONFLUENCE_SKILL_RUNTIME;
        const appEntrypointPath = process.env.CONFLUENCE_SKILL_ENTRYPOINT;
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
                    ok: Boolean(process.env.CONFLUENCE_RUNTIME_MODE),
                    ...(process.env.CONFLUENCE_RUNTIME_MODE ? { mode: process.env.CONFLUENCE_RUNTIME_MODE } : {}),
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
