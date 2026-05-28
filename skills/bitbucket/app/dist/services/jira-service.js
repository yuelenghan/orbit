export function createJiraService(client) {
    return {
        async createIssue(params) {
            return client.post(`/rest/jira/latest/comments/${encodeURIComponent(params.commentId)}/issues`, { issueKey: params.issueKey });
        },
        async issueCommits(params) {
            const query = new URLSearchParams();
            if (params.maxChanges) {
                query.set('maxChanges', params.maxChanges);
            }
            const qs = query.toString();
            return client.get(`/rest/jira/latest/issues/${encodeURIComponent(params.issueKey)}/commits${qs ? `?${qs}` : ''}`);
        },
        async entityLink(params) {
            return client.get(`/rest/jira/latest/projects/${encodeURIComponent(params.projectKey)}/primary-enhanced-entitylink`);
        },
        async prIssues(params) {
            return client.get(`/rest/jira/latest/projects/${encodeURIComponent(params.projectKey)}/repos/${encodeURIComponent(params.repoSlug)}/pull-requests/${encodeURIComponent(params.id)}/issues`);
        },
    };
}
