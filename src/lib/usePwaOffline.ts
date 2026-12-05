import { useEffect, useState } from 'react';

export const ACTIVE_OFFLINE_CACHE_NAME = 'zexa-ai-v5.3.0';
const OFFLINE_CACHE_META_KEY = 'zexa_offline_pack_ready_v1';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface OfflineCacheSummary {
  cachedCount: number;
  totalCount: number;
  updatedAt: number;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install
  };
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}

export function readStoredOfflineCacheSummary(): OfflineCacheSummary | null {
  try {
    const raw = localStorage.getItem(OFFLINE_CACHE_META_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OfflineCacheSummary;
    if (
      typeof parsed?.cachedCount === 'number' &&
      typeof parsed?.totalCount === 'number' &&
      parsed.totalCount > 0
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export async function prepareFullOfflineCache(
  onProgress?: (completed: number, total: number) => void
): Promise<OfflineCacheSummary> {
  const urls = new Set<string>([
    '/',
    '/index.html',
    '/manifest.json',
    '/assets/knowledge_manifest.json',
    '/assets/exam_manifest.json',
    '/assets/wasm/wllama.wasm'
  ]);

  try {
    const kmRes = await fetch('/assets/knowledge_manifest.json');
    if (kmRes.ok) {
      const entries = (await kmRes.json()) as Array<{ file?: string }>;
      if (Array.isArray(entries)) {
        for (const item of entries) {
          if (item?.file) {
            urls.add(`/assets/${encodeURIComponent(item.file)}`);
          }
        }
      }
    }
  } catch {
    // Ignore manifest fetch failure when offline
  }

  try {
    const emRes = await fetch('/assets/exam_manifest.json');
    if (emRes.ok) {
      const entries = (await emRes.json()) as Array<{ file?: string; path?: string }>;
      if (Array.isArray(entries)) {
        for (const item of entries) {
          const target = item?.file || item?.path;
          if (target) {
            const clean = target.replace(/^\/+assets\//, '').replace(/^\/+/, '');
            urls.add(`/assets/${encodeURIComponent(clean)}`);
          }
        }
      }
    }
  } catch {
    // Ignore exam manifest fetch failure when offline
  }

  const assetList = Array.from(urls);
  const totalCount = assetList.length;
  let cachedCount = 0;
  let completed = 0;

  const cache =
    typeof caches !== 'undefined' ? await caches.open(ACTIVE_OFFLINE_CACHE_NAME) : null;

  const batchSize = 4;
  for (let i = 0; i < assetList.length; i += batchSize) {
    const chunk = assetList.slice(i, i + batchSize);
    await Promise.all(
      chunk.map(async (url) => {
        try {
          const alreadyCached = cache ? await cache.match(url) : null;
          if (alreadyCached) {
            cachedCount++;
          } else {
            const resp = await fetch(url);
            if (resp.ok) {
              if (cache) {
                await cache.put(url, resp.clone());
              }
              cachedCount++;
            }
          }
        } catch {
          // Skip transient asset fetch errors
        } finally {
          completed++;
          onProgress?.(completed, totalCount);
        }
      })
    );
  }

  const summary: OfflineCacheSummary = {
    cachedCount,
    totalCount,
    updatedAt: Date.now()
  };

  try {
    localStorage.setItem(OFFLINE_CACHE_META_KEY, JSON.stringify(summary));
  } catch {
    // Ignore quota errors
  }

  return summary;
}
