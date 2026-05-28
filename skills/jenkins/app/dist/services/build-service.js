import { toJobPath } from '../lib/jenkins-paths.js';
const BUILD_DETAILS_TREE = [
    'id',
    'number',
    'url',
    'result',
    'building',
    'displayName',
    'fullDisplayName',
    'description',
    'duration',
    'estimatedDuration',
    'timestamp',
    'queueId',
    'keepLog',
    'artifacts[fileName,relativePath]',
].join(',');
function toBuildPath(job, buildNumber) {
    return `${toJobPath(job)}/${encodeURIComponent(buildNumber)}`;
}
function applyTail(text, tail) {
    if (!tail) {
        return {
            text,
            truncated: false,
            totalLines: text.length === 0 ? 0 : text.replace(/\n$/, '').split('\n').filter((line, index, lines) => !(lines.length === 1 && line === '')).length,
        };
    }
    const hasTrailingNewline = text.endsWith('\n');
    const normalizedText = hasTrailingNewline ? text.slice(0, -1) : text;
    const lines = normalizedText.length === 0 ? [] : normalizedText.split('\n');
    const sliced = lines.slice(-tail);
    return {
        text: sliced.length === 0 ? '' : `${sliced.join('\n')}${hasTrailingNewline ? '\n' : ''}`,
        truncated: lines.length > tail,
        totalLines: lines.length,
    };
}
export function createBuildService(client) {
    return {
        async get(params) {
            return client.get(`${toBuildPath(params.job, params.number)}/api/json?tree=${encodeURIComponent(BUILD_DETAILS_TREE)}`);
        },
        async console(params) {
            const rawText = await client.getText(`${toBuildPath(params.job, params.number)}/consoleText`);
            const tailed = applyTail(rawText, params.tail);
            return {
                job: params.job,
                number: params.number,
                ...tailed,
            };
        },
    };
}
