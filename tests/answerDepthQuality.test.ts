import test from 'node:test';
import assert from 'node:assert/strict';
import { AIEngine } from '../src/lib/aiEngine';
import { getRecommendedTopics } from '../src/data/recommendedTopics';
import { StorageManager } from '../src/lib/storage';

// Ensure browserless unit test runs cleanly with localStorage available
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

test('All Recommended Topics across Zimbabwe, Botswana, South Africa, and Universal accounts return deep, structured, non-generic answers', async () => {
  const configs = [
    { country: 'Zimbabwe', levels: ['Primary', 'O-Level', 'A-Level', 'Tertiary'] },
    { country: 'Botswana', levels: ['Primary', 'O-Level', 'A-Level', 'Tertiary'] },
    { country: 'South Africa', levels: ['Primary', 'O-Level', 'A-Level', 'Tertiary'] },
    { country: 'Nigeria', levels: ['Primary', 'O-Level', 'A-Level', 'Tertiary'] },
    { country: 'Kenya', levels: ['Primary', 'O-Level', 'A-Level', 'Tertiary'] },
    { country: 'Zambia', levels: ['Primary', 'O-Level', 'A-Level', 'Tertiary'] },
    { country: 'Ghana', levels: ['Primary', 'O-Level', 'A-Level', 'Tertiary'] }
  ];

  for (const cfg of configs) {
    StorageManager.setUserCountry(cfg.country);
    for (const level of cfg.levels) {
      const topics = getRecommendedTopics(cfg.country, level);
      for (const topic of topics) {
        const bundle = await AIEngine.retrieveGroundedBundle(topic.text, {
          level,
          country: cfg.country
        });
        const text = bundle.rawResult.text || '';

        assert.equal(
          bundle.hasDeterministicFallback,
          true,
          `${cfg.country} ${level} topic should have deterministic answer: "${topic.text}"`
        );
        assert.ok(
          text.length >= 360,
          `${cfg.country} ${level} "${topic.text}" answer too shallow (${text.length} chars): ${text.slice(0, 140)}`
        );
        assert.doesNotMatch(
          text,
          /is tested on precision of definition|Clearly states the central scientific mechanism|Standard curriculum concept [A-D]/i,
          `${cfg.country} ${level} "${topic.text}" returned generic/placeholder boilerplate`
        );
        assert.doesNotMatch(
          text,
          /^\d+\.\s+[^:\n]+:[ \t]*(?:\n[ \t]*(?:\d+\.\s+[^:\n]+:[ \t]*$|###)|$(?![\s\S]))/m,
          `${cfg.country} ${level} "${topic.text}" produced hollow numbered heading without body`
        );

        if (cfg.country !== 'Zimbabwe') {
          const sanitizedGeoBorder = text
            .replace(/Bordering Zambia\/Zimbabwe\/Namibia/gi, 'Bordering neighbouring SADC states')
            .replace(/\*\*Zimbabwe\*\*\s*\(north-east\)/gi, 'neighbouring SADC state (north-east)');
          assert.doesNotMatch(
            `${sanitizedGeoBorder} ${bundle.rawResult.sourceTag}`,
            /\b(zimbabwe|zimsec|harare|pfumvudza|chimurenga|mnangagwa|mugabe)\b/i,
            `Zimbabwe leakage detected for ${cfg.country} ${level} topic "${topic.text}"`
          );
        }
      }
    }
  }
});

test('Open-ended conceptual questions avoid cross-subject Biology/Glossary/Exam-system hijacks and return thorough explanations', async () => {
  const checks: Array<{
    country: string;
    level: string;
    question: string;
    mustContain: RegExp;
    mustNotContain: RegExp;
  }> = [
    {
      country: 'Zimbabwe',
      level: 'O-Level',
      question: 'Explain the causes and effects of climate change',
      mustContain: /greenhouse|carbon dioxide|co₂|fossil fuel/i,
      mustNotContain: /syphilis|treponema|coronary/i
    },
    {
      country: 'Zimbabwe',
      level: 'O-Level',
      question: 'Explain the French Revolution causes and results',
      mustContain: /estates|bastille|louis xvi|robespierre/i,
      mustNotContain: /coronary|heart attack|syphilis/i
    },
    {
      country: 'Zimbabwe',
      level: 'O-Level',
      question: 'What is photosynthesis?',
      mustContain: /chlorophyll|glucose|carbon dioxide|6CO₂/i,
      mustNotContain: /^\*\*Correct Answer\*\*:\s*Photosynthesis$/i
    },
    {
      country: 'Zimbabwe',
      level: 'O-Level',
      question: 'Explain the human digestive system',
      mustContain: /amylase|pepsin|hydrochloric|villi|ileum/i,
      mustNotContain: /Standard curriculum concept/i
    },
    {
      country: 'Zimbabwe',
      level: 'A-Level',
      question: 'Compare Perfect Competition, Monopoly, and Oligopoly market structures',
      mustContain: /perfect competition|monopoly|oligopoly|barriers to entry/i,
      mustNotContain: /root hair|chloroplast/i
    },
    {
      country: 'Zimbabwe',
      level: 'A-Level',
      question: 'Explain integration by parts formula and demonstrate with integral of x*e^x dx',
      mustContain: /uv\s*[−-]\s*∫\s*v\s*du|eˣ\(x\s*[−-]\s*1\)|x·eˣ\s*[−-]\s*eˣ/i,
      mustNotContain: /cos\(2x\)|Chapter 1/i
    },
    {
      country: 'Zimbabwe',
      level: 'Primary',
      question: 'Name the 3 main soil types (Sand, Clay, Loam) and their farming properties',
      mustContain: /sandy soil.*drainage|clay soil.*water|loam/is,
      mustNotContain: /^\d+\.\s+Sandy Soil:[ \t]*\n\d+\./m
    },
    {
      country: 'South Africa',
      level: 'A-Level',
      question: 'Explain the Doppler Effect formula and applications in CAPS Grade 12 Physical Sciences',
      mustContain: /f_L|wavelength|observed frequency|ultrasound|redshift/i,
      mustNotContain: /NSC Matric Bachelor|APS score/i
    },
    {
      country: 'Botswana',
      level: 'A-Level',
      question: 'Explain rangeland carrying capacity, cattle breeding, and farm economics in BGCSE',
      mustContain: /carrying capacity|rotational grazing|crossbreeding|gross margin/i,
      mustNotContain: /Grading Structure.*BGCSE \(Forms 4/i
    },
    {
      country: 'Botswana',
      level: 'Tertiary',
      question: 'Compare Roman-Dutch Common Law and Customary Law (Makgotla) in Botswana',
      mustContain: /roman-dutch|customary|makgotla|restorative/i,
      mustNotContain: /root hair|chloroplast/i
    },
    {
      country: 'Kenya',
      level: 'A-Level',
      question: 'Explain IAS 7 Cash Flow Statements and profitability ratio analysis',
      mustContain: /operating activities|investing activities|financing activities|roce|gross profit margin/i,
      mustNotContain: /Syllabus 7020|IAS 10/i
    },
    {
      country: 'South Africa',
      level: 'O-Level',
      question: 'List all 9 provinces of South Africa and all post-1994 Presidents',
      mustContain: /gauteng|western cape|kwazulu-natal|nelson mandela|cyril ramaphosa/is,
      mustNotContain: /zimsec/i
    }
  ];

  for (const tc of checks) {
    StorageManager.setUserCountry(tc.country);
    const bundle = await AIEngine.retrieveGroundedBundle(tc.question, {
      level: tc.level,
      country: tc.country
    });
    const text = bundle.rawResult.text || '';
    assert.ok(text.length >= 450, `Expected >=450 chars for "${tc.question}", got ${text.length}`);
    assert.match(text, tc.mustContain, `Expected domain content missing for "${tc.question}"`);
    assert.doesNotMatch(text, tc.mustNotContain, `Unexpected hijack content found for "${tc.question}"`);
  }
});
