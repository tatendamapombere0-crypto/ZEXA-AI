import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  Copy,
  Crown,
  FileText,
  Lock,
  Printer,
  Save
} from 'lucide-react';
import { StorageManager } from '../lib/storage';
import { SubscriptionStatus } from '../types';
import {
  PRIMARY_HBC_GRADES,
  SBP_OFFICIAL_MARKING_CRITERIA,
  normalizeToOfficialSbpLevel,
  type PrimaryHbcGrade
} from '../data/sbpCatalogTypes';
import { formatOfficialSbpMarkdown } from '../data/sbpOfficialAssembler';
import {
  ALL_PRIMARY_PROJECTS,
  getOfficialSbpProjectFromBlueprint,
  getPrimaryGradeCounts,
  getSbpBlueprintsForSubject,
  getSbpSubjectsByLevel
} from '../data/sbpReadyCatalog';
import { SbpPrintablePortfolioModal } from './SbpPrintablePortfolioModal';

interface SbpBuilderWorkspaceProps {
  contentLevel: string;
  country: string;
  isSubscribed?: boolean;
  subscriptionStatus?: SubscriptionStatus;
  onOpenPremium?: () => void;
  onAskZexa?: (question: string) => void;
  onRevisionUpdated?: () => void;
}

export const SbpBuilderWorkspace: React.FC<SbpBuilderWorkspaceProps> = ({
  contentLevel,
  country = 'Zimbabwe',
  isSubscribed,
  subscriptionStatus,
  onOpenPremium,
  onRevisionUpdated
}) => {
  // Strictly lock to the student's active level only (Primary, O-Level, or A-Level)
  const activeLevel = normalizeToOfficialSbpLevel(contentLevel);
  const subjectsForLevel = useMemo(() => getSbpSubjectsByLevel(activeLevel), [activeLevel]);
  const hasHbcAccess =
    typeof isSubscribed === 'boolean' ? isSubscribed : StorageManager.canAccessHbcProjects();

  const [selectedPrimaryGrade, setSelectedPrimaryGrade] = useState<PrimaryHbcGrade | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showPrintPreview, setShowPrintPreview] = useState<boolean>(false);

  const workspaceTopRef = useRef<HTMLDivElement>(null);

  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  const [saveNotice, setSaveNotice] = useState<string>('');

  const primaryGradeCounts = useMemo(() => getPrimaryGradeCounts(), []);

  // Reset grade, subject & project drill-down whenever the app's education level changes
  useEffect(() => {
    setSelectedPrimaryGrade(null);
    setSelectedSubjectId(null);
    setSelectedProjectId(null);
    setShowPrintPreview(false);
  }, [activeLevel]);

  // Always start at top when logging into a subject, switching Primary grade, or opening a project dossier
  useEffect(() => {
    const mainEl = workspaceTopRef.current?.closest('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'auto' });
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [selectedSubjectId, selectedProjectId, activeLevel, selectedPrimaryGrade]);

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
    () =>
      currentSubjectMeta
        ? getSbpBlueprintsForSubject(
            currentSubjectMeta.id,
            activeLevel === 'Primary' ? (selectedPrimaryGrade ?? 'Grade 7') : undefined
          )
        : [],
    [currentSubjectMeta, activeLevel, selectedPrimaryGrade]
  );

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

  const totalProjectsInActiveLevel =
    activeLevel === 'Primary' ? ALL_PRIMARY_PROJECTS.length : subjectsForLevel.length * 100;

  if (!hasHbcAccess) {
    return (
      <div
        ref={workspaceTopRef}
        data-testid="hbc-subscription-gate"
        className="max-w-2xl mx-auto py-4 sm:py-8 animate-fadeIn"
      >
        <div className="rounded-3xl bg-[#0e1628]/95 border border-amber-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.55)] p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-amber-300" />
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-amber-300 font-bold">
              Unlimited Access Required
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Zimbabwe MoPSE {activeLevel} HBC Projects
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg mx-auto">
              You are currently on Basic Access for this school term. Upgrade to Unlimited Access to unlock {totalProjectsInActiveLevel.toLocaleString()} complete official 6-stage ZIMSEC {activeLevel === 'Primary' ? 'Primary (ECD to Grade 7)' : activeLevel} School-Based Projects across {subjectsForLevel.length} subjects (also unlocked for everyone during school holidays).
            </p>
          </div>

          <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenPremium?.()}
              className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg transition-colors active:scale-98"
            >
              <Crown className="w-4 h-4 shrink-0" />
              <span>Upgrade to Unlimited Access</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSelectPrimaryGrade = (grade: PrimaryHbcGrade) => {
    setSelectedPrimaryGrade(grade);
    setSelectedSubjectId(null);
    setSelectedProjectId(null);
    setShowPrintPreview(false);
  };

  const handleExitPrimaryGrade = () => {
    setSelectedPrimaryGrade(null);
    setSelectedSubjectId(null);
    setSelectedProjectId(null);
    setShowPrintPreview(false);
  };

  const handleEnterSubject = (subjId: string) => {
    setSelectedSubjectId(subjId);
    setSelectedProjectId(null);
  };

  const handleExitSubject = () => {
    setSelectedSubjectId(null);
    setSelectedProjectId(null);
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
    const gradePrefix = assembledProject.gradeLevel ? `${assembledProject.gradeLevel} ` : '';
    StorageManager.saveNote({
      title: `MoPSE SBP ${gradePrefix}#${String(assembledProject.index).padStart(3, '0')} · ${assembledProject.title}`,
      content: md,
      subject: assembledProject.subject,
      country: country || 'Zimbabwe'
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
            <span>
              Back to {assembledProject.gradeLevel ? `${assembledProject.gradeLevel} ` : ''}
              {assembledProject.subject} Projects
            </span>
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
                MoPSE ZIMBABWE · {assembledProject.level.toUpperCase()}
                {assembledProject.gradeLevel ? ` (${assembledProject.gradeLevel.toUpperCase()})` : ''} ·{' '}
                {assembledProject.subject.toUpperCase()} ({assembledProject.syllabusCode})
              </span>
              <span>
                PROJECT #{String(assembledProject.index).padStart(3, '0')} · 50 MARKS (20% SBP)
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-bold text-white tracking-tight leading-snug">
              {assembledProject.title}
            </h2>
            <p className="text-xs text-slate-400">
              Official ZIMSEC Heritage-Based Curriculum Portfolio · {assembledProject.gradeBand} · Complete Stages 01–06 Combined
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
  // VIEW 2: LOGGED INTO SELECTED SUBJECT -> SHOW READY PROJECTS FOR LEVEL/GRADE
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
              <span>All {activeLevel === 'Primary' ? selectedPrimaryGrade : activeLevel} Subjects</span>
            </button>

            <span className="font-mono text-xs text-emerald-300 font-bold tabular-nums">
              {allSubjectBlueprints.length} Complete Official Projects Ready
            </span>
          </div>

          <div className="pt-3 border-t border-white/[0.08] space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>
                {activeLevel === 'Primary' && selectedPrimaryGrade
                  ? `${selectedPrimaryGrade.toUpperCase()} · `
                  : ''}
                {activeLevel.toUpperCase()} · SYLLABUS {currentSubjectMeta.syllabusCode}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              {currentSubjectMeta.subject}
            </h2>
            <p className="text-xs text-slate-400">{currentSubjectMeta.focusSummary}</p>
          </div>
        </div>

        {/* Project List Cards for This Subject & Grade */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {allSubjectBlueprints.map((bp) => {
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
                  <span className="text-slate-400 truncate">
                    {bp.gradeLevel ? `${bp.gradeLevel} · ${bp.setting}` : bp.setting}
                  </span>
                  <span className="font-semibold text-cyan-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Official Project</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // VIEW 1A: PRIMARY GRADE LOGIN SCREEN (ECD – GRADE 7)
  // Once a grade is picked, user logs into that grade & switcher disappears.
  // ============================================================================
  if (activeLevel === 'Primary' && !selectedPrimaryGrade) {
    return (
      <div ref={workspaceTopRef} className="space-y-5 animate-fadeIn">
        <div className="rounded-2xl bg-[#0e1628]/90 border border-white/[0.08] p-4 sm:p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Zimbabwe MoPSE Primary HBC Projects
            </h2>
            <span className="font-mono text-xs font-bold tabular-nums text-emerald-300">
              {ALL_PRIMARY_PROJECTS.length.toLocaleString()} Ready Projects · ECD – Grade 7
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Select your Primary grade below to open its official 6-stage Heritage-Based Curriculum projects across all {subjectsForLevel.length} learning areas.
          </p>
        </div>

        <div
          data-testid="primary-grade-switcher"
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          {PRIMARY_HBC_GRADES.map((grade) => {
            const gradeCount = primaryGradeCounts[grade];
            const bandLabel =
              grade === 'ECD' || grade === 'Grade 1' || grade === 'Grade 2'
                ? 'Infant School'
                : 'Junior School';
            return (
              <button
                key={grade}
                type="button"
                data-testid={`primary-grade-btn-${grade.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => handleSelectPrimaryGrade(grade)}
                className="min-h-[116px] text-left rounded-2xl p-4 bg-[#0e1628]/90 hover:bg-[#131e36] border border-white/[0.08] hover:border-cyan-400/50 transition-colors flex flex-col justify-between gap-3 group"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-slate-400">{bandLabel}</span>
                    <span className="text-emerald-300 font-bold whitespace-nowrap tabular-nums">
                      {gradeCount} Projects
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-cyan-200 transition-colors">
                    {grade}
                  </h3>
                </div>

                <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-cyan-300">
                  <span>Enter {grade}</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // VIEW 1B: LOGGED INTO SELECTED GRADE OR LEVEL -> SUBJECT DIRECTORY
  // ============================================================================
  const activePrimaryGrade = activeLevel === 'Primary' ? selectedPrimaryGrade! : null;
  const totalProjectsInCurrentScope = activePrimaryGrade
    ? primaryGradeCounts[activePrimaryGrade]
    : subjectsForLevel.length * 100;

  return (
    <div ref={workspaceTopRef} className="space-y-5 animate-fadeIn">
      <div className="rounded-2xl bg-[#0e1628]/90 border border-white/[0.08] p-4 sm:p-5 space-y-3">
        {activePrimaryGrade && (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
            <button
              type="button"
              onClick={handleExitPrimaryGrade}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-slate-200 inline-flex items-center gap-2 transition-colors w-fit whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-400" />
              <span>All Primary Grades</span>
            </button>
            <span className="font-mono text-xs font-bold tabular-nums text-emerald-300">
              {totalProjectsInCurrentScope} Complete Projects · {subjectsForLevel.length} Subjects
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            Zimbabwe MoPSE {activePrimaryGrade || activeLevel} HBC Projects
          </h2>
          {!activePrimaryGrade && (
            <span className="font-mono text-xs font-bold tabular-nums text-emerald-300">
              {totalProjectsInCurrentScope} Ready Projects · {subjectsForLevel.length} Subjects
            </span>
          )}
        </div>

        <p className="text-xs text-slate-400">
          Select {activePrimaryGrade ? `a ${activePrimaryGrade}` : `an ${activeLevel}`} learning area below to open its{' '}
          {activePrimaryGrade === 'Grade 7' || !activePrimaryGrade ? '100' : '15'} complete official 6-stage ZIMSEC projects.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {subjectsForLevel.map((subj) => {
          const countForSubject = activePrimaryGrade
            ? getSbpBlueprintsForSubject(subj.id, activePrimaryGrade).length
            : 100;
          return (
            <button
              key={subj.id}
              type="button"
              onClick={() => handleEnterSubject(subj.id)}
              className="min-h-[124px] text-left rounded-2xl p-4 bg-[#0e1628]/90 hover:bg-[#131e36] border border-white/[0.08] hover:border-cyan-400/50 transition-colors flex flex-col justify-between gap-3 group"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-cyan-300 truncate">
                    {activePrimaryGrade ? `${activePrimaryGrade} · ` : ''}Syllabus {subj.syllabusCode}
                  </span>
                  <span className="text-emerald-300 font-bold whitespace-nowrap shrink-0 tabular-nums">
                    {countForSubject} Projects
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
                <span>
                  Open {countForSubject} {activePrimaryGrade ? `${activePrimaryGrade} ` : ''}Projects
                </span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
