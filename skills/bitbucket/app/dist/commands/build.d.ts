import type { BitbucketClient } from '../bitbucket/client.js';
export declare const SUPPORTED_BUILD_ACTIONS: readonly ["status-list", "status-create", "status-delete", "stats", "stats-get", "insight-report-list", "insight-report-get", "insight-report-create", "insight-report-delete", "insight-annotation-list", "insight-annotation-create", "insight-annotation-delete", "insight-annotation-set", "required-list", "required-create", "required-update", "required-delete", "jenkins-trigger", "trigger", "deployment-get", "deployment-create", "deployment-delete", "commit-annotations"];
export declare function getBuildHelp(action?: string): string;
export declare function runBuildCommand(argv: string[], client: BitbucketClient): Promise<unknown>;
