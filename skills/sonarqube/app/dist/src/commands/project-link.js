import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runProjectLinkCommand(argv, deps) {
    return runConfiguredCommand(argv, 'project-link', {
        list: {
            options: [{ flag: '--project', key: 'project', required: true }],
            run: (service, input) => service.listLinks({ project: input.project }),
        },
        create: {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--name', key: 'name', required: true },
                { flag: '--url', key: 'url', required: true },
            ],
            run: (service, input) => service.createLink({
                project: input.project,
                name: input.name,
                url: input.url,
            }),
        },
        delete: {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--link', key: 'link', aliases: ['--id'], required: true },
            ],
            run: (service, input) => service.deleteLink({ project: input.project, link: input.link }),
        },
    }, deps.projectLinkService);
}
