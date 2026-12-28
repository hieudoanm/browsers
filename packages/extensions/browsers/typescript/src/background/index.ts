import { checkHealth, renderPage } from '../shared/api';
import {
  HEALTH_ACTION,
  RENDER_ACTION,
  isExtensionRequest,
  type ExtensionRequest,
  type ExtensionResponse,
} from '../shared/messages';

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export const handleMessage = async (
  request: ExtensionRequest
): Promise<ExtensionResponse> => {
  try {
    if (request.action === HEALTH_ACTION) {
      await checkHealth(request.serverUrl);
      return { ok: true, action: HEALTH_ACTION };
    }

    const result = await renderPage(
      request.kind,
      request.serverUrl,
      request.targetUrl
    );
    return { ok: true, action: RENDER_ACTION, ...result };
  } catch (error) {
    return { ok: false, error: errorMessage(error) };
  }
};

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!isExtensionRequest(message)) return false;
  void handleMessage(message).then(sendResponse);
  return true;
});
