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
const { AIEngine } = await import('../src/lib/aiEngine');
const { ZexaNeuralEngine } = await import('../src/lib/zexaNeuralEngine');

function withMockedNow<T>(nowMs: number, fn: () => T): T {
  const realDateNow = Date.now;
  Date.now = () => nowMs;
  try {
    return fn();
  } finally {
    Date.now = realDateNow;
  }
}

const { TermCalendarManager } = await import('../src/lib/termCalendar');

test('Everyone gets Free Holiday Access (including HBC Projects) during breaks, resets to Basic Access on term open, and holiday payers get immediate Unlimited Access through next term', () => {
  localStorage.clear();
  MonotonicClock.resetForTesting();

  // 1. Fresh unpaid user during Holiday (Dec 10, 2026) -> gets full HOLIDAY_FREE access including HBC Projects!
  const dec10HolidayMs = new Date('2026-12-10T12:00:00').getTime();
  withMockedNow(dec10HolidayMs, () => {
    StorageManager.initNewSession('fresh_student@zim.co.zw', 'Zimbabwe');
    assert.equal(StorageManager.hasPaidBefore(), false);
    assert.equal(StorageManager.getSubscriptionStatus(), 'HOLIDAY_FREE', 'Everyone gets HOLIDAY_FREE during holiday');
    assert.equal(StorageManager.checkCanQuery().allowed, true, 'ZEXA AI unlimited during Free Holiday Access');
    assert.equal(StorageManager.canAccessHbcProjects(), true, 'HBC Projects unlocked for everyone during Free Holiday Access');
  });

  //    When Term 1 opens (Jan 11, 2027), unpaid user switches automatically to Basic Access ('FREE')
  const jan11OpenMs = new Date('2027-01-11T08:00:00').getTime();
  withMockedNow(jan11OpenMs, () => {
    assert.equal(StorageManager.getSubscriptionStatus(), 'FREE', 'Open date switches unpaid user to Basic Access (FREE)');
    assert.equal(StorageManager.canAccessHbcProjects(), false, 'HBC Projects requires Unlimited Access once school opens');
    assert.equal(StorageManager.getDailyQueriesUsed(), 0);
    assert.equal(StorageManager.getDailyLimit(), 2);
  });

  // 2. Previous-term subscriber (subscribed in Term 3 2026 ending 2026-12-03)
  //    a) During Term 3 (Dec 3, 2026): PREMIUM (Unlimited Access)
  localStorage.clear();
  MonotonicClock.resetForTesting();
  const dec03Term3Ms = new Date('2026-12-03T10:00:00').getTime();
  withMockedNow(dec03Term3Ms, () => {
    StorageManager.initNewSession('returning@zim.co.zw', 'Zimbabwe');
    const act = StorageManager.activateWithCode('0320260301161996', 'O-Level (Form 1 to 4)');
    assert.equal(act.success, true);
    assert.equal(StorageManager.getSubscriptionStatus(), 'PREMIUM');
    assert.equal(StorageManager.canAccessHbcProjects(), true);
  });

  //    b) Holiday starts (Dec 10, 2026) -> prior-term subscriber changes from PREMIUM to HOLIDAY_FREE (full app + HBC open)
  withMockedNow(dec10HolidayMs, () => {
    assert.equal(StorageManager.isPremium(), false);
    assert.equal(StorageManager.getSubscriptionStatus(), 'HOLIDAY_FREE', 'Changes from Unlimited Access to Free Holiday Access');
    assert.equal(StorageManager.checkCanQuery().allowed, true);
    assert.equal(StorageManager.canAccessHbcProjects(), true, 'Full app including HBC Projects open on Free Holiday Access');
  });

  //    c) Term 1 Open Date arrives (Jan 11, 2027) -> unrenewed user automatically resets to Basic Access ('FREE')
  withMockedNow(jan11OpenMs, () => {
    assert.equal(StorageManager.getSubscriptionStatus(), 'FREE', 'Open date resets unrenewed user back to Basic Access');
    assert.equal(StorageManager.isPremium(), false);
    assert.equal(StorageManager.hasPaidBefore(), false);
    assert.equal(StorageManager.canAccessHbcProjects(), false);
    assert.equal(StorageManager.getDailyQueriesUsed(), 0);
  });

  //    d) When April Holiday (Apr 20, 2027) starts -> everyone again gets Free Holiday Access
  const apr20HolidayMs = new Date('2027-04-20T12:00:00').getTime();
  withMockedNow(apr20HolidayMs, () => {
    assert.equal(StorageManager.getSubscriptionStatus(), 'HOLIDAY_FREE', 'April holiday re-opens Free Holiday Access for everyone');
    assert.equal(StorageManager.canAccessHbcProjects(), true);
  });

  // 3. Paying during Holiday (Dec 10, 2026) immediately switches to Unlimited Access ('PREMIUM') for Next Term (First Term 2027)
  localStorage.clear();
  MonotonicClock.resetForTesting();
  withMockedNow(dec10HolidayMs, () => {
    StorageManager.initNewSession('holiday_payer@zim.co.zw', 'Zimbabwe');
    assert.equal(StorageManager.getSubscriptionStatus(), 'HOLIDAY_FREE');
    const nextTerm = TermCalendarManager.getSubscriptionTargetTerm(new Date(dec10HolidayMs));
    assert.equal(nextTerm.id, 'term1_2027');
    assert.equal(nextTerm.endDate, '2027-04-12');

    // Pay/activate on Dec 10 holiday (Next term code 01)
    const codeDec10 = '1020260101161996';
    const act = StorageManager.activateWithCode(codeDec10, 'O-Level (Form 1 to 4)');
    assert.equal(act.success, true);
    assert.match(act.message, /First Term 2027/i);
    assert.equal(StorageManager.getSubscriptionStatus(), 'PREMIUM', 'Holiday payment grants Unlimited Access immediately');
    assert.equal(StorageManager.canAccessHbcProjects(), true);
  });

  // When Term 1 Opens on Jan 11 2027 AND mid-term Mar 1 2027 -> keeps Unlimited Access ('PREMIUM')!
  withMockedNow(jan11OpenMs, () => {
    assert.equal(StorageManager.getSubscriptionStatus(), 'PREMIUM', 'Holiday payment carries Unlimited Access into Term 1');
    assert.equal(StorageManager.canAccessHbcProjects(), true);
  });
  const mar01Ms = new Date('2027-03-01T12:00:00').getTime();
  withMockedNow(mar01Ms, () => {
    assert.equal(StorageManager.getSubscriptionStatus(), 'PREMIUM');
  });
});

