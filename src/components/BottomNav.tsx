import React from 'react';
import { MessageSquare, BookOpen, GraduationCap, BookmarkCheck, FolderKanban } from 'lucide-react';
import { EducationLevel } from '../types';
import { StorageManager } from '../lib/storage';

export type NavTab = 'chat' | 'studypack' | 'exam' | 'hbc' | 'revision';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  educationLevel: EducationLevel;
  country?: string;
  revisionCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  educationLevel,
  country = 'Zimbabwe',
  revisionCount = 0
}) => {
  const isTertiary = educationLevel === 'Tertiary Education';
  const isZim = StorageManager.isZimbabweAccount(country);

  const tabs: Array<{ id: NavTab; label: string; icon: React.ReactNode; count?: number }> = isTertiary
    ? [
        {
          id: 'chat',
          label: 'ZEXA AI',
          icon: <MessageSquare className="w-4 h-4" />
        }
      ]
    : isZim
    ? [
        {
          id: 'chat',
          label: 'ZEXA AI',
          icon: <MessageSquare className="w-4 h-4" />
        },
        {
          id: 'studypack',
          label: 'Study Pack',
          icon: <BookOpen className="w-4 h-4" />
        },
        {
          id: 'exam',
          label: 'Exam Mode',
          icon: <GraduationCap className="w-4 h-4" />
        },
        {
          id: 'hbc',
          label: 'HBC Projects',
          icon: <FolderKanban className="w-4 h-4" />
        }
      ]
    : [
        {
          id: 'chat',
          label: 'ZEXA AI',
          icon: <MessageSquare className="w-4 h-4" />
        },
        {
          id: 'studypack',
          label: 'Study Pack',
          icon: <BookOpen className="w-4 h-4" />
        },
        {
          id: 'exam',
          label: 'Exam Mode',
          icon: <GraduationCap className="w-4 h-4" />
        },
        {
          id: 'revision',
          label: 'Revision',
          icon: <BookmarkCheck className="w-4 h-4" />,
          count: revisionCount
        }
      ];

  const isSingleTab = tabs.length === 1;

  return (
    <div className="fixed bottom-2 left-0 right-0 z-30 pointer-events-none flex justify-center px-2 sm:px-3">
      <nav
        aria-label="Application navigation"
        className={`pointer-events-auto py-1 rounded-2xl bg-[#0e1628]/92 backdrop-blur-2xl border border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.55)] overflow-hidden ${
          isSingleTab
            ? 'w-auto px-2 flex items-center justify-center'
            : 'w-full max-w-[440px] sm:max-w-none sm:w-auto px-1 sm:px-1.5 grid grid-cols-4 gap-0.5 sm:flex sm:items-center sm:justify-center sm:gap-1'
        }`}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`min-w-0 flex items-center justify-center rounded-xl font-semibold leading-tight transition-all duration-200 select-none overflow-hidden ${
                isSingleTab
                  ? 'flex-row gap-1.5 px-4 min-h-[42px] text-xs whitespace-nowrap shrink-0'
                  : 'w-full sm:w-auto flex-col sm:flex-row gap-0.5 sm:gap-1.5 px-1 sm:px-3.5 py-1 sm:py-0 min-h-[46px] sm:min-h-[42px] text-[10px] sm:text-xs sm:whitespace-nowrap sm:shrink-0'
              } ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/35 shadow-[0_0_12px_rgba(6,182,212,0.18)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              <span className={`shrink-0 transition-transform duration-200 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`}>
                {tab.icon}
              </span>
              <span className="inline-flex items-center justify-center gap-0.5 max-w-full truncate tracking-tight sm:tracking-wide">
                <span className="truncate">{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="font-mono text-[9.5px] sm:text-[10px] font-bold text-cyan-300 tabular-nums shrink-0">
                    ({tab.count})
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
