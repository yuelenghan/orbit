import { CliError } from './errors.js';
function splitSegments(value, optionName) {
    const segments = value
        ?.split('/')
        .map((segment) => segment.trim())
        .filter(Boolean);
    if (!segments || segments.length === 0) {
        throw new CliError('VALIDATION_ERROR', `${optionName} requires a slash-separated Jenkins job or folder path`);
    }
    return segments;
}
export function toJobPath(value, optionName = '--job') {
    const segments = splitSegments(value, optionName);
    return `/job/${segments.map((segment) => encodeURIComponent(segment)).join('/job/')}`;
}
export function encodeTree(tree) {
    return encodeURIComponent(tree);
}
export function parseQueueLocation(location) {
    if (!location) {
        return {
            queueUrl: undefined,
            queueId: undefined,
        };
    }
    const match = location.match(/\/queue\/item\/(\d+)\/?$/);
    return {
        queueUrl: location,
        queueId: match?.[1],
    };
}
