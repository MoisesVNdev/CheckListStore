import { useEffect, useState } from 'react';

/**
 * Integração com o navegador para o app instalável (PWA):
 * - registra o service worker e avisa quando há versão nova;
 * - guarda o pedido de instalação do Android/Chrome;
 * - detecta iPhone/iPad, que só instala pelo menu Compartilhar do Safari.
 */
const listeners = new Set();
const state = {
  waitingWorker: null,
  installEvent: null,
};

function emit() {
  listeners.forEach((fn) => fn({ ...state }));
}

/** Em desenvolvimento não pode sobrar service worker nem cache de uma versão antiga. */
async function clearStaleCaches() {
  let removed = false;
  const regs = await navigator.serviceWorker.getRegistrations();
  for (const reg of regs) removed = (await reg.unregister()) || removed;
  if ('caches' in window) {
    const keys = await caches.keys();
    for (const key of keys) removed = (await caches.delete(key)) || removed;
  }
  if (removed) window.location.reload();
}

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD) {
    clearStaleCaches().catch(() => {});
    return;
  }

  let refreshing = false;
  // Na primeira instalação não há versão antiga para trocar: não recarrega a página à toa.
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing || !hadController) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      const track = (worker) => {
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            state.waitingWorker = worker;
            emit();
          }
        });
      };
      if (reg.waiting && navigator.serviceWorker.controller) {
        state.waitingWorker = reg.waiting;
        emit();
      }
      reg.addEventListener('updatefound', () => track(reg.installing));
      // Procura atualização ao voltar para o app.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    } catch {
      /* sem service worker o app continua funcionando online */
    }
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.installEvent = e;
    emit();
  });

  window.addEventListener('appinstalled', () => {
    state.installEvent = null;
    emit();
  });
}

export function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
  );
}

export function isIos() {
  const ua = window.navigator.userAgent || '';
  return /iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
}

export function usePwa() {
  const [snap, setSnap] = useState({ ...state });

  useEffect(() => {
    listeners.add(setSnap);
    return () => listeners.delete(setSnap);
  }, []);

  return {
    updateReady: Boolean(snap.waitingWorker),
    applyUpdate: () => snap.waitingWorker?.postMessage('SKIP_WAITING'),
    canPromptInstall: Boolean(snap.installEvent),
    async promptInstall() {
      if (!state.installEvent) return false;
      state.installEvent.prompt();
      const choice = await state.installEvent.userChoice.catch(() => null);
      state.installEvent = null;
      emit();
      return choice?.outcome === 'accepted';
    },
    installed: isStandalone(),
    ios: isIos(),
  };
}
