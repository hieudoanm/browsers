import type { RenderMetadata } from './messages';
import {
  artifactFileName,
  bytesToBase64,
  endpoint,
  type RenderKind,
} from './server';

export type RenderResult = {
  base64: string;
  fileName: string;
  metadata: RenderMetadata;
  mimeType: string;
};

const METADATA_HEADERS = [
  'x-browserverless-url',
  'x-browserverless-title',
  'x-browserverless-load-status',
  'x-browserverless-memory-kb',
  'x-browserverless-duration-ms',
] as const;

const metadataFromHeaders = (headers: Headers): RenderMetadata => {
  const metadata: RenderMetadata = {};
  for (const name of METADATA_HEADERS) {
    const value = headers.get(name);
    if (value) metadata[name] = value;
  }
  return metadata;
};

export const checkHealth = async (serverUrl: string): Promise<void> => {
  const response = await fetch(endpoint(serverUrl, '/api/v1/health'));
  if (!response.ok) {
    throw new Error(
      `Browserverless health check failed with HTTP ${response.status}.`
    );
  }
};

export const renderPage = async (
  kind: RenderKind,
  serverUrl: string,
  targetUrl: string
): Promise<RenderResult> => {
  const response = await fetch(endpoint(serverUrl, `/api/v1/${kind}`), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: targetUrl }),
  });

  if (!response.ok) {
    throw new Error(
      `Browserverless ${kind} failed with HTTP ${response.status}.`
    );
  }

  const bytes = new Uint8Array(await response.arrayBuffer());
  const fallbackMime = kind === 'scrape' ? 'text/html' : 'image/png';
  return {
    base64: bytesToBase64(bytes),
    fileName: artifactFileName(targetUrl, kind),
    metadata: metadataFromHeaders(response.headers),
    mimeType: response.headers.get('content-type') ?? fallbackMime,
  };
};
