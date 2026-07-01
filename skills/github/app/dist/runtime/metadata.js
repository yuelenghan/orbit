export const NODE_RUNTIME_VERSION = 'v22.14.0';
export const DEFAULT_RUNTIME_BASE_URL = 'https://nodejs.org/dist';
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
