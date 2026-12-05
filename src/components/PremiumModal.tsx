import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Key,
  Phone,
  PhoneCall,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Copy,
  Check,
  MessageCircle,
  ExternalLink
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { EducationLevel } from '../types';
import { TermCalendarManager } from '../lib/termCalendar';
import { LEVEL_PRICES, StorageManager } from '../lib/storage';
import { MonotonicClock } from '../lib/monotonicClock';
import { getTierForContentLevel } from '../data/countryEducationLevels';
import {
  ECOCASH_CONFIG,
  buildWhatsAppProofUrl,
  formatEcoCashTelUri,
  formatEcoCashUssd
} from '../lib/paymentConfig';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  educationLevel: EducationLevel;
  country?: string;
  onActivated: () => void;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({
  isOpen,
  onClose,
  educationLevel,
  country = 'Zimbabwe',
  onActivated
}) => {
  const isZim = StorageManager.isZimbabweAccount(country);
  const activeTier = getTierForContentLevel(country, educationLevel);
  const [activationCode, setActivationCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'code' | 'ecocash'>('code');
  const [ussdCopied, setUssdCopied] = useState(false);
  const [paymentRef, setPaymentRef] = useState(() => `ZEXA-${Date.now().toString().slice(-6)}`);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      return;
    }

    setActivationCode('');
    setCodeError(null);
    setSuccessMessage(null);
    setUssdCopied(false);
    setPaymentRef(`ZEXA-${Date.now().toString().slice(-6)}`);
    setActiveTab('code');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, []);

  if (!isOpen) return null;

  const clockStatus = MonotonicClock.getClockStatus();
  const effectiveDate = new Date(clockStatus.effectiveNowMs);
  const currentPeriod = TermCalendarManager.getCurrentPeriod(effectiveDate);
  const targetTerm = TermCalendarManager.getSubscriptionTargetTerm(effectiveDate);
  const isHoliday = currentPeriod.id.startsWith('holiday');
  const price = LEVEL_PRICES[educationLevel] || 5.0;

  const triggerActivationSuccessUI = (message: string, periodLabel: string) => {
    setActivationCode('');
    setCodeError(null);

    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 }
      });
    } catch {
      // Confetti fallback
    }

    setSuccessMessage(
      StorageManager.hasCountryCurriculumPack(country)
        ? `${message}. Unlimited ZEXA AI queries, full offline exam bank, and HBC Projects access active (${periodLabel})!`
        : `${message}. Unlimited ZEXA AI tutoring is now active (${periodLabel})!`
    );
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onCloseRef.current();
    }, 2200);
    onActivated();
  };

  const handleValidateCode = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (successMessage) return;

    setCodeError(null);
    if (!activationCode.trim()) {
      setCodeError('Please enter an activation code.');
      return;
    }

    const result = StorageManager.activateWithCode(activationCode, educationLevel);
    if (result.success) {
      triggerActivationSuccessUI(
        'Offline Activation Code verified',
        `${targetTerm.name} · valid until ${targetTerm.endDate}`
      );
    } else {
      setCodeError(result.message);
    }
  };

  const ussdDialCode = formatEcoCashUssd(price);
  const ussdTelUri = formatEcoCashTelUri(price);
  const deviceDateStr = MonotonicClock.formatLocalDateString(new Date(clockStatus.rawNowMs));
  const whatsappProofUrl = buildWhatsAppProofUrl({
    reference: paymentRef,
    amountUsd: price,
    levelLabel: activeTier.label,
    termName: targetTerm.name,
    studentEmail: StorageManager.getSessionUserEmail(),
    deviceDate: deviceDateStr
  });

  const handleCopyUssd = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(ussdDialCode);
      }
      setUssdCopied(true);
      window.setTimeout(() => setUssdCopied(false), 2000);
    } catch {
      // Clipboard unsupported
    }
  };

  const handleJumpToCodeEntry = () => {
    setActiveTab('code');
    window.setTimeout(() => {
      codeInputRef.current?.focus();
    }, 60);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="premium-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
    >
      <div className="glass-panel-elevated rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-4">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close upgrade modal"
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700/80 text-slate-400 hover:text-white transition-colors"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pr-10">
          <img
            src="/assets/zexa_brain_logo.png"
            alt="ZEXA AI Brain Logo"
            className="w-10 h-9 object-contain animate-brain-glow shrink-0"
          />
          <div>
            <h3 id="premium-modal-title" className="text-base sm:text-lg font-bold text-white">
              Activate ZEXA Premium
            </h3>
            <p className="text-xs text-slate-400">
              Unlimited offline AI tutoring for <span className="text-cyan-300 font-medium">{activeTier.label}</span>
            </p>
          </div>
        </div>

        {successMessage && (
          <div
            role="status"
            className="p-3.5 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-3 animate-fadeIn"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <p className="font-medium leading-relaxed">{successMessage}</p>
          </div>
        )}

        {/* Term Calendar Status Badge */}
        <div className="p-3.5 rounded-2xl glass-panel flex items-start gap-3">
          <Calendar className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <div className="font-semibold text-white flex flex-wrap items-center gap-1.5">
              <span>{currentPeriod.name}</span>
              {isHoliday && (
                <span className="text-[11px] font-medium text-cyan-300">
                  · Free Holiday Access
                </span>
              )}
            </div>
            <p className="text-slate-400 mt-0.5">
              Covers: <strong className="text-slate-200">{targetTerm.name}</strong> (until{' '}
              <strong className="text-slate-200">{targetTerm.endDate}</strong>) · Price:{' '}
              <strong className="text-cyan-300 font-mono">${price.toFixed(0)} USD</strong> / term
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
              Device Date: <span className="text-slate-200">{MonotonicClock.formatLocalDateString(new Date(clockStatus.rawNowMs))}</span>
            </p>
            {isHoliday && (
              <p className="text-[11px] text-cyan-300/90 mt-1">
                Free Holiday Access is open for everyone. Paying now switches your account immediately to Unlimited Access for {targetTerm.name} (starts {targetTerm.startDate}, active through {targetTerm.endDate}).
              </p>
            )}
          </div>
        </div>

        {/* Tabs: Activation Code (plus EcoCash for Zimbabwe) */}
        {isZim ? (
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-900/80 rounded-xl border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'code'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Key className="w-3.5 h-3.5" /> Offline Activation Code
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ecocash')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'ecocash'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Phone className="w-3.5 h-3.5" /> EcoCash USSD
            </button>
          </div>
        ) : (
          <div className="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/[0.08] text-xs font-semibold text-cyan-300 flex items-center gap-2">
            <Key className="w-3.5 h-3.5" /> Offline Activation Code ({country})
          </div>
        )}

        {/* Tab 1: Offline Activation Code */}
        {(activeTab === 'code' || !isZim) && (
          <form onSubmit={handleValidateCode} className="space-y-3 pt-1">
            <div>
              <label
                htmlFor="premium-activation-code"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Enter Daily / Offline Activation Code:
              </label>
              <input
                ref={codeInputRef}
                id="premium-activation-code"
                type="text"
                value={activationCode}
                onChange={(e) => {
                  setActivationCode(e.target.value);
                  setCodeError(null);
                }}
                placeholder="Enter activation code"
                autoComplete="off"
                spellCheck={false}
                className="w-full bg-slate-900/90 border border-white/[0.08] focus:border-cyan-400 focus:outline-none text-slate-100 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-mono placeholder:text-slate-600 transition-colors"
              />
              {codeError && (
                <p role="alert" className="text-xs text-red-400 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> <span>{codeError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={Boolean(successMessage)}
              className="w-full py-3 rounded-xl btn-primary-gradient disabled:opacity-60 text-slate-950 font-bold text-xs shadow-md transition-all active:scale-[0.98]"
            >
              Activate Premium Now
            </button>
          </form>
        )}

        {/* Tab 2: EcoCash USSD + WhatsApp Proof -> Activation Code (Zimbabwe only) */}
        {isZim && activeTab === 'ecocash' && (
          <div className="space-y-3 pt-1 text-xs text-slate-300" data-testid="ecocash-payment-panel">
            <div className="p-4 rounded-xl glass-panel space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-cyan-400" />
                  <span>Step 1 · Dial EcoCash USSD</span>
                </h4>
                <span className="font-mono text-cyan-300 font-bold tabular-nums">
                  ${price.toFixed(0)} USD
                </span>
              </div>

              <div className="rounded-lg bg-[#080d1a] border border-white/[0.08] px-3 py-2.5 flex items-center justify-between gap-2">
                <span className="font-mono text-xs sm:text-sm font-bold text-cyan-300 tracking-wide truncate">
                  {ussdDialCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyUssd}
                  className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[11px] font-semibold text-slate-200 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                >
                  {ussdCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-400" />
                      <span>Copy USSD</span>
                    </>
                  )}
                </button>
              </div>

              <p className="leading-relaxed text-slate-300 text-[11px] sm:text-xs">
                Merchant: <strong className="text-white">{ECOCASH_CONFIG.merchantName}</strong> · Code:{' '}
                <strong className="font-mono text-white">{ECOCASH_CONFIG.merchantCode}</strong> · Ref:{' '}
                <strong className="font-mono text-amber-300">{paymentRef}</strong>
              </p>

              <a
                href={ussdTelUri}
                data-testid="ecocash-dial-link"
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-cyan-300 shrink-0" />
                <span>Tap to Dial {ussdDialCode}</span>
              </a>
            </div>

            <div className="p-4 rounded-xl glass-panel space-y-2.5">
              <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Step 2 · Send Proof &amp; Get Code</span>
              </h4>
              <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                Send your EcoCash confirmation SMS screenshot on WhatsApp to ZEXA AI Support and receive your Activation Code right away.
              </p>
              <a
                href={whatsappProofUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="ecocash-whatsapp-proof-link"
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-2 shadow-md transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Send Proof of Payment (WhatsApp)</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>

            <button
              type="button"
              onClick={handleJumpToCodeEntry}
              data-testid="ecocash-enter-code-btn"
              className="w-full min-h-[44px] py-3 px-4 rounded-xl btn-primary-gradient text-slate-950 font-bold text-xs shadow-md transition-all active:scale-[0.98] inline-flex items-center justify-center gap-2"
            >
              <Key className="w-4 h-4 shrink-0" />
              <span>Step 3 · I Have My Activation Code</span>
            </button>

            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              Offline verification note: Offline browsers cannot read carrier USSD replies automatically—Support issues your activation key once proof is verified.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

