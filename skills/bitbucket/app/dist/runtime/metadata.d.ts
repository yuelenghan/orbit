export declare const NODE_RUNTIME_VERSION = "v22.14.0";
export declare const DEFAULT_RUNTIME_BASE_URL = "https://nodejs.org/dist";
export declare const RUNTIME_BOOTSTRAP_MODE = "download-on-demand";
export declare const SUPPORTED_RUNTIME_TARGETS: readonly [{
    readonly id: "darwin-arm64";
    readonly platform: "darwin";
    readonly arch: "arm64";
    readonly executableName: "node";
    readonly archiveExtension: "tar.xz";
    readonly sha256: "4e845cb71b4e897289312743b2e31c405a8a48720655404d82a4dce23fc43527";
}, {
    readonly id: "darwin-x64";
    readonly platform: "darwin";
    readonly arch: "x64";
    readonly executableName: "node";
    readonly archiveExtension: "tar.xz";
    readonly sha256: "deb5b211c25f3f803cd49c1c3fc3964e6c3725546d7d9608d994270388dcbf02";
}, {
    readonly id: "linux-arm64";
    readonly platform: "linux";
    readonly arch: "arm64";
    readonly executableName: "node";
    readonly archiveExtension: "tar.xz";
    readonly sha256: "08bfbf538bad0e8cbb0269f0173cca28d705874a67a22f60b57d99dc99e30050";
}, {
    readonly id: "linux-x64";
    readonly platform: "linux";
    readonly arch: "x64";
    readonly executableName: "node";
    readonly archiveExtension: "tar.xz";
    readonly sha256: "69b09dba5c8dcb05c4e4273a4340db1005abeafe3927efda2bc5b249e80437ec";
}, {
    readonly id: "win32-x64";
    readonly platform: "win32";
    readonly arch: "x64";
    readonly executableName: "node.exe";
    readonly archiveExtension: "zip";
    readonly sha256: "55b639295920b219bb2acbcfa00f90393a2789095b7323f79475c9f34795f217";
}];
export type RuntimeTarget = (typeof SUPPORTED_RUNTIME_TARGETS)[number];
export type RuntimeTargetId = RuntimeTarget['id'];
export declare const SUPPORTED_RUNTIME_TARGET_IDS: RuntimeTargetId[];
export declare function getRuntimeTarget(input: {
    platform: NodeJS.Platform;
    arch: string;
}): {
    readonly id: "darwin-arm64";
    readonly platform: "darwin";
    readonly arch: "arm64";
    readonly executableName: "node";
    readonly archiveExtension: "tar.xz";
    readonly sha256: "4e845cb71b4e897289312743b2e31c405a8a48720655404d82a4dce23fc43527";
} | {
    readonly id: "darwin-x64";
    readonly platform: "darwin";
    readonly arch: "x64";
    readonly executableName: "node";
    readonly archiveExtension: "tar.xz";
    readonly sha256: "deb5b211c25f3f803cd49c1c3fc3964e6c3725546d7d9608d994270388dcbf02";
} | {
    readonly id: "linux-arm64";
    readonly platform: "linux";
    readonly arch: "arm64";
    readonly executableName: "node";
    readonly archiveExtension: "tar.xz";
    readonly sha256: "08bfbf538bad0e8cbb0269f0173cca28d705874a67a22f60b57d99dc99e30050";
} | {
    readonly id: "linux-x64";
    readonly platform: "linux";
    readonly arch: "x64";
    readonly executableName: "node";
    readonly archiveExtension: "tar.xz";
    readonly sha256: "69b09dba5c8dcb05c4e4273a4340db1005abeafe3927efda2bc5b249e80437ec";
} | {
    readonly id: "win32-x64";
    readonly platform: "win32";
    readonly arch: "x64";
    readonly executableName: "node.exe";
    readonly archiveExtension: "zip";
    readonly sha256: "55b639295920b219bb2acbcfa00f90393a2789095b7323f79475c9f34795f217";
};
export declare function getRuntimeArchiveBasename(nodeVersion: string, target: RuntimeTarget): string;
export declare function getRuntimeArchiveFilename(nodeVersion: string, target: RuntimeTarget): string;
export declare function getRuntimeDownloadUrl(nodeVersion: string, target: RuntimeTarget, baseUrl?: string): string;
export declare function getRuntimeExecutableRelativePath(nodeVersion: string, target: RuntimeTarget): string;
export declare function getRuntimeArchiveSha256(target: RuntimeTarget): "4e845cb71b4e897289312743b2e31c405a8a48720655404d82a4dce23fc43527" | "deb5b211c25f3f803cd49c1c3fc3964e6c3725546d7d9608d994270388dcbf02" | "08bfbf538bad0e8cbb0269f0173cca28d705874a67a22f60b57d99dc99e30050" | "69b09dba5c8dcb05c4e4273a4340db1005abeafe3927efda2bc5b249e80437ec" | "55b639295920b219bb2acbcfa00f90393a2789095b7323f79475c9f34795f217";
export declare function getRuntimeChecksumEnvKey(targetId: RuntimeTargetId): string;
