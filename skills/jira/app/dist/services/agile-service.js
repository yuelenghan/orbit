import { CliError } from '../lib/errors.js';
const SPRINT_CREATE_READ_MAX_ATTEMPTS = 3;
const SPRINT_CREATE_READ_RETRY_INTERVAL_MS = 300;
const SPRINT_CREATE_UNREADABLE_MESSAGE = 'agile sprint create returned an unreadable sprint id';
function isObjectRecord(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}
function hydrateSprintUpdatePayload(payload, sprint) {
    if (!isObjectRecord(sprint)) {
        return payload;
    }
    const hydratedPayload = { ...payload };
    if (!hydratedPayload.name && isNonEmptyString(sprint.name)) {
        hydratedPayload.name = sprint.name;
    }
    if (!hydratedPayload.startDate && isNonEmptyString(sprint.startDate)) {
        hydratedPayload.startDate = sprint.startDate;
    }
    if (!hydratedPayload.endDate && isNonEmptyString(sprint.endDate)) {
        hydratedPayload.endDate = sprint.endDate;
    }
    return hydratedPayload;
}
function parseSprintId(value) {
    if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) {
        return value;
    }
    if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
        const parsed = Number(value.trim());
        if (Number.isSafeInteger(parsed) && parsed > 0) {
            return parsed;
        }
    }
    return undefined;
}
function isRetryableSprintReadError(error) {
    if (!(error instanceof CliError)) {
        return false;
    }
    return error.code === 'NOT_FOUND' || error.message.includes("Sprint doesn't exist.");
}
function sleep(milliseconds) {
    return new Promise((resolve) => {
        setTimeout(resolve, milliseconds);
    });
}
export function createAgileService(deps) {
    return {
        listBoards: () => deps.listBoards(),
        getBoard: (boardId) => deps.getBoard(boardId),
        getBoardBacklog: (boardId) => deps.getBoardBacklog(boardId),
        getBoardConfiguration: (boardId) => deps.getBoardConfiguration(boardId),
        listBoardEpics: (boardId) => deps.listBoardEpics(boardId),
        listEpicIssues: (epicId) => deps.listEpicIssues(epicId),
        getActiveSprintForBoard: (boardId) => deps.getActiveSprintForBoard(boardId),
        listBoardSprints: (boardId) => deps.listBoardSprints(boardId),
        getSprint: (sprintId) => deps.getSprint(sprintId),
        listSprintIssues: (sprintId) => deps.listSprintIssues(sprintId),
        // Board write ops
        createBoard: (params) => deps.post('/rest/agile/1.0/board', { name: params.name, type: params.type, filterId: params.filterId }),
        deleteBoard: async (boardId) => { await deps.delete(`/rest/agile/1.0/board/${boardId}`); return { deleted: true }; },
        listBoardIssues: (boardId) => deps.get(`/rest/agile/1.0/board/${boardId}/issue`),
        listBoardVersions: (boardId) => deps.get(`/rest/agile/1.0/board/${boardId}/version`),
        listBoardProjects: (boardId) => deps.get(`/rest/agile/1.0/board/${boardId}/project`),
        // Sprint write ops
        createSprint: async (params) => {
            const createdSprint = await deps.post('/rest/agile/1.0/sprint', {
                originBoardId: params.boardId,
                name: params.name,
            });
            const sprintId = isObjectRecord(createdSprint) ? parseSprintId(createdSprint.id) : undefined;
            if (sprintId === undefined) {
                throw new CliError('REQUEST_FAILED', SPRINT_CREATE_UNREADABLE_MESSAGE, { sprintId: -1 });
            }
            for (let attempt = 1; attempt <= SPRINT_CREATE_READ_MAX_ATTEMPTS; attempt += 1) {
                try {
                    return await deps.getSprint(sprintId);
                }
                catch (error) {
                    if (!isRetryableSprintReadError(error)) {
                        throw error;
                    }
                    if (attempt === SPRINT_CREATE_READ_MAX_ATTEMPTS) {
                        throw new CliError('REQUEST_FAILED', SPRINT_CREATE_UNREADABLE_MESSAGE, { sprintId });
                    }
                    await sleep(SPRINT_CREATE_READ_RETRY_INTERVAL_MS);
                }
            }
            throw new CliError('REQUEST_FAILED', SPRINT_CREATE_UNREADABLE_MESSAGE, { sprintId });
        },
        updateSprint: async (sprintId, payload) => {
            const updatePayload = payload.state
                ? hydrateSprintUpdatePayload(payload, await deps.getSprint(sprintId))
                : payload;
            return deps.put(`/rest/agile/1.0/sprint/${sprintId}`, updatePayload);
        },
        deleteSprint: async (sprintId) => { await deps.delete(`/rest/agile/1.0/sprint/${sprintId}`); return { deleted: true }; },
        moveIssuesToSprint: (sprintId, issues) => deps.post(`/rest/agile/1.0/sprint/${sprintId}/issue`, { issues }),
        swapSprint: async (sprintId, swapWithId) => {
            await deps.post(`/rest/agile/1.0/sprint/${sprintId}/swap`, { sprintToSwapWith: swapWithId });
            return { swapped: true };
        },
        // Epic ops
        getEpic: (epicId) => deps.get(`/rest/agile/1.0/epic/${epicId}`),
        updateEpic: (epicId, payload) => deps.post(`/rest/agile/1.0/epic/${epicId}`, payload),
        moveIssuesToEpic: (epicId, issues) => deps.post(`/rest/agile/1.0/epic/${epicId}/issue`, { issues: issues.map(key => ({ key })) }),
        removeIssuesFromEpic: (issues) => deps.post('/rest/agile/1.0/epic/none/issue', { issues: issues.map(key => ({ key })) }),
        listNoEpicIssues: () => deps.get('/rest/agile/1.0/epic/none/issue'),
        // Issue agile ops
        rankIssues: async (issues, rankBeforeIssue, rankAfterIssue) => {
            await deps.put('/rest/agile/1.0/issue/rank', {
                issues,
                ...(rankBeforeIssue ? { rankBeforeIssue } : {}),
                ...(rankAfterIssue ? { rankAfterIssue } : {}),
            });
            return { ranked: true };
        },
        getEstimation: (issueKey, boardId) => deps.get(`/rest/agile/1.0/issue/${issueKey}/estimation`, { boardId }),
        setEstimation: async (issueKey, boardId, value) => {
            const url = `/rest/agile/1.0/issue/${issueKey}/estimation?boardId=${boardId}`;
            return deps.put(url, { value });
        },
        moveIssuesToBacklog: async (issues) => {
            await deps.post('/rest/agile/1.0/backlog/issue', { issues });
            return { moved: true };
        },
        getAgileIssue: (issueKey) => deps.get(`/rest/agile/1.0/issue/${issueKey}`),
        // Board properties
        listBoardProperties: (boardId) => deps.get(`/rest/agile/1.0/board/${boardId}/properties`),
        getBoardProperty: (boardId, propertyKey) => deps.get(`/rest/agile/1.0/board/${boardId}/properties/${propertyKey}`),
        setBoardProperty: async (boardId, propertyKey, value) => {
            await deps.put(`/rest/agile/1.0/board/${boardId}/properties/${propertyKey}`, value);
            return { set: true };
        },
        deleteBoardProperty: async (boardId, propertyKey) => {
            await deps.delete(`/rest/agile/1.0/board/${boardId}/properties/${propertyKey}`);
            return { deleted: true };
        },
        // Sprint properties
        listSprintProperties: (sprintId) => deps.get(`/rest/agile/1.0/sprint/${sprintId}/properties`),
        getSprintProperty: (sprintId, propertyKey) => deps.get(`/rest/agile/1.0/sprint/${sprintId}/properties/${propertyKey}`),
        setSprintProperty: async (sprintId, propertyKey, value) => {
            await deps.put(`/rest/agile/1.0/sprint/${sprintId}/properties/${propertyKey}`, value);
            return { set: true };
        },
        deleteSprintProperty: async (sprintId, propertyKey) => {
            await deps.delete(`/rest/agile/1.0/sprint/${sprintId}/properties/${propertyKey}`);
            return { deleted: true };
        },
        // Epic ranking
        rankEpic: async (epicId, rankBeforeEpic, rankAfterEpic) => {
            await deps.put(`/rest/agile/1.0/epic/${epicId}/rank`, {
                ...(rankBeforeEpic !== undefined ? { rankBeforeEpic } : {}),
                ...(rankAfterEpic !== undefined ? { rankAfterEpic } : {}),
            });
            return { ranked: true };
        },
        // Board settings
        getBoardSettings: (boardId) => deps.get(`/rest/agile/1.0/board/${boardId}/settings/refined-velocity`),
        setBoardSettings: (boardId, payload) => deps.put(`/rest/agile/1.0/board/${boardId}/settings/refined-velocity`, payload),
    };
}
