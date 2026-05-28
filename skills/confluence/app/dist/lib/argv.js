export function parseOption(argv, name) {
    const index = argv.indexOf(name);
    if (index === -1)
        return undefined;
    const value = argv[index + 1];
    return value?.startsWith('--') ? undefined : value;
}
export function parseIntegerOption(value) {
    if (!value)
        return undefined;
    if (!/^\d+$/.test(value))
        return Number.NaN;
    return Number(value);
}
export function parseCsvOption(argv, name) {
    const value = parseOption(argv, name);
    return value ? value.split(',').map((item) => item.trim()).filter(Boolean) : [];
}
export function parseStructuredValue(raw) {
    try {
        return JSON.parse(raw);
    }
    catch {
        return raw;
    }
}
