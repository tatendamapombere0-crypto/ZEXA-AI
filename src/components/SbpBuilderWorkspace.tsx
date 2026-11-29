import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  Copy,
  FileText,
  Printer,
  Save,
  Search
} from 'lucide-react';
import { StorageManager } from '../lib/storage';
import {
  SBP_OFFICIAL_MARKING_CRITERIA,
  normalizeToOfficialSbpLevel
} from '../data/sbpCatalogTypes';
import { formatOfficialSbpMarkdown } from '../data/sbpOfficialAssembler';
import {
  getOfficialSbpProjectFromBlueprint,
  getSbpBlueprintsForSubject,
  getSbpSubjectsByLevel,
  searchSbpBlueprints
} from '../data/sbpReadyCatalog';
import { SbpPrintablePortfolioModal } from './SbpPrintablePortfolioModal';

interface SbpBuilderWorkspaceProps {
  contentLevel: string;
  country: string;
  onAskZexa?: (question: string) => void;
  onRevisionUpdated?: () => void;
}

const RANGE_CHUNKS = [
  { id: '1-25', label: '#001–025', min: 1, max: 25 },
  { id: '26-50', label: '#026–050', min: 26, max: 50 },
  { id: '51-75', label: '#051–075', min: 51, max: 75 },
  { id: '76-100', label: '#076–100', min: 76, max: 100 }
] as const;

