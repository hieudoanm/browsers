import type { RenderKind } from './server';

export const HEALTH_ACTION = 'browserverless.health' as const;
export const RENDER_ACTION = 'browserverless.render' as const;

export type HealthRequest = {
  action: typeof HEALTH_ACTION;
  serverUrl: string;
};

export type RenderRequest = {
  action: typeof RENDER_ACTION;
  kind: RenderKind;
  serverUrl: string;
  targetUrl: string;
};

export type ExtensionRequest = HealthRequest | RenderRequest;

export type RenderMetadata = Record<string, string>;

export type HealthResponse = {
  ok: true;
  action: typeof HEALTH_ACTION;
};

export type RenderResponse = {
  ok: true;
  action: typeof RENDER_ACTION;
  base64: string;
  fileName: string;
  metadata: RenderMetadata;
  mimeType: string;
};

export type ErrorResponse = {
  ok: false;
  error: string;
};

export type ExtensionResponse = HealthResponse | RenderResponse | ErrorResponse;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const isExtensionRequest = (
  value: unknown
): value is ExtensionRequest => {
  if (!isRecord(value) || typeof value.serverUrl !== 'string') return false;
  if (value.action === HEALTH_ACTION) return true;
  return (
    value.action === RENDER_ACTION &&
    (value.kind === 'scrape' || value.kind === 'screenshot') &&
    typeof value.targetUrl === 'string'
  );
};
