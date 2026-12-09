import { useEffect, useRef } from 'react';

const CHANNEL_NAME = 'shoplyn_store_sync';
const STORAGE_KEY = 'shoplyn_last_sync';
const WINDOW_EVENT = 'shoplyn:store-sync';

/**
 * Broadcasts a catalog/order update across the current tab and any other open Shoplyn tabs.
 */
export function notifyStoreSync(source = 'admin') {
  const payload = { source, ts: Date.now() };
  try {
    window.dispatchEvent(new CustomEvent(WINDOW_EVENT, { detail: payload }));
  } catch {
    // ignore
  }
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage(payload);
      ch.close();
    }
  } catch {
    // ignore
  }
  try {
    localStorage.setItem(STORAGE_KEY, String(payload.ts));
  } catch {
    // ignore
  }
}

/**
 * Runs `onSync` whenever another tab (or Admin action) updates store data,
 * or when the user returns focus to this tab.
 */
export function useStoreSync(onSync) {
  const handlerRef = useRef(onSync);
  handlerRef.current = onSync;

  useEffect(() => {
    let lastFocusTrigger = 0;

    const trigger = () => {
      handlerRef.current?.();
    };

    const onWindowFocus = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastFocusTrigger < 1200) return;
      lastFocusTrigger = now;
      trigger();
    };

    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) trigger();
    };

    let ch = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        ch = new BroadcastChannel(CHANNEL_NAME);
        ch.onmessage = trigger;
      }
    } catch {
      ch = null;
    }

    window.addEventListener(WINDOW_EVENT, trigger);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onWindowFocus);
    document.addEventListener('visibilitychange', onWindowFocus);

    return () => {
      window.removeEventListener(WINDOW_EVENT, trigger);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onWindowFocus);
      document.removeEventListener('visibilitychange', onWindowFocus);
      try {
        ch?.close();
      } catch {
        // ignore
      }
    };
  }, []);
}
