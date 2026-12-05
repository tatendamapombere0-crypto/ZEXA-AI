import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  KeyRound,
  Check,
  AlertTriangle,
  LogOut,
  Layers,
  Trash2,
  RefreshCw,
  Cpu,
  CheckCircle2,
  Crown,
  Globe,
  AlertCircle,
  Loader2,
  ChevronRight,
  MessageCircle,
  ExternalLink,
  Calendar
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { EducationLevel, SubscriptionStatus } from '../types';
import { WORLD_COUNTRIES, findCountryConfig } from '../data/worldCountries';
import { getTierForContentLevel } from '../data/countryEducationLevels';
import { StorageManager } from '../lib/storage';
import { TermCalendarManager } from '../lib/termCalendar';
import { ZexaNeuralEngine, ZexaProgressState } from '../lib/zexaNeuralEngine';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  educationLevel: EducationLevel;
  contentLevel: string;
  subscriptionStatus: SubscriptionStatus;
  queriesUsedToday: number;
  dailyLimit: number;
  onOpenLevelSelect: () => void;
  onOpenPremium: () => void;
  onResetQueries: () => void;
  onClearChat: () => void;
  onLogout: () => void;
  country?: string;
  onCountryChange?: (newCountry: string) => void;
}

function formatModelSizeMb(sizeBytes?: number, isAndroidNative?: boolean): string {
  if (typeof sizeBytes === 'number' && Number.isFinite(sizeBytes) && sizeBytes > 0) {
    const mb = sizeBytes / (1024 * 1024);
    return `${mb >= 100 ? mb.toFixed(0) : mb.toFixed(1)} MB`;
  }
  if (isAndroidNative) {
    return 'Native Engine';
  }
  return '0.0 MB';
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  educationLevel,
  contentLevel,
  subscriptionStatus,
  queriesUsedToday,
  dailyLimit,
  onOpenLevelSelect,
  onOpenPremium,
  onResetQueries,
  onClearChat,
  onLogout,
  country = 'Zimbabwe',
  onCountryChange
}) => {
  const [activationCode, setActivationCode] = useState('');
  const [activationFeedback, setActivationFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [activationSuccessPopup, setActivationSuccessPopup] = useState<string | null>(null);

  const [clearConfirming, setClearConfirming] = useState(false);
  const [clearMessage, setClearMessage] = useState<string | null>(null);
  const [logoutConfirming, setLogoutConfirming] = useState(false);
  const [neuralState, setNeuralState] = useState<ZexaProgressState>(() =>
    ZexaNeuralEngine.getStatus()
  );

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    setActivationFeedback(null);
    setActivationSuccessPopup(null);
    setClearConfirming(false);
    setLogoutConfirming(false);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const unsubscribe = ZexaNeuralEngine.subscribe(setNeuralState);
    if (!ZexaNeuralEngine.isReady() && !ZexaNeuralEngine.isLoading()) {
      void ZexaNeuralEngine.checkAndAutoConnectIfPresent();
    }
    return unsubscribe;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const userEmail = StorageManager.getSessionUserEmail();
  const isPremium = subscriptionStatus === 'PREMIUM';
  const isHolidayFree = subscriptionStatus === 'HOLIDAY_FREE';
  const remainingQueries = Math.max(0, dailyLimit - queriesUsedToday);
  const countryConfig = findCountryConfig(country);
  const activeTier = getTierForContentLevel(country, contentLevel);
  const termProgress = TermCalendarManager.getPeriodProgress();

  const handleApplyActivationCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activationCode.trim()) {
      setActivationFeedback({
        type: 'error',
        message: 'Enter an activation code.'
      });
      return;
    }

    const result = StorageManager.activateWithCode(activationCode, educationLevel);
    if (result.success) {
      try {
        confetti({
          particleCount: 110,
          spread: 85,
          origin: { y: 0.5 },
          zIndex: 120
        });
      } catch {
        // Confetti fallback
      }
      setActivationFeedback({
        type: 'success',
        message: 'Unlimited Access activated!'
      });
      setActivationSuccessPopup(result.message);
      setActivationCode('');
      onResetQueries();
    } else {
      setActivationFeedback({
        type: 'error',
        message: result.message
      });
    }
  };

  const handleClearHistory = () => {
    StorageManager.clearChat();
    onClearChat();
    setClearConfirming(false);
    setClearMessage('Conversation history cleared.');
    setTimeout(() => {
      setClearMessage(null);
    }, 3000);
  };

  const handleConfirmLogout = () => {
    setLogoutConfirming(false);
    onClose();
    onLogout();
  };

  const renderEngineInitStatus = () => {
    if (neuralState.status === 'ready') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-emerald-400 whitespace-nowrap">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>ZEXA AI Initialized</span>
        </span>
      );
    }
    if (neuralState.status === 'loading' || neuralState.status === 'checking') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-cyan-300 tabular-nums whitespace-nowrap">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>
            {neuralState.status === 'loading'
              ? `Initializing ${neuralState.progress}%`
              : 'Initializing…'}
          </span>
        </span>
      );
    }
    if (neuralState.status === 'error') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-red-400 whitespace-nowrap">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Initialization Failed</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-amber-300 whitespace-nowrap">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>Not Initialized</span>
      </span>
    );
  };

  const modelSizeDisplay = formatModelSizeMb(
    neuralState.modelSizeBytes,
    neuralState.isAndroidNative
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-5 bg-[#040812]/85 backdrop-blur-md animate-fadeIn"
    >
      <div className="relative w-full max-w-[980px] bg-[#080f1f] border border-white/[0.1] rounded-t-3xl sm:rounded-3xl shadow-[0_24px_70px_rgba(0,0,0,0.7)] max-h-[93dvh] flex flex-col overflow-hidden">
        {activationSuccessPopup && (
          <div
            role="status"
            data-testid="settings-activation-success-popup"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActivationSuccessPopup(null);
            }}
            className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#040812]/80 backdrop-blur-sm animate-fadeIn"
          >
            <div className="w-full max-w-md rounded-2xl bg-[#0b152a] border border-emerald-400/45 shadow-[0_24px_60px_rgba(0,0,0,0.75)] p-6 text-center space-y-4">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center">
                <Crown className="w-7 h-7 text-emerald-300" />
              </div>

              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Unlimited Access Active</span>
                </div>
                <h3 className="text-lg font-bold text-white">
                  Payment &amp; Activation Successful!
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {activationSuccessPopup}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActivationSuccessPopup(null)}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                Continue to Settings
              </button>
            </div>
          </div>
        )}
        {/* Compact Workspace Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-7 sm:py-4 border-b border-white/[0.08] bg-[#0b1428]/95 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/zexa_brain_logo.png"
              alt="ZEXA AI"
              className="w-8 h-8 object-contain shrink-0"
            />
            <div className="min-w-0">
              <h2
                id="settings-modal-title"
                className="text-base sm:text-lg font-semibold tracking-tight text-white truncate"
              >
                Settings
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 min-w-0">
                <span className="text-slate-200 font-medium truncate max-w-[200px] sm:max-w-xs">
                  {userEmail}
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span aria-hidden="true" className="hidden sm:inline text-slate-600">·</span>
                  <span>
                    {countryConfig.flag} {country}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-cyan-300 font-medium">{activeTier.shortLabel}</span>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Circular Two-Column Console Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain px-3 py-5 sm:p-7">
          {/* Current Term Progress Bar */}
          <section
            aria-label="Current Term Progress"
            className="max-w-[880px] mx-auto mb-5 sm:mb-6 rounded-2xl bg-[#0c1426] border border-cyan-400/20 px-4 py-3 sm:px-5 sm:py-3.5 shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                <Calendar className="w-4 h-4 text-cyan-400 shrink-0" />
                <h3 className="text-xs sm:text-sm font-semibold text-white truncate">
                  {termProgress.period.name}
                </h3>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                    termProgress.isHoliday
                      ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30'
                      : 'bg-cyan-950/60 text-cyan-300 border-cyan-500/30'
                  }`}
                >
                  {termProgress.isHoliday ? 'Holiday Break' : 'Term Progress'}
                </span>
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-200 flex items-center gap-2 shrink-0">
                <span className="font-bold text-cyan-300">{termProgress.progressPercent}%</span>
                <span className="text-slate-600">·</span>
                <span className="text-slate-300">
                  Day {termProgress.elapsedDays}/{termProgress.totalDays}
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-amber-300 font-semibold">
                  {termProgress.daysRemaining === 0
                    ? 'Final day'
                    : `${termProgress.daysRemaining} ${termProgress.daysRemaining === 1 ? 'day' : 'days'} left`}
                </span>
              </div>
            </div>

            <div
              role="progressbar"
              aria-label="Current term progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={termProgress.progressPercent}
              className="w-full h-2 rounded-full bg-slate-800/90 overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  termProgress.isHoliday
                    ? 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                    : 'bg-gradient-to-r from-cyan-400 to-sky-400'
                }`}
                style={{ width: `${termProgress.progressPercent}%` }}
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span>
                {termProgress.period.startDate} → {termProgress.period.endDate}
              </span>
              {termProgress.nextTermStart && (
                <span className="text-slate-300">
                  Next term starts <strong className="text-cyan-300">{termProgress.nextTermStart}</strong>
                </span>
              )}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 place-items-center">
            {/* LEFT COLUMN CIRCLE: ZEXA AI Engine & Region/Curriculum */}
            <div
              data-testid="settings-circle-left"
              className="w-full max-w-[356px] sm:max-w-[424px] aspect-square rounded-full relative bg-[#0c1426] border border-cyan-400/20 shadow-[0_18px_48px_rgba(0,0,0,0.5)] flex flex-col justify-center overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 sm:inset-3 rounded-full border border-white/[0.05]"
              />

              <div className="relative z-10 w-full px-12 sm:px-14 flex flex-col">
                {/* Section 1: ZEXA AI Engine (Status + MB Size Only) */}
                <section className="space-y-2 sm:space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />
                      <h3 className="text-xs sm:text-sm font-semibold text-white truncate">
                        ZEXA AI Engine
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => void ZexaNeuralEngine.autoConnectLocalGGUF()}
                      disabled={
                        neuralState.status === 'loading' || neuralState.status === 'checking'
                      }
                      aria-label="Re-initialize ZEXA AI Engine"
                      title="Re-initialize ZEXA AI Engine"
                      className="min-h-[34px] min-w-[34px] rounded-full bg-white/[0.04] hover:bg-white/[0.1] disabled:opacity-40 border border-white/[0.1] text-slate-300 hover:text-cyan-300 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 shrink-0"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${
                          neuralState.status === 'checking' || neuralState.status === 'loading'
                            ? 'animate-spin text-cyan-300'
                            : ''
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-0.5">
                    {renderEngineInitStatus()}
                    <div className="text-right shrink-0">
                      <span className="text-[11px] text-slate-400 mr-1.5">Size</span>
                      <span className="font-mono text-xs sm:text-[13px] font-semibold tabular-nums text-white">
                        {modelSizeDisplay}
                      </span>
                    </div>
                  </div>

                  {neuralState.status === 'loading' && (
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-cyan-400 transition-all duration-200"
                        style={{ width: `${neuralState.progress}%` }}
                      />
                    </div>
                  )}
                </section>

                <div className="w-full border-t border-white/[0.08] my-2.5 sm:my-4" />

                {/* Section 2: Region & Curriculum (No Language Preference) */}
                <section className="space-y-2.5 sm:space-y-3">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                    <h3 className="text-xs sm:text-sm font-semibold text-white">
                      Region &amp; Curriculum
                    </h3>
                  </div>

                  {onCountryChange && (
                    <div>
                      <label htmlFor="settings-country-select" className="sr-only">
                        Account Country
                      </label>
                      <select
                        id="settings-country-select"
                        value={country}
                        onChange={(e) => onCountryChange(e.target.value)}
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#080e1c] border border-white/[0.12] focus:border-cyan-400 focus:outline-none text-white text-xs sm:text-[13px] font-medium transition-colors"
                      >
                        {WORLD_COUNTRIES.map((c) => (
                          <option key={c.code} value={c.name} className="bg-slate-900 text-white">
                            {c.flag} {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <Layers className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span>Active Level</span>
                      </div>
                      <p className="text-xs sm:text-[13px] font-semibold text-white truncate">
                        {activeTier.label}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {activeTier.shortLabel} · {activeTier.boardTag}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenLevelSelect}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.1] text-cyan-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <span>Change</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </section>
              </div>
            </div>

            {/* RIGHT COLUMN CIRCLE: License & Data Session (Study Schedule Hidden) */}
            <div
              data-testid="settings-circle-right"
              className="w-full max-w-[356px] sm:max-w-[424px] aspect-square rounded-full relative bg-[#0c1426] border border-cyan-400/20 shadow-[0_18px_48px_rgba(0,0,0,0.5)] flex flex-col justify-center overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 sm:inset-3 rounded-full border border-white/[0.05]"
              />

              <div className="relative z-10 w-full px-12 sm:px-14 flex flex-col">
                {/* Section 3: License & Access */}
                <section className="space-y-2 sm:space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <KeyRound className="w-4 h-4 text-cyan-400 shrink-0" />
                      <h3 className="text-xs sm:text-sm font-semibold text-white truncate">
                        License &amp; Access
                      </h3>
                    </div>
                    {isPremium ? (
                      <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-emerald-400 whitespace-nowrap shrink-0">
                        <Crown className="w-3.5 h-3.5 shrink-0" />
                        <span>Unlimited Access</span>
                      </span>
                    ) : isHolidayFree ? (
                      <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-cyan-300 whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Free Holiday Access</span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono tabular-nums text-amber-300 font-medium whitespace-nowrap shrink-0">
                        {queriesUsedToday}/{dailyLimit} · {remainingQueries} left
                      </span>
                    )}
                  </div>

                  {/* Single fixed-height status / helper line so circle geometry stays steady */}
                  <div className="min-h-[20px] flex items-center justify-between gap-2 text-xs">
                    {activationFeedback ? (
                      <span
                        role="status"
                        className={`inline-flex items-center gap-1.5 truncate ${
                          activationFeedback.type === 'success'
                            ? 'text-emerald-300'
                            : 'text-red-300'
                        }`}
                      >
                        {activationFeedback.type === 'success' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-red-400" />
                        )}
                        <span className="truncate">{activationFeedback.message}</span>
                      </span>
                    ) : isPremium ? (
                      <span className="text-slate-400 truncate">
                        Unlimited offline study &amp; HBC Projects active.
                      </span>
                    ) : isHolidayFree ? (
                      <>
                        <span className="text-slate-400 truncate">
                          Full app &amp; HBC Projects open · Pay for next term
                        </span>
                        <button
                          type="button"
                          onClick={onOpenPremium}
                          className="text-xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4 whitespace-nowrap shrink-0"
                        >
                          Subscribe
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="text-slate-400 truncate">
                          Basic Access · Resets at 00:00 daily
                        </span>
                        <button
                          type="button"
                          onClick={onOpenPremium}
                          className="text-xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4 whitespace-nowrap shrink-0"
                        >
                          View Plans
                        </button>
                      </>
                    )}
                  </div>

                  {!isPremium && (
                    <form onSubmit={handleApplyActivationCode} className="flex items-center gap-2">
                      <label htmlFor="settings-activation-code" className="sr-only">
                        Activation Code
                      </label>
                      <input
                        id="settings-activation-code"
                        type="text"
                        value={activationCode}
                        onChange={(e) => {
                          setActivationCode(e.target.value);
                          setActivationFeedback(null);
                        }}
                        placeholder="Enter code"
                        className="w-full min-w-0 flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-[#080e1c] border border-white/[0.12] focus:border-cyan-400 focus:outline-none text-xs text-white placeholder-slate-500 font-mono transition-colors"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                      >
                        Activate
                      </button>
                    </form>
                  )}
                </section>

                <div className="w-full border-t border-white/[0.08] my-2.5 sm:my-4" />

                {/* Section 4: Data & Session */}
                <section className="space-y-2 sm:space-y-2.5">
                  <h3 className="text-xs sm:text-sm font-semibold text-white">
                    Data &amp; Session
                  </h3>

                  {/* Clear Chat History (swaps in-place without changing height) */}
                  {clearMessage ? (
                    <div
                      role="status"
                      className="w-full min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-950/50 border border-emerald-500/35 text-emerald-300 text-xs flex items-center gap-2"
                    >
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="truncate">{clearMessage}</span>
                    </div>
                  ) : !clearConfirming ? (
                    <button
                      type="button"
                      onClick={() => setClearConfirming(true)}
                      className="w-full min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-red-950/30 border border-white/[0.08] hover:border-red-500/30 text-xs font-medium text-slate-200 flex items-center justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Trash2 className="w-3.5 h-3.5 text-red-400 shrink-0" />
                        <span className="truncate">Clear Chat History</span>
                      </span>
                      <span className="text-red-300 font-semibold whitespace-nowrap shrink-0">
                        Clear
                      </span>
                    </button>
                  ) : (
                    <div className="w-full min-h-[38px] sm:min-h-[40px] px-2.5 py-1 rounded-xl bg-red-950/45 border border-red-500/35 text-xs flex items-center justify-between gap-2">
                      <span className="text-red-200 truncate">Clear chats?</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setClearConfirming(false)}
                          className="min-h-[28px] px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium whitespace-nowrap"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleClearHistory}
                          className="min-h-[28px] px-2 py-0.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[11px] font-semibold whitespace-nowrap"
                        >
                          Confirm Clear
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Sign Out Row (swaps in-place without changing height) */}
                  {!logoutConfirming ? (
                    <button
                      type="button"
                      onClick={() => setLogoutConfirming(true)}
                      className="w-full min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/[0.03] hover:bg-red-950/30 border border-white/[0.08] hover:border-red-500/30 text-xs font-medium text-slate-200 flex items-center justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <LogOut className="w-3.5 h-3.5 text-red-400 shrink-0" />
                        <span className="truncate">Sign Out of Workspace</span>
                      </span>
                      <span className="text-red-300 font-semibold whitespace-nowrap shrink-0">
                        Logout
                      </span>
                    </button>
                  ) : (
                    <div className="w-full min-h-[38px] sm:min-h-[40px] px-2.5 py-1 rounded-xl bg-red-950/45 border border-red-500/35 text-xs flex items-center justify-between gap-2">
                      <span className="text-red-200 truncate">Sign out?</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setLogoutConfirming(false)}
                          className="min-h-[28px] px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium whitespace-nowrap"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmLogout}
                          className="min-h-[28px] px-2 py-0.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[11px] font-semibold whitespace-nowrap"
                        >
                          Confirm Logout
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        </div>

        {/* ZEXA AI Support Contact Bar */}
        <div className="px-4 py-3 sm:px-7 border-t border-white/[0.08] bg-[#0b1428]/95 flex items-center justify-center sm:justify-between gap-3 shrink-0">
          <div className="hidden sm:block min-w-0">
            <p className="text-xs font-medium text-slate-300 truncate">Need activation or account help?</p>
          </div>
          <a
            href="https://wa.me/263717713396?text=Hello%20ZEXA%20AI%20Support"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-300 hover:text-emerald-200 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>ZEXA AI Support (WhatsApp)</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
          </a>
        </div>
      </div>
    </div>
  );
};
