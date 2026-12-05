import { AcademicTerm } from '../types';
import { MonotonicClock } from './monotonicClock';

export class TermCalendarManager {
  /**
   * Dynamically generates terms for ANY given year with UNIQUE IDs
   */
  static getTermsForYear(year: number): Record<string, AcademicTerm> {
    return {
      [`term1_${year}`]: {
        id: `term1_${year}`,
        name: `First Term ${year}`,
        startDate: `${year}-01-11`,
        endDate: `${year}-04-12`,
        requiresPayment: true,
        price: 5.0
      },
      [`term2_${year}`]: {
        id: `term2_${year}`,
        name: `Second Term ${year}`,
        startDate: `${year}-05-10`,
        endDate: `${year}-08-08`,
        requiresPayment: true,
        price: 5.0
      },
      [`term3_${year}`]: {
        id: `term3_${year}`,
        name: `Third Term ${year}`,
        startDate: `${year}-09-07`,
        endDate: `${year}-12-03`,
        requiresPayment: true,
        price: 5.0
      }
    };
  }

  /**
   * Detects current period based on effective monotonic date (local YYYY-MM-DD)
   */
  static getCurrentPeriod(date: Date = MonotonicClock.getEffectiveDate()): AcademicTerm {
    const year = date.getFullYear();
    const todayStr = MonotonicClock.formatLocalDateString(date);
    const terms = Object.values(this.getTermsForYear(year)).sort((a, b) =>
      a.startDate.localeCompare(b.startDate)
    );

    // 1. Check if we are in an active term for THIS year
    for (const term of terms) {
      if (todayStr >= term.startDate && todayStr <= term.endDate) {
        return term;
      }
    }

    // 2. Identify which holiday we are in
    if (todayStr < terms[0].startDate) {
      const prevYear = year - 1;
      const prevTerms = Object.values(this.getTermsForYear(prevYear)).sort((a, b) =>
        a.startDate.localeCompare(b.startDate)
      );
      const lastTermPrevYear = prevTerms[prevTerms.length - 1];
      return {
        id: `holiday_${prevYear}_to_${year}`,
        name: 'Holiday Break (Summer/New Year)',
        startDate: lastTermPrevYear.endDate,
        endDate: terms[0].startDate,
        requiresPayment: false,
        price: 0.0
      };
    }

    // Between terms
    for (let i = 0; i < terms.length - 1; i++) {
      const currentTerm = terms[i];
      const nextTerm = terms[i + 1];
      if (todayStr > currentTerm.endDate && todayStr < nextTerm.startDate) {
        return {
          id: `holiday_${currentTerm.id}`,
          name: `Holiday Break (after ${currentTerm.name})`,
          startDate: currentTerm.endDate,
          endDate: nextTerm.startDate,
          requiresPayment: false,
          price: 0.0
        };
      }
    }

    // After last term of the year (Third Term)
    const lastTerm = terms[terms.length - 1];
    const nextYearTerms = Object.values(this.getTermsForYear(year + 1)).sort((a, b) =>
      a.startDate.localeCompare(b.startDate)
    );
    return {
      id: `holiday_${lastTerm.id}`,
      name: 'Holiday Break (End of Year)',
      startDate: lastTerm.endDate,
      endDate: nextYearTerms[0].startDate,
      requiresPayment: false,
      price: 0.0
    };
  }

  static isHolidayPeriod(date: Date = MonotonicClock.getEffectiveDate()): boolean {
    return this.getCurrentPeriod(date).id.startsWith('holiday');
  }

  /**
   * Returns the next upcoming academic term strictly after the given date.
   */
  static getNextTerm(date: Date = MonotonicClock.getEffectiveDate()): AcademicTerm {
    const year = date.getFullYear();
    const todayStr = MonotonicClock.formatLocalDateString(date);
    const terms = Object.values(this.getTermsForYear(year)).sort((a, b) =>
      a.startDate.localeCompare(b.startDate)
    );
    const upcomingInYear = terms.find((t) => t.startDate > todayStr);
    if (upcomingInYear) {
      return upcomingInYear;
    }
    const nextYearTerms = Object.values(this.getTermsForYear(year + 1)).sort((a, b) =>
      a.startDate.localeCompare(b.startDate)
    );
    return nextYearTerms[0];
  }

