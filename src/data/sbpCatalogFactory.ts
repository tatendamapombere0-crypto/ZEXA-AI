import type {
  SbpCatalogBlueprint,
  SbpSubjectMeta
} from './sbpCatalogTypes';

/**
 * Compact 10-field unique Zimbabwe project seed:
 * [0] title
 * [1] gradeBand (e.g. "Grade 5–7", "Form 3–4", "Form 5–6")
 * [2] setting (e.g. "School Nutrition Garden")
 * [3] theme (e.g. "Environmental Stewardship & Unhu")
 * [4] problemDetail (specific local issue observed)
 * [5] iksPractice (named Zimbabwean Indigenous Knowledge / Unhu link)
 * [6] materialsText (comma-separated local / recycled materials)
 * [7] usdCost (realistic total USD cost e.g. 1.5, converted automatically to ZiG too)
 * [8] chosenSolution (specific artifact / method / intervention built)
 * [9] outcomeMetric (real quantitative trial / demonstration result)
 */
export type SbpProjectSeed = readonly [
  title: string,
  gradeBand: string,
  setting: string,
  theme: string,
  problemDetail: string,
  iksPractice: string,
  materialsText: string,
  usdCost: number,
  chosenSolution: string,
  outcomeMetric: string
];

export interface SubjectDomainProfile {
  beneficiariesDefault: string;
  existingApproachA: string;
  existingApproachB: string;
  altIdea1Pattern: (mats: string) => string;
  altIdea2Pattern: (costStr: string) => string;
  executionTemplate: (chosen: string, mats: string) => [string, string, string, string];
  refinementTemplate: (setting: string) => string;
  challengeTemplate: (setting: string) => string;
  scalingTemplate: (subject: string, band: string) => string;
}

function parseMaterialItems(
  materialsText: string,
  totalUsd: number
): Array<{ item: string; qty: string; usd: number }> {
  const parts = materialsText
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) {
    return [{ item: 'Locally gathered recycled classroom materials', qty: '1 set', usd: totalUsd }];
  }
  const paidCount = Math.max(1, parts.length - 1);
  const perPaid = totalUsd > 0 ? Number((totalUsd / paidCount).toFixed(2)) : 0;
  let remaining = totalUsd;

  return parts.map((item, idx) => {
    if (totalUsd <= 0 || idx === 0 && parts.length > 1) {
      return { item, qty: 'Locally sourced / salvaged', usd: 0 };
    }
    const isLast = idx === parts.length - 1;
    const usd = isLast ? Number(Math.max(0, remaining).toFixed(2)) : Math.min(remaining, perPaid);
    remaining = Number(Math.max(0, remaining - usd).toFixed(2));
    return {
      item,
      qty: idx === parts.length - 1 ? '1 set / finishing supply' : '1 class bundle',
      usd
    };
  });
}

export interface BuildCatalogOptions {
  gradeLevel?: import('./sbpCatalogTypes').PrimaryHbcGrade;
  subjectGroupId?: string;
  subjectIdOverride?: string;
  gradeBandOverride?: string;
}

export function buildSubjectCatalog(
  meta: SbpSubjectMeta,
  profile: SubjectDomainProfile,
  seeds: readonly SbpProjectSeed[],
  options?: BuildCatalogOptions
): SbpCatalogBlueprint[] {
  const effectiveSubjectId = options?.subjectIdOverride || meta.id;
  const effectiveGroupId = options?.subjectGroupId || meta.id;

  return seeds.map((seed, idx) => {
    const [
      title,
      rawGradeBand,
      setting,
      theme,
      problemDetail,
      iksPractice,
      materialsText,
      usdCost,
      chosenSolution,
      outcomeMetric
    ] = seed;

    const gradeBand = options?.gradeBandOverride || rawGradeBand;
    const index = idx + 1;
    const zigApprox = Math.round(usdCost * 27);
    const costLabel = usdCost <= 0 ? 'USD 0.00 (Free Local)' : `USD ${usdCost.toFixed(2)} (ZiG ${zigApprox})`;
    const learnersSample = 14 + (index % 17);
    const positiveCount = Math.max(11, learnersSample - 2);

    return {
      index,
      subjectId: effectiveSubjectId,
      subjectGroupId: effectiveGroupId,
      ...(options?.gradeLevel ? { gradeLevel: options.gradeLevel } : {}),
      level: meta.level,
      subject: meta.subject,
      syllabusCode: meta.syllabusCode,
      gradeBand,
      title,
      theme,
      setting,
      beneficiaries: `${gradeBand} learners, teachers, and households around ${setting}`,
      problemDetail,
      intentSummary: `To design, assemble, and field-test ${chosenSolution} using ${materialsText} so that learners solve "${title}" practically.`,
      iksPractice,
      surveyMetric: `Conducted structured observations and short interviews with ${learnersSample} peers, teachers, and guardians at ${setting}: ${positiveCount} of ${learnersSample} confirmed the problem occurs weekly and welcomed a low-cost practical solution.`,
      existingApproachA: profile.existingApproachA,
      existingApproachB: profile.existingApproachB,
      altIdea1: profile.altIdea1Pattern(materialsText),
      altIdea2: profile.altIdea2Pattern(costLabel),
      chosenSolution,
      chosenReason: `Selected because ${chosenSolution} directly resolves "${problemDetail.slice(0, 90)}" using ${materialsText}, keeps spending to ${costLabel}, and aligns with ${theme}.`,
      materialsList: parseMaterialItems(materialsText, usdCost),
      executionSteps: profile.executionTemplate(chosenSolution, materialsText),
      refinementNote: profile.refinementTemplate(setting),
      finalDeliverable: `Completed and labelled ${chosenSolution} constructed from ${materialsText}, paired with a neat MoPSE ${meta.subject} (${meta.syllabusCode}) demonstration card.`,
      demonstrationResult: `Demonstrated at ${setting} before ${gradeBand} peers and the subject teacher. Observed Result: ${outcomeMetric}`,
      challengeNote: profile.challengeTemplate(setting),
      scalingRecommendation: profile.scalingTemplate(meta.subject, gradeBand)
    };
  });
}
