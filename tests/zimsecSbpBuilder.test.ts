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

const {
  SBP_OFFICIAL_STAGE_MARKS,
  SBP_OFFICIAL_MARKING_CRITERIA,
  normalizeToOfficialSbpLevel
} = await import('../src/data/sbpCatalogTypes');

const {
  assembleOfficialSbpProject,
  formatOfficialSbpMarkdown
} = await import('../src/data/sbpOfficialAssembler');

const {
  PRIMARY_SUBJECT_METAS,
  ALL_PRIMARY_PROJECTS,
  ALL_SUBJECT_METAS,
  ALL_CATALOG_BLUEPRINTS,
  getSbpSubjectsByLevel,
  getSbpBlueprintsForSubject,
  searchSbpBlueprints,
  getOfficialSbpProjectById,
  getSbpCatalogTotals
} = await import('../src/data/sbpReadyCatalog');

const { StorageManager } = await import('../src/lib/storage');

test('Official Zimbabwe MoPSE 6-Stage allocation and marking grid sum cleanly to 50 marks', () => {
  assert.equal(SBP_OFFICIAL_STAGE_MARKS.length, 6);
  const stageTotal = SBP_OFFICIAL_STAGE_MARKS.reduce((sum, s) => sum + s.maxMarks, 0);
  assert.equal(stageTotal, 50, 'Official MoPSE stage max marks must sum to 50');

  const rubricTotal = SBP_OFFICIAL_MARKING_CRITERIA.reduce((sum, r) => sum + r.marks, 0);
  assert.equal(rubricTotal, 50, 'Official MoPSE marking criteria must sum to 50');

  assert.equal(normalizeToOfficialSbpLevel('Grade 5'), 'Primary');
  assert.equal(normalizeToOfficialSbpLevel('Primary'), 'Primary');
  assert.equal(normalizeToOfficialSbpLevel('O-Level'), 'O-Level');
  assert.equal(normalizeToOfficialSbpLevel('Form 3'), 'O-Level');
  assert.equal(normalizeToOfficialSbpLevel('A-Level'), 'A-Level');
  assert.equal(normalizeToOfficialSbpLevel('Form 6'), 'A-Level');
});

test('Ready-Made SBP Engine serves 100 complete projects per subject across Primary (600), O-Level (800), and A-Level (600)', () => {
  const totals = getSbpCatalogTotals();
  assert.equal(totals.primary, 600, 'Primary must provide 6 learning areas x 100 projects = 600');
  assert.equal(totals.oLevel, 800, 'O-Level must provide 8 subjects x 100 projects = 800');
  assert.equal(totals.aLevel, 600, 'A-Level must provide 6 subjects x 100 projects = 600');
  assert.equal(totals.total, 2000, 'Total catalog must hold 2,000 complete ready projects');

  assert.equal(PRIMARY_SUBJECT_METAS.length, 6);
  assert.equal(getSbpSubjectsByLevel('Primary').length, 6);
  assert.equal(getSbpSubjectsByLevel('O-Level').length, 8);
  assert.equal(getSbpSubjectsByLevel('A-Level').length, 6);
  assert.equal(ALL_PRIMARY_PROJECTS.length, 600);

  const globalIds = new Set<string>();
  for (const meta of ALL_SUBJECT_METAS) {
    const list = getSbpBlueprintsForSubject(meta.id);
    assert.equal(list.length, 100, `Subject ${meta.subject} (${meta.level}) must have exactly 100 projects`);

    const titlesInSubject = new Set<string>();
    list.forEach((bp, i) => {
      assert.equal(bp.index, i + 1, `Expected sequential index ${i + 1} in ${meta.id}`);
      assert.equal(bp.level, meta.level);
      assert.equal(bp.subjectId, meta.id);
      assert.ok(bp.title.trim().length >= 10, `Title too short in ${meta.id} #${bp.index}`);
      assert.ok(!titlesInSubject.has(bp.title), `Duplicate title in ${meta.id}: ${bp.title}`);
      titlesInSubject.add(bp.title);

      const id = `${bp.subjectId}_${String(bp.index).padStart(3, '0')}`;
      assert.ok(!globalIds.has(id), `Duplicate project id: ${id}`);
      globalIds.add(id);
    });
  }
  assert.equal(globalIds.size, ALL_CATALOG_BLUEPRINTS.length);
});

