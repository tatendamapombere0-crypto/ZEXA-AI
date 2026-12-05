import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Award,
  Loader2
} from 'lucide-react';
import { ExamManifestItem, ExamPaper, ExamQuestion } from '../types';
import { ExamStore } from '../lib/examStore';
import { StorageManager } from '../lib/storage';
import { AIEngine } from '../lib/aiEngine';
import { getTierForContentLevel } from '../data/countryEducationLevels';
import { formatMathNotation } from '../lib/mathFormatter';

interface ExamModeViewProps {
  contentLevel: string;
  country?: string;
  onAskZexaQuestion?: (prompt: string, hint?: string) => void;
  onRevisionUpdated?: () => void;
}

/**
 * Structured Answer Renderer for Exam Mode.
 * Formats multi-paragraph Paper 2 explanations, headings, numbered steps, bullets, and mark badges [X marks].
 */
const Paper2AnswerRenderer: React.FC<{ text: string; isZim?: boolean }> = ({ text, isZim = true }) => {
  if (!text) return null;

  const lines = formatMathNotation(text).split('\n');
  const elements: React.ReactNode[] = [];

  const renderInlineMarksAndBold = (str: string) => {
    const cleanStr = formatMathNotation(str);
    const markRegex = /(\[(?:Total:?\s*)?\d+(?:\.\d+)?\s*marks?\])/gi;

    const renderMarkChunk = (chunk: string, keyPrefix: string, isBold: boolean) => {
      const parts = chunk.split(markRegex);
      return parts.map((part, pIdx) => {
        if (part.match(markRegex)) {
          return (
            <span
              key={`${keyPrefix}_mk_${pIdx}`}
              className="inline-flex items-center gap-1 mx-1.5 px-2 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 font-mono text-[11px] font-bold shadow-sm"
            >
              <Award className="w-3 h-3 text-emerald-400" />
              <span>{part.replace(/[\[\]]/g, '')}</span>
            </span>
          );
        }
        if (!part) return null;
        return isBold ? (
          <strong key={`${keyPrefix}_b_${pIdx}`} className="font-bold text-white">
            {part}
          </strong>
        ) : (
          <React.Fragment key={`${keyPrefix}_t_${pIdx}`}>{part}</React.Fragment>
        );
      });
    };

    const boldParts = cleanStr.split(/(\*\*.*?\*\*)/g);
    return boldParts.map((bPart, bIdx) => {
      if (bPart.startsWith('**') && bPart.endsWith('**') && bPart.length > 4) {
        return renderMarkChunk(bPart.slice(2, -2), `bp_${bIdx}`, true);
      }
      return renderMarkChunk(bPart.replace(/\*\*/g, ''), `tp_${bIdx}`, false);
    });
  };

  let inGuidanceCard = false;
  let guidanceLines: string[] = [];
  let guidanceTitle = '';

  const flushGuidanceCard = () => {
    if (inGuidanceCard) {
      elements.push(
        <div
          key={`guidance_${elements.length}`}
          className="my-3 rounded-xl p-4 bg-gradient-to-br from-emerald-950/40 to-slate-900/80 border border-emerald-500/35"
        >
          <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm mb-2 pb-2 border-b border-emerald-500/20">
            <Award className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{guidanceTitle || (isZim ? 'ZIMSEC Mark Scheme Guidance' : 'Mark Scheme Guidance')}</span>
          </div>
          <div className="space-y-2 text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-sans">
            {guidanceLines.map((gl, gIdx) => (
              <div key={gIdx} className="flex items-start gap-2">
                {gl.startsWith('- ') || gl.startsWith('* ') ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                    <span className="flex-1">{renderInlineMarksAndBold(gl.slice(2))}</span>
                  </>
                ) : (
                  <p className="flex-1">{renderInlineMarksAndBold(gl)}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      );
      inGuidanceCard = false;
      guidanceLines = [];
      guidanceTitle = '';
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushGuidanceCard();
      elements.push(<div key={`sp_${index}`} className="h-1.5" />);
      return;
    }

    const lowerLine = trimmed.toLowerCase();
    const isGuidanceHeader =
      lowerLine.includes('examiner mark scheme guidance') ||
      lowerLine.includes('mark scheme guidance') ||
      lowerLine.includes('marking scheme guidance') ||
      lowerLine.includes('key points expected in a full answer');

    if (isGuidanceHeader) {
      flushGuidanceCard();
      inGuidanceCard = true;
      guidanceTitle = trimmed.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
      return;
    }

    if (inGuidanceCard) {
      if (trimmed.startsWith('#')) {
        flushGuidanceCard();
      } else {
        guidanceLines.push(trimmed);
        return;
      }
    }

    if (trimmed.startsWith('### ') || trimmed.startsWith('#### ')) {
      const headingText = trimmed.replace(/^#+\s*/, '');
      elements.push(
        <div
          key={`head_${index}`}
          className="font-bold text-white text-sm sm:text-base tracking-tight pt-2 pb-1 border-b border-cyan-500/20 flex items-center gap-2 mb-1.5"
        >
          <span className="w-1.5 h-4 bg-cyan-400 rounded-full shrink-0" />
          <span className="text-cyan-200">{headingText}</span>
        </div>
      );
      return;
    }

    const stepMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (stepMatch) {
      const num = stepMatch[1];
      const content = stepMatch[2];
      elements.push(
        <div key={`step_${index}`} className="flex items-start gap-3 py-1">
          <span className="w-6 h-6 rounded-lg bg-cyan-950/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
            {num}
          </span>
          <div className="flex-1 text-sm text-slate-200 leading-relaxed pt-0.5">
            {renderInlineMarksAndBold(content)}
          </div>
        </div>
      );
      return;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const content = trimmed.slice(2);
      elements.push(
        <div key={`bullet_${index}`} className="flex items-start gap-2.5 py-0.5 pl-1 text-sm text-slate-200 leading-relaxed">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0 mt-2" />
          <div className="flex-1">{renderInlineMarksAndBold(content)}</div>
        </div>
      );
      return;
    }

    if (
      trimmed.length < 90 &&
      (trimmed.includes('→') ||
        trimmed.includes('±') ||
        trimmed.startsWith('Perimeter =') ||
        trimmed.startsWith('Area =') ||
        trimmed.startsWith('Total Cost =') ||
        trimmed.includes('m²') ||
        trimmed.includes('2H₂O') ||
        trimmed.startsWith('x =')) &&
      !trimmed.startsWith('Question')
    ) {
      elements.push(
        <div
          key={`eq_${index}`}
          className="p-3 my-2 rounded-xl bg-slate-950/80 border border-cyan-500/30 font-mono text-cyan-300 text-xs sm:text-sm tracking-wide overflow-x-auto"
        >
          {trimmed.replace(/\*\*/g, '')}
        </div>
      );
      return;
    }

    elements.push(
      <p key={`p_${index}`} className="my-1.5 text-sm leading-relaxed text-slate-200">
        {renderInlineMarksAndBold(trimmed)}
      </p>
    );
  });

  flushGuidanceCard();

  return <div className="space-y-2.5 select-text">{elements}</div>;
};

export const ExamModeView: React.FC<ExamModeViewProps> = ({
  contentLevel,
  country = 'Zimbabwe',
  onRevisionUpdated
}) => {
  const isZim = StorageManager.isZimbabweAccount(country);
  const hasPack = StorageManager.hasCountryCurriculumPack(country);
  const [papers, setPapers] = useState<ExamManifestItem[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [activePaperItem, setActivePaperItem] = useState<ExamManifestItem | null>(() => {
    try {
      const saved = localStorage.getItem('zexa_active_paper_item');
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed && typeof parsed === 'object' && parsed.id ? parsed : null;
    } catch {
      return null;
    }
  });
  const [activePaper, setActivePaper] = useState<ExamPaper | null>(() => {
    try {
      const saved = localStorage.getItem('zexa_active_paper');
      const parsed = saved ? JSON.parse(saved) : null;
      return parsed && typeof parsed === 'object' && Array.isArray(parsed.questions) ? parsed : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const [currentQIndex, setCurrentQIndex] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('zexa_active_paper_qindex');
      const parsed = saved ? parseInt(saved, 10) : 0;
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    } catch {
      return 0;
    }
  });
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>(() => {
    try {
      const saved = localStorage.getItem('zexa_active_paper_answers');
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  });
  const [revealedQuestions, setRevealedQuestions] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem('zexa_active_paper_revealed');
      const parsed = saved ? JSON.parse(saved) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  });
  const [generatedAnswers, setGeneratedAnswers] = useState<Record<number, string>>({});
  const [loadingAnswerIdx, setLoadingAnswerIdx] = useState<number | null>(null);
  const attemptedRefreshKeysRef = useRef<Set<string>>(new Set());
  const prevScopeRef = useRef<string>(`${country}::${contentLevel}`);

  // Purge legacy v3/v4/v5 caches once on mount
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (
            k &&
            (k.startsWith('zexa_exam_paper_v3_') ||
              k.startsWith('zexa_exam_paper_v4_') ||
              k.startsWith('zexa_exam_paper_v5_'))
          ) {
            localStorage.removeItem(k);
          }
        }
      }
    } catch {}
  }, []);

  // Refresh active paper at most once per manifest key if cached metadata or count mismatches verified manifest
  useEffect(() => {
    if (!activePaper || !activePaperItem || !Array.isArray(activePaper.questions)) return;

    const matchedManifest = papers.find(
      (p) => p.id === activePaperItem.id || p.file === activePaperItem.file
    );
    const targetItem = matchedManifest || activePaperItem;
    const mismatch =
      activePaper.questions.length !== targetItem.questionCount ||
      activePaper.paperName !== targetItem.paperName ||
      activePaper.subject !== targetItem.subject ||
      activePaper.paperCode !== targetItem.paperCode;

    if (!mismatch) return;

    const refreshKey = `${targetItem.id}#${targetItem.questionCount}#${targetItem.paperName}#${targetItem.subject}#${targetItem.paperCode}`;
    if (attemptedRefreshKeysRef.current.has(refreshKey)) {
      return;
    }
    attemptedRefreshKeysRef.current.add(refreshKey);

    let cancelled = false;
    if (
      matchedManifest &&
      (matchedManifest.id !== activePaperItem.id ||
        matchedManifest.file !== activePaperItem.file ||
        matchedManifest.questionCount !== activePaperItem.questionCount ||
        matchedManifest.paperName !== activePaperItem.paperName ||
        matchedManifest.subject !== activePaperItem.subject ||
        matchedManifest.paperCode !== activePaperItem.paperCode)
    ) {
      setActivePaperItem(matchedManifest);
      try {
        localStorage.setItem('zexa_active_paper_item', JSON.stringify(matchedManifest));
      } catch {}
    }

    ExamStore.loadPaperDetails(targetItem).then((refreshed) => {
      if (cancelled) return;
      if (refreshed && Array.isArray(refreshed.questions) && refreshed.questions.length > 0) {
        const alignedPaper: ExamPaper = {
          ...refreshed,
          paperName: targetItem.paperName || refreshed.paperName,
          subject: targetItem.subject || refreshed.subject,
          paperCode: targetItem.paperCode || refreshed.paperCode
        };
        setActivePaper(alignedPaper);
        setCurrentQIndex((prev) => Math.min(prev, Math.max(0, alignedPaper.questions.length - 1)));
        try {
          localStorage.setItem('zexa_active_paper', JSON.stringify(alignedPaper));
        } catch {}
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activePaper, activePaperItem, papers]);

  // Sync session state to localStorage
  useEffect(() => {
    try {
      if (activePaper) {
        localStorage.setItem('zexa_active_paper', JSON.stringify(activePaper));
        localStorage.setItem('zexa_active_paper_qindex', String(currentQIndex));
        localStorage.setItem('zexa_active_paper_answers', JSON.stringify(userAnswers));
        localStorage.setItem('zexa_active_paper_revealed', JSON.stringify(revealedQuestions));
      } else {
        localStorage.removeItem('zexa_active_paper');
        localStorage.removeItem('zexa_active_paper_item');
        localStorage.removeItem('zexa_active_paper_qindex');
        localStorage.removeItem('zexa_active_paper_answers');
        localStorage.removeItem('zexa_active_paper_revealed');
      }
    } catch {}
  }, [activePaper, currentQIndex, userAnswers, revealedQuestions]);

  // Keyboard navigation shortcuts
  useEffect(() => {
    if (!activePaper) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' || e.key === 'n') {
        setCurrentQIndex((prev) => Math.min(activePaper.questions.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'p') {
        setCurrentQIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePaper]);

  useEffect(() => {
    let cancelled = false;
    const nextScope = `${country}::${contentLevel}`;
    const scopeChanged = prevScopeRef.current !== nextScope;
    prevScopeRef.current = nextScope;

    async function loadPapers() {
      setLoading(true);
      if (
        scopeChanged ||
        !hasPack ||
        (!isZim && activePaperItem && ExamStore.isZimbabweSpecificPaper(activePaperItem))
      ) {
        handleExitPaper();
      }
      const subList = await ExamStore.getSubjects(contentLevel, country);
      if (cancelled) return;
      setSubjects(subList.length > 0 ? ['All', ...subList] : []);
      setSelectedSubject('All');

      const paperList = await ExamStore.getPapers(contentLevel, undefined, country);
      if (cancelled) return;
      setPapers(paperList);
      setLoading(false);
    }
    loadPapers();
    return () => {
      cancelled = true;
    };
  }, [contentLevel, country, isZim, hasPack]);

  const handleSelectPaper = async (item: ExamManifestItem) => {
    setLoading(true);
    setActivePaperItem(item);
    try {
      localStorage.setItem('zexa_active_paper_item', JSON.stringify(item));
    } catch {}
    const paper = await ExamStore.loadPaperDetails(item);
    setActivePaper(paper);
    setCurrentQIndex(0);
    setUserAnswers({});
    setRevealedQuestions({});
    setGeneratedAnswers({});
    setLoadingAnswerIdx(null);
    setLoading(false);
  };

  const handleExitPaper = () => {
    setActivePaper(null);
    setActivePaperItem(null);
    setCurrentQIndex(0);
    setUserAnswers({});
    setRevealedQuestions({});
    setGeneratedAnswers({});
    setLoadingAnswerIdx(null);
    try {
      localStorage.removeItem('zexa_active_paper');
      localStorage.removeItem('zexa_active_paper_item');
      localStorage.removeItem('zexa_active_paper_qindex');
      localStorage.removeItem('zexa_active_paper_answers');
      localStorage.removeItem('zexa_active_paper_revealed');
    } catch {}
  };

  const persistQuestionToRevision = (
    q: ExamQuestion,
    idx: number,
    selectedLetter: string | null,
    answerText: string
  ) => {
    if (!activePaper) return;
    const qNum = Number(q.questionNumber || idx + 1);
    const hasOptions = q.options && q.options.length > 0;

    StorageManager.recordExamQA({
      paperId: activePaper.id,
      paperCode: activePaper.paperCode,
      paperName: activePaper.paperName,
      subject: activePaper.subject,
      level: activePaper.level || contentLevel,
      country,
      questionNumber: qNum,
      questionText: q.questionText,
      options: q.options,
      userAnswer: hasOptions && selectedLetter ? selectedLetter : 'Asked ZEXA',
      correctAnswer: hasOptions ? q.correctAnswer : 'Paper 2 Model Scheme',
      isCorrect: hasOptions && selectedLetter && q.correctAnswer ? selectedLetter === q.correctAnswer : undefined,
      explanation: answerText,
      paperType: activePaper.paperType
    });
  };

  const handleSelectOption = (letter: string) => {
    if (!activePaper) return;
    const answeredIdx = currentQIndex;
    const currentQ = activePaper.questions[answeredIdx];
    setUserAnswers((prev) => ({
      ...prev,
      [answeredIdx]: letter
    }));
    setRevealedQuestions((prev) => ({
      ...prev,
      [answeredIdx]: true
    }));
    if (currentQ) {
      persistQuestionToRevision(currentQ, answeredIdx, letter, currentQ.explanation);
      onRevisionUpdated?.();
    }
  };

  const handleAskZexaInline = async () => {
    if (!activePaper) return;
    const idx = currentQIndex;
    const q = activePaper.questions[idx];
    if (!q) return;

    if (revealedQuestions[idx]) {
      setRevealedQuestions((prev) => ({ ...prev, [idx]: false }));
      return;
    }

    const storedExplanation = (q.explanation || generatedAnswers[idx] || '').trim();
    if (storedExplanation) {
      setRevealedQuestions((prev) => ({ ...prev, [idx]: true }));
      persistQuestionToRevision(q, idx, userAnswers[idx] || null, storedExplanation);
      onRevisionUpdated?.();
      return;
    }

    // Fallback when a question lacks pre-loaded explanation: resolve live via ZEXA engine
    setLoadingAnswerIdx(idx);
    setRevealedQuestions((prev) => ({ ...prev, [idx]: true }));
    let assembled = '';

    await AIEngine.generate(`${activePaper.subject}: ${q.questionText}`, {
      level: activePaper.level || contentLevel,
      country,
      tutorMode: 'exam-points',
      onToken: (token) => {
        assembled += token;
        setGeneratedAnswers((prev) => ({ ...prev, [idx]: assembled }));
      },
      onComplete: () => {
        setLoadingAnswerIdx(null);
        const finalText = assembled.trim() || (q.correctAnswer ? `Correct Answer: ${q.correctAnswer}` : '');
        if (finalText) {
          setGeneratedAnswers((prev) => ({ ...prev, [idx]: finalText }));
          persistQuestionToRevision(q, idx, userAnswers[idx] || null, finalText);
          onRevisionUpdated?.();
        }
      },
      onError: () => {
        setLoadingAnswerIdx(null);
      }
    });
  };

  const handleNextQuestion = () => {
    if (!activePaper) return;
    setCurrentQIndex((prev) => Math.min(activePaper.questions.length - 1, prev + 1));
  };

  const handlePrevQuestion = () => {
    setCurrentQIndex((prev) => Math.max(0, prev - 1));
  };

  const filteredPapers = papers.filter((p) => {
    if (selectedSubject === 'All') return true;
    return p.subject.toLowerCase() === selectedSubject.toLowerCase();
  });

  const formatPaperTypeLabel = (raw?: string): string => {
    if (!raw) return 'Exam Paper';
    const cleaned = raw.replace(/_/g, ' ').trim();
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  };

  const groupedPaperSections = (() => {
    if (selectedSubject !== 'All') {
      return [{ subject: selectedSubject, items: filteredPapers }];
    }
    const orderedSubjects = subjects.filter((s) => s !== 'All');
    const seen = new Set<string>();
    const sections: Array<{ subject: string; items: ExamManifestItem[] }> = [];

    for (const subj of orderedSubjects) {
      const items = filteredPapers.filter((p) => p.subject.toLowerCase() === subj.toLowerCase());
      if (items.length > 0) {
        sections.push({ subject: subj, items });
        seen.add(subj.toLowerCase());
      }
    }

    const extraSubjects = Array.from(
      new Set(
        filteredPapers
          .filter((p) => !seen.has(p.subject.toLowerCase()))
          .map((p) => p.subject)
      )
    );
    for (const extra of extraSubjects) {
      const items = filteredPapers.filter((p) => p.subject.toLowerCase() === extra.toLowerCase());
      if (items.length > 0) {
        sections.push({ subject: extra, items });
      }
    }
    return sections;
  })();

  const currentQuestion = activePaper?.questions[currentQIndex];
  const isCurrentPaper1 = Boolean(
    currentQuestion && currentQuestion.options && currentQuestion.options.length > 0
  );
  const currentAnswerText =
    (currentQuestion?.explanation || generatedAnswers[currentQIndex] || '').trim();
  const isAnswerShown = Boolean(revealedQuestions[currentQIndex]);
  const isFetchingAnswer = loadingAnswerIdx === currentQIndex;
  const activeTier = getTierForContentLevel(country, contentLevel);

  const renderPaperCard = (paper: ExamManifestItem, idx: number) => (
    <button
      key={`${paper.id}_${idx}`}
      onClick={() => handleSelectPaper(paper)}
      className="text-left glass-panel glass-card-hover rounded-2xl p-4 cursor-pointer flex flex-col justify-between group border border-white/[0.06] hover:border-cyan-500/40 transition-all"
    >
      <div className="flex items-center justify-between gap-2 mb-1.5 w-full">
        <span className="text-[11px] font-mono font-semibold text-cyan-400 uppercase tracking-wide">
          {paper.paperCode}
        </span>
        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
          {paper.questionCount} Qs
        </span>
      </div>
      <h4 className="font-bold text-white text-sm sm:text-base group-hover:text-cyan-200 transition-colors line-clamp-2 leading-snug">
        {paper.paperName}
      </h4>
      <p className="text-xs text-slate-400 mt-1.5">
        {paper.subject} · {formatPaperTypeLabel(paper.paperType)}
      </p>
    </button>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-4 pb-24 animate-fadeIn">
      {!hasPack ? (
        <div className="p-10 rounded-2xl glass-panel border border-white/[0.06] text-center text-sm text-slate-400">
          No exam papers available for {country} yet.
        </div>
      ) : activePaper && currentQuestion ? (
        <div className="space-y-4">
          {/* Minimal Paper Bar */}
          <div className="flex items-center justify-between gap-3 px-1">
            <button
              onClick={handleExitPaper}
              className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              title="Back to Papers List"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="line-clamp-1">{activePaper.paperCode} · {activePaper.paperName}</span>
            </button>
            <span className="text-xs font-mono text-cyan-400 font-semibold shrink-0 tabular-nums">
              {currentQIndex + 1} / {activePaper.questions.length}
            </span>
          </div>

          {/* Focused Question Card: Question + Ask ZEXA + Answer */}
          <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
            {/* Question Text */}
            <div className="text-base sm:text-lg font-semibold text-white leading-relaxed whitespace-pre-wrap">
              {formatMathNotation(currentQuestion.questionText)}
            </div>

            {/* Paper 1 MCQ Choices (part of the question) */}
            {isCurrentPaper1 && (
              <div className="space-y-2">
                {(currentQuestion.options || []).map((option, optIdx) => {
                  const isSelected = userAnswers[currentQIndex] === option.letter;
                  const isCorrect = currentQuestion.correctAnswer === option.letter;

                  let optionStyle = 'bg-white/[0.02] hover:bg-white/[0.05] border-white/[0.08] text-slate-200';
                  if (isSelected && !isAnswerShown) {
                    optionStyle = 'bg-cyan-500/15 border-cyan-400/80 text-cyan-100';
                  } else if (isAnswerShown) {
                    if (isCorrect) {
                      optionStyle = 'bg-emerald-950/70 border-emerald-500/80 text-emerald-100';
                    } else if (isSelected && !isCorrect) {
                      optionStyle = 'bg-rose-950/70 border-rose-500/80 text-rose-100';
                    }
                  }

                  return (
                    <button
                      key={`${option.letter}_${optIdx}`}
                      onClick={() => handleSelectOption(option.letter)}
                      className={`w-full text-left p-3 sm:p-3.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer ${optionStyle}`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 font-mono ${
                          isSelected ? 'bg-cyan-400 text-slate-950' : 'bg-white/[0.06] text-slate-300'
                        }`}
                      >
                        {option.letter}
                      </span>
                      <span className="text-sm flex-1 leading-relaxed">
                        {formatMathNotation(option.text)}
                      </span>
                      {isAnswerShown && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {isAnswerShown && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Single Primary Ask ZEXA Action */}
            <div>
              <button
                onClick={handleAskZexaInline}
                disabled={isFetchingAnswer}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl btn-primary-gradient text-white text-sm font-bold shadow-md active:scale-95 transition-all disabled:opacity-60"
              >
                {isFetchingAnswer ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 text-amber-300" />
                )}
                <span>{isAnswerShown ? 'Hide Answer' : 'Ask ZEXA'}</span>
              </button>
            </div>

            {/* Answer Brought by Ask ZEXA */}
            {isAnswerShown && (
              <div className="pt-4 border-t border-white/[0.08] space-y-2.5 animate-fadeIn">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wide">
                    ZEXA Answer
                  </span>
                  {isCurrentPaper1 && currentQuestion.correctAnswer && (
                    <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 px-2.5 py-0.5 rounded-md">
                      Correct Option: {currentQuestion.correctAnswer}
                    </span>
                  )}
                </div>

                {currentAnswerText ? (
                  <Paper2AnswerRenderer text={currentAnswerText} isZim={isZim} />
                ) : isFetchingAnswer ? (
                  <p className="text-sm text-slate-400">Preparing answer...</p>
                ) : null}
              </div>
            )}

            {/* Simple Previous / Next Navigation */}
            <div className="flex items-center justify-between pt-3 border-t border-white/[0.08] gap-3">
              <button
                disabled={currentQIndex === 0}
                onClick={handlePrevQuestion}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed text-xs font-semibold transition-all"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Previous
              </button>

              <button
                disabled={currentQIndex >= activePaper.questions.length - 1}
                onClick={handleNextQuestion}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] text-white disabled:opacity-30 disabled:cursor-not-allowed text-xs font-semibold transition-all"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Clean Paper Selector List */
        <div className="space-y-4">
          <div className="p-1 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {subjects.map((subj) => (
              <button
                key={subj}
                onClick={() => setSelectedSubject(subj)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedSubject === subj
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-12 text-center text-cyan-400 font-mono text-xs animate-pulse">
              Loading papers...
            </div>
          ) : filteredPapers.length === 0 ? (
            <div className="p-10 text-center rounded-2xl glass-panel text-slate-400 text-sm">
              No examination papers found for {selectedSubject} in {activeTier.shortLabel}.
            </div>
          ) : selectedSubject === 'All' ? (
            <div className="space-y-6">
              {groupedPaperSections.map((section) => (
                <section key={section.subject} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2 px-0.5">
                    <h3 className="text-sm font-bold text-slate-100 tracking-tight">
                      {section.subject}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {section.items.length} {section.items.length === 1 ? 'paper' : 'papers'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {section.items.map((paper, idx) => renderPaperCard(paper, idx))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredPapers.map((paper, idx) => renderPaperCard(paper, idx))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
