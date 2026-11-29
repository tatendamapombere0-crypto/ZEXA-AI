import test from 'node:test';
import assert from 'node:assert/strict';
import { KnowledgeStore } from '../src/lib/knowledgeStore';
import { getRecommendedTopics } from '../src/data/recommendedTopics';

const LEVELS = ['Primary', 'O-Level', 'A-Level', 'Tertiary'] as const;

test('All 6 packed African countries cover EVERY KnowledgeStore subject on every level with paired circles', async () => {
  await KnowledgeStore.load();

  for (const country of ['Zimbabwe', 'Botswana', 'South Africa', 'Nigeria', 'Kenya', 'Zambia']) {
    for (const level of LEVELS) {
      const expectedSubjects = await KnowledgeStore.getSubjects(level, country);
      const topics = getRecommendedTopics(country, level);

      assert.ok(topics.length >= expectedSubjects.length, `${country} ${level} should have at least one topic per subject`);
      assert.equal(topics.length % 2, 0, `${country} ${level} topics count (${topics.length}) should be even for 2-circle carousel pages`);

      const recommendedSubjects = new Set(topics.map((t) => t.subject.toLowerCase()));
      for (const subj of expectedSubjects) {
        assert.ok(
          recommendedSubjects.has(subj.toLowerCase()),
          `${country} ${level} is missing Recommended Topic for subject "${subj}"`
        );
      }

      const seenTexts = new Set<string>();
      for (const item of topics) {
        assert.ok(item.subject.trim().length > 0, `Empty subject in ${country} ${level}`);
        assert.ok(item.text.trim().length >= 12, `Prompt too short in ${country} ${level}: ${item.text}`);
        assert.ok(!seenTexts.has(item.text), `Duplicate prompt in ${country} ${level}: ${item.text}`);
        seenTexts.add(item.text);

        if (country !== 'Zimbabwe') {
          assert.ok(
            !/\b(zimbabwe|zimsec|harare|chishona|chiredzi|chimurenga|hunhu)\b/i.test(item.text),
            `Unexpected Zimbabwe term leaked into ${country} ${level}: ${item.text}`
          );
        }
      }
    }
  }
});

test('Universal countries provide multi-subject paired Recommended Topics on every level without regional leakage', () => {
  for (const country of ['Ghana', 'United Kingdom', 'Albania']) {
    for (const level of LEVELS) {
      const topics = getRecommendedTopics(country, level);
      assert.ok(topics.length >= 6, `${country} ${level} should cover at least 6 subjects`);
      assert.equal(topics.length % 2, 0, `${country} ${level} topics count should be even for 2-circle carousel pages`);

      for (const item of topics) {
        assert.ok(item.subject.trim().length > 0);
        assert.ok(item.text.trim().length >= 12);
        assert.ok(
          !/\b(zimbabwe|zimsec|botswana|bgcse|south africa|caps|nsc)\b/i.test(`${item.subject} ${item.text}`),
          `Regional leak in universal prompts for ${country} ${level}: ${item.text}`
        );
      }
    }
  }
});