export const SbpBuilderWorkspace: React.FC<SbpBuilderWorkspaceProps> = ({
  contentLevel,
  onRevisionUpdated
}) => {
  // Strictly lock to the student's active level only (Primary, O-Level, or A-Level)
  const activeLevel = normalizeToOfficialSbpLevel(contentLevel);
  const subjectsForLevel = useMemo(() => getSbpSubjectsByLevel(activeLevel), [activeLevel]);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeRangeId, setActiveRangeId] = useState<(typeof RANGE_CHUNKS)[number]['id']>('1-25');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showPrintPreview, setShowPrintPreview] = useState<boolean>(false);

  const workspaceTopRef = useRef<HTMLDivElement>(null);

  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [saveNotice, setSaveNotice] = useState<string>('');

  // Reset subject & project drill-down whenever the app's education level changes
  useEffect(() => {
    setSelectedSubjectId(null);
    setSelectedProjectId(null);
    setSearchQuery('');
    setActiveRangeId('1-25');
    setShowPrintPreview(false);
  }, [activeLevel]);

  // Always start at top when logging into a subject or opening a project dossier
  useEffect(() => {
    const mainEl = workspaceTopRef.current?.closest('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [selectedSubjectId, selectedProjectId, activeLevel]);

  useEffect(() => {
    if (!saveNotice) return;
    const t = setTimeout(() => setSaveNotice(''), 2400);
    return () => clearTimeout(t);
  }, [saveNotice]);

  const currentSubjectMeta = useMemo(
    () => subjectsForLevel.find((s) => s.id === selectedSubjectId) || null,
    [subjectsForLevel, selectedSubjectId]
  );

  const allSubjectBlueprints = useMemo(
    () => (currentSubjectMeta ? getSbpBlueprintsForSubject(currentSubjectMeta.id) : []),
    [currentSubjectMeta]
  );

  const filteredBlueprints = useMemo(() => {
    if (!currentSubjectMeta) return [];
    const matching = searchSbpBlueprints(activeLevel, currentSubjectMeta.id, searchQuery);
    if (searchQuery.trim().length > 0) return matching;
    const range = RANGE_CHUNKS.find((r) => r.id === activeRangeId) || RANGE_CHUNKS[0];
    return matching.filter((bp) => bp.index >= range.min && bp.index <= range.max);
  }, [activeLevel, currentSubjectMeta, searchQuery, activeRangeId]);

  const activeBlueprint = useMemo(() => {
    if (!selectedProjectId || !currentSubjectMeta) return null;
    return (
      allSubjectBlueprints.find(
        (bp) => `${bp.subjectId}_${String(bp.index).padStart(3, '0')}` === selectedProjectId
      ) || null
    );
  }, [allSubjectBlueprints, currentSubjectMeta, selectedProjectId]);

  const assembledProject = useMemo(
    () => (activeBlueprint ? getOfficialSbpProjectFromBlueprint(activeBlueprint) : null),
    [activeBlueprint]
  );

  const handleEnterSubject = (subjId: string) => {
    setSelectedSubjectId(subjId);
    setSelectedProjectId(null);
    setSearchQuery('');
    setActiveRangeId('1-25');
  };

  const handleExitSubject = () => {
    setSelectedSubjectId(null);
    setSelectedProjectId(null);
    setSearchQuery('');
    setActiveRangeId('1-25');
  };

  const handleCopyFullDossier = async () => {
    if (!assembledProject) return;
    const md = formatOfficialSbpMarkdown(assembledProject);
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(md);
      }
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2200);
    } catch {
      setSaveNotice('Saved instead—open Notes to copy');
    }
  };

  const handleSaveToNotes = () => {
    if (!assembledProject) return;
    const md = formatOfficialSbpMarkdown(assembledProject);
    StorageManager.saveNote({
      title: `MoPSE SBP #${String(assembledProject.index).padStart(3, '0')} · ${assembledProject.title}`,
      content: md,
      subject: assembledProject.subject,
      country: 'Zimbabwe'
    });
    setSaveNotice('Saved full project to Revision Notes');
    if (onRevisionUpdated) onRevisionUpdated();
  };

  // ============================================================================
  // VIEW 3: SELECTED PROJECT — ALL 6 OFFICIAL ZIMSEC STAGES COMBINED AS ONE
  // ============================================================================
  if (currentSubjectMeta && assembledProject) {
    return (
      <div ref={workspaceTopRef} className="space-y-5 animate-fadeIn">
        {/* Top Action & Export Strip */}
        <div className="rounded-2xl bg-[#0e1628]/95 border border-white/[0.08] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedProjectId(null)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-slate-200 inline-flex items-center gap-2 transition-colors w-fit whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>Back to {assembledProject.subject} Projects</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPrintPreview(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#040814] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save Official PDF</span>
            </button>
            <button
              type="button"
              onClick={handleSaveToNotes}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-slate-100 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5 text-cyan-400" />
              <span>Save to Notes</span>
            </button>
            <button
              type="button"
              onClick={handleCopyFullDossier}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {copySuccess ? (
                <>
                  <ClipboardCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copied Dossier</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy Full Project</span>
                </>
              )}
            </button>
          </div>
        </div>

        {saveNotice && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-4 py-2 text-xs font-semibold text-emerald-300">
            {saveNotice}
          </div>
        )}

        {/* Single Combined Official Zimbabwe ZIMSEC MoPSE Dossier (All 6 Stages Viewed Together) */}
        <article className="rounded-2xl bg-[#0e1628]/95 border border-white/[0.08] p-5 sm:p-7 space-y-7">
          {/* Clean Official Project Header (Zero Grade/Theme/Cost/Cover Form Clutter) */}
          <header className="space-y-2 pb-5 border-b border-white/[0.1]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-cyan-300 tabular-nums">
              <span>
                MoPSE ZIMBABWE · {assembledProject.level.toUpperCase()} · {assembledProject.subject.toUpperCase()} ({assembledProject.syllabusCode})
              </span>
              <span>
                PROJECT #{String(assembledProject.index).padStart(3, '0')} · 50 MARKS (20% SBP)
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight leading-snug">
              {assembledProject.title}
            </h2>
            <p className="text-xs text-slate-400">
              Official ZIMSEC Heritage-Based Curriculum Portfolio · Complete Stages 01–06 Combined
            </p>
          </header>

          {/* All 6 Official Stages Combined Under One Unified Dossier, Clearly Visible in Stages */}
          <div className="space-y-8">
            {assembledProject.stages.map((stage, stageIdx) => (
              <section
                key={stage.stepNumber}
                aria-label={`Stage ${stage.stepNumber}: ${stage.title}`}
                className={stageIdx > 0 ? 'pt-7 border-t border-white/[0.1] space-y-4' : 'space-y-4'}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                    Stage {stage.stepNumber}: {stage.title}
                  </h3>
                  <span className="font-mono text-xs font-bold tabular-nums text-cyan-300">
                    {stage.maxMarks} Marks
                  </span>
                </div>

                <div className="space-y-3.5">
                  {stage.subsections.map((sub) => (
                    <div
                      key={sub.code}
                      className="rounded-xl bg-[#080d1a]/85 border border-white/[0.06] p-4 space-y-1.5"
                    >
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wide text-cyan-300">
                        {sub.code} {sub.heading}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed">
                        {sub.body}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Official MoPSE 50-Mark Assessment & Moderation Table */}
          <section className="pt-7 border-t border-white/[0.1] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-white">
                Official MoPSE 50-Mark Marking Allocation
              </h3>
              <span className="font-mono text-xs font-bold tabular-nums text-emerald-300">
                Total: 50 Marks (20% SBP)
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#080d1a] text-slate-400 border border-white/[0.08]">
                    <th className="py-2.5 px-3 font-mono w-24">Stage</th>
                    <th className="py-2.5 px-3">Assessment Criterion</th>
                    <th className="py-2.5 px-3 text-right font-mono w-20">Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {SBP_OFFICIAL_MARKING_CRITERIA.map((row, idx) => (
                    <tr key={idx} className="border border-white/[0.06] text-slate-200">
                      <td className="py-2 px-3 font-mono text-cyan-300">Stage {row.stage}</td>
                      <td className="py-2 px-3">{row.criterion}</td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-white">
                        {row.marks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </article>

        {showPrintPreview && (
          <SbpPrintablePortfolioModal
            project={assembledProject}
            onClose={() => setShowPrintPreview(false)}
          />
        )}
      </div>
    );
  }

  // ============================================================================
  // VIEW 2: LOGGED INTO SELECTED SUBJECT -> SHOW ITS 100 READY PROJECTS
  // ============================================================================
  if (currentSubjectMeta) {
    return (
      <div ref={workspaceTopRef} className="space-y-5 animate-fadeIn">
        {/* Subject Top Bar */}
        <div className="rounded-2xl bg-[#0e1628]/90 border border-white/[0.08] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleExitSubject}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-slate-200 inline-flex items-center gap-2 transition-colors w-fit whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-400" />
              <span>All {activeLevel} Subjects</span>
            </button>

            <span className="font-mono text-xs text-emerald-300 font-bold tabular-nums">
              {allSubjectBlueprints.length} Complete Official Projects Ready
            </span>
          </div>

          <div className="pt-3 border-t border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {activeLevel.toUpperCase()} · SYLLABUS {currentSubjectMeta.syllabusCode}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {currentSubjectMeta.subject}
              </h2>
              <p className="text-xs text-slate-400">{currentSubjectMeta.focusSummary}</p>
            </div>

            {/* Search 100 Projects Inside Selected Subject */}
            <div className="relative w-full md:w-80 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${currentSubjectMeta.subject} projects...`}
                aria-label={`Search ${currentSubjectMeta.subject} projects`}
                className="w-full min-h-[44px] pl-9 pr-3 py-2 rounded-xl bg-[#080d1a] border border-white/[0.1] focus:border-cyan-400 focus:outline-none text-xs text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* Range Tabs (#001-025, #026-050, #051-075, #076-100) */}
          {!searchQuery.trim() && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {RANGE_CHUNKS.map((chunk) => {
                const active = activeRangeId === chunk.id;
                return (
                  <button
                    key={chunk.id}
                    type="button"
                    onClick={() => setActiveRangeId(chunk.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl font-mono text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                        : 'bg-[#080d1a] border-white/[0.08] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Projects {chunk.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Project List Cards for This Subject */}
        {filteredBlueprints.length === 0 ? (
          <div className="rounded-2xl bg-[#0e1628]/85 border border-white/[0.08] p-8 text-center space-y-3">
            <p className="text-xs sm:text-sm text-slate-300">
              No project matched &ldquo;{searchQuery}&rdquo; in {currentSubjectMeta.subject}.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#040814] text-xs font-bold"
            >
              Show All 100 Projects
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredBlueprints.map((bp) => {
              const projectId = `${bp.subjectId}_${String(bp.index).padStart(3, '0')}`;
              return (
                <button
                  key={projectId}
                  type="button"
                  onClick={() => setSelectedProjectId(projectId)}
                  className="text-left rounded-2xl bg-[#0e1628]/90 hover:bg-[#131e36] border border-white/[0.08] hover:border-cyan-500/45 p-4 transition-colors space-y-2.5 flex flex-col justify-between min-h-[112px]"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-cyan-300 font-bold tabular-nums">
                        PROJECT #{String(bp.index).padStart(3, '0')}
                      </span>
                      <span className="text-slate-400 shrink-0 tabular-nums">
                        Stages 01–06 · 50 Marks
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white leading-snug">
                      {bp.title.replace(/\*([A-Za-z][A-Za-z\s/'-]{1,45})\*/g, '$1')}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {bp.problemDetail.replace(/\*([A-Za-z][A-Za-z\s/'-]{1,45})\*/g, '$1')}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-400 truncate">{bp.setting}</span>
                    <span className="font-semibold text-cyan-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Official Project</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // VIEW 1: SUBJECT DIRECTORY FOR ACTIVE LEVEL ONLY (NO OTHER LEVELS SHOWN)
  // ============================================================================
  const totalProjectsInActiveLevel = subjectsForLevel.length * 100;

  return (
    <div ref={workspaceTopRef} className="space-y-5 animate-fadeIn">
      <div className="rounded-2xl bg-[#0e1628]/90 border border-white/[0.08] p-4 sm:p-5 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            Zimbabwe MoPSE {activeLevel} HBC Projects
          </h2>
          <span className="font-mono text-xs font-bold tabular-nums text-emerald-300">
            {totalProjectsInActiveLevel} Ready Projects · {subjectsForLevel.length} Subjects
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Select a {activeLevel} learning area below to open its 100 complete official 6-stage ZIMSEC projects.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {subjectsForLevel.map((subj) => (
          <button
            key={subj.id}
            type="button"
            onClick={() => handleEnterSubject(subj.id)}
            className="min-h-[124px] text-left rounded-2xl p-4 bg-[#0e1628]/90 hover:bg-[#131e36] border border-white/[0.08] hover:border-cyan-400/50 transition-colors flex flex-col justify-between gap-3 group"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="text-cyan-300 truncate">
                  Syllabus {subj.syllabusCode}
                </span>
                <span className="text-emerald-300 font-bold whitespace-nowrap shrink-0">
                  100 Projects
                </span>
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-cyan-200 transition-colors leading-snug">
                {subj.subject}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {subj.focusSummary}
              </p>
            </div>

            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-cyan-300">
              <span>Open 100 Ready Projects</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
