import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HEALTH_ACTION, RENDER_ACTION } from '../../shared/messages';

type Behavior = {
  storedUrl?: string;
  tabUrl?: string;
  healthError?: boolean;
  tabsError?: boolean;
  saveError?: boolean;
  renderError?: string;
  wrongRenderAction?: boolean;
  duration?: string;
};

const flush = async (): Promise<void> => {
  for (let index = 0; index < 4; index += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
};

const renderPopupDom = (): void => {
  document.body.innerHTML = `
    <input id="server-url" />
    <p id="health"></p>
    <strong id="page-url"></strong>
    <button id="scrape"></button>
    <button id="screenshot"></button>
    <p id="message"></p>
  `;
};

const installChrome = (behavior: Behavior = {}) => {
  const data: Record<string, unknown> = {
    serverUrl: behavior.storedUrl ?? 'http://127.0.0.1:8080',
  };
  const sent: unknown[] = [];
  const runtime: {
    lastError?: { message: string };
    sendMessage?: unknown;
  } = {
    lastError: undefined,
  };
  const sendMessage = vi.fn(
    (message: { action?: string }, callback: (response: unknown) => void) => {
      sent.push(message);
      if (message.action === HEALTH_ACTION) {
        runtime.lastError = behavior.healthError
          ? { message: 'health unavailable' }
          : undefined;
        callback({ ok: true, action: HEALTH_ACTION });
      } else {
        runtime.lastError = undefined;
        if (behavior.renderError) {
          callback({ ok: false, error: behavior.renderError });
        } else if (behavior.wrongRenderAction) {
          callback({ ok: true, action: HEALTH_ACTION });
        } else {
          callback({
            ok: true,
            action: RENDER_ACTION,
            base64: btoa('artifact'),
            fileName: 'example-com-scrape.html',
            metadata: behavior.duration
              ? { 'x-browserverless-duration-ms': behavior.duration }
              : {},
            mimeType: 'text/html',
          });
        }
      }
      runtime.lastError = undefined;
    }
  );
  const query = vi.fn(
    (
      _query: chrome.tabs.QueryInfo,
      callback: (tabs: chrome.tabs.Tab[]) => void
    ) => {
      runtime.lastError = behavior.tabsError
        ? { message: 'tabs unavailable' }
        : undefined;
      callback([
        {
          url: behavior.tabUrl ?? 'https://example.com/docs',
        } as chrome.tabs.Tab,
      ]);
      runtime.lastError = undefined;
    }
  );
  const set = vi.fn((items: Record<string, unknown>, callback: () => void) => {
    Object.assign(data, items);
    runtime.lastError = behavior.saveError
      ? { message: 'save unavailable' }
      : undefined;
    callback();
    runtime.lastError = undefined;
  });
  runtime.sendMessage = sendMessage;
  vi.stubGlobal('chrome', {
    runtime,
    storage: {
      sync: {
        get: vi.fn(
          (
            defaults: Record<string, unknown>,
            callback: (result: Record<string, unknown>) => void
          ) => callback({ ...defaults, ...data })
        ),
        set,
      },
    },
    tabs: { query },
  });
  return { data, query, sendMessage, sent, set };
};

const installObjectUrl = () => {
  const createObjectURL = vi.fn(() => 'blob:artifact');
  const revokeObjectURL = vi.fn();
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: createObjectURL,
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    value: revokeObjectURL,
  });
  return { createObjectURL, revokeObjectURL };
};

const loadPopup = async (behavior: Behavior = {}) => {
  renderPopupDom();
  const chromeMock = installChrome(behavior);
  const objectUrl = installObjectUrl();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(
    () => undefined
  );
  await import('../index');
  await flush();
  return { ...chromeMock, ...objectUrl };
};

