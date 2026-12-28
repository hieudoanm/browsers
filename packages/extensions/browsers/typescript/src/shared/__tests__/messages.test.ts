import { describe, expect, it } from 'vitest';
import { HEALTH_ACTION, RENDER_ACTION, isExtensionRequest } from '../messages';

describe('isExtensionRequest', () => {
  it('accepts a health request', () => {
    expect(
      isExtensionRequest({
        action: HEALTH_ACTION,
        serverUrl: 'http://127.0.0.1:8080',
      })
    ).toBe(true);
  });

  it('accepts render requests', () => {
    expect(
      isExtensionRequest({
        action: RENDER_ACTION,
        kind: 'scrape',
        serverUrl: 'http://127.0.0.1:8080',
        targetUrl: 'https://example.com',
      })
    ).toBe(true);
    expect(
      isExtensionRequest({
        action: RENDER_ACTION,
        kind: 'screenshot',
        serverUrl: 'http://127.0.0.1:8080',
        targetUrl: 'https://example.com',
      })
    ).toBe(true);
  });

  it('rejects malformed messages', () => {
    expect(isExtensionRequest(null)).toBe(false);
    expect(isExtensionRequest({ action: HEALTH_ACTION })).toBe(false);
    expect(
      isExtensionRequest({
        action: RENDER_ACTION,
        kind: 'print',
        serverUrl: 'http://127.0.0.1:8080',
        targetUrl: 'https://example.com',
      })
    ).toBe(false);
  });
});
