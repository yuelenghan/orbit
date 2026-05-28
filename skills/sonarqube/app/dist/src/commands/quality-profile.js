import { assertAtLeastOne, runConfiguredCommand } from '../lib/command-parser.js';
const BULK_RULE_FILTER_OPTIONS = [
    { flag: '--language', key: 'language' },
    { flag: '--profile', key: 'profile' },
    { flag: '--activation', key: 'activation' },
    { flag: '--active-impact-severities', key: 'activeImpactSeverities' },
    { flag: '--active-severities', key: 'activeSeverities' },
    { flag: '--asc', key: 'asc' },
    { flag: '--available-since', key: 'availableSince' },
    { flag: '--clean-code-attribute-categories', key: 'cleanCodeAttributeCategories' },
    { flag: '--cwe', key: 'cwe' },
    { flag: '--impact-severities', key: 'impactSeverities' },
    { flag: '--impact-software-qualities', key: 'impactSoftwareQualities' },
    { flag: '--inheritance', key: 'inheritance' },
    { flag: '--is-template', key: 'isTemplate' },
    { flag: '--languages', key: 'languages' },
    { flag: '--owasp-mobile-top10-2024', key: 'owaspMobileTop10_2024' },
    { flag: '--owasp-top10', key: 'owaspTop10' },
    { flag: '--owasp-top10-2021', key: 'owaspTop10_2021' },
    { flag: '--query', key: 'query' },
    { flag: '--repositories', key: 'repositories' },
    { flag: '--rule-key', key: 'ruleKey' },
    { flag: '--sort', key: 'sort' },
    { flag: '--sans-top25', key: 'sansTop25' },
    { flag: '--severities', key: 'severities' },
    { flag: '--sonarsource-security', key: 'sonarsourceSecurity' },
    { flag: '--statuses', key: 'statuses' },
    { flag: '--tags', key: 'tags' },
    { flag: '--template-key', key: 'templateKey' },
    { flag: '--types', key: 'types' },
];
export async function runQualityProfileCommand(argv, deps) {
    return runConfiguredCommand(argv, 'quality-profile', {
        search: {
            options: [
                { flag: '--defaults', key: 'defaults' },
                { flag: '--language', key: 'language' },
                { flag: '--project', key: 'project' },
                { flag: '--profile', key: 'profile' },
            ],
            run: (service, input) => service.searchProfiles({
                defaults: input.defaults,
                language: input.language,
                project: input.project,
                profile: input.profile,
            }),
        },
        create: {
            options: [
                { flag: '--language', key: 'language', required: true },
                { flag: '--name', key: 'name', required: true },
            ],
            run: (service, input) => service.createProfile({ language: input.language, name: input.name }),
        },
        copy: {
            options: [
                { flag: '--from', key: 'from', required: true },
                { flag: '--language', key: 'language' },
                { flag: '--to-name', key: 'toName', required: true },
            ],
            run: (service, input) => service.copyProfile({
                from: input.from,
                language: input.language,
                toName: input.toName,
            }),
        },
        rename: {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
                { flag: '--name', key: 'name', required: true },
            ],
            run: (service, input) => service.renameProfile({
                profile: input.profile,
                language: input.language,
                name: input.name,
            }),
        },
        delete: {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
            ],
            run: (service, input) => service.deleteProfile({ profile: input.profile, language: input.language }),
        },
        backup: {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
            ],
            run: (service, input) => service.backupProfile({ profile: input.profile, language: input.language }),
        },
        export: {
            options: [
                { flag: '--profile', key: 'profile' },
                { flag: '--language', key: 'language' },
            ],
            validate: (input) => {
                assertAtLeastOne(input, ['profile', 'language'], 'quality-profile export requires --profile or --language');
            },
            run: (service, input) => service.exportProfile({
                profile: input.profile,
                language: input.language ?? '',
            }),
        },
        restore: {
            options: [{ flag: '--file', key: 'file', required: true }],
            run: (service, input) => service.restoreProfile({ file: input.file }),
        },
        importers: {
            run: (service) => service.listImporters(),
        },
        exporters: {
            run: (service) => service.listExporters(),
        },
        inheritance: {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
            ],
            run: (service, input) => service.getInheritance({ profile: input.profile, language: input.language }),
        },
        changelog: {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 50, minimum: 1 },
                { flag: '--filter-mode', key: 'filterMode' },
                { flag: '--since', key: 'since' },
                { flag: '--to', key: 'to' },
            ],
            run: (service, input) => service.getChangelog({
                profile: input.profile,
                language: input.language,
                page: input.page,
                pageSize: input.pageSize,
                filterMode: input.filterMode,
                since: input.since,
                to: input.to,
            }),
        },
        projects: {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
                { flag: '--page', key: 'page', type: 'integer', defaultValue: 1, minimum: 1 },
                { flag: '--page-size', key: 'pageSize', type: 'integer', defaultValue: 100, minimum: 1 },
                { flag: '--query', key: 'query' },
                { flag: '--selected', key: 'selected' },
            ],
            run: (service, input) => service.listProfileProjects({
                profile: input.profile,
                language: input.language,
                page: input.page,
                pageSize: input.pageSize,
                query: input.query,
                selected: input.selected,
            }),
        },
        'add-project': {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
                { flag: '--project', key: 'project', required: true },
            ],
            run: (service, input) => service.addProjectToProfile({
                profile: input.profile,
                language: input.language,
                project: input.project,
            }),
        },
        'remove-project': {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
                { flag: '--project', key: 'project', required: true },
            ],
            run: (service, input) => service.removeProjectFromProfile({
                profile: input.profile,
                language: input.language,
                project: input.project,
            }),
        },
        'set-default': {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
            ],
            run: (service, input) => service.setDefaultProfile({ profile: input.profile, language: input.language }),
        },
        'change-parent': {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
                { flag: '--parent-profile', key: 'parentProfile' },
            ],
            run: (service, input) => service.changeParent({
                profile: input.profile,
                language: input.language,
                parentProfile: input.parentProfile,
            }),
        },
        'activate-rule': {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
                { flag: '--rule', key: 'rule', required: true },
                { flag: '--severity', key: 'severity' },
                { flag: '--impacts', key: 'impacts' },
                { flag: '--params', key: 'params' },
                { flag: '--prioritized', key: 'prioritized' },
                { flag: '--reset', key: 'reset' },
            ],
            run: (service, input) => service.activateRule({
                profile: input.profile,
                language: input.language,
                rule: input.rule,
                severity: input.severity,
                impacts: input.impacts,
                params: input.params,
                prioritized: input.prioritized,
                reset: input.reset,
            }),
        },
        'activate-rules': {
            options: [
                { flag: '--target-profile', key: 'targetProfile', required: true },
                { flag: '--target-severity', key: 'targetSeverity' },
                { flag: '--prioritized', key: 'prioritized' },
                ...BULK_RULE_FILTER_OPTIONS,
            ],
            run: (service, input) => service.activateRules(input),
        },
        'deactivate-rule': {
            options: [
                { flag: '--profile', key: 'profile', required: true },
                { flag: '--language', key: 'language' },
                { flag: '--rule', key: 'rule', required: true },
            ],
            run: (service, input) => service.deactivateRule({
                profile: input.profile,
                language: input.language,
                rule: input.rule,
            }),
        },
        'deactivate-rules': {
            options: [
                { flag: '--target-profile', key: 'targetProfile', required: true },
                ...BULK_RULE_FILTER_OPTIONS,
            ],
            run: (service, input) => service.deactivateRules(input),
        },
    }, deps.qualityProfileService);
}
