import { compactRecord } from '../lib/object.js';
import { resolveProjectKeys } from './project-service.js';
function normalizeIssueDetail(raw) {
    return {
        issue: {
            key: raw.key,
            message: raw.message,
            status: raw.status,
            severity: raw.severity,
            type: raw.type,
            rule: raw.rule,
            component: raw.component,
            project: raw.project,
            assignee: raw.assignee,
        },
        location: {
            line: raw.line,
            textRange: raw.textRange,
            component: raw.component,
        },
        flows: Array.isArray(raw.flows) ? raw.flows : [],
        comments: Array.isArray(raw.comments) ? raw.comments : [],
        relatedProject: {
            key: raw.project,
        },
    };
}
async function loadIssue(client, key) {
    const response = await client.get('/api/issues/search', {
        issues: key,
        additionalFields: '_all',
    });
    const issue = Array.isArray(response.issues)
        ? response.issues?.[0]
        : response;
    if (!issue || issue.key === undefined) {
        throw new Error(`issue not found: ${key}`);
    }
    return issue;
}
export function createIssueService(client) {
    return {
        async searchIssues(input) {
            const components = typeof input.projects === 'string'
                ? await resolveProjectKeys(client, input.projects)
                : input.projects;
            return client.get('/api/issues/search', compactRecord({
                assignees: input.assignees,
                statuses: input.statuses,
                severities: input.severities,
                types: input.types,
                resolved: input.resolved,
                query: input.query,
                branch: input.branch,
                pullRequest: input.pullRequest,
                p: input.p,
                ps: input.ps,
                components,
            }));
        },
        async getIssue(input) {
            return normalizeIssueDetail(await loadIssue(client, input.key));
        },
        async assignIssue(input) {
            await client.post('/api/issues/assign', undefined, { issue: input.key, assignee: input.assignee });
            return { action: 'assign', issue: await loadIssue(client, input.key) };
        },
        async changeStatus(input) {
            await client.post('/api/issues/do_transition', undefined, {
                issue: input.key,
                transition: input.status,
                comment: input.comment,
            });
            return { action: 'change-status', issue: await loadIssue(client, input.key) };
        },
        async setSeverity(input) {
            await client.post('/api/issues/set_severity', undefined, { issue: input.key, severity: input.severity });
            return { action: 'set-severity', issue: await loadIssue(client, input.key) };
        },
        async setType(input) {
            await client.post('/api/issues/set_type', undefined, { issue: input.key, type: input.type });
            return { action: 'set-type', issue: await loadIssue(client, input.key) };
        },
        async addComment(input) {
            await client.post('/api/issues/add_comment', undefined, { issue: input.key, text: input.text });
            return { action: 'add-comment', issue: await loadIssue(client, input.key) };
        },
        async markFalsePositive(input) {
            await client.post('/api/issues/do_transition', undefined, { issue: input.key, transition: 'falsepositive', comment: input.comment });
            return { action: 'mark-false-positive', issue: await loadIssue(client, input.key) };
        },
        async acceptRisk(input) {
            await client.post('/api/issues/do_transition', undefined, { issue: input.key, transition: 'accept', comment: input.comment });
            return { action: 'accept-risk', issue: await loadIssue(client, input.key) };
        },
        async reopen(input) {
            await client.post('/api/issues/do_transition', undefined, { issue: input.key, transition: 'reopen', comment: input.comment });
            return { action: 'reopen', issue: await loadIssue(client, input.key) };
        },
    };
}
