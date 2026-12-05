import {
  ALL_ALEVEL_PROJECTS,
  ALL_ALEVEL_SUBJECT_METAS
} from './sbpALevelCatalog';
import {
  ALL_OLEVEL_PROJECTS,
  ALL_OLEVEL_SUBJECT_METAS
} from './sbpOLevelCatalog';
import {
  assembleOfficialSbpProject
} from './sbpOfficialAssembler';
import {
  PRIMARY_HBC_GRADES,
  type OfficialSbpProject,
  type PrimaryHbcGrade,
  type SbpCatalogBlueprint,
  type SbpOfficialLevel,
  type SbpSubjectMeta
} from './sbpCatalogTypes';
import {
  PRIMARY_ENGLISH_META,
  PRIMARY_ENGLISH_PROJECTS,
  PRIMARY_INDIGENOUS_META,
  PRIMARY_INDIGENOUS_PROJECTS,
  PRIMARY_MATHS_META,
  PRIMARY_MATHS_PROJECTS
} from './sbpPrimaryCatalogPart1';
import {
  PRIMARY_PEA_META,
  PRIMARY_PEA_PROJECTS,
  PRIMARY_SCITECH_META,
  PRIMARY_SCITECH_PROJECTS,
  PRIMARY_SOCIAL_META,
  PRIMARY_SOCIAL_PROJECTS
} from './sbpPrimaryCatalogPart2';
import { PRIMARY_INFANT_PROJECTS } from './sbpPrimaryInfantCatalog';
import { PRIMARY_JUNIOR_PROJECTS } from './sbpPrimaryJuniorCatalog';

export const PRIMARY_SUBJECT_METAS: SbpSubjectMeta[] = [
  PRIMARY_ENGLISH_META,
  PRIMARY_MATHS_META,
  PRIMARY_INDIGENOUS_META,
  PRIMARY_SCITECH_META,
  PRIMARY_SOCIAL_META,
  PRIMARY_PEA_META
];

export const ALL_PRIMARY_GRADE7_PROJECTS: SbpCatalogBlueprint[] = [
  ...PRIMARY_ENGLISH_PROJECTS,
  ...PRIMARY_MATHS_PROJECTS,
  ...PRIMARY_INDIGENOUS_PROJECTS,
  ...PRIMARY_SCITECH_PROJECTS,
  ...PRIMARY_SOCIAL_PROJECTS,
  ...PRIMARY_PEA_PROJECTS
];

export const ALL_PRIMARY_PROJECTS: SbpCatalogBlueprint[] = [
  ...ALL_PRIMARY_GRADE7_PROJECTS,
  ...PRIMARY_INFANT_PROJECTS,
  ...PRIMARY_JUNIOR_PROJECTS
];

export const ALL_SUBJECT_METAS: SbpSubjectMeta[] = [
  ...PRIMARY_SUBJECT_METAS,
  ...ALL_OLEVEL_SUBJECT_METAS,
  ...ALL_ALEVEL_SUBJECT_METAS
];

export const ALL_CATALOG_BLUEPRINTS: SbpCatalogBlueprint[] = [
  ...ALL_PRIMARY_PROJECTS,
  ...ALL_OLEVEL_PROJECTS,
  ...ALL_ALEVEL_PROJECTS
];

const BLUEPRINTS_BY_SUBJECT_MAP = new Map<string, SbpCatalogBlueprint[]>();
const BLUEPRINTS_BY_GROUP_AND_GRADE_MAP = new Map<string, SbpCatalogBlueprint[]>();
const BLUEPRINT_BY_ID_MAP = new Map<string, SbpCatalogBlueprint>();

for (const bp of ALL_CATALOG_BLUEPRINTS) {
  const existing = BLUEPRINTS_BY_SUBJECT_MAP.get(bp.subjectId);
  if (existing) {
    existing.push(bp);
  } else {
    BLUEPRINTS_BY_SUBJECT_MAP.set(bp.subjectId, [bp]);
  }

  if (bp.level === 'Primary' && bp.gradeLevel) {
    const groupKey = `${bp.subjectGroupId || bp.subjectId}::${bp.gradeLevel}`;
    const byGrade = BLUEPRINTS_BY_GROUP_AND_GRADE_MAP.get(groupKey);
    if (byGrade) {
      byGrade.push(bp);
    } else {
      BLUEPRINTS_BY_GROUP_AND_GRADE_MAP.set(groupKey, [bp]);
    }
  }

  const id = `${bp.subjectId}_${String(bp.index).padStart(3, '0')}`;
  BLUEPRINT_BY_ID_MAP.set(id, bp);
}

export function getSbpSubjectsByLevel(level: SbpOfficialLevel): SbpSubjectMeta[] {
  return ALL_SUBJECT_METAS.filter((m) => m.level === level);
}

export function getSbpBlueprintsForSubject(
  subjectId: string,
  primaryGrade?: PrimaryHbcGrade
): SbpCatalogBlueprint[] {
  if (primaryGrade) {
    return BLUEPRINTS_BY_GROUP_AND_GRADE_MAP.get(`${subjectId}::${primaryGrade}`) || [];
  }
  return BLUEPRINTS_BY_SUBJECT_MAP.get(subjectId) || [];
}

export function getPrimaryGradeCounts(): Record<PrimaryHbcGrade, number> {
  const counts = {} as Record<PrimaryHbcGrade, number>;
  for (const grade of PRIMARY_HBC_GRADES) {
    counts[grade] = 0;
  }
  for (const bp of ALL_PRIMARY_PROJECTS) {
    const grade = bp.gradeLevel || 'Grade 7';
    counts[grade] = (counts[grade] || 0) + 1;
  }
  return counts;
}

export function searchSbpBlueprints(
  level: SbpOfficialLevel,
  subjectId: string,
  query: string,
  primaryGrade?: PrimaryHbcGrade
): SbpCatalogBlueprint[] {
  const baseList =
    subjectId === 'ALL'
      ? ALL_CATALOG_BLUEPRINTS.filter(
          (bp) => bp.level === level && (!primaryGrade || bp.gradeLevel === primaryGrade)
        )
      : getSbpBlueprintsForSubject(subjectId, primaryGrade);

  const q = query.trim().toLowerCase();
  if (!q) return baseList;

  return baseList.filter((bp) => {
    const hay = `${bp.index} ${bp.title} ${bp.subject} ${bp.theme} ${bp.gradeBand} ${bp.gradeLevel || ''} ${bp.setting} ${bp.materialsList
      .map((m) => m.item)
      .join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
}

export function getOfficialSbpProjectById(projectId: string): OfficialSbpProject | null {
  const bp = BLUEPRINT_BY_ID_MAP.get(projectId);
  if (!bp) return null;
  return assembleOfficialSbpProject(bp);
}

export function getOfficialSbpProjectFromBlueprint(bp: SbpCatalogBlueprint): OfficialSbpProject {
  return assembleOfficialSbpProject(bp);
}

export function getSbpCatalogTotals(): {
  total: number;
  primary: number;
  primaryGrade7: number;
  primaryEcdToGrade6: number;
  oLevel: number;
  aLevel: number;
} {
  return {
    total: ALL_CATALOG_BLUEPRINTS.length,
    primary: ALL_PRIMARY_PROJECTS.length,
    primaryGrade7: ALL_PRIMARY_GRADE7_PROJECTS.length,
    primaryEcdToGrade6: PRIMARY_INFANT_PROJECTS.length + PRIMARY_JUNIOR_PROJECTS.length,
    oLevel: ALL_OLEVEL_PROJECTS.length,
    aLevel: ALL_ALEVEL_PROJECTS.length
  };
}