test('Tertiary Education AIEngine.generate uses ONLY Qwen model and never falls back to KnowledgeStore', async () => {
  const originalFetch = globalThis.fetch;
  const originalWindow = (globalThis as any).window;

  try {
    // Case 1: Empty assets/ manifest -> must NOT use deterministic/KnowledgeStore answer
    (globalThis as any).window = {
      location: { href: 'http://localhost:3000/', origin: 'http://localhost:3000', protocol: 'http:' }
    };
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.endsWith('/assets/model_manifest.json')) {
        return new Response(
          JSON.stringify({ autoDiscovered: true, modelFile: null, fileName: null, sizeBytes: 0, files: [] }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      return new Response('Not found', { status: 404 });
    }) as typeof fetch;

    let missingOutput = '';
    await new Promise<void>((resolve, reject) => {
      void AIEngine.generate('Explain photosynthesis', {
        level: 'Tertiary',
        country: 'Zimbabwe',
        onToken: (tok) => {
          missingOutput += tok;
        },
        onComplete: () => resolve(),
        onError: (err) => reject(new Error(err))
      });
    });

    assert.match(missingOutput, /Qwen Model Required/i);
    assert.match(missingOutput, /assets\//i);
    assert.doesNotMatch(missingOutput, /chlorophyll/i);

    // Case 2: Active native Qwen bridge -> runs strictly with empty KnowledgeStore contextSnippet
    let capturedPayload: Record<string, any> | null = null;
    const win: Record<string, any> = {
      location: { href: 'http://localhost:3000/', origin: 'http://localhost:3000', protocol: 'http:' },
      AndroidNativeAI: {
        isReady: () => true,
        generate: (payloadStr: string) => {
          capturedPayload = JSON.parse(payloadStr);
          setTimeout(() => {
            win.__onNativeToken('Eigenvalues measure linear scaling along eigenvectors.');
            win.__onNativeComplete();
          }, 10);
        }
      }
    };
    (globalThis as any).window = win;

    let qwenOutput = '';
    let qwenSource = '';
    await new Promise<void>((resolve, reject) => {
      void AIEngine.generate('Define eigenvalues', {
        level: 'Tertiary',
        country: 'Zimbabwe',
        onToken: (tok) => {
          qwenOutput += tok;
        },
        onComplete: (_metrics, source) => {
          qwenSource = source || '';
          resolve();
        },
        onError: (err) => reject(new Error(err))
      });
    });

    assert.equal(qwenOutput, 'Eigenvalues measure linear scaling along eigenvectors.');
    assert.match(qwenSource, /Qwen Model/i);
    assert.ok(capturedPayload);
    assert.equal(capturedPayload?.context || '', '', 'Tertiary Qwen mode must not inject KnowledgeStore context');
  } finally {
    globalThis.fetch = originalFetch;
    if (originalWindow === undefined) {
      delete (globalThis as any).window;
    } else {
      (globalThis as any).window = originalWindow;
    }
    await ZexaNeuralEngine.unload();
  }
});

test('EcoCash USSD helpers build *151*2*2*MerchantCode*Amount# dial string, encoded tel URI, and WhatsApp proof link', async () => {
  const { ECOCASH_CONFIG, formatEcoCashUssd, formatEcoCashTelUri, buildWhatsAppProofUrl } = await import(
    '../src/lib/paymentConfig'
  );

  assert.equal(formatEcoCashUssd(5), `*151*2*2*${ECOCASH_CONFIG.merchantCode}*5#`);
  assert.equal(formatEcoCashTelUri(4), `tel:*151*2*2*${ECOCASH_CONFIG.merchantCode}*4%23`);

  const waUrl = buildWhatsAppProofUrl({
    reference: 'ZEX-123456',
    amountUsd: 5,
    levelLabel: 'O-Level (Form 1 to 4)',
    termName: 'First Term 2027',
    studentEmail: 'student@zim.co.zw',
    deviceDate: '2026-12-04'
  });

  assert.match(waUrl, /^https:\/\/wa\.me\/263717713396\?text=/);
  const decoded = decodeURIComponent(waUrl.split('text=')[1]);
  assert.match(decoded, /ZEX-123456/);
  assert.match(decoded, /\$5 USD/);
  assert.match(decoded, /First Term 2027/);
  assert.match(decoded, /student@zim\.co\.zw/);
});

