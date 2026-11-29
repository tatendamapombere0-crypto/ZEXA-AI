import test from 'node:test';
import assert from 'node:assert/strict';
import { ZexaNeuralEngine } from '../src/lib/zexaNeuralEngine';

function makeGGUFResponse(totalBytes = 128 * 1024 * 1024): Response {
  // GGUF magic header bytes: 'G' 'G' 'U' 'F' + version bytes
  const header = new Uint8Array([0x47, 0x47, 0x55, 0x46]);
  return new Response(header, {
    status: 206,
    headers: {
      'content-type': 'application/octet-stream',
      'content-range': `bytes 0-3/${totalBytes}`,
      'content-length': '4'
    }
  });
}

test('checkLocalGGUFExists auto-discovers arbitrary .gguf filenames from model_manifest.json without user load prompts', async () => {
  const originalFetch = globalThis.fetch;
  const originalWindow = (globalThis as any).window;
  const fetchedUrls: string[] = [];

  try {
    (globalThis as any).window = {
      location: { href: 'http://localhost:3000/', origin: 'http://localhost:3000', protocol: 'http:' }
    };

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      fetchedUrls.push(url);

      if (url.endsWith('/assets/model_manifest.json')) {
        return new Response(
          JSON.stringify({
            autoDiscovered: true,
            modelFile: 'assets/Qwen2.5-0.5B-Instruct-Q4_K_M.gguf',
            fileName: 'Qwen2.5-0.5B-Instruct-Q4_K_M.gguf',
            sizeBytes: 397000000,
            files: [
              {
                url: 'assets/Qwen2.5-0.5B-Instruct-Q4_K_M.gguf',
                fileName: 'Qwen2.5-0.5B-Instruct-Q4_K_M.gguf',
                sizeBytes: 397000000
              }
            ]
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }

      if (url.endsWith('/assets/Qwen2.5-0.5B-Instruct-Q4_K_M.gguf')) {
        return makeGGUFResponse(397000000);
      }

      return new Response('Not found', { status: 404 });
    }) as typeof fetch;

    const probe = await ZexaNeuralEngine.checkLocalGGUFExists();
    assert.equal(probe.exists, true);
    assert.equal(probe.url, 'http://localhost:3000/assets/Qwen2.5-0.5B-Instruct-Q4_K_M.gguf');
    assert.equal(probe.sizeBytes, 397000000);
    assert.equal(ZexaNeuralEngine.getStatus().modelFileName, 'Qwen2.5-0.5B-Instruct-Q4_K_M.gguf');
    assert.equal(ZexaNeuralEngine.getStatus().modelSizeBytes, 397000000);
    assert.equal(fetchedUrls.length, 2);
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

test('checkLocalGGUFExists short-circuits cleanly when manifest confirms empty assets directory', async () => {
  const originalFetch = globalThis.fetch;
  const originalWindow = (globalThis as any).window;
  const fetchedUrls: string[] = [];

  try {
    (globalThis as any).window = {
      location: { href: 'http://localhost:3000/', origin: 'http://localhost:3000', protocol: 'http:' }
    };

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      fetchedUrls.push(url);
      if (url.endsWith('/assets/model_manifest.json')) {
        return new Response(
          JSON.stringify({
            autoDiscovered: true,
            modelFile: null,
            fileName: null,
            sizeBytes: 0,
            files: []
          }),
          { status: 200, headers: { 'content-type': 'application/json' } }
        );
      }
      return new Response('Should not be probed', { status: 404 });
    }) as typeof fetch;

    const probe = await ZexaNeuralEngine.checkLocalGGUFExists();
    assert.equal(probe.exists, false);
    assert.equal(fetchedUrls.length, 1);
    assert.ok(fetchedUrls[0].endsWith('/assets/model_manifest.json'));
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

test('getFastLoadOptions enforces sub-5s runtime defaults with thinking/reasoning disabled', () => {
  const opts = (ZexaNeuralEngine as any).getFastLoadOptions();
  assert.equal(opts.reasoning, false);
  assert.equal(opts.reasoning_budget_tokens, 0);
  assert.equal(opts.reasoning_format, 'none');
  assert.equal(opts.default_template_kwargs?.enable_thinking, false);
  assert.equal(opts.cache_idle_slots, true);
  assert.equal(opts.warmup, true);
  assert.ok(opts.n_ctx >= 512 && opts.n_ctx <= 1024);
  assert.ok(opts.n_batch >= 256);
});

test('generate streams cleanly under 5 seconds via native bridge, strips split <think> tags, and forwards history', async () => {
  const originalWindow = (globalThis as any).window;
  let capturedPayload: Record<string, any> | null = null;
  const streamedTokens: string[] = [];
  let completedMetrics = '';
  let completionSource = '';

  try {
    const win: Record<string, any> = {
      location: { href: 'http://localhost:3000/', origin: 'http://localhost:3000', protocol: 'http:' },
      AndroidNativeAI: {
        isReady: () => true,
        generate: (payloadStr: string) => {
          capturedPayload = JSON.parse(payloadStr);
          setTimeout(() => {
            win.__onNativeToken('<th');
            win.__onNativeToken('ink>internal reasoning steps</thi');
            win.__onNativeToken('nk>  Photosynthesis converts light ');
            win.__onNativeToken('into chemical energy.<|im_end|>');
            win.__onNativeComplete();
          }, 15);
        }
      }
    };
    (globalThis as any).window = win;

    assert.equal(ZexaNeuralEngine.isReady(), true);
    assert.equal(ZexaNeuralEngine.getStatus().isAndroidNative, true);

    const start = performance.now();
    await new Promise<void>((resolve, reject) => {
      void ZexaNeuralEngine.generate('Explain photosynthesis briefly', {
        level: 'O-Level',
        country: 'Zimbabwe',
        tutorMode: 'standard',
        history: [
          { question: 'First turn', answer: 'Earlier turn answer' },
          { question: 'What do plants need?', answer: 'Sunlight, water, and carbon dioxide.' }
        ],
        onToken: (token) => streamedTokens.push(token),
        onComplete: (metrics, source) => {
          completedMetrics = metrics;
          completionSource = source || '';
          resolve();
        },
        onError: (err) => reject(new Error(err))
      });
    });
    const elapsedMs = performance.now() - start;

    assert.ok(elapsedMs < 5000, `Expected sub-5s completion, got ${elapsedMs}ms`);
    assert.equal(
      streamedTokens.join(''),
      'Photosynthesis converts light into chemical energy.'
    );
    assert.ok(completedMetrics.includes('ZEXA AI'));
    assert.ok(completionSource.includes('ZIMSEC'));
    assert.ok(capturedPayload);
    assert.equal(capturedPayload?.enableThinking, false);
    assert.equal(capturedPayload?.history?.length, 1);
    assert.equal(capturedPayload?.history?.[0]?.question, 'What do plants need?');
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as any).window;
    } else {
      (globalThis as any).window = originalWindow;
    }
    await ZexaNeuralEngine.unload();
  }
});