describe('popup page', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('loads settings, checks health, and displays the active page', async () => {
    const chromeMock = await loadPopup({
      storedUrl: 'http://localhost:9999',
      duration: '9',
    });

    expect(document.querySelector<HTMLInputElement>('#server-url')?.value).toBe(
      'http://localhost:9999'
    );
    expect(document.querySelector('#health')?.textContent).toBe(
      'Server online'
    );
    expect(document.querySelector('#page-url')?.textContent).toBe(
      'https://example.com/docs'
    );
    expect(chromeMock.sent[0]).toEqual({
      action: HEALTH_ACTION,
      serverUrl: 'http://localhost:9999',
    });
  });

  it('scrapes the active page and downloads the returned artifact', async () => {
    const chromeMock = await loadPopup({ duration: '9' });

    document.querySelector<HTMLButtonElement>('#scrape')?.click();
    await flush();

    expect(chromeMock.sent[1]).toEqual({
      action: RENDER_ACTION,
      kind: 'scrape',
      serverUrl: 'http://127.0.0.1:8080',
      targetUrl: 'https://example.com/docs',
    });
    expect(chromeMock.createObjectURL).toHaveBeenCalled();
    expect(document.querySelector('#message')?.textContent).toBe(
      'Downloaded example-com-scrape.html in 9 ms.'
    );
    expect(document.querySelector<HTMLButtonElement>('#scrape')?.disabled).toBe(
      false
    );
  });

  it('captures a screenshot and handles metadata without a duration', async () => {
    const chromeMock = await loadPopup();

    document.querySelector<HTMLButtonElement>('#screenshot')?.click();
    await flush();

    expect(chromeMock.sent[1]).toMatchObject({ kind: 'screenshot' });
    expect(document.querySelector('#message')?.textContent).toBe(
      'Downloaded example-com-scrape.html.'
    );
  });

  it('shows render errors returned by the background worker', async () => {
    await loadPopup({ renderError: 'render failed' });

    document.querySelector<HTMLButtonElement>('#scrape')?.click();
    await flush();

    expect(document.querySelector('#message')?.textContent).toBe(
      'render failed'
    );
  });

  it('rejects non-http active tabs', async () => {
    await loadPopup({ tabUrl: 'chrome://extensions' });

    expect(document.querySelector('#page-url')?.textContent).toBe(
      'No HTTP(S) page is active'
    );
    document.querySelector<HTMLButtonElement>('#scrape')?.click();
    await flush();
    expect(document.querySelector('#message')?.textContent).toBe(
      'The active tab is not an HTTP(S) page.'
    );
  });

  it('handles health and tab API failures during startup', async () => {
    await loadPopup({ healthError: true, tabsError: true });

    expect(document.querySelector('#health')?.textContent).toBe(
      'Server offline'
    );
    expect(document.querySelector('#page-url')?.textContent).toBe(
      'Active tab unavailable'
    );
    expect(document.querySelector('#message')?.textContent).toBe(
      'health unavailable'
    );
  });

  it('persists server URL changes and refreshes health', async () => {
    const chromeMock = await loadPopup();
    const input = document.querySelector<HTMLInputElement>('#server-url');

    if (input) input.value = 'localhost:9999/path';
    input?.dispatchEvent(new Event('change'));
    await flush();

    expect(input?.value).toBe('http://localhost:9999');
    expect(chromeMock.data.serverUrl).toBe('http://localhost:9999');
    expect(document.querySelector('#message')?.textContent).toBe(
      'Server URL saved.'
    );
    expect(chromeMock.sendMessage).toHaveBeenCalledTimes(2);
  });

  it('shows validation errors for invalid server URL changes', async () => {
    const chromeMock = await loadPopup();
    const input = document.querySelector<HTMLInputElement>('#server-url');

    if (input) input.value = 'file:///tmp/server';
    input?.dispatchEvent(new Event('change'));
    await flush();

    expect(chromeMock.set).not.toHaveBeenCalled();
    expect(document.querySelector('#message')?.textContent).toContain(
      'HTTP or HTTPS'
    );
  });

  it('rejects unexpected render response actions', async () => {
    await loadPopup({ wrongRenderAction: true });

    document.querySelector<HTMLButtonElement>('#scrape')?.click();
    await flush();

    expect(document.querySelector('#message')?.textContent).toBe(
      'Unexpected response from the extension background.'
    );
  });
});
