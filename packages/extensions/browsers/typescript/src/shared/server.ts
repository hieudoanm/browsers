export const DEFAULT_SERVER_URL = 'http://127.0.0.1:8080';

export type RenderKind = 'scrape' | 'screenshot';

export const normalizeServerUrl = (input: string): string => {
  const value = input.trim();
  if (!value) return DEFAULT_SERVER_URL;
  const explicitScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(value);
  const candidate = explicitScheme ? value : `http://${value}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Server URL must be a valid HTTP(S) URL.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Server URL must use HTTP or HTTPS.');
  }

  return parsed.origin;
};

export const endpoint = (serverUrl: string, path: `/${string}`): string =>
  `${normalizeServerUrl(serverUrl)}${path}`;

export const isRenderablePageUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const artifactFileName = (
  targetUrl: string,
  kind: RenderKind
): string => {
  let slug: string;
  try {
    const parsed = new URL(targetUrl);
    slug = `${parsed.hostname}${parsed.pathname}`
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  } catch {
    slug = 'page';
  }
  const extension = kind === 'scrape' ? 'html' : 'png';
  return `${slug || 'page'}-${kind}.${extension}`;
};

export const bytesToBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
};

export const base64ToBytes = (base64: string): Uint8Array => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
};
