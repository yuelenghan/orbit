function parseLinkHeader(headerValue, baseUrl) {
  if (!headerValue) {
    return {};
  }

  const entries = headerValue
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);

  const links = {};

  for (const entry of entries) {
    const match = entry.match(/^<([^>]+)>;\s*rel="([^"]+)"$/);
    if (!match) {
      continue;
    }

    const absolute = match[1];
    links[match[2]] = baseUrl && absolute.startsWith(baseUrl)
      ? absolute.slice(baseUrl.length)
      : absolute;
  }

  return links;
}

export async function getPaginatedValues(client, path) {
  const values = [];
  let nextPath = path;

  while (nextPath) {
    const response = await client.getWithMeta(nextPath);
    const pageValues = Array.isArray(response.data) ? response.data : [];
    values.push(...pageValues);

    const links = parseLinkHeader(response.headers.get('link'), client.baseUrl);
    nextPath = links.next;
  }

  return values;
}
