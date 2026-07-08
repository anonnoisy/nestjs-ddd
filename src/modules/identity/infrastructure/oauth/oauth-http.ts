export async function requestForm(
  url: string,
  body: Record<string, string | undefined>,
): Promise<Record<string, unknown>> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(removeUndefined(body)),
  });

  return parseResponse(response);
}

export async function requestJson(
  url: string,
  headers: Record<string, string>,
): Promise<Record<string, unknown>> {
  const response = await fetch(url, {
    method: 'GET',
    headers,
  });

  return parseResponse(response);
}

export function getString(
  value: Record<string, unknown>,
  key: string,
): string | undefined {
  const currentValue = value[key];

  return typeof currentValue === 'string' ? currentValue : undefined;
}

export function getBoolean(
  value: Record<string, unknown>,
  key: string,
): boolean | undefined {
  const currentValue = value[key];

  return typeof currentValue === 'boolean' ? currentValue : undefined;
}

export function getNumber(
  value: Record<string, unknown>,
  key: string,
): number | undefined {
  const currentValue = value[key];

  return typeof currentValue === 'number' ? currentValue : undefined;
}

async function parseResponse(
  response: Response,
): Promise<Record<string, unknown>> {
  const body = await response.text();
  const parsed: unknown = body ? JSON.parse(body) : {};

  if (!response.ok) {
    throw new Error(
      `OAuth provider request failed with status ${response.status}: ${body}`,
    );
  }

  if (!isRecord(parsed)) {
    throw new Error('OAuth provider response must be a JSON object');
  }

  return parsed;
}

function removeUndefined(
  value: Record<string, string | undefined>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => {
      return entry[1] !== undefined;
    }),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
