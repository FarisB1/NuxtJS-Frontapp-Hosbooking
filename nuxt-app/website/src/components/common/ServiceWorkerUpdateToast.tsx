import { useEffect, useRef } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

declare global {
  interface Window {
    __sw_update_timer__?: number;
  }
}

export default function ServiceWorkerUpdateToast() {
  const {
    needRefresh: [needRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_, reg) {
      if (!reg) return;
      // ensure only one polling interval exists
      if (window.__sw_update_timer__ !== undefined) return;
      window.__sw_update_timer__ = window.setInterval(() => reg.update(), 60_000);
    },
  });

  const hasReloadedRef = useRef(false);

  useEffect(() => {
    if (offlineReady) setOfflineReady(false);
  }, [offlineReady, setOfflineReady]);

  // Auto-reload when a new version is available
  useEffect(() => {
    if (!needRefresh || hasReloadedRef.current) return;
    hasReloadedRef.current = true;

    const onControllerChange = () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      window.location.reload();
    };
    // listen first to avoid race
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    // tell the waiting SW to activate immediately
    updateServiceWorker(true);

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, [needRefresh, updateServiceWorker]);

  // Cleanup interval on unmount/HMR to avoid leaks/duplicates in dev
  useEffect(() => {
    return () => {
      if (window.__sw_update_timer__ !== undefined) {
        clearInterval(window.__sw_update_timer__);
        window.__sw_update_timer__ = undefined;
      }
    };
  }, []);

  return null;
}
