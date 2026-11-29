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
import type {
  OfficialSbpProject,
  SbpCatalogBlueprint,
  SbpOfficialLevel,
  SbpSubjectMeta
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

export const PRIMARY_SUBJECT_METAS: SbpSubjectMeta[] = [
  PRIMARY_ENGLISH_META,
  PRIMARY_MATHS_META,
  PRIMARY_INDIGENOUS_META,
  PRIMARY_SCITECH_META,
  PRIMARY_SOCIAL_META,
  PRIMARY_PEA_META
];

export const ALL_PRIMARY_PROJECTS: SbpCatalogBlueprint[] = [
  ...PRIMARY_ENGLISH_PROJECTS,
  ...PRIMARY_MATHS_PROJECTS,
  ...PRIMARY_INDIGENOUS_PROJECTS,
  ...PRIMARY_SCITECH_PROJECTS,
  ...PRIMARY_SOCIAL_PROJECTS,
  ...PRIMARY_PEA_PROJECTS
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
const BLUEPRINT_BY_ID_MAP = new Map<string, SbpCatalogBlueprint>();

for (const bp of ALL_CATALOG_BLUEPRINTS) {
  const existing = BLUEPRINTS_BY_SUBJECT_MAP.get(bp.subjectId);
  if (existing) {
    existing.push(bp);
  } else {
    BLUEPRINTS_BY_SUBJECT_MAP.set(bp.subjectId, [bp]);
  }
  const id = `${bp.subjectId}_${String(bp.index).padStart(3, '0')}`;
  BLUEPRINT_BY_ID_MAP.set(id, bp);
}

export function getSbpSubjectsByLevel(level: SbpOfficialLevel): SbpSubjectMeta[] {
  return ALL_SUBJECT_METAS.filter((m) => m.level === level);
}

export function getSbpBlueprintsForSubject(subjectId: string): SbpCatalogBlueprint[] {
  return BLUEPRINTS_BY_SUBJECT_MAP.get(subjectId) || [];
}

export function searchSbpBlueprints(
  level: SbpOfficialLevel,
  subjectId: string,
  query: string
): SbpCatalogBlueprint[] {
  const baseList =
    subjectId === 'ALL'
      ? ALL_CATALOG_BLUEPRINTS.filter((bp) => bp.level === level)
      : getSbpBlueprintsForSubject(subjectId);

  const q = query.trim().toLowerCase();
  if (!q) return baseList;

  return baseList.filter((bp) => {
    const hay = `${bp.index} ${bp.title} ${bp.subject} ${bp.theme} ${bp.gradeBand} ${bp.setting} ${bp.materialsList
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
  oLevel: number;
  aLevel: number;
} {
  return {
    total: ALL_CATALOG_BLUEPRINTS.length,
    primary: ALL_PRIMARY_PROJECTS.length,
    oLevel: ALL_OLEVEL_PROJECTS.length,
    aLevel: ALL_ALEVEL_PROJECTS.length
  };
}
