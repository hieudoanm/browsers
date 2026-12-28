import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SERVER_URL } from '../server';
import { SERVER_URL_KEY, loadServerUrl, saveServerUrl } from '../settings';

type StorageResult = Record<string, unknown>;

const installChrome = (stored: unknown, failing = false) => {
  const data: StorageResult = { [SERVER_URL_KEY]: stored };
  const runtime: { lastError?: { message: string } } = {
    lastError: undefined,
  };
  const set = vi.fn((items: StorageResult, callback: () => void) => {
    Object.assign(data, items);
    runtime.lastError = failing
      ? { message: 'storage unavailable' }
      : undefined;
    callback();
  });
  vi.stubGlobal('chrome', {
    runtime,
    storage: {
      sync: {
        get: vi.fn(
          (
            defaults: StorageResult,
            callback: (result: StorageResult) => void
          ) => {
            callback({ ...defaults, ...data });
          }
        ),
        set,
      },
    },
  });
  return { data, runtime, set };
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('loadServerUrl', () => {
  it('loads a stored server URL', async () => {
    installChrome('http://localhost:9999');
    await expect(loadServerUrl()).resolves.toBe('http://localhost:9999');
  });

  it('uses the default when the stored value is absent or not a string', async () => {
    installChrome(undefined);
    await expect(loadServerUrl()).resolves.toBe(DEFAULT_SERVER_URL);
    installChrome(42);
    await expect(loadServerUrl()).resolves.toBe(DEFAULT_SERVER_URL);
  });
});

describe('saveServerUrl', () => {
  it('saves the server URL', async () => {
    const chromeMock = installChrome(undefined);
    await expect(
      saveServerUrl('http://localhost:8080')
    ).resolves.toBeUndefined();
    expect(chromeMock.data[SERVER_URL_KEY]).toBe('http://localhost:8080');
  });

  it('rejects when chrome storage reports an error', async () => {
    installChrome(undefined, true);
    await expect(saveServerUrl('http://localhost:8080')).rejects.toThrow(
      'storage unavailable'
    );
  });
});
