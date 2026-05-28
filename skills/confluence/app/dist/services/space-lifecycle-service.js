function isEmptyJsonParseError(error) {
    return error instanceof SyntaxError;
}
function mapSpaceSummary(space) {
    return {
        id: space.id,
        key: space.key,
        name: space.name,
        type: space.type,
        status: space.status,
        homepageId: space.homepage?.id,
        url: space._links?.webui,
    };
}
function buildDescription(value, representation) {
    if (value === undefined) {
        return undefined;
    }
    const resolvedRepresentation = representation ?? 'plain';
    if (resolvedRepresentation === 'storage') {
        return {
            storage: {
                value,
                representation: 'storage',
            },
        };
    }
    if (resolvedRepresentation === 'view') {
        return {
            view: {
                value,
                representation: 'view',
            },
        };
    }
    return {
        plain: {
            value,
            representation: 'plain',
        },
    };
}
export function createSpaceLifecycleService(client) {
    return {
        async create(params) {
            const payload = {
                key: params.key,
                name: params.name,
                ...(params.type ? { type: params.type } : {}),
                ...(buildDescription(params.description, params.descriptionRepresentation)
                    ? { description: buildDescription(params.description, params.descriptionRepresentation) }
                    : {}),
            };
            const space = await client.post('/rest/api/space', payload);
            return mapSpaceSummary(space);
        },
        async update(params) {
            const payload = {
                key: params.key,
                name: params.name,
                ...(params.type ? { type: params.type } : {}),
                ...(buildDescription(params.description, params.descriptionRepresentation)
                    ? { description: buildDescription(params.description, params.descriptionRepresentation) }
                    : {}),
            };
            const space = await client.put(`/rest/api/space/${encodeURIComponent(params.key)}`, payload);
            return mapSpaceSummary(space);
        },
        async delete(params) {
            await client.delete(`/rest/api/space/${encodeURIComponent(params.key)}`);
            return {
                key: params.key,
                deleted: true,
            };
        },
        async archive(params) {
            try {
                await client.put(`/rest/api/space/${encodeURIComponent(params.key)}/archive`, {});
            }
            catch (error) {
                if (!isEmptyJsonParseError(error)) {
                    throw error;
                }
            }
            return {
                key: params.key,
                archived: true,
            };
        },
        async status(params) {
            const space = await client.get(`/rest/api/space/${encodeURIComponent(params.key)}`);
            const mapped = mapSpaceSummary(space);
            return {
                key: mapped.key ?? params.key,
                name: mapped.name,
                type: mapped.type,
                status: mapped.status,
            };
        },
    };
}
