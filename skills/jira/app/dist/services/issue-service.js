import { readFile } from 'node:fs/promises';
import { CliError } from '../lib/errors.js';
import { readFileForUpload } from '../lib/files.js';
function isObjectRecord(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
function parseJsonRecord(raw, sourceLabel) {
    try {
        const parsed = JSON.parse(raw);
        if (!isObjectRecord(parsed)) {
            throw new CliError('VALIDATION_ERROR', `${sourceLabel} must be a JSON object`);
        }
        return parsed;
    }
    catch (error) {
        if (error instanceof CliError) {
            throw error;
        }
        throw new CliError('VALIDATION_ERROR', `${sourceLabel} must be valid JSON`);
    }
}
function trimOrUndefined(value) {
    const trimmed = value?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
}
function mergeRecords(base, addition) {
    return {
        ...base,
        ...addition,
    };
}
function getTransitions(transitionResult) {
    return Array.isArray(transitionResult.transitions)
        ? transitionResult.transitions
        : [];
}
function transitionRequiresField(transition, fieldName) {
    const fields = transition.fields;
    if (!isObjectRecord(fields)) {
        return false;
    }
    const field = fields[fieldName];
    return isObjectRecord(field) && field.required === true;
}
async function resolveResolutionId(client, resolutionValue) {
    if (/^\d+$/.test(resolutionValue)) {
        return resolutionValue;
    }
    const resolutionResult = await client.listResolutions();
    const resolutions = Array.isArray(resolutionResult) ? resolutionResult : [];
    const exactMatches = resolutions.filter((resolution) => {
        if (!isObjectRecord(resolution))
            return false;
        return resolution.name === resolutionValue;
    });
    if (exactMatches.length !== 1) {
        throw new CliError('VALIDATION_ERROR', `issue transition apply could not resolve resolution: ${resolutionValue}`);
    }
    const resolutionId = exactMatches[0].id;
    if (typeof resolutionId !== 'string' || resolutionId.trim().length === 0) {
        throw new CliError('VALIDATION_ERROR', `issue transition apply could not resolve resolution id: ${resolutionValue}`);
    }
    return resolutionId;
}
export function createIssueService(client) {
    return {
        async buildIssueFields(params) {
            let merged = {};
            const fieldsFile = trimOrUndefined(params.fieldsFile);
            if (fieldsFile) {
                let raw;
                try {
                    raw = await readFile(fieldsFile, 'utf8');
                }
                catch {
                    throw new CliError('VALIDATION_ERROR', 'fields-file is unreadable');
                }
                merged = mergeRecords(merged, parseJsonRecord(raw, 'fields-file'));
            }
            const fieldsJson = trimOrUndefined(params.fieldsJson);
            if (fieldsJson) {
                merged = mergeRecords(merged, parseJsonRecord(fieldsJson, 'fields-json'));
            }
            const project = trimOrUndefined(params.project);
            if (project) {
                merged = mergeRecords(merged, {
                    project: { key: project },
                });
            }
            const type = trimOrUndefined(params.type);
            if (type) {
                merged = mergeRecords(merged, {
                    issuetype: { name: type },
                });
            }
            const summary = trimOrUndefined(params.summary);
            if (summary) {
                merged = mergeRecords(merged, {
                    summary,
                });
            }
            const description = trimOrUndefined(params.description);
            if (description) {
                merged = mergeRecords(merged, {
                    description,
                });
            }
            return merged;
        },
        async getIssue(params) {
            return client.getIssue(params.key);
        },
        async searchIssues(params) {
            const payload = {
                jql: params.jql,
                ...(params.startAt !== undefined ? { startAt: params.startAt } : {}),
                ...(params.maxResults !== undefined ? { maxResults: params.maxResults } : {}),
            };
            if (params.jql.length > 1500) {
                return client.post('/rest/api/2/search', payload);
            }
            return client.searchIssues(payload);
        },
        async createIssue(params) {
            const fields = await this.buildIssueFields(params);
            if (Object.keys(fields).length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue create requires fields to create issue');
            }
            return client.createIssue({ fields });
        },
        async updateIssue(params) {
            const fields = await this.buildIssueFields(params);
            if (Object.keys(fields).length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue update requires at least one field change');
            }
            return client.updateIssue(params.key, { fields });
        },
        async listTransitions(params) {
            return client.listTransitions(params.key);
        },
        async applyTransition(params) {
            const transitionValue = params.transition.trim();
            const resolutionValue = trimOrUndefined(params.resolution);
            if (transitionValue.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue transition apply requires --transition');
            }
            if (/^\d+$/.test(transitionValue)) {
                if (!resolutionValue) {
                    return client.transitionIssue(params.key, transitionValue);
                }
                const resolutionId = await resolveResolutionId(client, resolutionValue);
                return client.transitionIssue(params.key, transitionValue, {
                    fields: {
                        resolution: { id: resolutionId },
                    },
                });
            }
            const transitionResult = await client.listTransitions(params.key);
            const transitions = getTransitions(transitionResult);
            const exactMatches = transitions.filter((transition) => {
                if (!isObjectRecord(transition))
                    return false;
                return transition.name === transitionValue;
            });
            if (exactMatches.length !== 1) {
                throw new CliError('VALIDATION_ERROR', `issue transition apply could not resolve transition: ${transitionValue}`);
            }
            const matchedTransition = exactMatches[0];
            const transitionId = matchedTransition.id;
            if (typeof transitionId !== 'string' || transitionId.trim().length === 0) {
                throw new CliError('VALIDATION_ERROR', `issue transition apply could not resolve transition id: ${transitionValue}`);
            }
            if (!resolutionValue && transitionRequiresField(matchedTransition, 'resolution')) {
                throw new CliError('VALIDATION_ERROR', `issue transition apply requires --resolution when transition "${transitionValue}" requires a resolution`);
            }
            if (!resolutionValue) {
                return client.transitionIssue(params.key, transitionId);
            }
            const resolutionId = await resolveResolutionId(client, resolutionValue);
            return client.transitionIssue(params.key, transitionId, {
                fields: {
                    resolution: { id: resolutionId },
                },
            });
        },
        async listComments(params) {
            return client.listComments(params.key);
        },
        async getComment(params) {
            return client.getComment(params.key, params.id);
        },
        async addComment(params) {
            const text = params.text.trim();
            if (text.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue comment add requires --text');
            }
            return client.addComment(params.key, text);
        },
        async assignIssue(params) {
            const user = params.user.trim();
            if (user.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue assign requires --user');
            }
            return client.assignIssue(params.key, user);
        },
        async linkIssue(params) {
            const type = params.type.trim();
            const to = params.to.trim();
            if (type.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue link requires --type');
            }
            if (to.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue link requires --to');
            }
            return client.linkIssue(params.key, type, to);
        },
        async listWatchers(params) {
            return client.listWatchers(params.key);
        },
        async addWatcher(params) {
            const user = params.user.trim();
            if (user.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue watcher add requires --user');
            }
            return client.addWatcher(params.key, user);
        },
        async removeWatcher(params) {
            const user = params.user.trim();
            if (user.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue watcher remove requires --user');
            }
            return client.removeWatcher(params.key, user);
        },
        async getVotes(params) {
            return client.getVotes(params.key);
        },
        async addVote(params) {
            return client.addVote(params.key);
        },
        async removeVote(params) {
            return client.removeVote(params.key);
        },
        async listWorklogs(params) {
            return client.listWorklogs(params.key);
        },
        async getWorklog(params) {
            return client.getWorklog(params.key, params.id);
        },
        async addWorklog(params) {
            const timeSpent = params.timeSpent.trim();
            const comment = params.comment?.trim();
            if (timeSpent.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue worklog add requires --time-spent');
            }
            return client.addWorklog(params.key, {
                timeSpent,
                ...(comment ? { comment } : {}),
            });
        },
        async listProperties(params) {
            return client.listProperties(params.key);
        },
        async getProperty(params) {
            const propertyKey = params.propertyKey.trim();
            if (propertyKey.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue property get requires --property');
            }
            return client.getProperty(params.key, propertyKey);
        },
        async listAttachments(params) {
            return client.listAttachments(params.key);
        },
        async addAttachment(params) {
            const file = params.file.trim();
            if (file.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue attachment add requires --file');
            }
            await readFileForUpload(file);
            return client.addAttachment(params.key, file);
        },
        async deleteIssue(params) {
            await client.delete(`/rest/api/2/issue/${params.key}`);
            return { deleted: true };
        },
        async bulkCreateIssues(params) {
            const payloadFile = params.payloadFile.trim();
            if (payloadFile.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue bulk-create requires --payload-file');
            }
            let raw;
            try {
                raw = await readFile(payloadFile, 'utf8');
            }
            catch {
                throw new CliError('VALIDATION_ERROR', 'payload-file is unreadable');
            }
            let parsed;
            try {
                parsed = JSON.parse(raw);
            }
            catch {
                throw new CliError('VALIDATION_ERROR', 'payload-file must be valid JSON');
            }
            if (!Array.isArray(parsed)) {
                throw new CliError('VALIDATION_ERROR', 'payload-file must be a JSON array');
            }
            return client.post('/rest/api/2/issue/bulk', { issueUpdates: parsed });
        },
        async updateComment(params) {
            const text = params.text.trim();
            if (text.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue comment update requires --text');
            }
            return client.put(`/rest/api/2/issue/${params.key}/comment/${params.id}`, { body: text });
        },
        async deleteComment(params) {
            await client.delete(`/rest/api/2/issue/${params.key}/comment/${params.id}`);
            return { deleted: true };
        },
        async updateWorklog(params) {
            const timeSpent = params.timeSpent.trim();
            const comment = params.comment?.trim();
            if (timeSpent.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue worklog update requires --time-spent');
            }
            return client.put(`/rest/api/2/issue/${params.key}/worklog/${params.id}`, {
                timeSpent,
                ...(comment ? { comment } : {}),
            });
        },
        async deleteWorklog(params) {
            await client.delete(`/rest/api/2/issue/${params.key}/worklog/${params.id}`);
            return { deleted: true };
        },
        async deleteAttachment(params) {
            const id = params.id.trim();
            if (id.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue attachment delete requires --id');
            }
            await client.delete(`/rest/api/2/attachment/${id}`);
            return { deleted: true };
        },
        async setProperty(params) {
            const propertyKey = params.propertyKey.trim();
            const value = params.value.trim();
            if (propertyKey.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue property set requires --property');
            }
            if (value.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue property set requires --value');
            }
            let parsed;
            try {
                parsed = JSON.parse(value);
            }
            catch {
                throw new CliError('VALIDATION_ERROR', 'issue property set --value must be valid JSON');
            }
            await client.put(`/rest/api/2/issue/${params.key}/properties/${propertyKey}`, parsed);
            return { set: true };
        },
        async deleteProperty(params) {
            const propertyKey = params.propertyKey.trim();
            if (propertyKey.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue property delete requires --property');
            }
            await client.delete(`/rest/api/2/issue/${params.key}/properties/${propertyKey}`);
            return { deleted: true };
        },
        async listRemoteLinks(params) {
            return client.get(`/rest/api/2/issue/${params.key}/remotelink`);
        },
        async getRemoteLink(params) {
            return client.get(`/rest/api/2/issue/${params.key}/remotelink/${params.id}`);
        },
        async addRemoteLink(params) {
            const url = params.url.trim();
            const title = params.title.trim();
            if (url.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue remotelink add requires --url');
            }
            if (title.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue remotelink add requires --title');
            }
            return client.post(`/rest/api/2/issue/${params.key}/remotelink`, {
                object: { url, title },
            });
        },
        async updateRemoteLink(params) {
            const url = params.url.trim();
            const title = params.title.trim();
            if (url.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue remotelink update requires --url');
            }
            if (title.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue remotelink update requires --title');
            }
            return client.put(`/rest/api/2/issue/${params.key}/remotelink/${params.id}`, {
                object: { url, title },
            });
        },
        async deleteRemoteLink(params) {
            await client.delete(`/rest/api/2/issue/${params.key}/remotelink/${params.id}`);
            return { deleted: true };
        },
        async getLink(params) {
            return client.get(`/rest/api/2/issueLink/${params.id}`);
        },
        async deleteLink(params) {
            const id = params.id.trim();
            if (id.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue link delete requires --id');
            }
            await client.delete(`/rest/api/2/issueLink/${id}`);
            return { deleted: true };
        },
        async notifyIssue(params) {
            const subject = params.subject.trim();
            const body = params.body.trim();
            if (subject.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue notify requires --subject');
            }
            if (body.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue notify requires --body');
            }
            await client.post(`/rest/api/2/issue/${params.key}/notify`, {
                subject,
                textBody: body,
            });
            return { notified: true };
        },
        async listSubtasks(params) {
            return client.get(`/rest/api/2/issue/${params.key}/subtask`);
        },
        async getEditMeta(params) {
            return client.get(`/rest/api/2/issue/${params.key}/editmeta`);
        },
        async archiveIssue(params) {
            await client.put(`/rest/api/2/issue/${params.key}/archive`, {});
            return { archived: true };
        },
        async restoreIssue(params) {
            await client.put(`/rest/api/2/issue/${params.key}/restore`, {});
            return { restored: true };
        },
        async listPinnedComments(params) {
            return client.get(`/rest/api/2/issue/${params.key}/pinned-comments`);
        },
        async pinComment(params) {
            await client.put(`/rest/api/2/issue/${params.key}/comment/${params.id}/pin`, true);
            return { pinned: true };
        },
        async subtaskMove(params) {
            const payloadJson = params.payloadJson.trim();
            if (payloadJson.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue subtask-move requires --payload-json');
            }
            let payload;
            try {
                payload = JSON.parse(payloadJson);
            }
            catch {
                throw new CliError('VALIDATION_ERROR', 'issue subtask-move --payload-json must be valid JSON');
            }
            await client.post(`/rest/api/2/issue/${params.key}/subtask/move`, payload);
            return { moved: true };
        },
        async bulkArchive(params) {
            const payloadJson = params.payloadJson.trim();
            if (payloadJson.length === 0) {
                throw new CliError('VALIDATION_ERROR', 'issue bulk-archive requires --payload-json');
            }
            let payload;
            try {
                payload = JSON.parse(payloadJson);
            }
            catch {
                throw new CliError('VALIDATION_ERROR', 'issue bulk-archive --payload-json must be valid JSON');
            }
            return client.post('/rest/api/2/issue/archive', payload);
        },
    };
}
