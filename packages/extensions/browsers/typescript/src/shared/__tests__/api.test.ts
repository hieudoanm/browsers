import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkHealth, renderPage } from '../api';

const response = (
  body: string | Uint8Array,
  init: { ok?: boolean; status?: number; headers?: Record<string, string> } = {}
): Response =>
  new Response(body as BodyInit, {
    status: init.status ?? 200,
    headers: init.headers,
  });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('checkHealth', () => {
  it('requests the normalized health endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response('{"status":"ok"}'));
    vi.stubGlobal('fetch', fetchMock);

    await expect(checkHealth('localhost:8080')).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/health'
    );
  });

  it('throws for a non-ok health response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(response('no', { status: 503 }))
    );

    await expect(checkHealth('http://localhost:8080')).rejects.toThrow(
      'HTTP 503'
    );
  });
});

describe('renderPage', () => {
  it('posts the target URL and returns scrape metadata', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      response('<html></html>', {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'x-browserverless-duration-ms': '12',
          'x-browserverless-title': 'Example',
        },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await renderPage(
      'scrape',
      'localhost:8080',
      'https://example.com/docs'
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/scrape',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url: 'https://example.com/docs' }),
      }
    );
    expect(result.fileName).toBe('example-com-docs-scrape.html');
    expect(result.mimeType).toBe('text/html; charset=utf-8');
    expect(result.metadata).toEqual({
      'x-browserverless-duration-ms': '12',
      'x-browserverless-title': 'Example',
    });
    expect(atob(result.base64)).toBe('<html></html>');
  });

  it('uses the screenshot fallback MIME type when the header is absent', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(response(new Uint8Array([1, 2, 3])))
    );

    const result = await renderPage(
      'screenshot',
      'http://localhost:8080',
      'https://example.com'
    );

    expect(result.mimeType).toBe('image/png');
    expect(result.fileName).toBe('example-com-screenshot.png');
  });

  it('throws for a failed render response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(response('no', { status: 504 }))
    );

    await expect(
      renderPage('scrape', 'http://localhost:8080', 'https://example.com')
    ).rejects.toThrow('HTTP 504');
  });
});
