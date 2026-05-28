export const PULL_REQUEST_STATES = ['OPEN', 'MERGED', 'DECLINED', 'ALL'];
export function isPullRequestState(value) {
    return PULL_REQUEST_STATES.includes(value);
}
