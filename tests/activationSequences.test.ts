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

const { OfflineActivationManager } = await import('../src/lib/offlineActivation');
const { MonotonicClock } = await import('../src/lib/monotonicClock');
const { StorageManager } = await import('../src/lib/storage');

test('OfflineActivationManager accepts all 3 daily activation sequences for Nov 28, 2026 (Term 03)', () => {
  const nov28 = new Date('2026-11-28T12:00:00');

  // Sequence 1: current date | year | Term | DateOfBirth -> 2820260301161996
  assert.equal(OfflineActivationManager.validateCode('2820260301161996', nov28), true);
  assert.equal(OfflineActivationManager.validateCode('28|2026|03|01161996', nov28), true);
  assert.equal(OfflineActivationManager.validateCode('28-2026-03-01161996', nov28), true);

  // Sequence 2: DateOfBirth | Term | year | Current Date -> 0116199603202628 (and with trailing DOB)
  assert.equal(OfflineActivationManager.validateCode('0116199603202628', nov28), true);
  assert.equal(OfflineActivationManager.validateCode('01161996|03|2026|28', nov28), true);
  assert.equal(OfflineActivationManager.validateCode('011619960320262801161996', nov28), true);

  // Sequence 3: Date | Term | DateOfBirth | Term | Date | Year -> 28030116199603282026
  assert.equal(OfflineActivationManager.validateCode('28030116199603282026', nov28), true);
  assert.equal(OfflineActivationManager.validateCode('28|03|01161996|03|28|2026', nov28), true);

  // Rejects invalid random numbers or wrong dates
  assert.equal(OfflineActivationManager.validateCode('123456', nov28), false);
  assert.equal(OfflineActivationManager.validateCode('2720260301161996', nov28), false);
  assert.equal(OfflineActivationManager.validateCode('2820260101161996', nov28), false);
  assert.equal(OfflineActivationManager.validateCode('', nov28), false);
});

test('OfflineActivationManager adapts Term number dynamically across Term 01 and Term 02', () => {
  const feb14 = new Date('2026-02-14T12:00:00'); // First Term 2026 -> 01
  assert.equal(OfflineActivationManager.validateCode('1420260101161996', feb14), true);
  assert.equal(OfflineActivationManager.validateCode('0116199601202614', feb14), true);
  assert.equal(OfflineActivationManager.validateCode('14010116199601142026', feb14), true);

  const jun05 = new Date('2026-06-05T12:00:00'); // Second Term 2026 -> 02
  assert.equal(OfflineActivationManager.validateCode('0520260201161996', jun05), true);
  assert.equal(OfflineActivationManager.validateCode('0116199602202605', jun05), true);
  assert.equal(OfflineActivationManager.validateCode('05020116199602052026', jun05), true);
});

test('OfflineActivationManager normalizes Unicode dashes, invisible chars, whitespace, and quotes', () => {
  const dec02 = new Date('2026-12-02T12:00:00');

  // Formatted daily sequences with hyphens, Unicode dashes, zero-width space, backticks
  assert.equal(OfflineActivationManager.validateCode('02-2026-03-01161996', dec02), true);
  assert.equal(OfflineActivationManager.validateCode('02–2026–03–01161996', dec02), true);
  assert.equal(OfflineActivationManager.validateCode('`0220260301161996\u200B`', dec02), true);

  // Static / universal activation keys across copy-paste variations
  assert.equal(OfflineActivationManager.validateCode('ZEXA-PREMIUM', dec02), true);
  assert.equal(OfflineActivationManager.validateCode(' zexa — premium ', dec02), true);
  assert.equal(OfflineActivationManager.validateCode('ZEXA PREMIUM', dec02), true);
  assert.equal(OfflineActivationManager.validateCode('"ZEXA2026\uFEFF"', dec02), true);
  assert.equal(OfflineActivationManager.validateCode('ZEXA-2026', dec02), true);
  assert.equal(OfflineActivationManager.validateCode('ZIMSEC-2026', dec02), true);
  assert.equal(OfflineActivationManager.validateCode('zexa-offline', dec02), true);
  assert.equal(OfflineActivationManager.validateCode('ZEXA-STUDENT', dec02), true);
  assert.equal(OfflineActivationManager.validateCode('ZEXA-VIP', dec02), true);

  // Still rejects invalid static strings
  assert.equal(OfflineActivationManager.validateCode('INVALID-KEY', dec02), false);
  assert.equal(OfflineActivationManager.validateCode('   \u200B  ', dec02), false);
});

