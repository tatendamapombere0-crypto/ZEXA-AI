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

const { ExamStore } = await import('../src/lib/examStore');
const fs = await import('node:fs');

const OFFICIAL_ZIM_PRIMARY_SUBJECTS = [
  'English',
  'Mathematics',
  'Agric, Science & Tech',
  'Shona',
  'IsiNdebele',
  'Social Science',
  'Physical Edu & Arts'
];

test('Zimbabwe Primary ExamStore subjects strictly match official primary learning areas', async () => {
  localStorage.clear();
  const subjects = await ExamStore.getSubjects('Primary', 'Zimbabwe');
  assert.deepEqual(subjects, OFFICIAL_ZIM_PRIMARY_SUBJECTS);
});

test('Zimbabwe Primary exam papers contain no standalone Agriculture, General Paper, or obsolete subject names and are grouped in canonical subject order', async () => {
  localStorage.clear();
  const papers = await ExamStore.getPapers('Primary', undefined, 'Zimbabwe');
  assert.ok(papers.length >= 30, `Expected at least 30 Zimbabwe Primary papers, got ${papers.length}`);

  const officialSet = new Set(OFFICIAL_ZIM_PRIMARY_SUBJECTS);
  const legacyLabels: string[] = [];
  let prevSubjIdx = -1;

  for (const paper of papers) {
    assert.ok(
      officialSet.has(paper.subject),
      `Paper ${paper.id} (${paper.paperName}) has non-official subject "${paper.subject}"`
    );

    const subjIdx = OFFICIAL_ZIM_PRIMARY_SUBJECTS.indexOf(paper.subject);
    assert.ok(
      subjIdx >= prevSubjIdx,
      `Primary papers out of canonical subject order at ${paper.id}: ${paper.subject} (${subjIdx}) came after index ${prevSubjIdx}`
    );
    prevSubjIdx = subjIdx;

    const inspectText = `${paper.subject} | ${paper.paperCode} | ${paper.paperName}`;
    if (/\bGeneral Paper\b|GENPAPER|G7-AGRIC|^Grade 7 Agriculture\b|\bChishona\b|Physical Education and Arts/i.test(inspectText)) {
      legacyLabels.push(`${paper.id}: ${inspectText}`);
    }
    if (/^Grade 7 Agriculture\s*[-—]/i.test(paper.paperName)) {
      legacyLabels.push(`${paper.id}: standalone paperName "${paper.paperName}"`);
    }
  }

  assert.deepEqual(legacyLabels, [], `Found legacy standalone labels: ${legacyLabels.join('; ')}`);

  // Every official Zimbabwe primary subject filter should return papers
  for (const subj of OFFICIAL_ZIM_PRIMARY_SUBJECTS) {
    const filtered = await ExamStore.getPapers('Primary', subj, 'Zimbabwe');
    assert.ok(filtered.length > 0, `Expected papers for official Zimbabwe Primary subject "${subj}"`);
    assert.ok(filtered.every((p) => p.subject === subj));
  }

  // Former Agriculture & Science/Tech papers all live under 'Agric, Science & Tech'
  const agricSciTech = await ExamStore.getPapers('Primary', 'Agric, Science & Tech', 'Zimbabwe');
  assert.ok(agricSciTech.some((p) => p.id === 'exam_bank_primary_agriculture_paper1' && p.paperCode === '703/1A'));
  assert.ok(agricSciTech.some((p) => p.id === 'exam_bank_primary_science_technology_paper1' && p.paperCode === '703/1S'));
  assert.equal(agricSciTech.length, 8);

  // Former General Paper banks live under 'Social Science'
  const socialScience = await ExamStore.getPapers('Primary', 'Social Science', 'Zimbabwe');
  assert.ok(socialScience.some((p) => p.id === 'exam_bank_general_paper_grade7_1_practice' && p.paperCode === '7050/1B'));
  assert.ok(socialScience.some((p) => p.id === 'exam_bank_general_paper_grade7_2_practice' && p.paperCode === '7050/2B'));
  assert.equal(socialScience.length, 6);
});

test('Both bundled and public exam_manifest.json are strictly synchronized and free of legacy Primary subjects', () => {
  const srcManifest = JSON.parse(fs.readFileSync('src/data/exam_manifest.json', 'utf8'));
  const pubManifest = JSON.parse(fs.readFileSync('public/assets/exam_manifest.json', 'utf8'));
  assert.deepEqual(srcManifest, pubManifest);

  const primaryEntries = srcManifest.filter((m: any) => String(m.level).toLowerCase() === 'primary');
  const officialSet = new Set(OFFICIAL_ZIM_PRIMARY_SUBJECTS);
  for (const entry of primaryEntries) {
    assert.ok(
      officialSet.has(entry.subject),
      `Manifest entry ${entry.id} has non-official Primary subject "${entry.subject}"`
    );
    assert.equal(
      /General Paper|GENPAPER|G7-AGRIC|Grade 7 Agriculture|Chishona|Physical Education and Arts/i.test(
        `${entry.subject} ${entry.paperCode} ${entry.paperName}`
      ),
      false,
      `Manifest entry ${entry.id} retains legacy wording: ${entry.paperName}`
    );
  }
});

test('Non-Zimbabwe Primary accounts isolate Zimbabwe Social Science (including 7050/1B & 7050/2B), Shona, and IsiNdebele papers', async () => {
  localStorage.clear();

  for (const country of ['Botswana', 'South Africa', 'Nigeria', 'Kenya', 'Zambia', 'Ghana']) {
    const papers = await ExamStore.getPapers('Primary', undefined, country);
    assert.equal(
      papers.some(
        (p) =>
          p.id === 'exam_bank_general_paper_grade7_1_practice' ||
          p.id === 'exam_bank_general_paper_grade7_2_practice' ||
          p.subject === 'Shona' ||
          p.subject === 'IsiNdebele'
      ),
      false,
      `${country} Primary leaked Zimbabwe-specific Primary paper`
    );
  }
});
