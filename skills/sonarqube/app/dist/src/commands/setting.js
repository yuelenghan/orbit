import { assertAtLeastOne, runConfiguredCommand } from '../lib/command-parser.js';
export async function runSettingCommand(argv, deps) {
    return runConfiguredCommand(argv, 'setting', {
        definitions: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--component', key: 'component' },
            ],
            run: (service, input) => service.listDefinitions({
                project: input.project,
                component: input.component,
            }),
        },
        values: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--component', key: 'component' },
                { flag: '--keys', key: 'keys' },
            ],
            run: (service, input) => service.listValues({
                project: input.project,
                component: input.component,
                keys: input.keys,
            }),
        },
        set: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--component', key: 'component' },
                { flag: '--key', key: 'key', required: true },
                { flag: '--value', key: 'value' },
                { flag: '--values', key: 'values' },
                { flag: '--field-values', key: 'fieldValues' },
            ],
            validate: (input) => {
                assertAtLeastOne(input, ['value', 'values', 'fieldValues'], 'setting set requires at least one of --value, --values, or --field-values');
            },
            run: (service, input) => service.setValue({
                project: input.project,
                component: input.component,
                key: input.key,
                value: input.value,
                values: input.values,
                fieldValues: input.fieldValues,
            }),
        },
        reset: {
            options: [
                { flag: '--project', key: 'project' },
                { flag: '--component', key: 'component' },
                { flag: '--keys', key: 'keys', required: true },
            ],
            run: (service, input) => service.resetValues({
                project: input.project,
                component: input.component,
                keys: input.keys,
            }),
        },
    }, deps.settingService);
}
