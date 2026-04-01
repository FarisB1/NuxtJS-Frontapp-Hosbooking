import './sentry.client';

import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import './i18n';

// 👉 register the PWA service worker
import { registerSW } from 'virtual:pwa-register';

// Register immediately; when a new SW is available, activate it and hard-reload.
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    // tells the waiting SW to skipWaiting + calls location.reload()
    updateSW(true);
  },
  onOfflineReady() {
    // optional: show a toast "App ready to work offline"
  },
});

// Safety net: if the active controller changes for any reason, reload once.
if ('serviceWorker' in navigator) {
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  });
}

createRoot(document.getElementById('root')!).render(<App />);
