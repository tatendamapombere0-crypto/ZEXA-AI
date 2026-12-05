import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Square,
  Copy,
  Check,
  User,
  Sparkles,
  BookCheck,
  AlertCircle,
  ArrowUpRight,
  Lightbulb,
  Award,
  GraduationCap,
  CheckCircle2,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import { EducationLevel, SubscriptionStatus, ChatMessage, StudyTutorMode } from '../types';
import { AIEngine } from '../lib/aiEngine';
import { StorageManager } from '../lib/storage';
import { ZexaNeuralEngine, ZexaProgressState } from '../lib/zexaNeuralEngine';
import {
  getExamBoardProfile,
  buildQuickFollowUps
} from '../data/africanExamBoards';
import { getRecommendedTopics } from '../data/recommendedTopics';
import { getTierForContentLevel } from '../data/countryEducationLevels';
import { formatMathNotation } from '../lib/mathFormatter';
import {
  INITIAL_CHAT_SCROLL_STATE,
  getDistanceFromBottom,
  nextScrollStateOnUpwardIntent,
  nextScrollStateOnUserScroll
} from '../lib/chatScroll';
import {
  getPageIndexFromScrollLeft,
  getScrollLeftForPage,
  resolveSwipeEndPage
} from '../lib/swipeCarousel';

interface ChatViewProps {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  educationLevel: EducationLevel;
  contentLevel: string;
  country?: string;
  subscriptionStatus: SubscriptionStatus;
  queriesUsedToday: number;
  dailyLimit: number;
  onQueriesUpdated: () => void;
  onRevisionUpdated?: () => void;
  onOpenPremium: () => void;
  onOpenNotifications?: () => void;
  activeExamPrompt?: { question: string; hint?: string } | null;
  onClearActiveExamPrompt?: () => void;
}

interface AnswerRendererProps {
  text: string;
  isUser?: boolean;
  isZim?: boolean;
}

