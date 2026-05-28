export function parseNextStart(nextLink) {
    if (!nextLink) {
        return undefined;
    }
    const match = nextLink.match(/[?&]start=(\d+)/);
    if (!match) {
        return undefined;
    }
    return Number.parseInt(match[1] ?? '', 10);
}
export function buildPagedPath(basePath, params) {
    return `${basePath}?start=${params.start}&limit=${params.limit}`;
}
