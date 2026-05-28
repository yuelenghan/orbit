import { assertAtLeastOne, assertMutuallyExclusive, runConfiguredCommand } from '../lib/command-parser.js';
export async function runProjectCommand(argv, deps) {
    return runConfiguredCommand(argv, 'project', {
        search: {
            options: [
                { flag: '--query', key: 'query' },
                { flag: '--qualifier', key: 'qualifier' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.searchProjects({
                query: input.query,
                qualifier: input.qualifier,
                page: input.page,
                pageSize: input.pageSize,
            }),
        },
        get: {
            options: [
                { flag: '--project', key: 'project', aliases: ['--key'], required: true },
            ],
            run: (service, input) => service.getProject({
                project: input.project,
            }),
        },
        'admin-search': {
            options: [
                { flag: '--query', key: 'query' },
                { flag: '--analyzed-before', key: 'analyzedBefore' },
                { flag: '--on-provisioned-only', key: 'onProvisionedOnly' },
                { flag: '--project-keys', key: 'projectKeys' },
                { flag: '--projects', key: 'projects' },
                { flag: '--qualifier', key: 'qualifier' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
            ],
            run: (service, input) => service.adminSearchProjects({
                query: input.query,
                analyzedBefore: input.analyzedBefore,
                onProvisionedOnly: input.onProvisionedOnly,
                projectKeys: input.projectKeys,
                projects: input.projects,
                qualifier: input.qualifier,
                page: input.page,
                pageSize: input.pageSize,
            }),
        },
        create: {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--name', key: 'name', required: true },
                { flag: '--main-branch', key: 'mainBranch' },
                { flag: '--visibility', key: 'visibility' },
                { flag: '--new-code-type', key: 'newCodeType' },
                { flag: '--new-code-value', key: 'newCodeValue' },
            ],
            run: (service, input) => service.createProject({
                project: input.project,
                name: input.name,
                mainBranch: input.mainBranch,
                visibility: input.visibility,
                newCodeType: input.newCodeType,
                newCodeValue: input.newCodeValue,
            }),
        },
        delete: {
            options: [
                { flag: '--project', key: 'project', required: true },
            ],
            run: (service, input) => service.deleteProject({
                project: input.project,
            }),
        },
        'bulk-delete': {
            options: [
                { flag: '--analyzed-before', key: 'analyzedBefore' },
                { flag: '--on-provisioned-only', key: 'onProvisionedOnly' },
                { flag: '--projects', key: 'projects' },
                { flag: '--query', key: 'query' },
                { flag: '--qualifier', key: 'qualifier' },
            ],
            validate: (input) => {
                assertAtLeastOne(input, ['analyzedBefore', 'projects', 'query'], 'project bulk-delete requires at least one of --analyzed-before, --projects, or --query');
            },
            run: (service, input) => service.bulkDeleteProjects({
                analyzedBefore: input.analyzedBefore,
                onProvisionedOnly: input.onProvisionedOnly,
                projects: input.projects,
                query: input.query,
                qualifier: input.qualifier,
            }),
        },
        'update-key': {
            options: [
                { flag: '--from', key: 'from', required: true },
                { flag: '--to', key: 'to', required: true },
            ],
            run: (service, input) => service.updateProjectKey({
                from: input.from,
                to: input.to,
            }),
        },
        'update-visibility': {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--visibility', key: 'visibility', required: true },
            ],
            run: (service, input) => service.updateProjectVisibility({
                project: input.project,
                visibility: input.visibility,
            }),
        },
        'export-findings': {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--branch', key: 'branch' },
                { flag: '--pull-request', key: 'pullRequest' },
            ],
            validate: (input) => {
                assertMutuallyExclusive(input, ['branch', 'pullRequest'], 'project export-findings accepts either --branch or --pull-request, not both');
            },
            run: (service, input) => service.exportFindings({
                project: input.project,
                branch: input.branch,
                pullRequest: input.pullRequest,
            }),
        },
        'license-usage': {
            run: (service) => service.getProjectLicenseUsage(),
        },
        'ai-code-status': {
            options: [
                { flag: '--project', key: 'project', required: true },
            ],
            run: (service, input) => service.getAiCodeStatus({
                project: input.project,
            }),
        },
        'set-ai-code-status': {
            options: [
                { flag: '--project', key: 'project', required: true },
                { flag: '--contains-ai-code', key: 'containsAiCode', required: true },
            ],
            run: (service, input) => service.setAiCodeStatus({
                project: input.project,
                containsAiCode: input.containsAiCode,
            }),
        },
    }, deps.projectService);
}
