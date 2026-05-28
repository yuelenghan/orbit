import { runConfiguredCommand } from '../lib/command-parser.js';
export async function runProjectBranchCommand(argv, deps) {
    return runConfiguredCommand(argv, 'project-branch', {
        list: {
            options: [{ flag: '--project', key: 'project', required: true }],
            run: (service, input) => service.listBranches({ project: input.project }),
        },
        delete: {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--branch', key: 'branch', required: true },
            ],
            run: (service, input) => service.deleteBranch({ project: input.project, branch: input.branch }),
        },
        rename: {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--name', key: 'name', required: true },
            ],
            run: (service, input) => service.renameMainBranch({ project: input.project, name: input.name }),
        },
        'set-automatic-deletion-protection': {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--branch', key: 'branch', required: true },
                { flag: '--value', key: 'value', required: true },
            ],
            run: (service, input) => service.setAutomaticDeletionProtection({
                project: input.project,
                branch: input.branch,
                value: input.value,
            }),
        },
        'set-main': {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--branch', key: 'branch', required: true },
            ],
            run: (service, input) => service.setMainBranch({ project: input.project, branch: input.branch }),
        },
    }, deps.projectBranchService);
}
