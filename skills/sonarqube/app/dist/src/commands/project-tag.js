import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runProjectTagCommand(argv, deps) {
    return runConfiguredCommand(argv, 'project-tag', {
        search: {
            options: [
                { flag: '--query', key: 'query' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.searchTags({
                query: input.query,
                page: input.page,
                pageSize: input.pageSize,
            }),
        },
        set: {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--tags', key: 'tags', required: true },
            ],
            run: (service, input) => service.setTags({ project: input.project, tags: input.tags }),
        },
    }, deps.projectTagService);
}
