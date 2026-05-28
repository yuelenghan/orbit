export function compactRecord(input) {
    return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
}
