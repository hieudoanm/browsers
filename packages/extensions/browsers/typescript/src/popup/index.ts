import '../shared/extension.css';
import {
  HEALTH_ACTION,
  RENDER_ACTION,
  type ExtensionRequest,
  type ExtensionResponse,
} from '../shared/messages';
import { loadServerUrl, saveServerUrl } from '../shared/settings';
import {
  base64ToBytes,
  isRenderablePageUrl,
  normalizeServerUrl,
  type RenderKind,
} from '../shared/server';

const element = <T extends HTMLElement>(id: string): T => {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing popup element #${id}.`);
  return found as T;
};

const sendMessage = (request: ExtensionRequest): Promise<ExtensionResponse> =>
  new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(request, (response: ExtensionResponse) => {
      const error = chrome.runtime.lastError;
      if (error) reject(new Error(error.message));
      else resolve(response);
    });
  });

const activeTabUrl = (): Promise<string | undefined> =>
  new Promise((resolve, reject) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const error = chrome.runtime.lastError;
      if (error) reject(new Error(error.message));
      else resolve(tabs[0]?.url);
    });
  });

const downloadBase64 = (
  base64: string,
  mimeType: string,
  fileName: string
): void => {
  const blob = new Blob([base64ToBytes(base64) as BlobPart], {
    type: mimeType,
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const bootPopup = (): void => {
  const serverInput = element<HTMLInputElement>('server-url');
  const health = element<HTMLParagraphElement>('health');
  const pageUrl = element<HTMLElement>('page-url');
  const scrape = element<HTMLButtonElement>('scrape');
  const screenshot = element<HTMLButtonElement>('screenshot');
  const message = element<HTMLParagraphElement>('message');

  const setMessage = (value: string): void => {
    message.textContent = value;
  };

  const serverUrl = (): string => normalizeServerUrl(serverInput.value);

  const refreshHealth = async (): Promise<void> => {
    health.textContent = 'Checking local server…';
    try {
      const response = await sendMessage({
        action: HEALTH_ACTION,
        serverUrl: serverUrl(),
      });
      if (!response.ok) throw new Error(response.error);
      health.textContent = 'Server online';
    } catch (error) {
      health.textContent = 'Server offline';
      throw error;
    }
  };

  const refreshActiveTab = async (): Promise<void> => {
    try {
      const url = await activeTabUrl();
      pageUrl.textContent =
        url && isRenderablePageUrl(url) ? url : 'No HTTP(S) page is active';
    } catch {
      pageUrl.textContent = 'Active tab unavailable';
    }
  };

  const persistServerUrl = (): void => {
    try {
      const normalized = serverUrl();
      serverInput.value = normalized;
      void saveServerUrl(normalized).then(() => {
        setMessage('Server URL saved.');
        void refreshHealth().catch(() => undefined);
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  };

  const render = async (kind: RenderKind): Promise<void> => {
    const buttons = [scrape, screenshot];
    for (const button of buttons) button.disabled = true;
    setMessage(kind === 'scrape' ? 'Scraping…' : 'Capturing screenshot…');
    try {
      const targetUrl = await activeTabUrl();
      if (!targetUrl || !isRenderablePageUrl(targetUrl)) {
        throw new Error('The active tab is not an HTTP(S) page.');
      }
      const response = await sendMessage({
        action: RENDER_ACTION,
        kind,
        serverUrl: serverUrl(),
        targetUrl,
      });
      if (!response.ok) throw new Error(response.error);
      if (response.action !== RENDER_ACTION) {
        throw new Error('Unexpected response from the extension background.');
      }
      downloadBase64(response.base64, response.mimeType, response.fileName);
      const duration = response.metadata['x-browserverless-duration-ms'];
      setMessage(
        duration
          ? `Downloaded ${response.fileName} in ${duration} ms.`
          : `Downloaded ${response.fileName}.`
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally {
      for (const button of buttons) button.disabled = false;
    }
  };

  serverInput.addEventListener('change', persistServerUrl);
  scrape.addEventListener('click', () => void render('scrape'));
  screenshot.addEventListener('click', () => void render('screenshot'));

  void loadServerUrl().then((stored) => {
    serverInput.value = stored;
    void refreshHealth().catch((error: unknown) => {
      setMessage(error instanceof Error ? error.message : String(error));
    });
  });
  void refreshActiveTab();
};

bootPopup();