test('StorageManager.activateWithCode upgrades subscription and HBC Projects access cleanly', () => {
  localStorage.clear();
  MonotonicClock.resetForTesting();

  const realDateNow = Date.now;
  Date.now = () => new Date('2026-12-02T12:00:00').getTime();
  try {
    StorageManager.initNewSession('student@school.zw', 'Zimbabwe');
    assert.equal(StorageManager.isPremium(), false);
    assert.equal(StorageManager.canAccessHbcProjects(), false);

    const res = StorageManager.activateWithCode('ZEXA—PREMIUM', 'O-Level (Form 1 to 4)');
    assert.equal(res.success, true);
    assert.equal(StorageManager.isPremium(), true);
    assert.equal(StorageManager.getSubscriptionStatus(), 'PREMIUM');
    assert.equal(StorageManager.canAccessHbcProjects(), true);
  } finally {
    Date.now = realDateNow;
  }
});

test('Exact Dec 2 and Dec 3 2026 user sequences activate cleanly using device clock even if stale future storage existed', () => {
  localStorage.clear();
  MonotonicClock.resetForTesting();

  const dec02 = new Date('2026-12-02T12:00:00');
  const dec02Ms = dec02.getTime();
  const realDateNow = Date.now;
  Date.now = () => dec02Ms;
  try {
    // Seed stale future security clock keys (e.g. 2027-02-02)
    const future2027Ms = new Date('2027-02-02T12:00:00').getTime();
    localStorage.setItem('zexa_monotonic_clock_shadow_v1', String(future2027Ms));

    for (const code of ['0220260301161996', '0116199603202602', '02030116199603022026']) {
      localStorage.removeItem('zexa_is_premium');
      localStorage.removeItem('zexa_term_end_date');
      const res = StorageManager.activateWithCode(code, 'O-Level (Form 1 to 4)');
      assert.equal(res.success, true, `Expected ${code} to succeed on 2026-12-02`);
      assert.equal(StorageManager.isPremium(), true);
    }

    const diag = OfflineActivationManager.validateCodeWithDiagnostics('0220260301161996');
    assert.equal(diag.valid, true);
    assert.equal(diag.deviceDateStr, '2026-12-02');
    assert.equal(diag.effectiveDateStr, '2026-12-02');
    assert.equal(diag.isRollbackSuspected, false);
  } finally {
    Date.now = realDateNow;
  }
});

test('Holiday break accepts next-term (01 with 2026 or 2027), recent-term (03), holiday (00), unpadded day, and Harare UTC+2 date', () => {
  localStorage.clear();
  MonotonicClock.resetForTesting();

  const dec05Holiday = new Date('2026-12-05T07:10:00');
  // Next term 01 (2026 and 2027), recent term 03, holiday 00, unpadded day, Sequence 2 & 3
  assert.equal(OfflineActivationManager.validateCode('0520260101161996', dec05Holiday), true);
  assert.equal(OfflineActivationManager.validateCode('0520270101161996', dec05Holiday), true);
  assert.equal(OfflineActivationManager.validateCode('0520260301161996', dec05Holiday), true);
  assert.equal(OfflineActivationManager.validateCode('0520260001161996', dec05Holiday), true);
  assert.equal(OfflineActivationManager.validateCode('520260301161996', dec05Holiday), true);
  assert.equal(OfflineActivationManager.validateCode('0116199603202605', dec05Holiday), true);
  assert.equal(OfflineActivationManager.validateCode('05030116199603052026', dec05Holiday), true);
  assert.equal(OfflineActivationManager.validateCode('ZEXA2027', dec05Holiday), true);
  assert.equal(OfflineActivationManager.validateCode('ZEXA-PREMIUM-2026', dec05Holiday), true);

  // Runtime timezone mismatch: -08:00 (2026-12-04 21:10) vs Harare +02:00 (2026-12-05 07:10)
  const realDateNow = Date.now;
  Date.now = () => new Date('2026-12-04T21:10:00-08:00').getTime();
  try {
    StorageManager.initNewSession('zim@school.zw', 'Zimbabwe');
    // Both Dec 05 (Harare) and Dec 04 (local -08:00) activate seamlessly
    const resHarare = StorageManager.activateWithCode('0520260301161996', 'O-Level (Form 1 to 4)');
    assert.equal(resHarare.success, true);
    assert.equal(StorageManager.getSubscriptionStatus(), 'PREMIUM');

    localStorage.removeItem('zexa_is_premium');
    localStorage.removeItem('zexa_term_end_date');
    const resNextYear = StorageManager.activateWithCode('0520270101161996', 'O-Level (Form 1 to 4)');
    assert.equal(resNextYear.success, true);
    assert.equal(StorageManager.getSubscriptionStatus(), 'PREMIUM');
  } finally {
    Date.now = realDateNow;
  }
});

