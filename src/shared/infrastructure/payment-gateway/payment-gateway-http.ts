interface JsonRequestOptions {
  method: 'GET' | 'POST';
  url: string;
  headers: Record<string, string>;
  body?: Record<string, unknown>;
}

export async function requestJson(
  options: JsonRequestOptions,
): Promise<Record<string, unknown>> {
  const response = await fetch(options.url, {
    method: options.method,
    headers: {
      ...options.headers,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const json = await parseJson(response);

  if (!response.ok) {
    throw new Error(
      `Payment gateway request failed with status ${response.status}: ${JSON.stringify(json)}`,
    );
  }

  return json;
}

async function parseJson(response: Response): Promise<Record<string, unknown>> {
  const body = await response.text();

  if (!body) {
    return {};
  }

  const parsed: unknown = JSON.parse(body);

  if (!isRecord(parsed)) {
    throw new Error('Payment gateway response must be a JSON object');
  }

  return parsed;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getString(
  value: Record<string, unknown>,
  key: string,
): string | undefined {
  const currentValue = value[key];

  return typeof currentValue === 'string' ? currentValue : undefined;
}

export function getNumber(
  value: Record<string, unknown>,
  key: string,
): number | undefined {
  const currentValue = value[key];

  return typeof currentValue === 'number' ? currentValue : undefined;
}

export function getHeader(
  headers: Record<string, string | string[] | undefined>,
  key: string,
): string | undefined {
  const entry = Object.entries(headers).find(
    ([headerKey]) => headerKey.toLowerCase() === key.toLowerCase(),
  );

  if (!entry) {
    return undefined;
  }

  const value = entry[1];

  return Array.isArray(value) ? value[0] : value;
}

export function basicAuth(username: string, password = ''): string {
  return `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
}
