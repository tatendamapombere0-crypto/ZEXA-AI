import React from 'react';
import { Crown, Settings, Plus, CheckCircle2 } from 'lucide-react';
import { EducationLevel, SubscriptionStatus } from '../types';

interface AppHeaderProps {
  educationLevel?: EducationLevel;
  contentLevel?: string;
  country?: string;
  subscriptionStatus: SubscriptionStatus;
  queriesUsedToday: number;
  dailyLimit: number;
  onOpenLevelSelect?: () => void;
  onOpenPremium: () => void;
  onOpenSettings: () => void;
  onOpenNotifications?: () => void;
  onNewChat: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  subscriptionStatus,
  queriesUsedToday,
  dailyLimit,
  onOpenPremium,
  onOpenSettings,
  onNewChat
}) => {
  const isPremium = subscriptionStatus === 'PREMIUM';
  const isHolidayFree = subscriptionStatus === 'HOLIDAY_FREE';
  const remaining = Math.max(0, dailyLimit - queriesUsedToday);

  return (
    <header className="shrink-0 sticky top-0 z-30 bg-[#080d1a]/85 backdrop-blur-xl border-b border-white/[0.08] px-3 sm:px-6 py-2 shadow-sm transition-all">
      <div className="max-w-6xl mx-auto grid grid-cols-[44px_1fr_44px] items-center gap-2">
        {/* Top Left: Settings Sign */}
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] hover:border-white/20 text-slate-300 hover:text-white transition-all active:scale-95 shrink-0"
            title="Settings & System Diagnostics"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Middle: ZEXA AI + Logo & Live-Synced Access Sign */}
        <div className="flex flex-col items-center justify-center min-w-0 justify-self-center">
          <button
            type="button"
            onClick={onNewChat}
            className="flex items-center gap-1.5 sm:gap-2 group focus:outline-none"
            title="ZEXA AI - Home"
          >
            <img
              src="/assets/zexa_brain_logo.png"
              alt="ZEXA AI Brain Logo"
              className="w-6 h-6 sm:w-7 sm:h-7 object-contain animate-brain-glow shrink-0"
            />
            <span className="font-extrabold text-[15px] sm:text-base tracking-tight text-white group-hover:text-cyan-300 transition-colors whitespace-nowrap">
              ZEXA <span className="text-cyan-400">AI</span>
            </span>
          </button>

          {isPremium ? (
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1 text-[10.5px] sm:text-[11px] font-semibold tracking-wide text-emerald-300 hover:text-emerald-200 transition-colors whitespace-nowrap leading-tight mt-0.5"
              title="Account active with Unlimited Access"
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
              <span>Unlimited Access</span>
            </button>
          ) : isHolidayFree ? (
            <button
              type="button"
              onClick={onOpenPremium}
              className="inline-flex items-center gap-1 text-[10.5px] sm:text-[11px] font-semibold tracking-wide text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap leading-tight mt-0.5"
              title="Free Holiday Access · Full app & HBC Projects open — tap to pay for next term"
            >
              <CheckCircle2 className="w-3 h-3 text-cyan-400 shrink-0" />
              <span>Free Holiday Access</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenPremium}
              className="inline-flex items-center gap-1 text-[10.5px] sm:text-[11px] font-semibold tracking-wide text-amber-300 hover:text-amber-200 transition-colors whitespace-nowrap leading-tight mt-0.5 tabular-nums"
              title="Basic Access · Tap to upgrade to Unlimited Access"
            >
              <Crown className="w-2.5 h-2.5 text-amber-400 shrink-0" />
              <span>Basic Access</span>
              <span className="text-[10px] font-mono text-slate-400">
                · {remaining}/{dailyLimit}
              </span>
            </button>
          )}
        </div>

        {/* Top Right: + Sign Only */}
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onNewChat}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-cyan-500/10 border border-white/[0.08] hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 transition-all active:scale-95 shrink-0"
            title="Start New Chat Session"
            aria-label="Start New Chat Session"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

