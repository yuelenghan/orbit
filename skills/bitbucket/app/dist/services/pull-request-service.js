import { CliError } from '../lib/errors.js';
import { getPaginatedValues } from '../lib/pagination.js';
function isStaleMergeVersionConflict(message) {
    return message.startsWith('request conflict (status 409)')
        && /(version mismatch|stale merge version|stale version)/i.test(message);
}
function isStaleCommentDeleteConflict(message) {
    return message.startsWith('request conflict (status 409)')
        && /out-of-date information/i.test(message);
}
function buildReviewCommentAnchor(params) {
    const anchor = {
        path: params.path,
        line: params.line,
        lineType: params.lineType,
        fileType: 'TO',
        diffType: params.diffType,
    };
    if (params.diffType === 'EFFECTIVE') {
        return anchor;
    }
    return {
        ...anchor,
        fromHash: params.fromHash,
        toHash: params.toHash,
    };
}
function normalizeChangeFile(change) {
    return {
        path: typeof change.path?.toString === 'function' ? change.path.toString() : change.path?.toString,
        type: change.type,
        executable: change.executable ?? false,
    };
}
function normalizeParticipant(participant) {
    return {
        name: participant.user?.name,
        role: participant.role,
        approved: participant.approved ?? false,
        status: participant.status,
    };
}
function normalizeComment(comment) {
    return {
        id: comment.id,
        text: comment.text,
        state: comment.state,
        author: comment.author?.name,
        parentId: comment.parent?.id,
        createdDate: comment.createdDate,
        updatedDate: comment.updatedDate,
        anchor: {
            path: comment.anchor?.path,
            line: comment.anchor?.line,
            lineType: comment.anchor?.lineType,
            fileType: comment.anchor?.fileType,
            diffType: comment.anchor?.diffType,
            fromHash: comment.anchor?.fromHash,
            toHash: comment.anchor?.toHash,
        },
    };
}
function normalizeBuildStatus(status) {
    return {
        key: status.key,
        state: status.state,
        name: status.name,
        url: status.url,
        description: status.description,
    };
}
function extractFilePatch(fullPatch, path) {
    const normalizedPath = path.replace(/\\/g, '/');
    const lines = fullPatch.split('\n');
    const headers = [
        `diff --git a/${normalizedPath} b/${normalizedPath}`,
        `diff --git src://${normalizedPath} dst://${normalizedPath}`,
    ];
    const start = lines.findIndex((line) => headers.includes(line));
    if (start === -1) {
        throw new CliError('REQUEST_FAILED', `pull request file patch was not found: ${path}`);
    }
    let end = lines.length;
    for (let index = start + 1; index < lines.length; index += 1) {
        if (lines[index].startsWith('diff --git ')) {
            end = index;
            break;
        }
    }
    return lines.slice(start, end).join('\n');
}
export function createPullRequestService(client) {
    async function updateThreadState(params, state, resolved) {
        if (!/^[1-9]\d*$/.test(params.id)) {
            throw new CliError('VALIDATION_ERROR', `pr ${resolved ? 'resolve-thread' : 'unresolve-thread'} requires --id to be a positive integer`);
        }
        if (!/^[1-9]\d*$/.test(params.commentId)) {
            throw new CliError('VALIDATION_ERROR', `pr ${resolved ? 'resolve-thread' : 'unresolve-thread'} requires --comment-id to be a positive integer`);
        }
        const path = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/comments/${encodeURIComponent(params.commentId)}`;
        const existing = await client.get(path);
        const response = await client.put(path, {
            state,
            version: existing.version ?? 0,
        });
        return {
            id: response.id,
            resolved,
        };
    }
    return {
        async list(params) {
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests`;
            const searchParams = new URLSearchParams();
            if (params.state !== undefined) {
                searchParams.set('state', params.state);
            }
            if (params.target !== undefined) {
                searchParams.set('direction', 'INCOMING');
                searchParams.set('at', params.target);
            }
            if (params.source !== undefined) {
                searchParams.set('direction', 'OUTGOING');
                searchParams.set('at', params.source);
            }
            if (params.draft !== undefined) {
                searchParams.set('draft', String(params.draft));
            }
            if (params.query !== undefined) {
                searchParams.set('filterText', params.query);
            }
            if (params.order !== undefined) {
                searchParams.set('order', params.order);
            }
            const query = searchParams.toString();
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            return getPaginatedValues(client, path);
        },
        async get(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}`);
        },
        async activities(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/activities`);
        },
        async commits(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/commits`);
        },
        async comments(params) {
            const comments = await getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/comments?path=${encodeURIComponent(params.path)}`);
            return comments.map(normalizeComment);
        },
        async create(params) {
            const path = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests`;
            const body = {
                title: params.title,
                fromRef: { id: params.fromRef },
                toRef: { id: params.toRef },
            };
            if (params.description !== undefined) {
                body.description = params.description;
            }
            if (params.reviewers !== undefined) {
                body.reviewers = params.reviewers.map((name) => ({
                    user: { name },
                }));
            }
            return client.post(path, body);
        },
        async update(params) {
            const path = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}`;
            const existing = await client.get(path);
            const body = {
                version: existing.version ?? 0,
            };
            if (params.title !== undefined) {
                body.title = params.title;
            }
            if (params.description !== undefined) {
                body.description = params.description;
            }
            if (params.toRef !== undefined) {
                body.toRef = { id: params.toRef };
            }
            const response = await client.put(path, body);
            return {
                id: response.id,
                title: response.title,
                description: response.description,
                toRef: {
                    id: response.toRef?.id,
                },
            };
        },
        async comment(params) {
            const body = params.path
                ? {
                    text: params.text,
                    anchor: {
                        path: params.path,
                    },
                }
                : { text: params.text };
            const response = await client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/comments`, body);
            return params.path
                ? {
                    id: response.id,
                    text: response.text,
                    path: params.path,
                }
                : response;
        },
        async updateComment(params) {
            if (!/^[1-9]\d*$/.test(params.id)) {
                throw new CliError('VALIDATION_ERROR', 'pr update-comment requires --id to be a positive integer');
            }
            if (!/^[1-9]\d*$/.test(params.commentId)) {
                throw new CliError('VALIDATION_ERROR', 'pr update-comment requires --comment-id to be a positive integer');
            }
            const path = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/comments/${encodeURIComponent(params.commentId)}`;
            const existing = await client.get(path);
            const response = await client.put(path, {
                text: params.text,
                version: existing.version ?? 0,
            });
            return {
                id: response.id,
                text: response.text,
                parentId: response.parent?.id,
                path: response.anchor?.path,
            };
        },
        async replyComment(params) {
            if (!/^[1-9]\d*$/.test(params.id)) {
                throw new CliError('VALIDATION_ERROR', 'pr reply-comment requires --id to be a positive integer');
            }
            if (!/^[1-9]\d*$/.test(params.commentId)) {
                throw new CliError('VALIDATION_ERROR', 'pr reply-comment requires --comment-id to be a positive integer');
            }
            const response = await client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/comments`, {
                text: params.text,
                parent: { id: Number.parseInt(params.commentId, 10) },
            });
            return {
                id: response.id,
                text: response.text,
                parentId: response.parent?.id,
                path: response.anchor?.path,
            };
        },
        async deleteComment(params) {
            if (!/^[1-9]\d*$/.test(params.id)) {
                throw new CliError('VALIDATION_ERROR', 'pr delete-comment requires --id to be a positive integer');
            }
            if (!/^[1-9]\d*$/.test(params.commentId)) {
                throw new CliError('VALIDATION_ERROR', 'pr delete-comment requires --comment-id to be a positive integer');
            }
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/comments/${encodeURIComponent(params.commentId)}`;
            try {
                await client.delete(basePath);
                return { id: Number.parseInt(params.commentId, 10), deleted: true };
            }
            catch (error) {
                if (error instanceof CliError && error.code === 'REQUEST_FAILED' && isStaleCommentDeleteConflict(error.message)) {
                    const comment = await client.get(basePath);
                    const versionedPath = `${basePath}?version=${encodeURIComponent(String(comment.version ?? 0))}`;
                    await client.delete(versionedPath);
                    return { id: Number.parseInt(params.commentId, 10), deleted: true };
                }
                if (error instanceof CliError && error.code === 'REQUEST_FAILED' && error.message.includes('status 404')) {
                    const prPath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}`;
                    try {
                        await client.get(prPath);
                    }
                    catch (getErr) {
                        if (getErr instanceof CliError && getErr.code === 'REQUEST_FAILED' && getErr.message.includes('status 404')) {
                            throw new CliError('REQUEST_FAILED', 'resource not found (status 404)');
                        }
                        throw getErr;
                    }
                    throw new CliError('REQUEST_FAILED', 'comment not found (status 404)');
                }
                throw error;
            }
        },
        async changes(params) {
            const changes = await getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/changes`);
            return changes.map(normalizeChangeFile);
        },
        async diff(params) {
            const patch = await client.getText(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}.diff`);
            return { patch };
        },
        async patch(params) {
            const patch = await client.getText(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}.patch`);
            return { patch };
        },
        async fileDiff(params) {
            const changes = await this.changes(params);
            if (!changes.some((change) => change.path === params.path)) {
                throw new CliError('REQUEST_FAILED', `pull request file was not found: ${params.path}`);
            }
            const pullRequest = await client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}`);
            const sourceHash = pullRequest.fromRef?.latestCommit;
            const targetHash = pullRequest.toRef?.latestCommit;
            if (!sourceHash || !targetHash) {
                throw new CliError('REQUEST_FAILED', 'pull request inline anchor metadata is unavailable');
            }
            const fullPatch = await client.getText(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}.diff`);
            return {
                path: params.path,
                patch: extractFilePatch(fullPatch, params.path),
                anchor: {
                    side: 'new',
                    lineType: 'ADDED',
                    fromHash: targetHash,
                    toHash: sourceHash,
                    diffType: 'EFFECTIVE',
                },
            };
        },
        async reviewerList(params) {
            const response = await client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/participants`);
            return response.values
                .filter((participant) => participant.role === 'REVIEWER')
                .map(normalizeParticipant);
        },
        async reviewerAdd(params) {
            const response = await client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/participants/${encodeURIComponent(params.user)}`, { role: 'REVIEWER' });
            return normalizeParticipant(response);
        },
        async reviewerAddPut(params) {
            const response = await client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/participants/${encodeURIComponent(params.user)}`, { role: 'REVIEWER' });
            return normalizeParticipant(response);
        },
        async reviewerRemove(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/participants/${encodeURIComponent(params.user)}`);
            return {
                removed: true,
                user: params.user,
            };
        },
        async participantRead(params) {
            const response = await client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/participants`);
            return response.values.map(normalizeParticipant);
        },
        async reviewComment(params) {
            if (!/^[1-9]\d*$/.test(params.line)) {
                throw new CliError('VALIDATION_ERROR', 'pr review-comment requires --line to be a positive integer');
            }
            const line = Number.parseInt(params.line, 10);
            if (!params.side || !params.lineType || !params.fromHash || !params.toHash || !params.diffType) {
                throw new CliError('VALIDATION_ERROR', 'pr review-comment requires --side, --line-type, --from-hash, --to-hash and --diff-type');
            }
            if (params.side !== 'new' || !['ADDED', 'REMOVED', 'CONTEXT'].includes(params.lineType) || !['EFFECTIVE', 'RANGE', 'COMMIT'].includes(params.diffType)) {
                throw new CliError('VALIDATION_ERROR', 'pr review-comment supports only --side new, --line-type ADDED|REMOVED|CONTEXT, and --diff-type EFFECTIVE|RANGE|COMMIT');
            }
            const pullRequest = await client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}`);
            const response = await client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/comments`, {
                text: params.text,
                version: pullRequest.version ?? 0,
                anchor: buildReviewCommentAnchor({
                    path: params.path,
                    line,
                    lineType: params.lineType,
                    fromHash: params.fromHash,
                    toHash: params.toHash,
                    diffType: params.diffType,
                }),
            });
            return {
                id: response.id,
                path: params.path,
                line,
                side: params.side,
                lineType: params.lineType,
                fromHash: params.fromHash,
                toHash: params.toHash,
                diffType: params.diffType,
                text: response.text,
            };
        },
        async mergeCheck(params) {
            const response = await client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/merge`);
            return {
                canMerge: response.canMerge ?? false,
                conflicted: response.conflicted ?? false,
                outcome: response.outcome,
                vetoes: (response.vetoes ?? []).map((veto) => ({
                    summaryMessage: veto.summaryMessage,
                    detailedMessage: veto.detailedMessage,
                })),
            };
        },
        async buildStatus(params) {
            const pullRequest = await client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}`);
            const commitId = pullRequest.fromRef?.latestCommit;
            const response = await client.get(`/rest/build-status/1.0/commits/${encodeURIComponent(commitId ?? '')}`);
            const statuses = (response.values ?? []).map(normalizeBuildStatus);
            const countsByState = statuses.reduce((acc, status) => {
                if (!status.state) {
                    return acc;
                }
                acc[status.state] = (acc[status.state] ?? 0) + 1;
                return acc;
            }, {});
            return {
                commitId,
                total: statuses.length,
                countsByState,
                statuses,
            };
        },
        async merge(params) {
            try {
                return await client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/merge?version=${encodeURIComponent(params.version)}`, {});
            }
            catch (error) {
                if (error instanceof CliError && error.code === 'REQUEST_FAILED' && isStaleMergeVersionConflict(error.message)) {
                    throw new CliError('REQUEST_FAILED', error.message.replace('request conflict', 'stale merge version'));
                }
                throw error;
            }
        },
        async decline(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/decline?version=${encodeURIComponent(params.version)}`, {});
        },
        async reopen(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/reopen?version=${encodeURIComponent(params.version)}`, {});
        },
        async deletePullRequest(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}`, { version: Number.parseInt(params.version, 10) });
            return { deleted: true };
        },
        async approve(params) {
            await client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/approve`, {});
            return { approved: true };
        },
        async unapprove(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/approve`);
            return { approved: false };
        },
        async resolveThread(params) {
            return updateThreadState(params, 'RESOLVED', true);
        },
        async unresolveThread(params) {
            return updateThreadState(params, 'OPEN', false);
        },
        async autoMergeGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/auto-merge`);
        },
        async autoMergeEnable(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/auto-merge`, {});
        },
        async autoMergeDisable(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/auto-merge`);
            return { disabled: true };
        },
        async blockerComments(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/blocker-comments`);
        },
        async blockerCommentCreate(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/blocker-comments`, { text: params.text });
        },
        async blockerCommentGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/blocker-comments/${encodeURIComponent(params.commentId)}`);
        },
        async blockerCommentUpdate(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/blocker-comments/${encodeURIComponent(params.commentId)}`, { text: params.text, version: Number.parseInt(params.version, 10) });
        },
        async blockerCommentDelete(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/blocker-comments/${encodeURIComponent(params.commentId)}?version=${encodeURIComponent(params.version)}`);
            return { id: Number.parseInt(params.commentId, 10), deleted: true };
        },
        async rebaseCheck(params) {
            return client.get(`/rest/git/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/rebase`);
        },
        async rebase(params) {
            return client.post(`/rest/git/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/rebase`, { version: Number.parseInt(params.version, 10) });
        },
        async diffPath(params) {
            const patch = await client.getText(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/diff/${encodeURIComponent(params.path)}`);
            return { patch };
        },
        async diffStatsSummary(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/diff-stats-summary/${encodeURIComponent(params.path)}`);
        },
        async mergeBase(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/merge-base`);
        },
        async watch(params) {
            await client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/watch`, {});
            return { watching: true };
        },
        async unwatch(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/watch`);
            return { watching: false };
        },
        async participantAdd(params) {
            const response = await client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/participants`, { user: { name: params.user }, role: params.role });
            return normalizeParticipant(response);
        },
        async applySuggestion(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/comments/${encodeURIComponent(params.commentId)}/apply-suggestion`, { commitMessage: params.commitMessage });
        },
        async commitMessageSuggestion(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/commit-message-suggestion`);
        },
        async dashboardSuggestions() {
            return client.get('/rest/api/latest/dashboard/pull-request-suggestions');
        },
        async dashboardList(params) {
            const searchParams = new URLSearchParams();
            if (params.state !== undefined) {
                searchParams.set('state', params.state);
            }
            if (params.role !== undefined) {
                searchParams.set('role', params.role);
            }
            if (params.participantStatus !== undefined) {
                searchParams.set('participantStatus', params.participantStatus);
            }
            const query = searchParams.toString();
            const basePath = '/rest/api/latest/dashboard/pull-requests';
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            return getPaginatedValues(client, path);
        },
        async reviewGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/review`);
        },
        async reviewSubmit(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/review`, {});
        },
        async reviewDiscard(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/review`);
            return { discarded: true };
        },
        async inbox(params) {
            const searchParams = new URLSearchParams();
            if (params.role !== undefined) {
                searchParams.set('role', params.role);
            }
            const query = searchParams.toString();
            const basePath = '/rest/api/latest/inbox/pull-requests';
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            return getPaginatedValues(client, path);
        },
        async inboxCount() {
            return client.get('/rest/api/latest/inbox/pull-requests/count');
        },
        async participantSearch(params) {
            const searchParams = new URLSearchParams();
            if (params.filter !== undefined)
                searchParams.set('filter', params.filter);
            const query = searchParams.toString();
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/participants`;
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            const response = await client.get(path);
            return response.values ?? [];
        },
        async commentReact(params) {
            await client.put(`/rest/comment-likes/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/comments/${encodeURIComponent(params.commentId)}/reactions/${encodeURIComponent(params.emoticon)}`, {});
            return { reacted: true };
        },
        async commentUnreact(params) {
            await client.delete(`/rest/comment-likes/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/comments/${encodeURIComponent(params.commentId)}/reactions/${encodeURIComponent(params.emoticon)}`);
            return { unreacted: true };
        },
        async participantUnassignDeprecated(params) {
            await client.delete(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/participants?username=${encodeURIComponent(params.user)}`);
            return { unassigned: true, user: params.user };
        },
    };
}