test('All Primary projects expand into complete official 6-stage Zimbabwe MoPSE dossiers (1.1 to 6.3)', () => {
  for (const bp of ALL_PRIMARY_PROJECTS) {
    const project = assembleOfficialSbpProject(bp);
    assert.equal(project.stages.length, 6);
    const marksSum = project.stages.reduce((acc, s) => acc + s.maxMarks, 0);
    assert.equal(marksSum, 50);

    const expectedSubCounts = [3, 3, 3, 3, 2, 3];
    project.stages.forEach((stage, idx) => {
      assert.equal(
        stage.subsections.length,
        expectedSubCounts[idx],
        `Stage ${stage.stepNumber} subsection count mismatch in ${project.id}`
      );
      for (const sub of stage.subsections) {
        assert.ok(sub.body.trim().length >= 30, `Empty/short subsection ${sub.code} in ${project.id}`);
      }
    });

    assert.equal(project.totalCostZig, Math.round(project.totalCostUsd * 27));
  }

  const fetched = getOfficialSbpProjectById('primary_scitech_001');
  assert.ok(fetched);
  assert.equal(fetched.subject, 'Science and Technology');
  assert.equal(fetched.syllabusCode, '7030');

  const md = formatOfficialSbpMarkdown(fetched, {
    candidateName: 'Chipo Ncube',
    schoolName: 'Glen View 1 Primary',
    gradeOrForm: 'Grade 6',
    yearTerm: '2026 · Term 2'
  });
  assert.match(md, /MINISTRY OF PRIMARY AND SECONDARY EDUCATION \(MoPSE\) — ZIMBABWE/);
  assert.match(md, /Chipo Ncube/);
  assert.match(md, /Glen View 1 Primary/);
  assert.match(md, /### 1\.1 Statement of the Problem/);
  assert.match(md, /### 2\.2 Indigenous Knowledge Systems \(IKS\)/);
  assert.match(md, /### 6\.3 Recommendations for Scaling & Maintenance/);
  assert.match(md, /Official MoPSE 50-Mark Assessment Rubric/);
});

test('Search filters subject blueprints deterministically offline', () => {
  const hits = searchSbpBlueprints('Primary', 'primary_scitech', 'solar');
  assert.ok(hits.length >= 1, 'Primary Science and Technology should find solar projects');
  for (const hit of hits) {
    assert.equal(hit.subjectId, 'primary_scitech');
  }

  const emptyHits = searchSbpBlueprints('Primary', 'primary_maths', 'zzzz_nonexistent_token');
  assert.deepEqual(emptyHits, []);
});

test('StorageManager saveNote persists MoPSE ready-project notes only for Zimbabwe accounts', () => {
  localStorage.clear();
  StorageManager.initNewSession('rudo@primary.co.zw', 'Zimbabwe');

  const project = getOfficialSbpProjectById('primary_maths_005');
  assert.ok(project);
  const md = formatOfficialSbpMarkdown(project, {
    candidateName: 'Rudo Moyo',
    schoolName: 'Highfield Primary',
    gradeOrForm: 'Grade 5',
    yearTerm: '2026 · Term 1'
  });
  StorageManager.saveNote({
    title: `MoPSE SBP #005 · ${project.title}`,
    content: md,
    subject: project.subject,
    country: 'Zimbabwe'
  });

  const zimNotes = StorageManager.getSavedNotes('Zimbabwe');
  assert.equal(zimNotes.length, 1);
  assert.match(zimNotes[0].content, /Stage 06: Evaluation and Recommendations/);
  assert.deepEqual(StorageManager.getSavedNotes('Kenya'), []);
});
