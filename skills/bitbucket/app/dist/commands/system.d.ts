import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_SYSTEM_ACTIONS: readonly ["application-properties", "license", "license-update", "default-branch-get", "default-branch-set", "default-branch-clear", "banner-get", "banner-set", "banner-clear", "cluster", "mesh-nodes", "mesh-node-register", "mesh-node-get", "mesh-node-update", "mesh-node-delete", "markup-preview", "merge-strategies-get", "merge-strategies-set", "ssh-admin-get", "ssh-admin-set", "ssh-key-types", "mesh-pem", "mesh-connectivity", "mesh-support-zips", "mesh-support-zip", "build-capabilities", "deployment-capabilities"];
export declare function getSystemHelp(action?: string): string;
export declare function runSystemCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
