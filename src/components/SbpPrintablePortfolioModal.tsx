import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';
import {
  SBP_OFFICIAL_MARKING_CRITERIA,
  type OfficialSbpProject,
  type SbpCoverPersonalization
} from '../data/sbpCatalogTypes';

interface SbpPrintablePortfolioModalProps {
  project: OfficialSbpProject;
  cover?: Partial<SbpCoverPersonalization>;
  onClose: () => void;
}

export const SbpPrintablePortfolioModal: React.FC<SbpPrintablePortfolioModalProps> = ({
  project,
  cover,
  onClose
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleTriggerPrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const candidateDisplay = cover?.candidateName?.trim() || '_______________________________';
  const schoolDisplay = cover?.schoolName?.trim() || '_______________________________';
  const gradeDisplay =
    cover?.gradeOrForm?.trim() || project.gradeLevel || project.gradeBand || '_____________________';
  const termDisplay = cover?.yearTerm?.trim() || '_____________________';

  const overlay = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sbp-print-sheet-title"
      className="sbp-print-overlay fixed inset-0 z-50 bg-[#040814]/90 backdrop-blur-sm overflow-y-auto p-3 sm:p-6"
    >
      {/* Screen-Only Action Bar */}
      <div className="sbp-print-toolbar max-w-4xl mx-auto mb-4 rounded-xl bg-[#0e1628] border border-white/[0.12] px-4 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-2 z-10 shadow-xl">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-bold text-white truncate">
            Official MoPSE Portfolio Sheet · #{String(project.index).padStart(3, '0')}
          </p>
          <p className="text-[11px] text-slate-400">
            Print to paper or select &ldquo;Save as PDF&rdquo; in your device print sheet
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTriggerPrint}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#040814] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close print preview"
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Formal Ink-on-Paper Official Zimbabwe MoPSE Dossier */}
      <article className="sbp-print-sheet max-w-4xl mx-auto rounded-2xl bg-white text-slate-900 border border-slate-300 shadow-2xl p-6 sm:p-10 space-y-6">
        {/* Official Cover Header */}
        <header className="border-b-2 border-slate-900 pb-5 space-y-3">
          <div className="text-center space-y-1 border-b border-slate-300 pb-3">
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-slate-700">
              Ministry of Primary and Secondary Education (MoPSE) — Republic of Zimbabwe
            </p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Heritage-Based Curriculum (2024–2030) · School-Based Project (SBP) Official Portfolio
            </p>
          </div>

          <h1 id="sbp-print-sheet-title" className="text-xl sm:text-2xl font-bold text-slate-950 leading-snug pt-1">
            Project #{String(project.index).padStart(3, '0')}: {project.title}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs">
            <div className="border border-slate-300 rounded-lg px-3 py-2 bg-slate-50">
              <span className="block text-[10px] font-mono uppercase text-slate-500">Candidate Name</span>
              <span className="font-bold text-slate-900">{candidateDisplay}</span>
            </div>
            <div className="border border-slate-300 rounded-lg px-3 py-2 bg-slate-50">
              <span className="block text-[10px] font-mono uppercase text-slate-500">School / Centre Name</span>
              <span className="font-bold text-slate-900">{schoolDisplay}</span>
            </div>
            <div className="border border-slate-300 rounded-lg px-3 py-2 bg-slate-50">
              <span className="block text-[10px] font-mono uppercase text-slate-500">Learning Area &amp; Code</span>
              <span className="font-bold text-slate-900">
                {project.subject} ({project.syllabusCode})
              </span>
            </div>
            <div className="border border-slate-300 rounded-lg px-3 py-2 bg-slate-50">
              <span className="block text-[10px] font-mono uppercase text-slate-500">Level, Class &amp; Term</span>
              <span className="font-bold text-slate-900">
                {project.level} · {gradeDisplay} · {termDisplay}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-700 pt-1">
            <span>Official ZIMSEC / MoPSE Format (Stages 01–06)</span>
            <span>Weighting: 50 Marks (20% Continuous Assessment + 80% Exam)</span>
          </div>
        </header>

        {/* Stages 01 – 06 */}
        <div className="space-y-6">
          {project.stages.map((stage) => (
            <section key={stage.stepNumber} className="space-y-3 border-b border-slate-200 pb-5">
              <div className="sbp-print-avoid-break flex items-baseline justify-between gap-2 border-b border-slate-300 pb-1.5">
                <h2 className="text-base font-bold text-slate-950">
                  Stage {stage.stepNumber}: {stage.title}
                </h2>
                <span className="text-xs font-mono font-bold tabular-nums text-slate-800">
                  [{stage.maxMarks} Marks]
                </span>
              </div>

              <div className="space-y-3">
                {stage.subsections.map((sub) => (
                  <div key={sub.code} className="sbp-print-avoid-break space-y-1">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                      {sub.code} {sub.heading}
                    </h3>
                    <p className="text-sm text-slate-900 whitespace-pre-line leading-relaxed">
                      {sub.body}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Official MoPSE 50-Mark Assessor Marking Grid */}
        <section className="sbp-print-avoid-break space-y-3 pt-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-950">
              Official MoPSE 50-Mark Assessment &amp; Moderation Grid
            </h2>
            <span className="text-xs font-mono font-bold tabular-nums text-slate-900">
              Total: _____ / 50
            </span>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border border-slate-300 text-slate-800">
                <th className="py-2 px-2.5 w-16 border-r border-slate-300 font-mono">Stage</th>
                <th className="py-2 px-3 border-r border-slate-300">Official Assessment Criterion</th>
                <th className="py-2 px-2.5 w-20 text-right font-mono border-r border-slate-300">Max</th>
                <th className="py-2 px-2.5 w-20 text-center font-mono">Score</th>
              </tr>
            </thead>
            <tbody>
              {SBP_OFFICIAL_MARKING_CRITERIA.map((row, idx) => (
                <tr key={idx} className="border border-slate-300">
                  <td className="py-2 px-2.5 font-mono font-bold border-r border-slate-300">
                    Stage {row.stage}
                  </td>
                  <td className="py-2 px-3 border-r border-slate-300 text-slate-900">
                    {row.criterion}
                  </td>
                  <td className="py-2 px-2.5 text-right font-mono tabular-nums font-bold border-r border-slate-300 text-slate-900">
                    {row.marks}
                  </td>
                  <td className="py-2 px-2.5 text-center font-mono text-slate-500">
                    _____
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 text-xs text-slate-700">
            <div className="border-t border-slate-400 pt-1.5">
              Candidate Signature &amp; Date
            </div>
            <div className="border-t border-slate-400 pt-1.5">
              Subject Teacher / Facilitator Sign &amp; Date
            </div>
            <div className="border-t border-slate-400 pt-1.5">
              Head of Department / School Stamp
            </div>
          </div>
        </section>
      </article>
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(overlay, document.body);
};
