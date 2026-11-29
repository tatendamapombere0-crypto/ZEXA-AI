import { TermCalendarManager } from './termCalendar';

export class OfflineActivationManager {
  private static readonly SECRET_KEY = '01161996';

  static getActiveTermCode(date: Date = new Date()): string {
    const currentPeriod = TermCalendarManager.getCurrentPeriod(date);
    let termNum = 0;
    if (currentPeriod.id.startsWith('term1')) termNum = 1;
    else if (currentPeriod.id.startsWith('term2')) termNum = 2;
    else if (currentPeriod.id.startsWith('term3')) termNum = 3;

    // If in holiday, the activation code refers to the upcoming term
    if (termNum === 0) {
      const terms = Object.values(TermCalendarManager.getTermsForYear(date.getFullYear())).sort(
        (a, b) => a.startDate.localeCompare(b.startDate)
      );
      const localYear = date.getFullYear();
      const localMonth = String(date.getMonth() + 1).padStart(2, '0');
      const localDay = String(date.getDate()).padStart(2, '0');
      const todayStr = `${localYear}-${localMonth}-${localDay}`;
      const nextTerm = terms.find((t) => t.startDate > todayStr);
      if (nextTerm?.id.startsWith('term1')) termNum = 1;
      else if (nextTerm?.id.startsWith('term2')) termNum = 2;
      else if (nextTerm?.id.startsWith('term3')) termNum = 3;
      else termNum = 3;
    }

    return String(termNum).padStart(2, '0');
  }

  /**
   * Generates all supported daily unlimited-access sequences for a given date:
   * - Sequence 1: Date | Year | Term | DOB        -> e.g. 28|2026|03|01161996 = 2820260301161996
   * - Sequence 2: DOB  | Term | Year | Date        -> e.g. 01161996|03|2026|28 = 0116199603202628
   *               (also accepts trailing DOB       -> 011619960320262801161996)
   * - Sequence 3: Date | Term | DOB  | Term | Date | Year -> e.g. 28|03|01161996|03|28|2026 = 28030116199603282026
   */
  static generateSequenceCodes(date: Date = new Date()): string[] {
    const day = String(date.getDate()).padStart(2, '0');
    const year = String(date.getFullYear());
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const term = this.getActiveTermCode(date);
    const dob = this.SECRET_KEY;

    const seq1 = `${day}${year}${term}${dob}`;
    const seq2 = `${dob}${term}${year}${day}`;
    const seq2Extended = `${dob}${term}${year}${day}${dob}`;
    const seq3 = `${day}${term}${dob}${term}${day}${year}`;
    const legacyMonthSeq = `${day}${year}${term}${month}${dob}`;

    return [seq1, seq2, seq2Extended, seq3, legacyMonthSeq];
  }

  /**
   * Generates the primary daily activation code (Sequence 1: Date|Year|Term|DOB).
   */
  static generateDailyCode(date: Date = new Date()): string {
    return this.generateSequenceCodes(date)[0];
  }

  static validateCode(input: string | null | undefined, date: Date = new Date()): boolean {
    if (!input || !input.trim()) return false;
    const rawTrimmed = input.trim();
    const compact = rawTrimmed.replace(/[\s|/]+/g, '').toUpperCase();

    const dailySequences = this.generateSequenceCodes(date).map((s) => s.toUpperCase());
    if (dailySequences.includes(compact)) return true;

    const upper = rawTrimmed.toUpperCase();
    const validKeys = [
      'ZEXA-PREMIUM',
      'ZEXA2026',
      'ZEXA-VIP',
      'ZIMSEC2026',
      'ZIMSEC-VIP',
      'TATENDA',
      'OFFLINE-AI',
      'ZEXA-OFFLINE',
      'ZEXA-STUDENT',
      'FREE-UNLIMITED'
    ];
    if (validKeys.includes(upper)) return true;
    if (/^(ZEXA|VIP|EDU|ZIMSEC)-[A-Z0-9]{3,12}$/i.test(upper)) return true;
    return false;
  }
}
