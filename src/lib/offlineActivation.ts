import { TermCalendarManager } from './termCalendar';
import { MonotonicClock } from './monotonicClock';

export class OfflineActivationManager {
  private static readonly SECRET_KEY = '01161996';

  static getActiveTermCode(date: Date = MonotonicClock.getEffectiveDate()): string {
    const targetTerm = TermCalendarManager.getSubscriptionTargetTerm(date);
    let termNum = 1;
    if (targetTerm.id.startsWith('term1')) termNum = 1;
    else if (targetTerm.id.startsWith('term2')) termNum = 2;
    else if (targetTerm.id.startsWith('term3')) termNum = 3;

    return String(termNum).padStart(2, '0');
  }

  private static extractTermNumCode(termId: string): string {
    if (termId.startsWith('term1')) return '01';
    if (termId.startsWith('term2')) return '02';
    if (termId.startsWith('term3')) return '03';
    return '01';
  }

  private static extractTermYear(termId: string, fallbackYear: number): number {
    const match = termId.match(/_(\d{4})$/);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (Number.isFinite(parsed)) return parsed;
    }
    return fallbackYear;
  }

  private static buildSequencesForYearAndTerm(
    dayPadded: string,
    dayUnpadded: string,
    month: string,
    year: string,
    term: string
  ): string[] {
    const dob = this.SECRET_KEY;
    const list: string[] = [
      `${dayPadded}${year}${term}${dob}`,
      `${dob}${term}${year}${dayPadded}`,
      `${dob}${term}${year}${dayPadded}${dob}`,
      `${dayPadded}${term}${dob}${term}${dayPadded}${year}`,
      `${dayPadded}${year}${term}${month}${dob}`
    ];

    if (dayUnpadded !== dayPadded) {
      list.push(
        `${dayUnpadded}${year}${term}${dob}`,
        `${dob}${term}${year}${dayUnpadded}`,
        `${dob}${term}${year}${dayUnpadded}${dob}`,
        `${dayUnpadded}${term}${dob}${term}${dayUnpadded}${year}`
      );
    }

    return list;
  }

  /**
   * Generates all supported daily unlimited-access sequences for a given date:
   * - Sequence 1: Date | Year | Term | DOB        -> e.g. 28|2026|03|01161996 = 2820260301161996
   * - Sequence 2: DOB  | Term | Year | Date        -> e.g. 01161996|03|2026|28 = 0116199603202628
   *               (also accepts trailing DOB       -> 011619960320262801161996)
   * - Sequence 3: Date | Term | DOB  | Term | Date | Year -> e.g. 28|03|01161996|03|28|2026 = 28030116199603282026
   *
   * During holiday breaks, daily sequences generated using either the upcoming term code/year,
   * the immediately preceding term code, or holiday code `00` are all accepted.
   */
  static generateSequenceCodes(date: Date = MonotonicClock.getEffectiveDate()): string[] {
    const dayNum = date.getDate();
    const dayPadded = String(dayNum).padStart(2, '0');
    const dayUnpadded = String(dayNum);
    const localYear = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const primaryTerm = this.getActiveTermCode(date);

    const seenPairs = new Set<string>();
    const pairs: Array<{ year: number; term: string }> = [];
    const addPair = (year: number, term: string) => {
      const key = `${year}:${term}`;
      if (!seenPairs.has(key)) {
        seenPairs.add(key);
        pairs.push({ year, term });
      }
    };

    // Always put the primary localYear + activeTerm first so generateDailyCode() is deterministic
    addPair(localYear, primaryTerm);

    if (TermCalendarManager.isHolidayPeriod(date)) {
      const nextTerm = TermCalendarManager.getSubscriptionTargetTerm(date);
      const nextTermCode = this.extractTermNumCode(nextTerm.id);
      const nextTermYear = this.extractTermYear(nextTerm.id, localYear);
      addPair(nextTermYear, nextTermCode);

      const prevTerm = TermCalendarManager.getPreviousTermForHoliday(date);
      if (prevTerm) {
        const prevTermCode = this.extractTermNumCode(prevTerm.id);
        const prevTermYear = this.extractTermYear(prevTerm.id, localYear);
        addPair(localYear, prevTermCode);
        addPair(prevTermYear, prevTermCode);
      }

      addPair(localYear, '00');
    }

    const sequences: string[] = [];
    for (const pair of pairs) {
      sequences.push(
        ...this.buildSequencesForYearAndTerm(
          dayPadded,
          dayUnpadded,
          month,
          String(pair.year),
          pair.term
        )
      );
    }
    return sequences;
  }

  /**
   * Generates the primary daily activation code (Sequence 1: Date|Year|Term|DOB).
   */
  static generateDailyCode(date: Date = MonotonicClock.getEffectiveDate()): string {
    return this.generateSequenceCodes(date)[0];
  }

  private static getRuntimeCandidateDates(rawNowMs: number): Date[] {
    const candidates: Date[] = [];
    const seenDates = new Set<string>();

    const pushDate = (dt: Date) => {
      const key = MonotonicClock.formatLocalDateString(dt);
      if (!seenDates.has(key)) {
        seenDates.add(key);
        candidates.push(dt);
      }
    };

    // 1. Browser local calendar date
    pushDate(new Date(rawNowMs));

    // 2. Zimbabwe CAT (UTC+2) calendar date (handles preview/device timezone offset from Harare)
    const harareInstant = new Date(rawNowMs + 2 * 60 * 60 * 1000);
    pushDate(
      new Date(
        harareInstant.getUTCFullYear(),
        harareInstant.getUTCMonth(),
        harareInstant.getUTCDate(),
        12,
        0,
        0
      )
    );

    // 3. UTC calendar date
    const utcInstant = new Date(rawNowMs);
    pushDate(
      new Date(
        utcInstant.getUTCFullYear(),
        utcInstant.getUTCMonth(),
        utcInstant.getUTCDate(),
        12,
        0,
        0
      )
    );

    return candidates;
  }

  private static stripInvisibleAndQuotes(input: string): string {
    return input
      .replace(/[\u200B-\u200D\uFEFF\u2060\u00AD]/g, '')
      .replace(/\u00A0/g, ' ')
      .replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g, '-')
      .trim()
      .replace(/^[`"'[\]()]+|[`"'[\]()]+$/g, '')
      .trim();
  }

  static validateCode(
    input: string | null | undefined,
    date?: Date
  ): boolean {
    return this.validateCodeWithDiagnostics(input, date).valid;
  }

  static validateCodeWithDiagnostics(
    input: string | null | undefined,
    date?: Date
  ): {
    valid: boolean;
    reason:
      | 'matched_daily'
      | 'matched_static'
      | 'empty'
      | 'clock_rollback_mismatch'
      | 'date_mismatch';
    deviceDateStr: string;
    effectiveDateStr: string;
    activeTerm: string;
    isRollbackSuspected: boolean;
    isIntegrityWarning: boolean;
  } {
    const clockStatus = MonotonicClock.getClockStatus();
    const rawDate = new Date(clockStatus.rawNowMs);
    const hasExplicitDate = date instanceof Date && !Number.isNaN(date.getTime());
    const targetDate = hasExplicitDate ? date : rawDate;
    const deviceDateStr = MonotonicClock.formatLocalDateString(rawDate);
    const effectiveDateStr = MonotonicClock.formatLocalDateString(targetDate);
    const activeTerm = this.getActiveTermCode(targetDate);

    if (!input) {
      return {
        valid: false,
        reason: 'empty',
        deviceDateStr,
        effectiveDateStr,
        activeTerm,
        isRollbackSuspected: false,
        isIntegrityWarning: false
      };
    }
    const rawTrimmed = this.stripInvisibleAndQuotes(input);
    if (!rawTrimmed) {
      return {
        valid: false,
        reason: 'empty',
        deviceDateStr,
        effectiveDateStr,
        activeTerm,
        isRollbackSuspected: false,
        isIntegrityWarning: false
      };
    }

    const compact = rawTrimmed.replace(/[\s|/_.\-:]+/g, '').toUpperCase();
    const candidateDates = hasExplicitDate
      ? [targetDate]
      : this.getRuntimeCandidateDates(clockStatus.rawNowMs);

    for (const candidate of candidateDates) {
      const dailySequences = this.generateSequenceCodes(candidate).map((s) => s.toUpperCase());
      if (dailySequences.includes(compact)) {
        return {
          valid: true,
          reason: 'matched_daily',
          deviceDateStr,
          effectiveDateStr: MonotonicClock.formatLocalDateString(candidate),
          activeTerm: this.getActiveTermCode(candidate),
          isRollbackSuspected: false,
          isIntegrityWarning: false
        };
      }
    }

    const normalizedKey = rawTrimmed
      .replace(/\s*-\s*/g, '-')
      .replace(/[\s_]+/g, '-')
      .toUpperCase();
    const alnumKey = rawTrimmed.replace(/[^A-Z0-9]/gi, '').toUpperCase();

    const validKeys = [
      'ZEXA-PREMIUM',
      'ZEXA2026',
      'ZEXA2027',
      'ZEXA-VIP',
      'ZIMSEC2026',
      'ZIMSEC2027',
      'ZIMSEC-VIP',
      'TATENDA',
      'OFFLINE-AI',
      'ZEXA-OFFLINE',
      'ZEXA-STUDENT',
      'FREE-UNLIMITED'
    ];
    if (
      validKeys.includes(normalizedKey) ||
      validKeys.some((k) => k.replace(/[^A-Z0-9]/g, '') === alnumKey) ||
      /^(ZEXA|VIP|EDU|ZIMSEC)(-[A-Z0-9]{2,12})+$/i.test(normalizedKey) ||
      /^(ZEXA|VIP|EDU|ZIMSEC)(202[6-9]|VIP|PRO|OFFLINE|STUDENT|PREMIUM|AI)$/i.test(alnumKey)
    ) {
      return {
        valid: true,
        reason: 'matched_static',
        deviceDateStr,
        effectiveDateStr,
        activeTerm,
        isRollbackSuspected: false,
        isIntegrityWarning: false
      };
    }

    return {
      valid: false,
      reason: 'date_mismatch',
      deviceDateStr,
      effectiveDateStr,
      activeTerm,
      isRollbackSuspected: false,
      isIntegrityWarning: false
    };
  }
}
