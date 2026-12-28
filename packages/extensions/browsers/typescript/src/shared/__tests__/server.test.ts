import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SERVER_URL,
  artifactFileName,
  base64ToBytes,
  bytesToBase64,
  endpoint,
  isRenderablePageUrl,
  normalizeServerUrl,
} from '../server';

describe('normalizeServerUrl', () => {
  it('uses the local default for empty input', () => {
    expect(normalizeServerUrl('')).toBe(DEFAULT_SERVER_URL);
    expect(normalizeServerUrl('   ')).toBe(DEFAULT_SERVER_URL);
  });

  it('adds http and normalizes to an origin', () => {
    expect(normalizeServerUrl('localhost:8080/api')).toBe(
      'http://localhost:8080'
    );
    expect(normalizeServerUrl('https://example.com/render')).toBe(
      'https://example.com'
    );
  });

  it('rejects non-http URLs and invalid input', () => {
    expect(() => normalizeServerUrl('file:///tmp/server')).toThrow(
      'HTTP or HTTPS'
    );
    expect(() => normalizeServerUrl('http://')).toThrow('valid HTTP');
  });
});

describe('endpoint', () => {
  it('joins the normalized server origin and API path', () => {
    expect(endpoint('localhost:8080', '/api/v1/health')).toBe(
      'http://localhost:8080/api/v1/health'
    );
  });
});

describe('isRenderablePageUrl', () => {
  it('accepts only http and https URLs', () => {
    expect(isRenderablePageUrl('https://example.com')).toBe(true);
    expect(isRenderablePageUrl('http://example.com')).toBe(true);
    expect(isRenderablePageUrl('chrome://extensions')).toBe(false);
    expect(isRenderablePageUrl('not a url')).toBe(false);
  });
});

describe('artifactFileName', () => {
  it('creates safe artifact names for scrape and screenshot output', () => {
    expect(artifactFileName('https://example.com/docs/', 'scrape')).toBe(
      'example-com-docs-scrape.html'
    );
    expect(artifactFileName('https://example.com', 'screenshot')).toBe(
      'example-com-screenshot.png'
    );
  });
});

describe('base64 bytes', () => {
  it('round-trips binary data', () => {
    const bytes = new Uint8Array([0, 1, 2, 250, 255]);
    expect(Array.from(base64ToBytes(bytesToBase64(bytes)))).toEqual(
      Array.from(bytes)
    );
  });
});
