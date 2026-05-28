import { assertNoStrayArgs, assertNoUnsupportedOptions, parseOption } from './cli-helpers.js';
import { CliError } from './errors.js';
function formatFlags(flags) {
    if (flags.length === 1)
        return flags[0];
    if (flags.length === 2)
        return `${flags[0]} and ${flags[1]}`;
    return `${flags.slice(0, -1).join(', ')}, and ${flags[flags.length - 1]}`;
}
function parseInteger(raw, flag, options) {
    const value = Number(raw);
    if (!Number.isInteger(value)) {
        throw new CliError('VALIDATION_ERROR', `${flag} must be an integer`);
    }
    if (options.minimum !== undefined && value < options.minimum) {
        throw new CliError('VALIDATION_ERROR', `${flag} must be greater than or equal to ${options.minimum}`);
    }
    if (options.maximum !== undefined && value > options.maximum) {
        throw new CliError('VALIDATION_ERROR', `${flag} must be less than or equal to ${options.maximum}`);
    }
    return value;
}
export function parseMappedOptions(argv, group, action, specs) {
    const allowedOptions = specs.flatMap((spec) => [spec.flag, ...(spec.aliases ?? [])]);
    assertNoUnsupportedOptions(argv, group, action, allowedOptions);
    assertNoStrayArgs(argv, group, action, allowedOptions);
    const result = {};
    const missingRequired = [];
    for (const spec of specs) {
        const raw = [spec.flag, ...(spec.aliases ?? [])]
            .map((flag) => parseOption(argv, flag))
            .find((value) => value !== undefined);
        if (raw === undefined) {
            result[spec.key] = spec.defaultValue;
            if (spec.required) {
                missingRequired.push(spec.flag);
            }
            continue;
        }
        if (spec.type === 'integer') {
            result[spec.key] = parseInteger(raw, spec.flag, spec);
            continue;
        }
        result[spec.key] = raw;
    }
    if (missingRequired.length > 0) {
        throw new CliError('VALIDATION_ERROR', `${group} ${action} requires ${formatFlags(missingRequired)}`);
    }
    return result;
}
export function assertAtLeastOne(values, keys, message) {
    if (!keys.some((key) => values[key] !== undefined)) {
        throw new CliError('VALIDATION_ERROR', message);
    }
}
export function assertMutuallyExclusive(values, keys, message) {
    const present = keys.filter((key) => values[key] !== undefined);
    if (present.length > 1) {
        throw new CliError('VALIDATION_ERROR', message);
    }
}
export async function runConfiguredCommand(argv, group, actions, service) {
    const [action] = argv;
    if (!action) {
        throw new CliError('VALIDATION_ERROR', `${group} command requires an action`);
    }
    const spec = actions[action];
    if (!spec) {
        throw new CliError('VALIDATION_ERROR', `unsupported ${group} action: ${action}`);
    }
    const input = spec.parse
        ? spec.parse(argv, group, action)
        : parseMappedOptions(argv, group, action, spec.options ?? []);
    spec.validate?.(input);
    return spec.run(service, input);
}
