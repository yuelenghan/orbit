import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runGroupCommand(argv, deps) {
    return runConfiguredCommand(argv, 'group', {
        search: {
            options: [
                { flag: '--query', key: 'query' },
                { flag: '--fields', key: 'fields' },
                { flag: '--managed', key: 'managed' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.searchGroups({
                query: input.query,
                fields: input.fields,
                managed: input.managed,
                page: input.page,
                pageSize: input.pageSize,
            }),
        },
        create: {
            options: [
                { flag: '--group', key: 'group', required: true },
                { flag: '--description', key: 'description' },
            ],
            run: (service, input) => service.createGroup({ group: input.group, description: input.description }),
        },
        update: {
            options: [
                { flag: '--group', key: 'group', required: true },
                { flag: '--name', key: 'name' },
                { flag: '--description', key: 'description' },
            ],
            run: (service, input) => service.updateGroup({
                group: input.group,
                name: input.name,
                description: input.description,
            }),
        },
        delete: {
            options: [{ flag: '--group', key: 'group', required: true }],
            run: (service, input) => service.deleteGroup({ group: input.group }),
        },
        users: {
            options: [
                { flag: '--group', key: 'group', required: true },
                { flag: '--query', key: 'query' },
                { flag: '--selected', key: 'selected' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.listGroupUsers({
                group: input.group,
                query: input.query,
                selected: input.selected,
                page: input.page,
                pageSize: input.pageSize,
            }),
        },
        'add-user': {
            options: [
                { flag: '--group', key: 'group', required: true },
                { flag: '--login', key: 'login', required: true },
            ],
            run: (service, input) => service.addUserToGroup({ group: input.group, login: input.login }),
        },
        'remove-user': {
            options: [
                { flag: '--group', key: 'group', required: true },
                { flag: '--login', key: 'login', required: true },
            ],
            run: (service, input) => service.removeUserFromGroup({ group: input.group, login: input.login }),
        },
    }, deps.groupService);
}
