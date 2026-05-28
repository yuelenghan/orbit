import { CliError } from './errors.js';
export function parseOption(argv, name) {
    const index = argv.indexOf(name);
    if (index === -1)
        return undefined;
    const value = argv[index + 1];
    return value?.startsWith('--') ? undefined : value;
}
export function assertNoUnsupportedOptions(argv, group, action, allowedOptions) {
    const allowedSet = new Set(allowedOptions);
    const unsupportedOptions = argv
        .slice(1)
        .filter((token) => token.startsWith('--') && !allowedSet.has(token));
    if (unsupportedOptions.length > 0) {
        const formatted = unsupportedOptions.join(', ');
        throw new CliError('VALIDATION_ERROR', `${group} ${action} received unsupported option(s): ${formatted}`);
    }
}
export function assertNoStrayArgs(argv, group, action, allowedOptions) {
    const allowedSet = new Set(allowedOptions);
    const strayArgs = [];
    for (let index = 1; index < argv.length; index += 1) {
        const token = argv[index];
        if (token.startsWith('--')) {
            if (allowedSet.has(token)) {
                const value = argv[index + 1];
                if (value && !value.startsWith('--')) {
                    index += 1;
                }
            }
            continue;
        }
        strayArgs.push(token);
    }
    if (strayArgs.length > 0) {
        throw new CliError('VALIDATION_ERROR', `${group} ${action} received stray argument(s): ${strayArgs.join(', ')}`);
    }
}
export function parseJsonOption(argv, optionName, group, action) {
    const rawValue = parseOption(argv, optionName);
    if (!rawValue) {
        return undefined;
    }
    try {
        return JSON.parse(rawValue);
    }
    catch {
        throw new CliError('VALIDATION_ERROR', `${group} ${action} requires ${optionName} to be valid JSON`);
    }
}
export function requireJsonOption(argv, optionName, group, action) {
    const rawValue = parseOption(argv, optionName);
    if (!rawValue) {
        throw new CliError('VALIDATION_ERROR', `${group} ${action} requires ${optionName}`);
    }
    try {
        return JSON.parse(rawValue);
    }
    catch {
        throw new CliError('VALIDATION_ERROR', `${group} ${action} requires ${optionName} to be valid JSON`);
    }
}
