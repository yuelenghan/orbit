export const NODE_RUNTIME_VERSION = 'v22.14.0';
export const DEFAULT_RUNTIME_BASE_URL = 'https://nodejs.org/dist';
export const DEFAULT_SYSTEM_RUNTIME_MIN_MAJOR = 18;
export const RUNTIME_BOOTSTRAP_MODE = 'download-on-demand';
export const SUPPORTED_RUNTIME_TARGETS = [
    {
        id: 'darwin-arm64',
        platform: 'darwin',
        arch: 'arm64',
        executableName: 'node',
        archiveExtension: 'tar.xz',
        sha256: '4e845cb71b4e897289312743b2e31c405a8a48720655404d82a4dce23fc43527',
    },
    {
        id: 'darwin-x64',
        platform: 'darwin',
        arch: 'x64',
        executableName: 'node',
        archiveExtension: 'tar.xz',
        sha256: 'deb5b211c25f3f803cd49c1c3fc3964e6c3725546d7d9608d994270388dcbf02',
    },
    {
        id: 'linux-arm64',
        platform: 'linux',
        arch: 'arm64',
        executableName: 'node',
        archiveExtension: 'tar.xz',
        sha256: '08bfbf538bad0e8cbb0269f0173cca28d705874a67a22f60b57d99dc99e30050',
    },
    {
        id: 'linux-x64',
        platform: 'linux',
        arch: 'x64',
        executableName: 'node',
        archiveExtension: 'tar.xz',
        sha256: '69b09dba5c8dcb05c4e4273a4340db1005abeafe3927efda2bc5b249e80437ec',
    },
    {
        id: 'win32-x64',
        platform: 'win32',
        arch: 'x64',
        executableName: 'node.exe',
        archiveExtension: 'zip',
        sha256: '55b639295920b219bb2acbcfa00f90393a2789095b7323f79475c9f34795f217',
    },
];
export const SUPPORTED_RUNTIME_TARGET_IDS = SUPPORTED_RUNTIME_TARGETS.map((target) => target.id);
export function getRuntimeTarget(input) {
    const target = SUPPORTED_RUNTIME_TARGETS.find((candidate) => candidate.platform === input.platform && candidate.arch === input.arch);
    if (!target) {
        throw new Error(`unsupported platform: ${input.platform}-${input.arch}`);
    }
    return target;
}
export function getRuntimeArchiveBasename(nodeVersion, target) {
    return `node-${nodeVersion}-${getNodeDistTargetSegment(target)}`;
}
export function getRuntimeArchiveFilename(nodeVersion, target) {
    return `${getRuntimeArchiveBasename(nodeVersion, target)}.${target.archiveExtension}`;
}
export function getRuntimeDownloadUrl(nodeVersion, target, baseUrl = DEFAULT_RUNTIME_BASE_URL) {
    return `${baseUrl}/${nodeVersion}/${getRuntimeArchiveFilename(nodeVersion, target)}`;
}
export function getRuntimeExecutableRelativePath(nodeVersion, target) {
    const archiveRoot = getRuntimeArchiveBasename(nodeVersion, target);
    if (target.platform === 'win32') {
        return `${archiveRoot}/${target.executableName}`;
    }
    return `${archiveRoot}/bin/${target.executableName}`;
}
export function getRuntimeArchiveSha256(target) {
    return target.sha256;
}
export function getRuntimeChecksumEnvKey(targetId) {
    return `SONARQUBE_RUNTIME_SHA256_${targetId.toUpperCase().replace(/-/g, '_')}`;
}
function getNodeDistTargetSegment(target) {
    if (target.platform === 'win32') {
        return `win-${target.arch}`;
    }
    return `${target.platform}-${target.arch}`;
}
