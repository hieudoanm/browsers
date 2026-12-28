import { DEFAULT_SERVER_URL } from './server';

export const SERVER_URL_KEY = 'serverUrl';

export const loadServerUrl = (): Promise<string> =>
  new Promise((resolve) => {
    chrome.storage.sync.get(
      { [SERVER_URL_KEY]: DEFAULT_SERVER_URL },
      (result) => {
        const value = result[SERVER_URL_KEY];
        resolve(typeof value === 'string' ? value : DEFAULT_SERVER_URL);
      }
    );
  });

export const saveServerUrl = (serverUrl: string): Promise<void> =>
  new Promise((resolve, reject) => {
    chrome.storage.sync.set({ [SERVER_URL_KEY]: serverUrl }, () => {
      const error = chrome.runtime.lastError;
      if (error) reject(new Error(error.message));
      else resolve();
    });
  });
