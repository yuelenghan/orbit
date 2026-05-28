export declare const PULL_REQUEST_STATES: readonly ["OPEN", "MERGED", "DECLINED", "ALL"];
export type PullRequestState = (typeof PULL_REQUEST_STATES)[number];
export declare function isPullRequestState(value: string): value is PullRequestState;