  /**
   * Determines which term a payment made on `date` activates:
   * - During a school holiday: automatically activates the upcoming NEXT term.
   * - During an open school term: activates the CURRENT active term.
   */
  static getSubscriptionTargetTerm(date: Date = MonotonicClock.getEffectiveDate()): AcademicTerm {
    const current = this.getCurrentPeriod(date);
    if (current.id.startsWith('holiday')) {
      return this.getNextTerm(date);
    }
    return current;
  }

  /**
   * When currently in a school holiday, returns the immediately preceding term.
   * Returns null during active school terms.
   */
  static getPreviousTermForHoliday(date: Date = MonotonicClock.getEffectiveDate()): AcademicTerm | null {
    const current = this.getCurrentPeriod(date);
    if (!current.id.startsWith('holiday')) {
      return null;
    }
    const year = date.getFullYear();
    const todayStr = MonotonicClock.formatLocalDateString(date);
    const allRecentTerms = [
      ...Object.values(this.getTermsForYear(year - 1)),
      ...Object.values(this.getTermsForYear(year))
    ].sort((a, b) => a.startDate.localeCompare(b.startDate));

    const endedTerms = allRecentTerms.filter((t) => t.endDate < todayStr);
    return endedTerms.length > 0 ? endedTerms[endedTerms.length - 1] : null;
  }

  static getNextTermStart(date: Date = MonotonicClock.getEffectiveDate()): string | null {
    const current = this.getCurrentPeriod(date);
    const year = date.getFullYear();
    const terms = Object.values(this.getTermsForYear(year)).sort((a, b) =>
      a.startDate.localeCompare(b.startDate)
    );

    if (!current.id.startsWith('holiday')) {
      const idx = terms.findIndex((t) => t.id === current.id);
      if (idx !== -1 && idx < terms.length - 1) {
        return terms[idx + 1].startDate;
      } else {
        const nextYearTerms = Object.values(this.getTermsForYear(year + 1)).sort((a, b) =>
          a.startDate.localeCompare(b.startDate)
        );
        return nextYearTerms[0].startDate;
      }
    }
    return current.endDate;
  }

  static getDaysRemainingInCurrentTerm(date: Date = MonotonicClock.getEffectiveDate()): number {
    const current = this.getCurrentPeriod(date);
    if (current.id.startsWith('holiday')) return -1;
    const endMs = MonotonicClock.parseLocalDateEndMs(current.endDate);
    const diffTime = endMs - date.getTime();
    return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  }

  static getPeriodProgress(date: Date = MonotonicClock.getEffectiveDate()): PeriodProgress {
    const period = this.getCurrentPeriod(date);
    const isHoliday = period.id.startsWith('holiday');

    const parseUtcDayMs = (isoDate: string): number => {
      const [y, m, d] = isoDate.split('-').map((n) => parseInt(n, 10));
      return Date.UTC(y, m - 1, d);
    };

    const msPerDay = 24 * 60 * 60 * 1000;
    const todayUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const startUtc = parseUtcDayMs(period.startDate);
    const endUtc = parseUtcDayMs(period.endDate);

    const totalDays = Math.max(1, Math.round((endUtc - startUtc) / msPerDay) + 1);
    const elapsedDays = Math.min(
      totalDays,
      Math.max(1, Math.round((todayUtc - startUtc) / msPerDay) + 1)
    );
    const daysRemaining = Math.max(0, Math.round((endUtc - todayUtc) / msPerDay));
    const progressPercent = Math.min(
      100,
      Math.max(0, Math.round((elapsedDays / totalDays) * 100))
    );

    return {
      period,
      isHoliday,
      totalDays,
      elapsedDays,
      daysRemaining,
      progressPercent,
      nextTermStart: this.getNextTermStart(date)
    };
  }
}

export interface PeriodProgress {
  period: AcademicTerm;
  isHoliday: boolean;
  totalDays: number;
  elapsedDays: number;
  daysRemaining: number;
  progressPercent: number;
  nextTermStart: string | null;
}