const ProfessionalAnswerRenderer: React.FC<AnswerRendererProps> = ({ text, isUser, isZim = true }) => {
  if (isUser) {
    return (
      <div className="whitespace-pre-wrap select-text leading-relaxed font-sans text-[14.5px] sm:text-base text-white">
        {text}
      </div>
    );
  }

  // Render inline formatting with mark badges and bold/italic handling
  const renderInline = (str: string) => {
    const cleaned = formatMathNotation(str);

    // Check if line starts with a bold key/label like "Alliance System:", "Militarism:", "Process:", etc.
    const colonMatch = cleaned.match(/^([A-Za-z0-9\s—–()]+:)\s*(.*)$/);
    if (colonMatch) {
      const label = colonMatch[1];
      const rest = colonMatch[2];
      return (
        <span>
          <strong className="text-white font-semibold">{label}</strong>{' '}
          <span className="text-slate-200">{renderInlineWithMarks(rest)}</span>
        </span>
      );
    }

    return renderInlineWithMarks(cleaned);
  };

  const renderInlineWithMarks = (content: string) => {
    // Detect mark allocations like [8–12 Marks], [Total: 8–12 Marks], [4 marks], [M.A.I.N. Factors]
    const markRegex = /(\[(?:Total:?\s*)?[0-9–\-\+]+\s*marks?\]|\[M\.A\.I\.N\.[\sA-Za-z]*\])/gi;
    const parts = content.split(markRegex);

    return (
      <>
        {parts.map((part, pIdx) => {
          if (part.match(markRegex)) {
            return (
              <span
                key={`mk_${pIdx}`}
                className="inline-flex items-center gap-1 mx-1.5 px-2.5 py-0.5 rounded-md bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 font-mono text-xs font-bold shadow-sm align-middle"
              >
                <Award className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{part.replace(/[\[\]]/g, '')}</span>
              </span>
            );
          }
          return <span key={`chunk_${pIdx}`}>{renderBoldItalics(part)}</span>;
        })}
      </>
    );
  };

  const renderBoldItalics = (chunk: string) => {
    const subParts = chunk.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return (
      <>
        {subParts.map((sub, i) => {
          if (sub.startsWith('**') && sub.endsWith('**')) {
            return (
              <strong key={i} className="text-white font-semibold">
                {sub.slice(2, -2)}
              </strong>
            );
          }
          if (sub.startsWith('*') && sub.endsWith('*')) {
            return (
              <em key={i} className="text-cyan-200/90 italic font-medium">
                {sub.slice(1, -1)}
              </em>
            );
          }
          return <span key={i}>{sub}</span>;
        })}
      </>
    );
  };

  // Parse lines into clean, spacious, structured elements
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let inGuidanceCard = false;
  let guidanceLines: string[] = [];
  let guidanceTitle = '';

  const flushGuidanceCard = () => {
    if (inGuidanceCard) {
      elements.push(
        <div
          key={`guidance_${elements.length}`}
          className="my-4 rounded-xl p-4 sm:p-5 bg-gradient-to-br from-emerald-950/50 to-slate-900/80 border border-emerald-500/35 shadow-md relative overflow-hidden"
        >
          <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm sm:text-[15px] mb-2.5 pb-2 border-b border-emerald-500/20">
            <GraduationCap className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{guidanceTitle || (isZim ? 'ZIMSEC Examiner Mark Scheme Guidance' : 'Examiner Mark Scheme Guidance')}</span>
          </div>
          <div className="space-y-2 text-xs sm:text-sm text-emerald-100/90 leading-relaxed font-sans">
            {guidanceLines.map((gl, gIdx) => (
              <div key={gIdx} className="flex items-start gap-2">
                {gl.startsWith('- ') || gl.startsWith('* ') ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                    <span className="flex-1">{renderInline(gl.slice(2))}</span>
                  </>
                ) : (
                  <p className="flex-1">{renderInline(gl)}</p>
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

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushGuidanceCard();
      elements.push(<div key={`blank_${index}`} className="h-1.5" />);
      return;
    }

    // Horizontal divider
    if (line === '---' || line === '***' || line === '___') {
      flushGuidanceCard();
      elements.push(<hr key={`hr_${index}`} className="border-t border-slate-700/60 my-4" />);
      return;
    }

    // Check if line is examiner guidance section header
    const lowerLine = line.toLowerCase();
    const isGuidanceHeader =
      lowerLine.includes('examiner mark scheme guidance') ||
      lowerLine.includes('mark scheme guidance') ||
      lowerLine.includes('marking scheme guidance') ||
      lowerLine.includes('key points expected in a full answer');

    if (isGuidanceHeader) {
      flushGuidanceCard();
      inGuidanceCard = true;
      guidanceTitle = line.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
      return;
    }

    if (inGuidanceCard) {
      // If another major heading starts, flush guidance card
      if (line.startsWith('#')) {
        flushGuidanceCard();
      } else {
        guidanceLines.push(line);
        return;
      }
    }

    // 1. Heading (### Title or ## Title vs #### Subheading)
    if (line.startsWith('#')) {
      const headingLevel = (line.match(/^#+/) || ['#'])[0].length;
      let headingText = line.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();

      // Clean retrieval/syllabus prefixes
      if (headingText.includes(':') && !headingText.toLowerCase().startsWith('note:')) {
        const colonIdx = headingText.indexOf(':');
        const prefix = headingText.slice(0, colonIdx).toLowerCase();
        if (
          prefix.includes('zimsec') ||
          prefix.includes('science') ||
          prefix.includes('biology') ||
          prefix.includes('physics') ||
          prefix.includes('chemistry') ||
          prefix.includes('primary') ||
          prefix.includes('secondary') ||
          prefix.includes('math') ||
          prefix.includes('english') ||
          prefix.includes('heritage') ||
          prefix.includes('geography') ||
          prefix.includes('commerce') ||
          prefix.includes('syllabus') ||
          prefix.includes('curriculum')
        ) {
          headingText = headingText.slice(colonIdx + 1).trim();
        }
      }

      if (headingLevel >= 4) {
        // Sub-heading (e.g. #### 1. Long-Term Causes [M.A.I.N. Factors])
        elements.push(
          <div
            key={`subhead_${index}`}
            className="font-bold text-cyan-300 text-sm sm:text-base tracking-tight pt-3 pb-1 flex items-center gap-2"
          >
            <span className="w-2 h-2 bg-cyan-400 rounded-full shrink-0" />
            <span>{renderInline(headingText)}</span>
          </div>
        );
      } else {
        // Main topic header (### Title)
        elements.push(
          <div
            key={`head_${index}`}
            className="font-bold text-white text-base sm:text-lg tracking-tight pt-3 pb-2 mb-2 border-b border-slate-700/70 flex items-center gap-2.5"
          >
            <span className="w-2 h-4 bg-cyan-400 rounded-full shrink-0" />
            <span>{headingText}</span>
          </div>
        );
      }
      return;
    }

    // 2. Numbered step with title (e.g. "1. Executive Summary & Overview" or "1. Identify coefficients:")
    const stepMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (stepMatch) {
      const num = stepMatch[1];
      const content = stepMatch[2];
      elements.push(
        <div key={`step_${index}`} className="flex items-start gap-3 py-2">
          <span className="w-6 h-6 rounded-lg bg-cyan-950/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
            {num}
          </span>
          <div className="flex-1 font-semibold text-white text-[14.5px] sm:text-[15.5px] leading-[1.7] pt-0.5">
            {renderInline(content)}
          </div>
        </div>
      );
      return;
    }

    // 3. Bullet list item (- or *)
    if (line.startsWith('- ') || line.startsWith('* ')) {
      const isIndented = rawLine.startsWith('   ') || rawLine.startsWith('\t');
      const content = line.slice(2);
      elements.push(
        <div
          key={`bullet_${index}`}
          className={`flex items-start gap-2.5 py-1 text-[14.5px] sm:text-[15.5px] leading-[1.7] text-slate-200 ${
            isIndented ? 'pl-6 text-slate-300 text-[13.5px] sm:text-[14.5px]' : 'pl-1.5'
          }`}
        >
          <span className={`rounded-full shrink-0 ${isIndented ? 'w-1 h-1 bg-cyan-300/70 mt-2.5' : 'w-1.5 h-1.5 bg-cyan-400 mt-2.5'}`} />
          <div className="flex-1">{renderInline(content)}</div>
        </div>
      );
      return;
    }

    // 4. Standalone Equation or Formula Card
    const isFormula =
      (line.includes('→') || line.includes('±') || line.startsWith('x =') || line.includes('2H₂O') || line.startsWith('Assets =') || line.startsWith('Force =') || line.includes('√(b²')) &&
      !line.startsWith('Chemical Word Equation') &&
      !line.startsWith('Equation yePhotosynthesis');

    if (isFormula) {
      elements.push(
        <div
          key={`eq_${index}`}
          className="p-3 my-2.5 rounded-xl bg-slate-950/90 border border-cyan-500/30 font-mono text-cyan-300 text-xs sm:text-sm tracking-wide shadow-inner overflow-x-auto"
        >
          {line.replace(/\*\*/g, '')}
        </div>
      );
      return;
    }

    // 5. Normal paragraph
    elements.push(
      <p key={`p_${index}`} className="my-2 text-[14.5px] sm:text-[15.5px] leading-[1.75] text-slate-200">
        {renderInline(line)}
      </p>
    );
  });

  flushGuidanceCard();

  return <div className="space-y-3.5 select-text">{elements}</div>;
};

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  setMessages,
  educationLevel,
  contentLevel,
  country = 'Zimbabwe',
  subscriptionStatus,
  queriesUsedToday,
  dailyLimit,
  onQueriesUpdated,
  onRevisionUpdated,
  onOpenPremium,
  activeExamPrompt,
  onClearActiveExamPrompt
}) => {
  const isZim = StorageManager.isZimbabweAccount(country);
  const isBw = StorageManager.isBotswanaAccount(country);
  const isZa = StorageManager.isSouthAfricaAccount(country);
  const hasPack = StorageManager.hasCountryCurriculumPack(country);
  const isTertiaryLevel =
    educationLevel === 'Tertiary Education' || contentLevel === 'Tertiary';
  const boardProfile = getExamBoardProfile(country, contentLevel);
  const activeTier = getTierForContentLevel(country, contentLevel);

  const [inputText, setInputText] = useState('');
  const tutorMode: StudyTutorMode = 'standard';
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [activeSuggestionPage, setActiveSuggestionPage] = useState(0);
  const [isDraggingMouseCarousel, setIsDraggingMouseCarousel] = useState(false);
  const [neuralState, setNeuralState] = useState<ZexaProgressState>(() => ZexaNeuralEngine.getStatus());
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const suggestionsViewportRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollStateRef = useRef({ ...INITIAL_CHAT_SCROLL_STATE });
  const isProgrammaticScrollRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const lastHandledPromptRef = useRef<{ question: string; hint?: string } | null>(null);
  const touchSwipeRef = useRef<{ x: number; startScrollLeft: number } | null>(null);
  const mouseDragRef = useRef<{
    startX: number;
    startTime: number;
    startScrollLeft: number;
    viewportWidth: number;
    maxScrollLeft: number;
    startPage: number;
    totalPagesCount: number;
    dragging: boolean;
  } | null>(null);
  const windowMouseDragCleanupRef = useRef<(() => void) | null>(null);
  const didSwipeRef = useRef(false);
  const swipeResetTimerRef = useRef<number | null>(null);
  const dragSnapRestoreTimerRef = useRef<number | null>(null);
  const scrollSyncRafRef = useRef<number | null>(null);
  const programmaticScrollTargetRef = useRef<{ page: number; expiresAt: number } | null>(null);
  const programmaticScrollRafRef = useRef<number | null>(null);

  const updateShowScrollToBottom = (nextValue: boolean) => {
    setShowScrollToBottom((prev) => (prev === nextValue ? prev : nextValue));
  };

  const scheduleDidSwipeReset = (delayMs: number = 220) => {
    if (swipeResetTimerRef.current !== null) {
      window.clearTimeout(swipeResetTimerRef.current);
    }
    swipeResetTimerRef.current = window.setTimeout(() => {
      didSwipeRef.current = false;
      swipeResetTimerRef.current = null;
    }, delayMs);
  };

  const clearMouseDragWindowListeners = () => {
    if (windowMouseDragCleanupRef.current) {
      windowMouseDragCleanupRef.current();
      windowMouseDragCleanupRef.current = null;
    }
  };

  const goToSuggestionPage = (pageIdx: number, totalPagesCount: number) => {
    const safeTotal = Math.max(1, totalPagesCount);
    const clamped = Math.max(0, Math.min(safeTotal - 1, pageIdx));
    const viewport = suggestionsViewportRef.current;

    setIsDraggingMouseCarousel((prev) => (prev ? false : prev));
    setActiveSuggestionPage((prev) => (prev === clamped ? prev : clamped));

    if (viewport) {
      const targetLeft = getScrollLeftForPage(clamped, viewport.clientWidth, safeTotal);
      programmaticScrollTargetRef.current = {
        page: clamped,
        expiresAt: performance.now() + 450
      };
      viewport.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  };

  const handleSuggestionsTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const viewport = suggestionsViewportRef.current;
    const touch = e.touches[0];
    if (!viewport || !touch) return;

    if (swipeResetTimerRef.current !== null) {
      window.clearTimeout(swipeResetTimerRef.current);
      swipeResetTimerRef.current = null;
    }
    didSwipeRef.current = false;
    programmaticScrollTargetRef.current = null;
    touchSwipeRef.current = {
      x: touch.clientX,
      startScrollLeft: viewport.scrollLeft
    };
  };

  const handleSuggestionsTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const viewport = suggestionsViewportRef.current;
    const start = touchSwipeRef.current;
    const touch = e.touches[0];
    if (!viewport || !start || !touch) return;

    if (
      Math.abs(touch.clientX - start.x) >= 7 ||
      Math.abs(viewport.scrollLeft - start.startScrollLeft) >= 5
    ) {
      didSwipeRef.current = true;
    }
  };

  const handleSuggestionsTouchEnd = () => {
    touchSwipeRef.current = null;
    if (didSwipeRef.current) {
      scheduleDidSwipeReset(240);
    }
  };

  const handleSuggestionsMousePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    totalPagesCount: number,
    clampedCurrentPage: number
  ) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const viewport = suggestionsViewportRef.current;
    if (!viewport || totalPagesCount <= 1) return;

    clearMouseDragWindowListeners();
    if (swipeResetTimerRef.current !== null) {
      window.clearTimeout(swipeResetTimerRef.current);
      swipeResetTimerRef.current = null;
    }
    if (dragSnapRestoreTimerRef.current !== null) {
      window.clearTimeout(dragSnapRestoreTimerRef.current);
      dragSnapRestoreTimerRef.current = null;
    }

    didSwipeRef.current = false;
    programmaticScrollTargetRef.current = null;

    const viewportWidth = viewport.clientWidth || 360;
    const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewportWidth);
    mouseDragRef.current = {
      startX: e.clientX,
      startTime: performance.now(),
      startScrollLeft: viewport.scrollLeft,
      viewportWidth,
      maxScrollLeft,
      startPage: clampedCurrentPage,
      totalPagesCount,
      dragging: false
    };

    const handleWindowPointerMove = (moveEvent: PointerEvent) => {
      const drag = mouseDragRef.current;
      const vp = suggestionsViewportRef.current;
      if (!drag || !vp) return;

      const dx = moveEvent.clientX - drag.startX;
      if (!drag.dragging) {
        if (Math.abs(dx) < 6) return;
        drag.dragging = true;
        didSwipeRef.current = true;
        setIsDraggingMouseCarousel(true);
      }

      const nextLeft = Math.max(0, Math.min(drag.maxScrollLeft, drag.startScrollLeft - dx));
      vp.scrollLeft = nextLeft;
    };

    const finishMouseDrag = (endEvent?: PointerEvent) => {
      clearMouseDragWindowListeners();
      const drag = mouseDragRef.current;
      mouseDragRef.current = null;
      const vp = suggestionsViewportRef.current;

      if (!drag || !drag.dragging || !vp) {
        setIsDraggingMouseCarousel((prev) => (prev ? false : prev));
        return;
      }

      didSwipeRef.current = true;
      scheduleDidSwipeReset(240);

      const endX = endEvent ? endEvent.clientX : drag.startX;
      const dx = endX - drag.startX;
      const nextPage =
        Math.abs(dx) >= drag.viewportWidth * 0.85
          ? getPageIndexFromScrollLeft(vp.scrollLeft, drag.viewportWidth, drag.totalPagesCount)
          : resolveSwipeEndPage({
              dx,
              durationMs: performance.now() - drag.startTime,
              containerWidth: drag.viewportWidth,
              currentPage: drag.startPage,
              totalPages: drag.totalPagesCount
            });

      const targetLeft = getScrollLeftForPage(nextPage, drag.viewportWidth, drag.totalPagesCount);
      programmaticScrollTargetRef.current = {
        page: nextPage,
        expiresAt: performance.now() + 580
      };
      setActiveSuggestionPage((prev) => (prev === nextPage ? prev : nextPage));

      const restoreSnapType = () => {
        if (dragSnapRestoreTimerRef.current !== null) {
          window.clearTimeout(dragSnapRestoreTimerRef.current);
          dragSnapRestoreTimerRef.current = null;
        }
        vp.removeEventListener('scrollend', restoreSnapType);
        setIsDraggingMouseCarousel(false);
      };

      vp.addEventListener('scrollend', restoreSnapType, { once: true });
      dragSnapRestoreTimerRef.current = window.setTimeout(restoreSnapType, 550);
      vp.scrollTo({ left: targetLeft, behavior: 'smooth' });
    };

    const handleWindowBlur = () => finishMouseDrag();

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', finishMouseDrag);
    window.addEventListener('pointercancel', finishMouseDrag);
    window.addEventListener('blur', handleWindowBlur);

    windowMouseDragCleanupRef.current = () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', finishMouseDrag);
      window.removeEventListener('pointercancel', finishMouseDrag);
      window.removeEventListener('blur', handleWindowBlur);
    };
  };

  const handleSuggestionsScroll = (totalPagesCount: number) => {
    if (totalPagesCount <= 1 || mouseDragRef.current?.dragging) return;
    if (scrollSyncRafRef.current !== null) return;

    scrollSyncRafRef.current = window.requestAnimationFrame(() => {
      scrollSyncRafRef.current = null;
      const viewport = suggestionsViewportRef.current;
      if (!viewport) return;

      const width = viewport.clientWidth;
      if (width <= 0) return;

      const target = programmaticScrollTargetRef.current;
      if (target) {
        const targetLeft = getScrollLeftForPage(target.page, width, totalPagesCount);
        if (Math.abs(viewport.scrollLeft - targetLeft) <= 4 || performance.now() >= target.expiresAt) {
          programmaticScrollTargetRef.current = null;
        } else {
          return;
        }
      }

      const nextPage = getPageIndexFromScrollLeft(viewport.scrollLeft, width, totalPagesCount);
      setActiveSuggestionPage((prev) => (prev === nextPage ? prev : nextPage));
    });
  };

  useEffect(() => {
    clearMouseDragWindowListeners();
    mouseDragRef.current = null;
    touchSwipeRef.current = null;
    programmaticScrollTargetRef.current = null;
    didSwipeRef.current = false;
    setIsDraggingMouseCarousel((prev) => (prev ? false : prev));
    setActiveSuggestionPage((prev) => (prev === 0 ? prev : 0));
    if (suggestionsViewportRef.current) {
      suggestionsViewportRef.current.scrollLeft = 0;
    }
  }, [country, contentLevel]);

  const isChatEmpty = messages.length === 0;
  useEffect(() => {
    if (!isChatEmpty) return;
    programmaticScrollTargetRef.current = null;
    didSwipeRef.current = false;
    setActiveSuggestionPage((prev) => (prev === 0 ? prev : 0));
    if (suggestionsViewportRef.current) {
      suggestionsViewportRef.current.scrollLeft = 0;
    }
  }, [isChatEmpty]);

  useEffect(() => {
    return () => {
      clearMouseDragWindowListeners();
      if (swipeResetTimerRef.current !== null) {
        window.clearTimeout(swipeResetTimerRef.current);
      }
      if (dragSnapRestoreTimerRef.current !== null) {
        window.clearTimeout(dragSnapRestoreTimerRef.current);
      }
      if (scrollSyncRafRef.current !== null) {
        window.cancelAnimationFrame(scrollSyncRafRef.current);
      }
      if (programmaticScrollRafRef.current !== null) {
        window.cancelAnimationFrame(programmaticScrollRafRef.current);
      }
    };
  }, []);

  useEffect(() => {
    return ZexaNeuralEngine.subscribe(setNeuralState);
  }, []);

  const handleContainerScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const next = nextScrollStateOnUserScroll(
      scrollStateRef.current,
      {
        scrollTop: el.scrollTop,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight
      },
      isProgrammaticScrollRef.current
    );
    scrollStateRef.current = next;
    updateShowScrollToBottom(next.showScrollToBottom);
  };

  const handleUpwardIntent = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const next = nextScrollStateOnUpwardIntent(scrollStateRef.current, {
      scrollTop: el.scrollTop,
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight
    });
    scrollStateRef.current = next;
    updateShowScrollToBottom(next.showScrollToBottom);
  };

  const scrollToBottomSmooth = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    scrollStateRef.current = {
      shouldAutoScroll: true,
      lastScrollTop: el.scrollTop,
      showScrollToBottom: false
    };
    updateShowScrollToBottom(false);
    isProgrammaticScrollRef.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    setTimeout(() => {
      isProgrammaticScrollRef.current = false;
      if (scrollContainerRef.current) {
        scrollStateRef.current.lastScrollTop = scrollContainerRef.current.scrollTop;
      }
    }, 450);
  };

  // Flexible auto-follow: follows new tokens ONLY while user remains at the bottom.
  // The moment the user scrolls up (even mid-stream), scrolling stays pinned where they read.
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    if (messages.length === 0) {
      scrollStateRef.current = { ...INITIAL_CHAT_SCROLL_STATE };
      updateShowScrollToBottom(false);
      return;
    }

    const distanceFromBottom = getDistanceFromBottom({
      scrollTop: el.scrollTop,
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight
    });

    if (!scrollStateRef.current.shouldAutoScroll) {
      updateShowScrollToBottom(distanceFromBottom > 64);
      return;
    }

    isProgrammaticScrollRef.current = true;
    el.scrollTop = el.scrollHeight;
    scrollStateRef.current.lastScrollTop = el.scrollTop;
    updateShowScrollToBottom(false);
    if (programmaticScrollRafRef.current !== null) {
      window.cancelAnimationFrame(programmaticScrollRafRef.current);
    }
    programmaticScrollRafRef.current = window.requestAnimationFrame(() => {
      programmaticScrollRafRef.current = null;
      isProgrammaticScrollRef.current = false;
    });
  }, [messages, isGenerating]);

  // Handle cross-screen prompt from Study Pack, Exam Mode, or Revision Hub
  useEffect(() => {
    if (activeExamPrompt && activeExamPrompt.question && lastHandledPromptRef.current !== activeExamPrompt) {
      lastHandledPromptRef.current = activeExamPrompt;
      const { question, hint } = activeExamPrompt;
      if (onClearActiveExamPrompt) {
        onClearActiveExamPrompt();
      }
      void handleSendMessage(question, hint);
    }
  }, [activeExamPrompt]);

  const handleSendMessage = async (textToSend?: string, hint?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isGenerating) return;

    // Check query limit
    const check = StorageManager.checkCanQuery();
    if (!check.allowed) {
      onOpenPremium();
      return;
    }

    setInputText('');
    scrollStateRef.current.shouldAutoScroll = true;
    setShowScrollToBottom(false);

    // Record user message
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      text,
      isUser: true,
      timestamp: Date.now()
    };

    const aiMsgId = `ai_${Date.now()}`;
    const aiPlaceholder: ChatMessage = {
      id: aiMsgId,
      text: '',
      isUser: false,
      timestamp: Date.now()
    };

    const nextMessages = [...messages, userMsg, aiPlaceholder];
    setMessages(nextMessages);
    StorageManager.recordQueryUsed();
    onQueriesUpdated();

    // Build multi-turn conversation history for context continuity
    const conversationHistory = messages
      .filter((m) => m.text && m.text.trim().length > 0)
      .slice(-6)
      .reduce<Array<{ question: string; answer: string }>>((acc, m, idx, arr) => {
        if (m.isUser && arr[idx + 1] && !arr[idx + 1].isUser && arr[idx + 1].text) {
          acc.push({ question: m.text, answer: arr[idx + 1].text });
        }
        return acc;
      }, []);

    setIsGenerating(true);
    let streamedText = '';
    let pendingTokenBuffer = '';
    let tokenFlushRafId: number | null = null;

    const flushPendingTokens = () => {
      if (tokenFlushRafId !== null) {
        window.cancelAnimationFrame(tokenFlushRafId);
        tokenFlushRafId = null;
      }
      if (!pendingTokenBuffer) return;
      const chunk = pendingTokenBuffer;
      pendingTokenBuffer = '';
      setMessages((prev) =>
        prev.map((m) => (m.id === aiMsgId ? { ...m, text: m.text + chunk } : m))
      );
    };

    try {
      await AIEngine.generate(text, {
        level: contentLevel,
        country,
        tutorMode,
        hint,
        history: conversationHistory,
        engineType:
          isTertiaryLevel ||
          neuralState.status === 'ready' ||
          ZexaNeuralEngine.isReady() ||
          ZexaNeuralEngine.isLoading()
            ? 'zexa-neural'
            : 'zexa-instant',
        onToken: (token) => {
          streamedText += token;
          pendingTokenBuffer += token;
          if (tokenFlushRafId === null) {
            tokenFlushRafId = window.requestAnimationFrame(() => {
              tokenFlushRafId = null;
              flushPendingTokens();
            });
          }
        },
        onComplete: (metrics, source, suggestions) => {
          flushPendingTokens();
          setIsGenerating(false);
          const resolvedAnswer = streamedText.trim();
          const fallbackEmptyText =
            resolvedAnswer.length === 0
              ? 'Unable to complete this response. Please try asking your question again.'
              : '';
          const computedSuggestions =
            suggestions && suggestions.length > 0
              ? suggestions
              : buildQuickFollowUps(text, country);

          if (
            resolvedAnswer.length > 0 &&
            !resolvedAnswer.startsWith('Unable to generate a live neural response right now.')
          ) {
            StorageManager.recordSearchQA({
              question: text,
              answer: resolvedAnswer,
              subject: source ? source.split('•')[0].trim() : `${activeTier.shortLabel} Study`,
              source,
              tutorMode,
              level: activeTier.shortLabel,
              country
            });
            if (onRevisionUpdated) onRevisionUpdated();
          }

          setMessages((prev) => {
            const finalMessages = prev.map((m) =>
              m.id === aiMsgId
                ? {
                    ...m,
                    text:
                      resolvedAnswer.length > 0
                        ? streamedText
                        : m.text && m.text.trim().length > 0
                        ? m.text
                        : fallbackEmptyText,
                    metrics,
                    source,
                    suggestions: computedSuggestions
                  }
                : m
            );
            StorageManager.saveChatMessages(finalMessages);
            return finalMessages;
          });
        },
        onError: (err) => {
          flushPendingTokens();
          setIsGenerating(false);
          setMessages((prev) => {
            const finalMessages = prev.map((m) =>
              m.id === aiMsgId
                ? {
                    ...m,
                    text:
                      m.text && m.text.trim().length > 0
                        ? m.text
                        : `An error occurred: ${err}. Please check your question or retry.`
                  }
                : m
            );
            StorageManager.saveChatMessages(finalMessages);
            return finalMessages;
          });
        }
      });
    } catch (err: any) {
      flushPendingTokens();
      setMessages((prev) => {
        const finalMessages = prev.map((m) =>
          m.id === aiMsgId && (!m.text || m.text.trim().length === 0)
            ? {
                ...m,
                text: `An error occurred: ${err?.message || 'Unable to generate response'}. Please retry.`
              }
            : m
        );
        StorageManager.saveChatMessages(finalMessages);
        return finalMessages;
      });
    } finally {
      flushPendingTokens();
      setIsGenerating(false);
    }
  };

  const handleStop = () => {
    AIEngine.stopGeneration();
    setIsGenerating(false);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getLevelInfo = () => {
    const isPrimary = educationLevel.includes('Primary') || contentLevel === 'Primary';
    const isTertiary = educationLevel.includes('Tertiary') || contentLevel === 'Tertiary';
    const isALevel =
      educationLevel.includes('A-Level') ||
      educationLevel.includes('Form 5') ||
      educationLevel.includes('Forms 5') ||
      contentLevel === 'A-Level';

    if (!isZim && !isBw && !isZa) {
      return {
        badge: `${country.toUpperCase()} · ${boardProfile.boardShort} · ${activeTier.shortLabel.toUpperCase()}`,
        title: activeTier.chatTitle,
        desc: `${boardProfile.description} Focus: ${activeTier.label}. Choose a topic below or ask any question.`,
        placeholder: `Ask ZEXA AI any ${activeTier.shortLabel} or ${boardProfile.boardShort} question...`,
        suggestions: getRecommendedTopics(country, contentLevel)
      };
    }

    if (isBw) {
      if (isPrimary) {
        return {
          badge: 'BOTSWANA · BEC PSLE (STANDARDS 1–7)',
          title: 'PSLE Primary Curriculum Revision',
          desc: 'Explore BEC Primary subjects: English, Setswana, Mathematics, Science, Agriculture, Social Studies, and CAPA.',
          placeholder: 'Ask ZEXA AI about any PSLE subject or type in Setswana...',
          suggestions: [
            {
              subject: 'Social Studies',
              text: 'Who were the Three Dikgosi and why did they travel to London in 1895?'
            },
            {
              subject: 'Setswana',
              text: 'Tlhalosa seane: Motho ke motho ka batho'
            },
            {
              subject: 'Science',
              text: 'Why is solar energy important in Botswana and how does photosynthesis work?'
            },
            {
              subject: 'Agriculture',
              text: 'Why are sorghum (mabele) and cowpeas suited to dryland farming in Botswana?'
            }
          ]
        };
      }

      if (isTertiary) {
        return {
          badge: 'BOTSWANA · TERTIARY (UB, BIUST, BUAN, BQA)',
          title: 'Tertiary & Research Mastery',
          desc: 'Advanced study across Sovereign Wealth (Pula Fund), Roman-Dutch & Customary Law, Engineering, Economics, and Computing.',
          placeholder: 'Ask ZEXA AI for Botswana Tertiary & research analysis...',
          suggestions: [
            {
              subject: 'Economics & Commerce',
              text: 'Explain how the Pula Fund and SACU help Botswana avoid Dutch Disease'
            },
            {
              subject: 'Law & Jurisprudence',
              text: 'Compare Roman-Dutch Common Law and Customary Law (Makgotla) in Botswana'
            },
            {
              subject: 'Governance',
              text: 'Who is the current President of Botswana and list all former Presidents?'
            },
            {
              subject: 'Development Studies',
              text: 'Analyze Botswana Vision 2036 diamond beneficiation and economic diversification'
            }
          ]
        };
      }

      if (isALevel) {
        return {
          badge: 'BOTSWANA · BEC BGCSE (FORMS 4–5)',
          title: 'BGCSE Examination Mastery',
          desc: 'Master Development Studies, Setswana, Double Science, Mathematics, Geography, History, Accounting & Economics.',
          placeholder: 'Ask ZEXA AI any BGCSE syllabus question or past paper doubt...',
          suggestions: [
            {
              subject: 'Development Studies',
              text: 'Explain the difference between GNP and HDI and how Vision 2036 diversifies Botswana’s economy'
            },
            {
              subject: 'Geography',
              text: 'Why does the Okavango Delta flood during Botswana’s dry winter months?'
            },
            {
              subject: 'History',
              text: 'Explain the Three Dikgosi mission (1895) and Seretse Khama’s path to 1966 independence'
            },
            {
              subject: 'Social Studies & Civics',
              text: 'Who is the current President of Botswana and how does the Kgotla system work?'
            }
          ]
        };
      }

      // Default Botswana tier: JCE (Forms 1 - 3)
      return {
        badge: 'BOTSWANA · BEC JCE (FORMS 1–3)',
        title: 'JCE Junior Secondary Revision',
        desc: 'Master Setswana, Moral Education, Social Studies, Integrated Science, Mathematics, Agriculture & Design and Technology.',
        placeholder: 'Ask ZEXA AI any JCE syllabus question or Setswana prompt...',
        suggestions: [
          {
            subject: 'Governance & History',
            text: 'Who is the current President of Botswana and list all former Presidents?'
          },
          {
            subject: 'Social Studies',
            text: 'List all 10 districts of Botswana and explain the symbols on Botswana’s flag'
          },
          {
            subject: 'History',
            text: 'Why did the Three Dikgosi (Khama III, Sebele I, Bathoen I) go to London in 1895?'
          },
          {
            subject: 'Setswana & Moral Ed',
            text: 'Tlhalosa seane: Motho ke motho ka batho'
          }
        ]
      };
    }

    if (isZa) {
      if (isPrimary) {
        return {
          badge: 'SOUTH AFRICA · DBE CAPS GET (GRADES 1–7)',
          title: 'Foundation & Intermediate CAPS Revision',
          desc: 'Explore DBE CAPS primary subjects: English, isiZulu, Afrikaans, Mathematics, Natural Sciences & Technology, Social Sciences, and Life Skills.',
          placeholder: 'Ask ZEXA AI about any GET Grades 1–7 CAPS topic or type in isiZulu/Afrikaans...',
          suggestions: [
            {
              subject: 'Social Sciences',
              text: 'Tell me about the Kingdom of Mapungubwe and South Africa’s 3 national capitals'
            },
            {
              subject: 'Natural Sciences & Tech',
              text: 'How do plants make food through photosynthesis and what are food chains?'
            },
            {
              subject: 'isiZulu & Ubuntu',
              text: 'Umuntu ngumuntu ngabantu'
            },
            {
              subject: 'Life Skills & Civics',
              text: 'List all 9 provinces of South Africa and all 12 official languages including SASL'
            }
          ]
        };
      }

      if (isTertiary) {
        return {
          badge: 'SOUTH AFRICA · TERTIARY & SAQA NQF (5–10)',
          title: 'University & TVET Research Mastery',
          desc: 'Advanced study across Constitutional Law, SARB Monetary Policy, Corporate Financial Reporting (IFRS), Engineering, and Computing.',
          placeholder: 'Ask ZEXA AI for South African Tertiary & SAQA NQF research analysis...',
          suggestions: [
            {
              subject: 'Governance & Law',
              text: 'Who is the current President of South Africa and list all post-1994 Presidents?'
            },
            {
              subject: 'Economics & SARB',
              text: 'Explain SARB inflation targeting, the Bushveld Platinum Complex, and South Africa’s economy'
            },
            {
              subject: 'History & Justice',
              text: 'Analyze CODESA negotiations, the 1996 Constitution, and the Truth and Reconciliation Commission (TRC)'
            },
            {
              subject: 'Education Framework',
              text: 'Explain the DBE NSC Matric Bachelor’s, Diploma, and Higher Certificate pass requirements'
            }
          ]
        };
      }

      if (isALevel) {
        return {
          badge: 'SOUTH AFRICA · FET & NSC MATRIC (GRADES 10–12)',
          title: 'NSC Matric Examination Mastery',
          desc: 'Master DBE CAPS Physical Sciences, Life Sciences, Mathematics, Mathematical Literacy, Accounting, History, Geography & Life Orientation.',
          placeholder: 'Ask ZEXA AI any NSC Matric Grades 10–12 syllabus question or past paper doubt...',
          suggestions: [
            {
              subject: 'Governance & Civics',
              text: 'Who is the current President of South Africa and how does the 2024 GNU work?'
            },
            {
              subject: 'History (Grade 12)',
              text: 'Summarize Apartheid, the 1976 Soweto Uprising, CODESA, and the 1994 Constitution'
            },
            {
              subject: 'DBE NSC Pass Rules',
              text: 'Explain the DBE NSC Matric Bachelor’s, Diploma, and Higher Certificate pass rules'
            },
            {
              subject: 'Physical Sciences',
              text: 'Explain the Doppler Effect formula and applications in CAPS Grade 12 Physical Sciences'
            }
          ]
        };
      }

      // Default South Africa tier: Senior Phase (Grades 8 - 9)
      return {
        badge: 'SOUTH AFRICA · CAPS SENIOR PHASE (GRADES 8–9)',
        title: 'Senior Phase GET Revision',
        desc: 'Master DBE CAPS Senior Phase: Mathematics, Natural Sciences, Social Sciences, EMS (Economic & Management Sciences), Technology & Life Orientation.',
        placeholder: 'Ask ZEXA AI any Grades 8–9 CAPS question or type in isiZulu / Afrikaans...',
        suggestions: [
          {
            subject: 'Social Sciences (History)',
            text: 'Explain the Mineral Revolution (1867–1886) and the 1913 Natives Land Act'
          },
          {
            subject: 'EMS & Accounting',
            text: 'Explain the Accounting Equation (A = O + L) and budgets in CAPS Senior Phase EMS'
          },
          {
            subject: 'Natural Sciences',
            text: 'Compare series and parallel electric circuits and Ohm’s Law'
          },
          {
            subject: 'Governance & Geography',
            text: 'List all 9 provinces of South Africa and all post-1994 Presidents'
          }
        ]
      };
    }

    if (isPrimary) {
      return {
        badge: 'ZIMBABWE · GRADE 1 - 7 PRIMARY',
        title: '',
        desc: '',
        placeholder: 'Ask ZEXA AI about any Primary subject or type in ChiShona...',
        suggestions: [
          {
            subject: 'Agric, Science & Tech',
            text: 'Name the 3 main soil types (Sand, Clay, Loam) and their farming properties'
          },
          {
            subject: 'Agric, Science & Tech',
            text: 'How do green leaves make food through photosynthesis?'
          },
          {
            subject: 'Social Science',
            text: 'What do the national symbols of Zimbabwe (Flag, Bird, Anthem) mean?'
          },
          {
            subject: 'ChiShona',
            text: 'Tsanangura tsumo yekuti: Chara chimwe hachitswanyi inda'
          }
        ]
      };
    }

    if (isTertiary) {
      return {
        badge: 'ZIMBABWE · TERTIARY & HIGHER EDUCATION',
        title: 'Research & Advanced Academics',
        desc: 'Advanced technical revision, research methodology, macroeconomics, and higher engineering modules.',
        placeholder: 'Ask ZEXA AI for advanced academic research and analysis...',
        suggestions: [
          {
            subject: 'Macroeconomics',
            text: 'Analyze the mechanics of a structured currency with physical gold backing'
          },
          {
            subject: 'Computer Science',
            text: 'Explain neural network quantization (4-bit) for offline edge AI'
          },
          {
            subject: 'Research Methodology',
            text: 'What are the distinctions between qualitative vs quantitative methodologies?'
          },
          {
            subject: 'Commerce & Law',
            text: 'Outline the essential elements of a legally binding contract in Zimbabwean law'
          }
        ]
      };
    }

    if (isALevel) {
      return {
        badge: 'ZIMBABWE · A-LEVEL (FORMS 5 - 6)',
        title: 'A-Level Examination Mastery',
        desc: 'In-depth coverage for Pure Math, Physics, Chemistry, Biology, History (9155), Literature, Accounting & Geography.',
        placeholder: 'Ask ZEXA AI about A-Level syllabus, past papers, or marking schemes...',
        suggestions: [
          {
            subject: 'History 9155',
            text: 'Analyze the domestic and international factors leading to the 1979 Lancaster House Conference'
          },
          {
            subject: 'Pure Mathematics 6042',
            text: 'Explain integration by parts formula and demonstrate with integral of x*e^x dx'
          },
          {
            subject: 'Biology',
            text: 'Explain the light-dependent and Calvin cycle stages of photosynthesis in detail'
          },
          {
            subject: 'History & Heritage',
            text: 'Evaluate the economic foundation and reasons for decline of Great Zimbabwe'
          }
        ]
      };
    }

    // Default: O-Level (Zimbabwe)
    return {
      badge: 'ZIMBABWE · O-LEVEL (FORMS 1 - 4)',
      title: 'O-Level Syllabus & Exam Prep',
      desc: 'Master Combined Science, Mathematics 4004, Geography 4022, History 2167, English 4005, and Commerce.',
      placeholder: 'Ask ZEXA AI any O-Level syllabus question or past exam paper doubt...',
      suggestions: [
        {
          subject: 'Combined Science 4003',
          text: 'Explain the light and dark reactions of photosynthesis with word equation'
        },
        {
          subject: 'Geography 4022',
          text: 'How do river erosion features like waterfalls and gorges form upstream?'
        },
        {
          subject: 'History 2167',
          text: 'Discuss the causes and results of the 1896 First Chimurenga'
        },
        {
          subject: 'ChiShona 4007',
          text: 'Chiredzi iri mudunhu ripi rekurima uye inozivikanwa nekuriwei?'
        }
      ]
    };
  };

  const levelInfo = {
    ...getLevelInfo(),
    suggestions: getRecommendedTopics(country, contentLevel)
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 pb-[74px] sm:pb-[68px] bg-mesh relative">
      {/* Relative wrapper prevents any layout shift when floating Jump-to-latest button toggles */}
      <div className="relative flex-1 min-h-0 flex flex-col">
      {/* Full-width scrollable viewport so wheel/touch gestures work anywhere on screen */}
      <div
        ref={scrollContainerRef}
        onScroll={handleContainerScroll}
        onWheel={(e) => {
          if (e.deltaY < 0) {
            handleUpwardIntent();
          }
        }}
        onTouchStart={(e) => {
          touchStartYRef.current = e.touches[0]?.clientY ?? null;
        }}
        onTouchMove={(e) => {
          if (touchStartYRef.current !== null && e.touches[0]) {
            const dy = e.touches[0].clientY - touchStartYRef.current;
            if (dy > 6) {
              handleUpwardIntent();
            }
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'PageUp' || e.key === 'ArrowUp' || e.key === 'Home') {
            handleUpwardIntent();
          }
        }}
        style={{ overflowAnchor: 'auto' }}
        className={`flex-1 min-h-0 w-full ${
          messages.length === 0
            ? 'overflow-hidden overscroll-none flex flex-col justify-center'
            : 'overflow-y-auto overscroll-y-contain'
        }`}
      >
        <div
          className={
            messages.length === 0
              ? 'px-3 sm:px-6 py-1.5 sm:py-3 max-w-4xl w-full mx-auto'
              : 'px-3 sm:px-6 pt-4 pb-12 space-y-5 max-w-4xl w-full mx-auto'
          }
        >
        {/* Modern Empty State (Locked Viewport, Non-Movable) */}
        {messages.length === 0 && (
          <div className="glass-panel rounded-3xl px-4 py-4 sm:p-6 text-center relative overflow-hidden animate-fadeIn">
            {/* Ambient Radial Spotlight */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-32 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Glowing HD Brain Icon */}
            <div className="flex justify-center mb-2.5 relative">
              <img
                src="/assets/zexa_brain_logo.png"
                alt="ZEXA AI Brain Logo"
                className="w-11 h-10 sm:w-14 sm:h-12 object-contain animate-brain-glow"
              />
            </div>

            {/* Offline Availability Architectural Cue */}
            <div className="flex items-center justify-center gap-2.5 text-[11px] sm:text-xs font-medium tracking-wide text-cyan-300/90 mb-1.5">
              <span className="h-px w-6 sm:w-9 bg-gradient-to-r from-transparent to-cyan-400/60" aria-hidden="true" />
              <span>Works Offline Anytime</span>
              <span className="h-px w-6 sm:w-9 bg-gradient-to-l from-transparent to-cyan-400/60" aria-hidden="true" />
            </div>

            {/* Modern Classic Display Headline */}
            <h2 className="text-[22px] sm:text-[32px] leading-[1.2] text-balance tracking-tight text-white mb-1">
              <span className="font-bold">Ask ZEXA</span>
              <span className="mx-2 text-cyan-400/55 font-light" aria-hidden="true">·</span>
              <span className="font-display-classic italic font-semibold bg-gradient-to-r from-cyan-200 via-white to-sky-200 bg-clip-text text-transparent">
                Your Offline AI
              </span>
            </h2>

            {/* Quiet Active Level Context */}
            <p className="text-[11px] text-slate-400 font-medium tracking-wide mb-3.5 sm:mb-4">
              {levelInfo.badge}
            </p>

            {/* Tertiary Qwen Asset Status Notice */}
            {isTertiaryLevel && (
              <div
                data-testid="tertiary-qwen-status"
                className="max-w-md mx-auto mb-4 px-3.5 py-2.5 rounded-2xl bg-[#080f1f]/90 border border-cyan-500/25 flex items-center justify-between gap-2.5 text-left"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-mono font-semibold text-cyan-300 truncate">
                    {neuralState.status === 'ready'
                      ? `Qwen Ready · ${neuralState.modelFileName || 'assets/qwen.gguf'}`
                      : neuralState.status === 'loading' || neuralState.status === 'checking'
                      ? `Loading Qwen (${neuralState.progress}%)...`
                      : 'Qwen (.gguf) in assets/ required'}
                  </p>
                  <p className="text-[10.5px] text-slate-400 truncate">
                    Tertiary uses only the Qwen model loaded in assets/
                  </p>
                </div>
                {neuralState.status !== 'ready' && (
                  <button
                    type="button"
                    onClick={() => void ZexaNeuralEngine.ensureTertiaryQwenReady()}
                    disabled={neuralState.status === 'loading' || neuralState.status === 'checking'}
                    className="min-h-[32px] px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-cyan-200 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 disabled:opacity-45"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Check Assets</span>
                  </button>
                )}
              </div>
            )}

            {/* Silicon Valley 2-Circle Horizontal Swipeable Suggestion Carousel */}
            {levelInfo.suggestions.length > 0 && (() => {
              const totalPages = Math.max(1, Math.ceil(levelInfo.suggestions.length / 2));
              const clampedPage = Math.max(0, Math.min(totalPages - 1, activeSuggestionPage));
              return (
                <div className="max-w-[356px] sm:max-w-[416px] mx-auto space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Recommended Topics</span>
                    </p>
                    {totalPages > 1 && (
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                        <span className="tabular-nums text-slate-400/90 pr-0.5">
                          {clampedPage + 1} / {totalPages}
                        </span>
                        <button
                          type="button"
                          onClick={() => goToSuggestionPage(clampedPage - 1, totalPages)}
                          disabled={clampedPage <= 0}
                          aria-label="Previous suggestions"
                          className="w-6 h-6 rounded-full flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-300 disabled:opacity-30 transition-all"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => goToSuggestionPage(clampedPage + 1, totalPages)}
                          disabled={clampedPage >= totalPages - 1}
                          aria-label="Next suggestions"
                          className="w-6 h-6 rounded-full flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-300 disabled:opacity-30 transition-all"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Native Scroll-Snap Touch/Trackpad Swipe + Direct-DOM Mouse Drag Viewport */}
                  <div
                    ref={suggestionsViewportRef}
                    aria-label="Suggested study questions"
                    onTouchStart={handleSuggestionsTouchStart}
                    onTouchMove={handleSuggestionsTouchMove}
                    onTouchEnd={handleSuggestionsTouchEnd}
                    onTouchCancel={handleSuggestionsTouchEnd}
                    onPointerDown={(e) => handleSuggestionsMousePointerDown(e, totalPages, clampedPage)}
                    onScroll={() => handleSuggestionsScroll(totalPages)}
                    onClickCapture={(e) => {
                      if (didSwipeRef.current) {
                        e.preventDefault();
                        e.stopPropagation();
                        didSwipeRef.current = false;
                      }
                    }}
                    onDragStart={(e) => e.preventDefault()}
                    className={`relative flex overflow-x-auto overflow-y-hidden overscroll-x-contain no-scrollbar touch-pan-x select-none py-1.5 ${
                      isDraggingMouseCarousel
                        ? 'snap-none cursor-grabbing'
                        : 'snap-x snap-mandatory cursor-grab'
                    }`}
                  >
                    {Array.from({ length: totalPages }).map((_, pageIdx) => {
                      const pageItems = levelInfo.suggestions.slice(pageIdx * 2, pageIdx * 2 + 2);
                      return (
                        <div
                          key={pageIdx}
                          className="w-full shrink-0 snap-start snap-always grid grid-cols-2 gap-3.5 sm:gap-5 px-0.5"
                        >
                          {pageItems.map((item, idxInPage) => (
                            <button
                              key={`${pageIdx}-${idxInPage}`}
                              type="button"
                              draggable={false}
                              style={{ WebkitTouchCallout: 'none' }}
                              onDragStart={(e) => e.preventDefault()}
                              onClick={(e) => {
                                if (didSwipeRef.current) {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  didSwipeRef.current = false;
                                  return;
                                }
                                handleSendMessage(item.text);
                              }}
                              title={item.text}
                              className={`w-full aspect-square rounded-full relative flex flex-col items-center justify-center text-center select-none touch-pan-x p-3.5 sm:p-5 bg-gradient-to-b from-slate-800/80 via-[#0e172c]/95 to-[#080e1d] border border-white/[0.11] hover:border-cyan-400/60 shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.09)] hover:shadow-[0_12px_32px_rgba(6,182,212,0.2),inset_0_1px_0_rgba(34,211,238,0.22)] transition-all duration-200 ${
                                isDraggingMouseCarousel
                                  ? 'scale-[0.985]'
                                  : 'hover:-translate-y-0.5 active:scale-[0.97]'
                              } group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400`}
                            >
                              {/* Precision inner hairline ring */}
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-1.5 rounded-full border border-white/[0.04] group-hover:border-cyan-400/20 transition-colors"
                              />
                              {/* Subtle top specular highlight */}
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-8 top-1 h-px bg-gradient-to-r from-transparent via-cyan-300/30 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
                              />

                              <span className="text-[9px] sm:text-[10px] font-mono font-semibold text-cyan-400 uppercase tracking-wider truncate max-w-[74%]">
                                {item.subject}
                              </span>
                              <span className="text-[11px] sm:text-[12.5px] text-slate-100 group-hover:text-white font-medium line-clamp-3 leading-[1.3] mt-1 px-0.5 max-w-[92%]">
                                {item.text}
                              </span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all mt-1.5 shrink-0" />
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </div>

                  {/* Clean Page Indicator Bars */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-1.5 pt-0.5" role="tablist" aria-label="Suggestion pages">
                      {Array.from({ length: totalPages }).map((_, pIdx) => (
                        <button
                          key={pIdx}
                          type="button"
                          role="tab"
                          aria-selected={clampedPage === pIdx}
                          aria-label={`Show suggestions page ${pIdx + 1}`}
                          onClick={() => goToSuggestionPage(pIdx, totalPages)}
                          className={`h-1 rounded-full transition-all duration-200 ${
                            clampedPage === pIdx
                              ? 'w-6 bg-cyan-400'
                              : 'w-2 bg-white/15 hover:bg-white/30'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* Message Items Stream */}
        {messages.map((msg, idx) => (
          <div key={`${msg.id}_${idx}`} className="w-full animate-fadeIn py-1.5">
            {msg.isUser ? (
              <div className="max-w-2xl ml-auto w-full">
                <div className="flex items-center justify-end gap-2 mb-1.5 px-1 text-xs text-slate-400">
                  <span className="font-semibold text-cyan-300 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-cyan-400" />
                    <span>You</span>
                  </span>
                  <span>·</span>
                  <span>Question</span>
                </div>
                <div className="rounded-2xl px-5 py-3.5 bg-gradient-to-r from-slate-900 via-slate-800/90 to-cyan-950/40 border border-cyan-500/35 text-white shadow-md">
                  <ProfessionalAnswerRenderer text={msg.text} isUser={true} />
                </div>
              </div>
            ) : (
              <div className="max-w-3xl w-full mx-auto">
                <div className="glass-panel text-slate-100 rounded-2xl border border-white/[0.08] shadow-xl p-5 sm:p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-emerald-400 to-blue-500 opacity-70" />

                  {/* Answer Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-white/[0.08]">
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/assets/zexa_brain_logo.png"
                        alt="ZEXA AI Brain"
                        className="w-7 h-6 object-contain animate-brain-glow-subtle shrink-0"
                      />
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-white text-sm sm:text-[15px] tracking-tight">
                          ZEXA AI
                        </span>
                        <span className="text-slate-500 text-xs">·</span>
                        <span className="text-xs text-cyan-400 font-mono font-medium">
                          {activeTier.shortLabel}
                        </span>
                      </div>
                    </div>

                    {isTertiaryLevel ? (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Qwen Model · ZEXA AI</span>
                      </div>
                    ) : !hasPack || (msg.metrics && msg.metrics.includes('• ZEXA AI') && !msg.metrics.includes('Offline Core')) ? (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>ZEXA AI Answer</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>
                          {isZim
                            ? 'ZIMSEC Verified Answer'
                            : isBw
                            ? 'BEC Verified Answer'
                            : isZa
                            ? 'CAPS / NSC Verified Answer'
                            : 'Verified Curriculum Answer'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Message Content */}
                  {msg.text && msg.text.trim().length > 0 ? (
                    <ProfessionalAnswerRenderer text={msg.text} isUser={false} isZim={isZim} />
                  ) : (
                    <div className="flex items-center gap-2.5 text-cyan-400 font-mono text-xs py-3">
                      <span>
                        {neuralState.status === 'ready' || ZexaNeuralEngine.isReady()
                          ? 'ZEXA AI THINKING'
                          : 'SYNTHESIZING ANSWER'}
                      </span>
                      <span className="inline-flex gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.2s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.4s]" />
                      </span>
                    </div>
                  )}

                  {/* Interactive Follow-Up Suggestions (Single swipeable horizontal row) */}
                  {!msg.isUser && msg.text && msg.text.trim().length > 0 && msg.suggestions && msg.suggestions.length > 0 && !isGenerating && (
                    <div className="mt-4 pt-3 border-t border-white/[0.06] space-y-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                        Continue Studying:
                      </span>
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-0.5">
                        {msg.suggestions.slice(0, 3).map((sug, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => handleSendMessage(sug)}
                            title={sug}
                            className="shrink-0 snap-start max-w-[260px] truncate px-3.5 py-1.5 rounded-full bg-cyan-950/50 hover:bg-cyan-900/60 border border-cyan-500/25 hover:border-cyan-400/50 text-xs text-cyan-200 font-medium text-left transition-all active:scale-98"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Footer: Copy Answer */}
                  {!msg.isUser && msg.text && msg.text.trim().length > 0 && (
                    <div className="mt-4 pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <div className="flex flex-col gap-0.5 text-[11px] font-mono text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <BookCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          <span>
                            {msg.source ||
                              (isZim
                                ? `ZIMSEC ${contentLevel} Syllabus Curriculum`
                                : isBw
                                ? `BEC ${activeTier.shortLabel} Syllabus Curriculum`
                                : isZa
                                ? `CAPS ${activeTier.shortLabel} Syllabus Curriculum`
                                : `ZEXA AI · ${country} (${activeTier.label})`)}
                          </span>
                        </div>
                        {msg.metrics && (
                          <span className="text-[10px] text-slate-500 pl-5">{msg.metrics}</span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() => copyToClipboard(msg.text, msg.id)}
                          className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-lg hover:bg-white/[0.06] border border-white/[0.08] hover:border-white/[0.15] text-slate-300 hover:text-white transition-all text-xs font-medium"
                          title="Copy Answer to Clipboard"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        <div ref={messagesEndRef} className="h-2" />
        </div>
      </div>

      {/* Floating Scroll-to-Latest Button when reading above (zero layout shift) */}
      {showScrollToBottom && messages.length > 0 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center pointer-events-none z-20 px-4">
          <button
            type="button"
            onClick={scrollToBottomSmooth}
            aria-label="Scroll to latest message"
            className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl glass-panel-elevated border border-cyan-500/40 hover:border-cyan-400 text-xs font-semibold text-cyan-200 hover:text-white shadow-xl transition-all active:scale-95"
          >
            {isGenerating && (
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0" />
            )}
            <span>{isGenerating ? 'Live answer below' : 'Jump to latest'}</span>
            <ArrowDown className="w-3.5 h-3.5 text-cyan-400" />
          </button>
        </div>
      )}
      </div>

      {/* Daily Limit Banner if reached */}
      {subscriptionStatus === 'FREE' && queriesUsedToday >= dailyLimit && (
        <div className="max-w-4xl w-full mx-auto px-3 sm:px-6 mb-2">
          <div
            data-testid="chat-limit-notice"
            className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 p-3 rounded-2xl bg-amber-950/60 border border-amber-500/40 text-amber-200 text-xs shadow-lg"
          >
            <div className="flex items-start sm:items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-snug">
                {`You have used your ${dailyLimit} free offline queries for today.`}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenPremium}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow transition-all active:scale-95 whitespace-nowrap shrink-0"
              >
                Enter Code / Upgrade
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Command Bar / Input Dock */}
      <div className="px-3 sm:px-6 pb-2 max-w-4xl w-full mx-auto shrink-0">
        <div className="glass-panel-elevated rounded-2xl p-1.5 sm:p-2 border border-white/[0.1] shadow-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isGenerating}
              placeholder={levelInfo.placeholder}
              className="flex-1 bg-transparent px-3.5 min-h-[42px] text-sm text-white placeholder-slate-400 outline-none font-sans"
            />

            {isGenerating ? (
              <button
                type="button"
                onClick={handleStop}
                className="px-3.5 min-h-[42px] rounded-xl bg-red-600/90 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 shadow transition-all active:scale-95 shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-white" />
                <span className="hidden sm:inline">Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="px-4 min-h-[42px] rounded-xl btn-primary-gradient disabled:opacity-40 disabled:cursor-not-allowed text-xs flex items-center gap-1.5 shrink-0 active:scale-95"
                title="Send Question"
              >
                <span>Ask</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

