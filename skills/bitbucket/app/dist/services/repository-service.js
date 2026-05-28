import { CliError } from '../lib/errors.js';
import { getPaginatedValues } from '../lib/pagination.js';
function buildRepositoryPath(params) {
    return `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}`;
}
function toPullRequestSettingsPath(params) {
    return `${buildRepositoryPath(params)}/settings/pull-requests`;
}
function toDefaultReviewerConditionsPath(params) {
    return `/rest/default-reviewers/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/conditions`;
}
function toProjectDefaultReviewerConditionsPath(params) {
    return `/rest/default-reviewers/latest/projects/${encodeURIComponent(params.projectKey)}/conditions`;
}
function toBranchRestrictionsPath(params) {
    const projectPath = `/rest/branch-permissions/latest/projects/${encodeURIComponent(params.projectKey)}`;
    if (params.repoSlug) {
        return `${projectPath}/repos/${encodeURIComponent(params.repoSlug)}/restrictions`;
    }
    return `${projectPath}/restrictions`;
}
function toDefaultTasksPath(params) {
    const projectPath = `/rest/default-tasks/latest/projects/${encodeURIComponent(params.projectKey)}`;
    if (params.repoSlug) {
        return `${projectPath}/repos/${encodeURIComponent(params.repoSlug)}/tasks`;
    }
    return `${projectPath}/tasks`;
}
function toDefaultTaskItemPath(params) {
    return `${toDefaultTasksPath({ projectKey: params.projectKey, repoSlug: params.repoSlug })}/${encodeURIComponent(params.taskId)}`;
}
function ensureRepositoryMetadataBody(settingKey, value) {
    if (settingKey !== 'metadata') {
        throw new CliError('VALIDATION_ERROR', 'repo setting currently supports only --key metadata');
    }
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        throw new CliError('VALIDATION_ERROR', 'repo setting requires --value to be a JSON object');
    }
    const record = value;
    const body = {};
    if (record.name !== undefined) {
        if (typeof record.name !== 'string' || record.name.trim().length === 0) {
            throw new CliError('VALIDATION_ERROR', 'repo setting metadata field "name" must be a non-empty string');
        }
        body.name = record.name;
    }
    if (record.description !== undefined) {
        if (typeof record.description !== 'string') {
            throw new CliError('VALIDATION_ERROR', 'repo setting metadata field "description" must be a string');
        }
        body.description = record.description;
    }
    if (body.name === undefined && body.description === undefined) {
        throw new CliError('VALIDATION_ERROR', 'repo setting metadata update requires at least one of "name" or "description"');
    }
    return body;
}
function normalizeRepositoryMetadata(repository) {
    if (!repository || typeof repository !== 'object' || Array.isArray(repository)) {
        return repository;
    }
    const record = repository;
    return {
        slug: record.slug,
        name: record.name,
        description: record.description,
        project: record.project,
        public: record.public,
        archived: record.archived,
    };
}
function buildRepositoryReadPath(params) {
    const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/${params.endpoint}`;
    const normalizedPath = params.path
        ? `/${params.path
            .split('/')
            .filter((segment) => segment.length > 0)
            .map((segment) => encodeURIComponent(segment))
            .join('/')}`
        : '';
    const query = new URLSearchParams();
    if (params.at) {
        query.set('at', params.at);
    }
    if (params.start !== undefined) {
        query.set('start', String(params.start));
    }
    const queryString = query.toString();
    return `${basePath}${normalizedPath}${queryString.length > 0 ? `?${queryString}` : ''}`;
}
function buildRepositoryWritePath(params) {
    const normalizedPath = params.path
        .split('/')
        .filter((segment) => segment.length > 0)
        .map((segment) => encodeURIComponent(segment))
        .join('/');
    return `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/browse/${normalizedPath}`;
}
function buildRepositoryFilesPath(params) {
    const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/files`;
    const query = new URLSearchParams();
    if (params.at) {
        query.set('at', params.at);
    }
    const queryString = query.toString();
    return `${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`;
}
function buildRepositoryArchivePath(params) {
    const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/archive`;
    const query = new URLSearchParams();
    if (params.path)
        query.set('path', params.path);
    if (params.filename)
        query.set('filename', params.filename);
    if (params.at)
        query.set('at', params.at);
    if (params.prefix)
        query.set('prefix', params.prefix);
    if (params.format)
        query.set('format', params.format);
    const queryString = query.toString();
    return `${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`;
}
function buildReviewerGroupsPath(params) {
    return `${buildRepositoryPath(params)}/settings/reviewer-groups`;
}
export function createRepositoryService(client) {
    return {
        async list(params) {
            return getPaginatedValues(client, `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos`);
        },
        async get(params) {
            return client.get(buildRepositoryPath(params));
        },
        async create(params) {
            return client.post(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos`, {
                name: params.name,
                scmId: params.scmId ?? 'git',
                ...(params.forkable !== undefined ? { forkable: params.forkable } : {}),
                ...(params.public !== undefined ? { public: params.public } : {}),
            });
        },
        async update(params) {
            return client.put(buildRepositoryPath(params), {
                ...(params.name !== undefined ? { name: params.name } : {}),
                ...(params.description !== undefined ? { description: params.description } : {}),
            });
        },
        async delete(params) {
            await client.delete(buildRepositoryPath(params));
            return {
                deleted: true,
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
            };
        },
        async fork(params) {
            return client.post(buildRepositoryPath(params), {
                ...(params.name !== undefined ? { name: params.name } : {}),
                project: { key: params.targetProjectKey },
            });
        },
        async getSetting(params) {
            const repository = await client.get(buildRepositoryPath(params));
            return normalizeRepositoryMetadata(repository);
        },
        async createSetting(params) {
            const body = ensureRepositoryMetadataBody(params.settingKey, params.value);
            return client.put(buildRepositoryPath(params), body);
        },
        async updateSetting(params) {
            const body = ensureRepositoryMetadataBody(params.settingKey, params.value);
            return client.put(buildRepositoryPath(params), body);
        },
        async deleteSetting(_params) {
            throw new CliError('VALIDATION_ERROR', 'repo setting-delete is not supported for repository metadata in the current Bitbucket API');
        },
        async browse(params) {
            return client.get(buildRepositoryReadPath({
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                endpoint: 'browse',
                path: params.path,
                at: params.at,
            }));
        },
        async raw(params) {
            const content = await client.getText(buildRepositoryReadPath({
                projectKey: params.projectKey,
                repoSlug: params.repoSlug,
                endpoint: 'raw',
                path: params.path,
                at: params.at,
            }));
            return {
                path: params.path,
                at: params.at,
                content,
            };
        },
        async content(params) {
            const allLines = [];
            let revision;
            let nextStart;
            while (true) {
                const response = await client.get(buildRepositoryReadPath({
                    projectKey: params.projectKey,
                    repoSlug: params.repoSlug,
                    endpoint: 'browse',
                    path: params.path,
                    at: params.at,
                    start: nextStart,
                }));
                allLines.push(...(response.lines ?? []));
                if (revision === undefined) {
                    revision = response.revision;
                }
                if (response.isLastPage !== false || response.nextPageStart === undefined) {
                    break;
                }
                nextStart = response.nextPageStart;
            }
            const lines = allLines.map((line) => ({
                line: line.line,
                text: line.text ?? '',
                truncated: line.truncated ?? false,
            }));
            return {
                path: params.path,
                revision,
                lineCount: lines.length,
                lines,
                content: lines.map((line) => line.text).join('\n'),
            };
        },
        async fileUpsert(params) {
            let mode = 'created';
            let sourceCommitId;
            try {
                const existing = await client.get(buildRepositoryReadPath({
                    projectKey: params.projectKey,
                    repoSlug: params.repoSlug,
                    endpoint: 'browse',
                    path: params.path,
                    at: params.branch,
                }));
                if (existing.revision) {
                    mode = 'updated';
                    sourceCommitId = existing.revision;
                }
            }
            catch (error) {
                if (!(error instanceof CliError) || error.code !== 'REQUEST_FAILED' || !error.message.startsWith('resource not found (status 404)')) {
                    throw error;
                }
            }
            const form = new FormData();
            form.set('branch', params.branch);
            form.set('content', params.content);
            form.set('message', params.message);
            if (sourceCommitId) {
                form.set('sourceCommitId', sourceCommitId);
            }
            const commit = await client.putForm(buildRepositoryWritePath(params), form);
            return {
                branch: params.branch,
                path: params.path,
                mode,
                commitId: commit.id ?? commit.displayId,
            };
        },
        async files(params) {
            const response = await client.get(buildRepositoryFilesPath(params));
            return response.values ?? [];
        },
        async filesPath(params) {
            const pathSegments = params.path
                .split('/')
                .filter((segment) => segment.length > 0)
                .map((segment) => encodeURIComponent(segment))
                .join('/');
            const basePath = `/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/files/${pathSegments}`;
            const query = new URLSearchParams();
            if (params.at)
                query.set('at', params.at);
            const queryString = query.toString();
            const response = await client.get(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
            return response.values ?? [];
        },
        async archive(params) {
            const content = await client.getText(buildRepositoryArchivePath(params));
            return {
                path: params.path,
                filename: params.filename,
                at: params.at,
                prefix: params.prefix,
                format: params.format,
                content,
            };
        },
        async pullRequestSettings(params) {
            return client.get(toPullRequestSettingsPath(params));
        },
        async updatePullRequestSettings(params) {
            const body = {};
            if (params.requiredApprovers !== undefined) {
                body.requiredApprovers = params.requiredApprovers;
            }
            if (params.requiredAllTasksComplete !== undefined) {
                body.requiredAllTasksComplete = params.requiredAllTasksComplete;
            }
            if (params.requiredSuccessfulBuilds !== undefined) {
                body.requiredSuccessfulBuilds = params.requiredSuccessfulBuilds;
            }
            return client.post(toPullRequestSettingsPath(params), body);
        },
        async defaultReviewerConditions(params) {
            const response = await client.get(toDefaultReviewerConditionsPath(params));
            if (Array.isArray(response)) {
                return response;
            }
            if (Array.isArray(response.values)) {
                return response.values;
            }
            return [];
        },
        async projectDefaultReviewerConditions(params) {
            const response = await client.get(toProjectDefaultReviewerConditionsPath(params));
            if (Array.isArray(response)) {
                return response;
            }
            if (Array.isArray(response.values)) {
                return response.values;
            }
            return [];
        },
        async createProjectDefaultReviewerCondition(params) {
            return client.post(toProjectDefaultReviewerConditionsPath(params).replace(/conditions$/, 'condition'), params.value);
        },
        async createDefaultReviewerCondition(params) {
            return client.post(toDefaultReviewerConditionsPath(params).replace(/conditions$/, 'condition'), params.value);
        },
        async branchRestrictions(params) {
            const response = await client.get(toBranchRestrictionsPath(params));
            return response.values ?? [];
        },
        async createBranchRestriction(params) {
            return client.post(toBranchRestrictionsPath({ projectKey: params.projectKey, repoSlug: params.repoSlug }), params.value);
        },
        async defaultTasks(params) {
            const response = await client.get(toDefaultTasksPath(params));
            return response.values ?? [];
        },
        async createDefaultTask(params) {
            return client.post(toDefaultTasksPath({ projectKey: params.projectKey, repoSlug: params.repoSlug }), params.value);
        },
        async updateDefaultTask(params) {
            return client.put(toDefaultTaskItemPath(params), params.value);
        },
        async deleteDefaultTask(params) {
            await client.delete(toDefaultTaskItemPath(params));
            return {
                deleted: true,
                projectKey: params.projectKey,
                ...(params.repoSlug !== undefined ? { repoSlug: params.repoSlug } : {}),
                taskId: params.taskId,
            };
        },
        async clearDefaultTasks(params) {
            await client.delete(toDefaultTasksPath(params));
            return {
                cleared: true,
                projectKey: params.projectKey,
                ...(params.repoSlug !== undefined ? { repoSlug: params.repoSlug } : {}),
            };
        },
        async requiredReviewers(params) {
            const query = new URLSearchParams();
            if (params.targetRepoId !== undefined)
                query.set('targetRepoId', params.targetRepoId);
            if (params.sourceRepoId !== undefined)
                query.set('sourceRepoId', params.sourceRepoId);
            if (params.sourceRefId !== undefined)
                query.set('sourceRefId', params.sourceRefId);
            if (params.targetRefId !== undefined)
                query.set('targetRefId', params.targetRefId);
            const path = `/rest/default-reviewers/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/reviewers?${query.toString()}`;
            return client.get(path);
        },
        async diff(params) {
            const basePath = `${buildRepositoryPath(params)}/diff`;
            const query = new URLSearchParams();
            if (params.since)
                query.set('since', params.since);
            if (params.until)
                query.set('until', params.until);
            if (params.path)
                query.set('path', params.path);
            const queryString = query.toString();
            return client.getText(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
        },
        async diffPath(params) {
            const pathSegments = params.path
                .split('/')
                .filter((segment) => segment.length > 0)
                .map((segment) => encodeURIComponent(segment))
                .join('/');
            const basePath = `${buildRepositoryPath(params)}/diff/${pathSegments}`;
            const query = new URLSearchParams();
            if (params.since)
                query.set('since', params.since);
            if (params.until)
                query.set('until', params.until);
            const queryString = query.toString();
            return client.getText(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
        },
        async autoDeclineGet(params) {
            return client.get(`${buildRepositoryPath(params)}/settings/auto-decline`);
        },
        async autoDeclineSet(params) {
            return client.put(`${buildRepositoryPath(params)}/settings/auto-decline`, {
                enabled: params.enabled,
                ...(params.inactivityWeeks !== undefined ? { inactivityWeeks: params.inactivityWeeks } : {}),
            });
        },
        async autoDeclineDelete(params) {
            await client.delete(`${buildRepositoryPath(params)}/settings/auto-decline`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug };
        },
        async autoMergeGet(params) {
            return client.get(`${buildRepositoryPath(params)}/settings/auto-merge`);
        },
        async autoMergeSet(params) {
            return client.put(`${buildRepositoryPath(params)}/settings/auto-merge`, {
                enabled: params.enabled,
            });
        },
        async autoMergeDelete(params) {
            await client.delete(`${buildRepositoryPath(params)}/settings/auto-merge`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug };
        },
        async watch(params) {
            await client.post(`${buildRepositoryPath(params)}/watch`, {});
            return { watching: true, projectKey: params.projectKey, repoSlug: params.repoSlug };
        },
        async unwatch(params) {
            await client.delete(`${buildRepositoryPath(params)}/watch`);
            return { watching: false, projectKey: params.projectKey, repoSlug: params.repoSlug };
        },
        async labelList(params) {
            const response = await client.get(`${buildRepositoryPath(params)}/labels`);
            return response.values ?? [];
        },
        async labelAdd(params) {
            return client.post(`${buildRepositoryPath(params)}/labels`, { name: params.name });
        },
        async labelRemove(params) {
            await client.delete(`${buildRepositoryPath(params)}/labels/${encodeURIComponent(params.labelName)}`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug, labelName: params.labelName };
        },
        async lastModified(params) {
            const basePath = `${buildRepositoryPath(params)}/last-modified`;
            const query = new URLSearchParams();
            if (params.at)
                query.set('at', params.at);
            const queryString = query.toString();
            return client.get(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
        },
        async lastModifiedPath(params) {
            const pathSegments = params.path
                .split('/')
                .filter((segment) => segment.length > 0)
                .map((segment) => encodeURIComponent(segment))
                .join('/');
            const basePath = `${buildRepositoryPath(params)}/last-modified/${pathSegments}`;
            const query = new URLSearchParams();
            if (params.at)
                query.set('at', params.at);
            const queryString = query.toString();
            return client.get(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
        },
        async attachmentGet(params) {
            return client.get(`${buildRepositoryPath(params)}/attachments/${encodeURIComponent(params.attachmentId)}`);
        },
        async attachmentDelete(params) {
            await client.delete(`${buildRepositoryPath(params)}/attachments/${encodeURIComponent(params.attachmentId)}`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug, attachmentId: params.attachmentId };
        },
        async attachmentMetadataGet(params) {
            return client.get(`${buildRepositoryPath(params)}/attachments/${encodeURIComponent(params.attachmentId)}/metadata`);
        },
        async attachmentMetadataSet(params) {
            return client.put(`${buildRepositoryPath(params)}/attachments/${encodeURIComponent(params.attachmentId)}/metadata`, params.data);
        },
        async attachmentMetadataDelete(params) {
            await client.delete(`${buildRepositoryPath(params)}/attachments/${encodeURIComponent(params.attachmentId)}/metadata`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug, attachmentId: params.attachmentId };
        },
        async reviewerGroupList(params) {
            return getPaginatedValues(client, buildReviewerGroupsPath(params));
        },
        async reviewerGroupCreate(params) {
            return client.post(buildReviewerGroupsPath(params), {
                name: params.name,
                ...(params.description !== undefined ? { description: params.description } : {}),
                ...(params.avatarUrl !== undefined ? { avatarUrl: params.avatarUrl } : {}),
            });
        },
        async reviewerGroupGet(params) {
            return client.get(`${buildReviewerGroupsPath(params)}/${encodeURIComponent(params.groupId)}`);
        },
        async reviewerGroupUpdate(params) {
            return client.put(`${buildReviewerGroupsPath(params)}/${encodeURIComponent(params.groupId)}`, {
                ...(params.name !== undefined ? { name: params.name } : {}),
                ...(params.description !== undefined ? { description: params.description } : {}),
                ...(params.avatarUrl !== undefined ? { avatarUrl: params.avatarUrl } : {}),
            });
        },
        async reviewerGroupDelete(params) {
            await client.delete(`${buildReviewerGroupsPath(params)}/${encodeURIComponent(params.groupId)}`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug, groupId: params.groupId };
        },
        async reviewerGroupUsers(params) {
            return getPaginatedValues(client, `${buildReviewerGroupsPath(params)}/${encodeURIComponent(params.groupId)}/users`);
        },
        async branchRestrictionGet(params) {
            return client.get(`${toBranchRestrictionsPath({ projectKey: params.projectKey, repoSlug: params.repoSlug })}/${encodeURIComponent(params.restrictionId)}`);
        },
        async branchRestrictionDelete(params) {
            await client.delete(`${toBranchRestrictionsPath({ projectKey: params.projectKey, repoSlug: params.repoSlug })}/${encodeURIComponent(params.restrictionId)}`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug, restrictionId: params.restrictionId };
        },
        async search(params) {
            const searchParams = new URLSearchParams();
            if (params.name !== undefined) {
                searchParams.set('name', params.name);
            }
            if (params.projectname !== undefined) {
                searchParams.set('projectname', params.projectname);
            }
            if (params.permission !== undefined) {
                searchParams.set('permission', params.permission);
            }
            if (params.visibility !== undefined) {
                searchParams.set('visibility', params.visibility);
            }
            const query = searchParams.toString();
            const basePath = '/rest/api/latest/repos';
            const path = query.length > 0 ? `${basePath}?${query}` : basePath;
            return getPaginatedValues(client, path);
        },
        async readme(params) {
            const basePath = `${buildRepositoryPath(params)}/readme`;
            const query = new URLSearchParams();
            if (params.at)
                query.set('at', params.at);
            const queryString = query.toString();
            return client.get(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
        },
        async contributing(params) {
            const basePath = `${buildRepositoryPath(params)}/contributing`;
            const query = new URLSearchParams();
            if (params.at)
                query.set('at', params.at);
            const queryString = query.toString();
            return client.get(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
        },
        async license(params) {
            const basePath = `${buildRepositoryPath(params)}/license`;
            const query = new URLSearchParams();
            if (params.at)
                query.set('at', params.at);
            const queryString = query.toString();
            return client.get(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
        },
        async forks(params) {
            return getPaginatedValues(client, `${buildRepositoryPath(params)}/forks`);
        },
        async updateDefaultReviewerCondition(params) {
            return client.put(`/rest/default-reviewers/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/condition/${encodeURIComponent(params.conditionId)}`, params.value);
        },
        async deleteDefaultReviewerCondition(params) {
            await client.delete(`/rest/default-reviewers/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/condition/${encodeURIComponent(params.conditionId)}`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug, conditionId: params.conditionId };
        },
        async updateProjectDefaultReviewerCondition(params) {
            return client.put(`/rest/default-reviewers/latest/projects/${encodeURIComponent(params.projectKey)}/condition/${encodeURIComponent(params.conditionId)}`, params.value);
        },
        async deleteProjectDefaultReviewerCondition(params) {
            await client.delete(`/rest/default-reviewers/latest/projects/${encodeURIComponent(params.projectKey)}/condition/${encodeURIComponent(params.conditionId)}`);
            return { deleted: true, projectKey: params.projectKey, conditionId: params.conditionId };
        },
        async projectBranchRestrictionGet(params) {
            return client.get(`/rest/branch-permissions/latest/projects/${encodeURIComponent(params.projectKey)}/restrictions/${encodeURIComponent(params.restrictionId)}`);
        },
        async projectBranchRestrictionDelete(params) {
            await client.delete(`/rest/branch-permissions/latest/projects/${encodeURIComponent(params.projectKey)}/restrictions/${encodeURIComponent(params.restrictionId)}`);
            return { deleted: true, projectKey: params.projectKey, restrictionId: params.restrictionId };
        },
        async syncStatus(params) {
            return client.get(`/rest/sync/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}`);
        },
        async syncDisable(params) {
            return client.post(`/rest/sync/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}`, {});
        },
        async sync(params) {
            return client.post(`/rest/sync/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/synchronize`, {
                ...(params.action !== undefined ? { action: params.action } : {}),
            });
        },
        async changes(params) {
            const basePath = `${buildRepositoryPath(params)}/changes`;
            const query = new URLSearchParams();
            if (params.since)
                query.set('since', params.since);
            if (params.until)
                query.set('until', params.until);
            const queryString = query.toString();
            const response = await client.get(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
            return response.values ?? [];
        },
        async patch(params) {
            const basePath = `${buildRepositoryPath(params)}/patch`;
            const query = new URLSearchParams();
            if (params.since)
                query.set('since', params.since);
            if (params.until)
                query.set('until', params.until);
            const queryString = query.toString();
            return client.getText(`${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
        },
        async recentRepos() {
            const response = await client.get('/rest/api/latest/profile/recent/repos');
            return response.values ?? [];
        },
        async branchInfo(params) {
            return client.get(`/rest/branch-utils/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/branches/info/${encodeURIComponent(params.commitId)}`);
        },
        async refChangeActivities(params) {
            const basePath = `${buildRepositoryPath(params)}/ref-change-activities`;
            const query = new URLSearchParams();
            if (params.ref)
                query.set('ref', params.ref);
            const queryString = query.toString();
            return getPaginatedValues(client, `${basePath}${queryString.length > 0 ? `?${queryString}` : ''}`);
        },
        async refChangeActivitiesBranches(params) {
            return getPaginatedValues(client, `${buildRepositoryPath(params)}/ref-change-activities/branches`);
        },
        async hookScripts(params) {
            return getPaginatedValues(client, `${buildRepositoryPath(params)}/hook-scripts`);
        },
        async hookScriptSet(params) {
            return client.put(`${buildRepositoryPath(params)}/hook-scripts/${encodeURIComponent(params.scriptId)}`, params.data);
        },
        async hookScriptRemove(params) {
            await client.delete(`${buildRepositoryPath(params)}/hook-scripts/${encodeURIComponent(params.scriptId)}`);
            return { deleted: true, projectKey: params.projectKey, repoSlug: params.repoSlug, scriptId: params.scriptId };
        },
        async defaultBranchGet(params) {
            return client.get(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/default-branch`);
        },
        async defaultBranchSet(params) {
            return client.put(`/rest/api/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/default-branch`, { id: params.id });
        },
        async recreate(params) {
            return client.post(`${buildRepositoryPath(params)}/recreate`, {});
        },
        async related(params) {
            return client.get(`${buildRepositoryPath(params)}/related`);
        },
    };
}
