export interface ClockStatus {
  rawNowMs: number;
  effectiveNowMs: number;
  highWaterMs: number;
  accumulatedElapsedMs: number;
  driftBackwardMs: number;
  isWithinGraceWindow: boolean;
  isRollbackSuspected: boolean;
  isIntegrityWarning: boolean;
  graceWindowMs: number;
}

interface PersistedClockState {
  highWaterMs: number;
  accumulatedElapsedMs: number;
  lastWallMs: number;
  integrityCompromised?: boolean;
  integrityTag: string;
}

const CLOCK_STORAGE_KEY = 'zexa_monotonic_clock_v1';
const CLOCK_SHADOW_KEY = 'zexa_monotonic_clock_shadow_v1';
const GRACE_WINDOW_MS = 24 * 60 * 60 * 1000;

function getSafeStorage(): Storage | null {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage;
    }
  } catch {
    // Storage unavailable
  }
  return null;
}

export class MonotonicClock {
  static readonly GRACE_WINDOW_MS = GRACE_WINDOW_MS;
  private static anchorsCleared = false;

  private static clearLegacyAnchors(): void {
    if (this.anchorsCleared) return;
    this.anchorsCleared = true;
    const storage = getSafeStorage();
    if (!storage) return;
    try {
      storage.removeItem(CLOCK_STORAGE_KEY);
      storage.removeItem(CLOCK_SHADOW_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  static formatLocalDateString(date: Date = this.getEffectiveDate()): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  static parseLocalDateEndMs(isoDate: string): number {
    const parts = (isoDate || '').split('-').map((n) => parseInt(n, 10));
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
      return 0;
    }
    const [y, m, d] = parts;
    return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
  }

  static sample(wallNowMs: number = Date.now(), _perfNowMsOverride?: number): ClockStatus {
    this.clearLegacyAnchors();
    const safeWallNow = Number.isFinite(wallNowMs) && wallNowMs > 0 ? wallNowMs : Date.now();

    return {
      rawNowMs: safeWallNow,
      effectiveNowMs: safeWallNow,
      highWaterMs: safeWallNow,
      accumulatedElapsedMs: 0,
      driftBackwardMs: 0,
      isWithinGraceWindow: false,
      isRollbackSuspected: false,
      isIntegrityWarning: false,
      graceWindowMs: GRACE_WINDOW_MS
    };
  }

  static getClockStatus(): ClockStatus {
    return this.sample();
  }

  static getEffectiveNowMs(): number {
    return this.sample().effectiveNowMs;
  }

  static getEffectiveDate(): Date {
    return new Date(this.getEffectiveNowMs());
  }

  static flush(): void {
    this.clearLegacyAnchors();
  }

  static startHeartbeat(onStatusOrBoundaryChange?: () => void): () => void {
    this.clearLegacyAnchors();
    if (typeof window === 'undefined') {
      return () => {};
    }

    let lastLocalDate = this.formatLocalDateString(new Date());

    const tick = () => {
      const nextLocalDate = this.formatLocalDateString(new Date());
      if (nextLocalDate !== lastLocalDate) {
        lastLocalDate = nextLocalDate;
        if (onStatusOrBoundaryChange) {
          onStatusOrBoundaryChange();
        }
      }
    };

    const intervalId = window.setInterval(tick, 30_000);
    const handleVisibility = () => {
      if (document.visibilityState !== 'hidden') {
        tick();
      }
    };

    window.addEventListener('focus', tick);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', tick);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }

  static resetForTesting(): void {
    this.anchorsCleared = false;
    this.clearLegacyAnchors();
    this.anchorsCleared = false;
  }
}
