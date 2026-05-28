import { CliError } from './errors.js';
export function parseOption(argv, name) {
    const index = argv.indexOf(name);
    if (index === -1)
        return undefined;
    const value = argv[index + 1];
    return value?.startsWith('--') ? undefined : value;
}
export function assertNoUnsupportedOptions(argv, group, action, allowedOptions) {
    const allowed = new Set(allowedOptions);
    const unsupported = argv.slice(1).filter((token) => token.startsWith('--') && !allowed.has(token));
    if (unsupported.length > 0) {
        throw new CliError('VALIDATION_ERROR', `${group} ${action} received unsupported option(s): ${unsupported.join(', ')}`);
    }
}
export function assertNoStrayArgs(argv, group, action, allowedOptions) {
    const allowed = new Set(allowedOptions);
    const stray = [];
    for (let index = 1; index < argv.length; index += 1) {
        const token = argv[index];
        if (token.startsWith('--')) {
            if (allowed.has(token)) {
                const value = argv[index + 1];
                if (value && !value.startsWith('--'))
                    index += 1;
            }
            continue;
        }
        stray.push(token);
    }
    if (stray.length > 0) {
        throw new CliError('VALIDATION_ERROR', `${group} ${action} received stray argument(s): ${stray.join(', ')}`);
    }
}
