import test from 'node:test';
import assert from 'node:assert/strict';

if (typeof (globalThis as any).localStorage === 'undefined') {
  const store: Record<string, string> = {};
  (globalThis as any).localStorage = {
    getItem(k: string) {
      return store[k] ?? null;
    },
    setItem(k: string, v: string) {
      store[k] = String(v);
    },
    removeItem(k: string) {
      delete store[k];
    },
    clear() {
      for (const k of Object.keys(store)) delete store[k];
    }
  };
}

const { MonotonicClock } = await import('../src/lib/monotonicClock');
const { StorageManager } = await import('../src/lib/storage');
const { OfflineActivationManager } = await import('../src/lib/offlineActivation');

function withMockedNow<T>(nowMs: number, fn: () => T): T {
  const realDateNow = Date.now;
  Date.now = () => nowMs;
  try {
    return fn();
  } finally {
    Date.now = realDateNow;
  }
}

test('MonotonicClock follows the device clock directly with zero rollback lock or drift clamping', () => {
  localStorage.clear();
  MonotonicClock.resetForTesting();

  const t1 = new Date('2026-12-03T14:00:00').getTime();
  const s1 = MonotonicClock.sample(t1, 1000);
  assert.equal(s1.isRollbackSuspected, false);
  assert.equal(s1.isIntegrityWarning, false);
  assert.equal(s1.effectiveNowMs, t1);
  assert.equal(s1.rawNowMs, t1);

  const t2 = new Date('2026-12-02T09:00:00').getTime();
  const s2 = MonotonicClock.sample(t2, 2000);
  assert.equal(s2.isRollbackSuspected, false);
  assert.equal(s2.isWithinGraceWindow, false);
  assert.equal(s2.effectiveNowMs, t2);
  assert.equal(s2.rawNowMs, t2);
});

test('Stale 2027-02-02 security clock anchors in localStorage are automatically cleared and device clock 2026-12-03 is used', () => {
  localStorage.clear();
  MonotonicClock.resetForTesting();

  const stale2027Ms = new Date('2027-02-02T12:00:00').getTime();
  localStorage.setItem(
    'zexa_monotonic_clock_v1',
    JSON.stringify({
      highWaterMs: stale2027Ms,
      accumulatedElapsedMs: 0,
      lastWallMs: stale2027Ms,
      integrityCompromised: false,
      integrityTag: 'stale'
    })
  );
  localStorage.setItem('zexa_monotonic_clock_shadow_v1', String(stale2027Ms));
  localStorage.setItem('zexa_last_query_date', '2027-02-02');
  localStorage.setItem('zexa_offline_query_count', '2');

  const dec3 = new Date('2026-12-03T10:17:00').getTime();
  withMockedNow(dec3, () => {
    const status = MonotonicClock.getClockStatus();
    assert.equal(status.rawNowMs, dec3);
    assert.equal(status.effectiveNowMs, dec3);
    assert.equal(status.isRollbackSuspected, false);
    assert.equal(status.isIntegrityWarning, false);
    assert.equal(localStorage.getItem('zexa_monotonic_clock_v1'), null);
    assert.equal(localStorage.getItem('zexa_monotonic_clock_shadow_v1'), null);

    // Daily query quota heals from stale 2027-02-02 and resets cleanly for 2026-12-03
    assert.equal(StorageManager.getDailyQueriesUsed(), 0);
    assert.equal(StorageManager.checkCanQuery().allowed, true);
    assert.equal(localStorage.getItem('zexa_last_query_date'), '2026-12-03');

    // Today's 2026-12-03 activation codes activate cleanly with zero clock mismatch error
    for (const code of ['0320260301161996', '0116199603202603', '03030116199603032026']) {
      localStorage.removeItem('zexa_is_premium');
      localStorage.removeItem('zexa_term_end_date');
      const res = StorageManager.activateWithCode(code, 'Primary Education');
      assert.equal(res.success, true, `Expected ${code} to succeed on device date 2026-12-03`);
      assert.doesNotMatch(res.message, /Clock anchor mismatch/i);
      assert.equal(StorageManager.isPremium(), true);
    }
  });
});

test('Subscription expiry checks respect the current device clock cleanly', () => {
  localStorage.clear();
  MonotonicClock.resetForTesting();

  const startMs = new Date('2026-12-03T10:00:00').getTime();
  const termEndMs = startMs + 60_000;

  withMockedNow(startMs, () => {
    StorageManager.initNewSession('student@school.zw', 'Zimbabwe');
    StorageManager.setPremiumStatus(true, termEndMs, 'Primary Education');
    assert.equal(StorageManager.isPremium(), true);
  });

  withMockedNow(termEndMs + 5_000, () => {
    assert.equal(StorageManager.isPremium(), false, 'Subscription must expire once device clock passes termEnd');
  });
});
