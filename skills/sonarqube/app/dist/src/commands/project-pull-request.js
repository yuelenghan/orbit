import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runProjectPullRequestCommand(argv, deps) {
    return runConfiguredCommand(argv, 'project-pull-request', {
        list: {
            options: [{ flag: '--project', key: 'project', required: true }],
            run: (service, input) => service.listPullRequests({ project: input.project }),
        },
        delete: {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--pull-request', key: 'pullRequest', required: true },
            ],
            run: (service, input) => service.deletePullRequest({
                project: input.project,
                pullRequest: input.pullRequest,
            }),
        },
    }, deps.projectPullRequestService);
}
