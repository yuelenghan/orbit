type AgileServiceDeps = {
    get: <T>(path: string, query?: Record<string, string | number | boolean | null | undefined>) => Promise<T>;
    post: <T>(path: string, json: unknown) => Promise<T>;
    put: <T>(path: string, json: unknown) => Promise<T>;
    delete: (path: string, query?: Record<string, string | number | boolean | null | undefined>) => Promise<void>;
    listBoards: <T>() => Promise<T>;
    getBoard: <T>(boardId: number) => Promise<T>;
    getBoardBacklog: <T>(boardId: number) => Promise<T>;
    getBoardConfiguration: <T>(boardId: number) => Promise<T>;
    listBoardEpics: <T>(boardId: number) => Promise<T>;
    listEpicIssues: <T>(epicId: number) => Promise<T>;
    getActiveSprintForBoard: <T>(boardId: number) => Promise<T>;
    listBoardSprints: <T>(boardId: number) => Promise<T>;
    getSprint: <T>(sprintId: number) => Promise<T>;
    listSprintIssues: <T>(sprintId: number) => Promise<T>;
};
type SprintUpdatePayload = {
    name?: string;
    state?: string;
    startDate?: string;
    endDate?: string;
};
export declare function createAgileService(deps: AgileServiceDeps): {
    listBoards: <T>() => Promise<T>;
    getBoard: <T>(boardId: number) => Promise<T>;
    getBoardBacklog: <T>(boardId: number) => Promise<T>;
    getBoardConfiguration: <T>(boardId: number) => Promise<T>;
    listBoardEpics: <T>(boardId: number) => Promise<T>;
    listEpicIssues: <T>(epicId: number) => Promise<T>;
    getActiveSprintForBoard: <T>(boardId: number) => Promise<T>;
    listBoardSprints: <T>(boardId: number) => Promise<T>;
    getSprint: <T>(sprintId: number) => Promise<T>;
    listSprintIssues: <T>(sprintId: number) => Promise<T>;
    createBoard: <T>(params: {
        name: string;
        type: string;
        filterId: number;
    }) => Promise<T>;
    deleteBoard: (boardId: number) => Promise<{
        deleted: boolean;
    }>;
    listBoardIssues: <T>(boardId: number) => Promise<T>;
    listBoardVersions: <T>(boardId: number) => Promise<T>;
    listBoardProjects: <T>(boardId: number) => Promise<T>;
    createSprint: <T>(params: {
        boardId: number;
        name: string;
    }) => Promise<T>;
    updateSprint: <T>(sprintId: number, payload: SprintUpdatePayload) => Promise<T>;
    deleteSprint: (sprintId: number) => Promise<{
        deleted: boolean;
    }>;
    moveIssuesToSprint: <T>(sprintId: number, issues: string[]) => Promise<T>;
    swapSprint: (sprintId: number, swapWithId: number) => Promise<{
        swapped: boolean;
    }>;
    getEpic: <T>(epicId: number) => Promise<T>;
    updateEpic: <T>(epicId: number, payload: {
        name?: string;
        done?: boolean;
    }) => Promise<T>;
    moveIssuesToEpic: <T>(epicId: number, issues: string[]) => Promise<T>;
    removeIssuesFromEpic: <T>(issues: string[]) => Promise<T>;
    listNoEpicIssues: <T>() => Promise<T>;
    rankIssues: (issues: string[], rankBeforeIssue?: string, rankAfterIssue?: string) => Promise<{
        ranked: boolean;
    }>;
    getEstimation: <T>(issueKey: string, boardId: number) => Promise<T>;
    setEstimation: <T>(issueKey: string, boardId: number, value: string) => Promise<T>;
    moveIssuesToBacklog: (issues: string[]) => Promise<{
        moved: boolean;
    }>;
    getAgileIssue: <T>(issueKey: string) => Promise<T>;
    listBoardProperties: <T>(boardId: number) => Promise<T>;
    getBoardProperty: <T>(boardId: number, propertyKey: string) => Promise<T>;
    setBoardProperty: (boardId: number, propertyKey: string, value: unknown) => Promise<{
        set: boolean;
    }>;
    deleteBoardProperty: (boardId: number, propertyKey: string) => Promise<{
        deleted: boolean;
    }>;
    listSprintProperties: <T>(sprintId: number) => Promise<T>;
    getSprintProperty: <T>(sprintId: number, propertyKey: string) => Promise<T>;
    setSprintProperty: (sprintId: number, propertyKey: string, value: unknown) => Promise<{
        set: boolean;
    }>;
    deleteSprintProperty: (sprintId: number, propertyKey: string) => Promise<{
        deleted: boolean;
    }>;
    rankEpic: (epicId: number, rankBeforeEpic?: number, rankAfterEpic?: number) => Promise<{
        ranked: boolean;
    }>;
    getBoardSettings: <T>(boardId: number) => Promise<T>;
    setBoardSettings: <T>(boardId: number, payload: unknown) => Promise<T>;
};
export {};
