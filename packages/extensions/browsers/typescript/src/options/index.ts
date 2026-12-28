import '../shared/extension.css';
import { loadServerUrl, saveServerUrl } from '../shared/settings';
import { normalizeServerUrl } from '../shared/server';

const element = <T extends HTMLElement>(id: string): T => {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing options element #${id}.`);
  return found as T;
};

export const bootOptions = (): void => {
  const serverInput = element<HTMLInputElement>('server-url');
  const save = element<HTMLButtonElement>('save');
  const message = element<HTMLParagraphElement>('message');

  const setMessage = (value: string): void => {
    message.textContent = value;
  };

  save.addEventListener('click', () => {
    try {
      const normalized = normalizeServerUrl(serverInput.value);
      serverInput.value = normalized;
      void saveServerUrl(normalized)
        .then(() => setMessage('Server URL saved.'))
        .catch((error: unknown) => {
          setMessage(error instanceof Error ? error.message : String(error));
        });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  });

  void loadServerUrl().then((serverUrl) => {
    serverInput.value = serverUrl;
  });
};

bootOptions();
