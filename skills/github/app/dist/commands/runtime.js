import { fileURLToPath } from 'node:url';
import { getStoredConfigStatus } from '../config/store.js';
import { readNearestPackageVersion } from '../lib/package-version.js';
import { SUPPORTED_RUNTIME_TARGET_IDS } from '../runtime/metadata.js';

export const SUPPORTED_RUNTIME_ACTIONS = ['version', 'doctor'];

const RUNTIME_ACTION_HELP = {
  version: [
    'github version',
    '',
    'Usage:',
    '  github version',
  ].join('\n'),
  doctor: [
    'github doctor',
    '',
    'Usage:',
    '  github doctor',
  ].join('\n'),
};

function getCurrentTargetId() {
  return `${process.platform}-${process.arch}`;
}

export function getRuntimeHelp(action) {
  return RUNTIME_ACTION_HELP[action];
}

export async function runRuntimeCommand(argv, options) {
  const action = argv[0];

  if (action === 'version') {
    return {
      command: 'version',
      packageName: 'github',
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
          ok: Boolean(process.env.GITHUB_RUNTIME_MODE),
          ...(process.env.GITHUB_RUNTIME_MODE ? { mode: process.env.GITHUB_RUNTIME_MODE } : {}),
        },
        {
          name: 'resolved-runtime-path',
          ok: Boolean(process.env.GITHUB_SKILL_RUNTIME),
          ...(process.env.GITHUB_SKILL_RUNTIME ? { path: process.env.GITHUB_SKILL_RUNTIME } : {}),
        },
        {
          name: 'app-entrypoint-path',
          ok: Boolean(process.env.GITHUB_SKILL_ENTRYPOINT),
          ...(process.env.GITHUB_SKILL_ENTRYPOINT ? { path: process.env.GITHUB_SKILL_ENTRYPOINT } : {}),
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
