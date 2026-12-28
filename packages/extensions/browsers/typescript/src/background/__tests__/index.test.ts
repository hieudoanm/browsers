import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HEALTH_ACTION, RENDER_ACTION } from '../../shared/messages';

type SendResponse = (response: unknown) => void;
type MessageListener = (
  message: unknown,
  sender: unknown,
  sendResponse: SendResponse
) => boolean;

const flush = async (): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const installChrome = () => {
  let listener: MessageListener | undefined;
  vi.stubGlobal('chrome', {
    runtime: {
      onMessage: {
        addListener: vi.fn((next: MessageListener) => {
          listener = next;
        }),
      },
    },
  });
  return (): MessageListener => {
    if (!listener) throw new Error('listener was not registered');
    return listener;
  };
};

const dispatch = async (
  listener: MessageListener,
  message: unknown
): Promise<{ result: boolean; response: unknown }> => {
  const sendResponse = vi.fn();
  const result = listener(message, {}, sendResponse);
  await flush();
  return { result, response: sendResponse.mock.calls[0]?.[0] };
};

const response = (
  body: string | Uint8Array,
  init: { status?: number; headers?: Record<string, string> } = {}
): Response =>
  new Response(body as BodyInit, {
    status: init.status ?? 200,
    headers: init.headers,
  });

describe('background message handler', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('ignores malformed extension messages', async () => {
    const getListener = installChrome();
    await import('../index');

    const outcome = await dispatch(getListener(), { action: 'other' });
    expect(outcome.result).toBe(false);
    expect(outcome.response).toBeUndefined();
  });

  it('handles health checks', async () => {
    const getListener = installChrome();
    const fetchMock = vi.fn().mockResolvedValue(response('{"status":"ok"}'));
    vi.stubGlobal('fetch', fetchMock);
    await import('../index');

    const outcome = await dispatch(getListener(), {
      action: HEALTH_ACTION,
      serverUrl: 'localhost:8080',
    });

    expect(outcome.result).toBe(true);
    expect(outcome.response).toEqual({ ok: true, action: HEALTH_ACTION });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/health'
    );
  });

  it('handles render requests and returns artifact payloads', async () => {
    const getListener = installChrome();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        response('html', {
          headers: {
            'content-type': 'text/html',
            'x-browserverless-duration-ms': '8',
          },
        })
      )
    );
    await import('../index');

    const outcome = await dispatch(getListener(), {
      action: RENDER_ACTION,
      kind: 'scrape',
      serverUrl: 'http://localhost:8080',
      targetUrl: 'https://example.com/docs',
    });

    expect(outcome.response).toMatchObject({
      ok: true,
      action: RENDER_ACTION,
      fileName: 'example-com-docs-scrape.html',
      mimeType: 'text/html',
      metadata: { 'x-browserverless-duration-ms': '8' },
    });
  });

  it('converts Error and non-Error failures into error responses', async () => {
    const getListener = installChrome();
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockRejectedValueOnce('broken');
    vi.stubGlobal('fetch', fetchMock);
    await import('../index');
    const listener = getListener();

    const first = await dispatch(listener, {
      action: HEALTH_ACTION,
      serverUrl: 'http://localhost:8080',
    });
    const second = await dispatch(listener, {
      action: HEALTH_ACTION,
      serverUrl: 'http://localhost:8080',
    });

    expect(first.response).toEqual({ ok: false, error: 'offline' });
    expect(second.response).toEqual({ ok: false, error: 'broken' });
  });
});
