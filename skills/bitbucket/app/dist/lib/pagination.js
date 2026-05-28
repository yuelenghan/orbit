export async function getPaginatedValues(client, basePath) {
    const values = [];
    let path = basePath;
    while (true) {
        const response = await client.get(path);
        values.push(...(response.values ?? []));
        if (response.isLastPage !== false) {
            break;
        }
        if (response.nextPageStart === undefined) {
            break;
        }
        const separator = basePath.includes('?') ? '&' : '?';
        path = `${basePath}${separator}start=${encodeURIComponent(String(response.nextPageStart))}`;
    }
    return values;
}
