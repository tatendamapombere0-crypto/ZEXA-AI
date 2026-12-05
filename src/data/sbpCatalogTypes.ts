import type { ContentLevel } from '../types';

export type SbpOfficialLevel = 'Primary' | 'O-Level' | 'A-Level';

export type PrimaryHbcGrade =
  | 'ECD'
  | 'Grade 1'
  | 'Grade 2'
  | 'Grade 3'
  | 'Grade 4'
  | 'Grade 5'
  | 'Grade 6'
  | 'Grade 7';

export const PRIMARY_HBC_GRADES: readonly PrimaryHbcGrade[] = [
  'ECD',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
  'Grade 7'
] as const;

export interface SbpSubjectMeta {
  id: string;
  level: SbpOfficialLevel;
  subject: string;
  syllabusCode: string;
  gradeRangeLabel: string;
  focusSummary: string;
}

/**
 * Compact, uniquely authored Zimbabwean SBP blueprint entry.
 * Expands cleanly into complete official 6-stage MoPSE Heritage-Based Curriculum portfolios.
 */
export interface SbpCatalogBlueprint {
  /** 1..N within subject+grade group */
  index: number;
  subjectId: string;
  /** Canonical base subject ID across grades (e.g. "primary_english") */
  subjectGroupId?: string;
  /** Explicit Primary HBC grade grouping (ECD..Grade 7) */
  gradeLevel?: PrimaryHbcGrade;
  level: SbpOfficialLevel;
  subject: string;
  syllabusCode: string;
  gradeBand: string;
  title: string;
  theme: string;
  setting: string;
  beneficiaries: string;
  problemDetail: string;
  intentSummary: string;
  iksPractice: string;
  surveyMetric: string;
  existingApproachA: string;
  existingApproachB: string;
  altIdea1: string;
  altIdea2: string;
  chosenSolution: string;
  chosenReason: string;
  materialsList: Array<{ item: string; qty: string; usd: number }>;
  executionSteps: [string, string, string, string];
  refinementNote: string;
  finalDeliverable: string;
  demonstrationResult: string;
  challengeNote: string;
  scalingRecommendation: string;
}

export interface OfficialSbpStageSection {
  stepNumber: string;
  title: string;
  maxMarks: number;
  subsections: Array<{
    code: string;
    heading: string;
    body: string;
  }>;
}

export interface OfficialSbpProject {
  id: string;
  index: number;
  level: SbpOfficialLevel;
  subjectId: string;
  subjectGroupId?: string;
  gradeLevel?: PrimaryHbcGrade;
  subject: string;
  syllabusCode: string;
  gradeBand: string;
  title: string;
  theme: string;
  totalCostUsd: number;
  totalCostZig: number;
  stages: OfficialSbpStageSection[];
}

export interface SbpCoverPersonalization {
  candidateName: string;
  schoolName: string;
  gradeOrForm: string;
  yearTerm: string;
}

export const SBP_OFFICIAL_STAGE_MARKS = [
  { stepNumber: '01', title: 'Problem Identification', maxMarks: 8 },
  { stepNumber: '02', title: 'Investigation of Related Ideas', maxMarks: 10 },
  { stepNumber: '03', title: 'Generation of Ideas', maxMarks: 8 },
  { stepNumber: '04', title: 'Development of Selected Idea', maxMarks: 10 },
  { stepNumber: '05', title: 'Presentation of Results', maxMarks: 8 },
  { stepNumber: '06', title: 'Evaluation and Recommendations', maxMarks: 6 }
] as const;

export const SBP_OFFICIAL_MARKING_CRITERIA = [
  { stage: '01', criterion: '1.1 Clear, localized problem statement with affected community context', marks: 3 },
  { stage: '01', criterion: '1.2 Focused statement of intent linked to curriculum outcomes', marks: 2 },
  { stage: '01', criterion: '1.3 Measurable design specifications (materials, cost, safety, usability)', marks: 3 },
  { stage: '02', criterion: '2.1 Balanced strengths & weaknesses of at least two existing solutions', marks: 3 },
  { stage: '02', criterion: '2.2 Authentic Zimbabwean Indigenous Knowledge Systems (IKS) / Unhu integration', marks: 4 },
  { stage: '02', criterion: '2.3 Primary field evidence (survey counts, elder interviews, observations)', marks: 3 },
  { stage: '03', criterion: '3.1–3.3 Three genuinely distinct candidate solutions with merits & demerits', marks: 8 },
  { stage: '04', criterion: '4.1 Justification of chosen solution + 4.2 Itemized ZiG/USD materials budget', marks: 5 },
  { stage: '04', criterion: '4.3 Ordered implementation steps and documented testing refinement', marks: 5 },
  { stage: '05', criterion: '5.1 Final artifact / portfolio presentation quality and safety standards', marks: 4 },
  { stage: '05', criterion: '5.2 Observed demonstration outcomes and user feedback metrics', marks: 4 },
  { stage: '06', criterion: '6.1 Objective evaluation vs Stage 1 specs + 6.2–6.3 Challenges & scaling plan', marks: 6 }
] as const;

export function normalizeToOfficialSbpLevel(lvl: string | ContentLevel): SbpOfficialLevel {
  const lower = String(lvl || '').toLowerCase();
  if (lower.includes('primary') || lower.includes('ecd') || lower.includes('grade')) return 'Primary';
  if (lower.includes('a-level') || lower.includes('form 5') || lower.includes('form 6')) return 'A-Level';
  return 'O-Level';
}
