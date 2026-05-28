import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runNewCodeCommand(argv, deps) {
    return runConfiguredCommand(argv, 'new-code', {
        list: {
            options: [{ flag: '--project', key: 'project', required: true }],
            run: (service, input) => service.listNewCodePeriods({ project: input.project }),
        },
        show: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--branch', key: 'branch' },
            ],
            run: (service, input) => service.showNewCodePeriod({
                project: input.project,
                branch: input.branch,
            }),
        },
        set: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--branch', key: 'branch' },
                { flag: '--type', key: 'type', required: true },
                { flag: '--value', key: 'value' },
            ],
            run: (service, input) => service.setNewCodePeriod({
                project: input.project,
                branch: input.branch,
                type: input.type,
                value: input.value,
            }),
        },
        unset: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--branch', key: 'branch' },
            ],
            run: (service, input) => service.unsetNewCodePeriod({
                project: input.project,
                branch: input.branch,
            }),
        },
    }, deps.newCodeService);
}
