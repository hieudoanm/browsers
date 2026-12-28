import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const flush = async (): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const installChrome = (stored = 'http://localhost:8080', failing = false) => {
  const data: Record<string, unknown> = { serverUrl: stored };
  const runtime: { lastError?: { message: string } } = {
    lastError: undefined,
  };
  const set = vi.fn((items: Record<string, unknown>, callback: () => void) => {
    Object.assign(data, items);
    runtime.lastError = failing
      ? { message: 'storage unavailable' }
      : undefined;
    callback();
    runtime.lastError = undefined;
  });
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
  });
  return { data, set };
};

const renderOptionsDom = (): void => {
  document.body.innerHTML = `
    <input id="server-url" />
    <button id="save"></button>
    <p id="message"></p>
  `;
};

describe('options page', () => {
  beforeEach(() => {
    vi.resetModules();
    renderOptionsDom();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('loads the persisted server URL', async () => {
    installChrome('http://localhost:9999');
    await import('../index');
    await flush();

    expect(document.querySelector<HTMLInputElement>('#server-url')?.value).toBe(
      'http://localhost:9999'
    );
  });

  it('validates, normalizes, and saves the server URL', async () => {
    const chromeMock = installChrome();
    await import('../index');
    await flush();
    const input = document.querySelector<HTMLInputElement>('#server-url');

    if (input) input.value = 'localhost:9999/path';
    document.querySelector<HTMLButtonElement>('#save')?.click();
    await flush();

    expect(input?.value).toBe('http://localhost:9999');
    expect(chromeMock.data.serverUrl).toBe('http://localhost:9999');
    expect(document.querySelector('#message')?.textContent).toBe(
      'Server URL saved.'
    );
  });

  it('shows validation errors without saving', async () => {
    const chromeMock = installChrome();
    await import('../index');
    await flush();
    const input = document.querySelector<HTMLInputElement>('#server-url');

    if (input) input.value = 'file:///tmp/server';
    document.querySelector<HTMLButtonElement>('#save')?.click();
    await flush();

    expect(chromeMock.set).not.toHaveBeenCalled();
    expect(document.querySelector('#message')?.textContent).toContain(
      'HTTP or HTTPS'
    );
  });

  it('shows storage errors', async () => {
    installChrome('http://localhost:8080', true);
    await import('../index');
    await flush();
    const input = document.querySelector<HTMLInputElement>('#server-url');

    if (input) input.value = 'localhost:8080';
    document.querySelector<HTMLButtonElement>('#save')?.click();
    await flush();

    expect(document.querySelector('#message')?.textContent).toBe(
      'storage unavailable'
    );
  });
});
