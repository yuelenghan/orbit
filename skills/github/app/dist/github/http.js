import { CliError } from '../lib/errors.js';

function getFailureReason(status) {
  if (status === 401 || status === 403) {
    return 'permission denied';
  }

  if (status === 404) {
    return 'resource not found';
  }

  if (status === 409) {
    return 'request conflict';
  }

  return 'request failed';
}

async function getErrorDetails(response) {
  try {
    const body = await response.json();

    if (typeof body?.message === 'string' && body.message.trim().length > 0) {
      return body.message;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

export async function request(options) {
  const headers = {
    Authorization: `Bearer ${options.token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(options.headers ?? {}),
  };

  const requestBody = options.body === undefined ? undefined : JSON.stringify(options.body);

  if (requestBody) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${options.baseUrl}${options.path}`, {
    method: options.method,
    headers,
    body: requestBody,
  });

  if (!response.ok) {
    const reason = getFailureReason(response.status);
    const details = await getErrorDetails(response);
    const message = details
      ? `${reason} (status ${response.status}): ${details}`
      : `${reason} (status ${response.status})`;
    throw new CliError('REQUEST_FAILED', message);
  }

  return response;
}

export async function requestJson(options) {
  const response = await request(options);

  if (response.status === 204) {
    return undefined;
  }

  return await response.json();
}

export async function requestText(options) {
  const response = await request(options);
  return await response.text();
}
