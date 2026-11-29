import highYieldData from '../data/exam_bank_high_yield_qa.json';
import { BOTSWANA_HIGH_YIELD_ITEMS } from '../data/botswanaExamBank';
import { SOUTH_AFRICA_HIGH_YIELD_ITEMS } from '../data/southAfricaExamBank';
import { NIGERIA_HIGH_YIELD_ITEMS } from '../data/nigeriaPack';
import { KENYA_HIGH_YIELD_ITEMS } from '../data/kenyaPack';
import { ZAMBIA_HIGH_YIELD_ITEMS } from '../data/zambiaPack';
import { ExamStore } from './examStore';
import { StorageManager } from './storage';

export interface ExamMatchResult {
  questionText: string;
  explanation: string;
  subject: string;
  level: string;
  paperName: string;
  paperCode: string;
  topic?: string;
  isMcq?: boolean;
  correctAnswer?: string | null;
  score: number;
  formattedResponse: string;
}

interface HighYieldItem {
  q: string;
  a: string;
  s: string;
  l: string;
  p: string;
  c: string;
  f: string;
  topic?: string;
  isMcq?: boolean;
  correctAnswer?: string | null;
}

export class ExamBankMatcher {
  private static highYieldItems: HighYieldItem[] = Array.isArray(highYieldData)
    ? (highYieldData as unknown as HighYieldItem[])
    : [];

  private static stopWords = new Set([
    'zimbabwe', 'zimsec', 'paper', 'exam', 'exams', 'question', 'questions',
    'answer', 'answers', 'select', 'option', 'options', 'applies', 'best',
    'following', 'level', 'form', 'grade', 'school', 'curriculum', 'syllabus',
    'what', 'are', 'the', 'of', 'and', 'in', 'is', 'to', 'for', 'a', 'an', 'by',
    'tell', 'me', 'can', 'you', 'please', 'explain', 'describe', 'discuss', 'outline',
    'give', 'account', 'how', 'why', 'who', 'whom', 'whose', 'when', 'where', 'which',
    'state', 'list', 'mention', 'name', 'write', 'down', 'find', 'does', 'did', 'was',
    'were', 'with', 'from', 'about', 'into', 'under'
  ]);

  /**
   * Tokenizes text and expands historical / curriculum acronyms (e.g. ww1, ww2, etc.)
   */
  public static tokenize(text: string): Set<string> {
    if (!text) return new Set();
    let t = text.toLowerCase();

    // Expand common acronyms
    t = t.replace(/\bww1\b|\bww\s*1\b|\bfirst\s*world\s*war\b/g, 'first world war 1914 1918');
    t = t.replace(/\bww2\b|\bww\s*2\b|\bsecond\s*world\s*war\b/g, 'second world war 1939 1945');
    t = t.replace(/\b1st\s*chimurenga\b/g, 'first chimurenga 1896 1897 umvukela');
    t = t.replace(/\b2nd\s*chimurenga\b/g, 'second chimurenga 1966 1979 liberation war');
    t = t.replace(/\blanchester\b|\blancaster\b/g, 'lancaster house conference 1979');
    t = t.replace(/\bversailles\b/g, 'treaty of versailles 1919 germany');
    t = t.replace(/\bleague\s*of\s*nations\b/g, 'league of nations 1920 peace failure 1930s');
    t = t.replace(/\bhitler\b|\bnazi\b/g, 'adolf hitler nazi party germany 1933');

    const words = t.replace(/[^a-z0-9]/g, ' ').split(/\s+/);
    const set = new Set<string>();
    for (const w of words) {
      if (w.length >= 2 && !this.stopWords.has(w)) {
        set.add(w);
      }
    }
    return set;
  }

  private static isZimbabweHighYieldItem(item: HighYieldItem): boolean {
    const combined = `${item.s || ''} ${item.p || ''} ${item.c || ''} ${item.f || ''} ${item.topic || ''} ${item.q || ''}`.toLowerCase();
    return (
      combined.includes('zimbabwe') ||
      combined.includes('shona') ||
      combined.includes('chishona') ||
      combined.includes('ndebele') ||
      combined.includes('social science') ||
      combined.includes('general paper') ||
      combined.includes('heritage') ||
      combined.includes('chimurenga') ||
      combined.includes('mutapa') ||
      combined.includes('rozvi') ||
      combined.includes('lobengula') ||
      combined.includes('mzilikazi') ||
      combined.includes('lancaster house') ||
      item.c?.startsWith('705') ||
      item.c?.startsWith('7040') ||
      item.c?.startsWith('4007') ||
      item.c?.startsWith('4047') ||
      item.c?.startsWith('6039/02') ||
      item.c?.startsWith('9155/1')
    );
  }

  private static isBotswanaHighYieldItem(item: HighYieldItem): boolean {
    const combined = `${item.s || ''} ${item.p || ''} ${item.c || ''} ${item.f || ''} ${item.topic || ''} ${item.q || ''}`.toLowerCase();
    return (
      combined.includes('botswana') ||
      combined.includes('setswana') ||
      combined.includes('dikgosi') ||
      combined.includes('okavango') ||
      combined.includes('vision 2036') ||
      combined.includes('debswana') ||
      combined.includes('development studies') ||
      combined.includes('moral education') ||
      item.f?.startsWith('bw_') ||
      item.c?.startsWith('BEC-')
    );
  }

  private static isSouthAfricaHighYieldItem(item: HighYieldItem): boolean {
    const combined = `${item.s || ''} ${item.p || ''} ${item.c || ''} ${item.f || ''} ${item.topic || ''} ${item.q || ''}`.toLowerCase();
    return (
      combined.includes('south africa') ||
      combined.includes('mapungubwe') ||
      combined.includes('cradle of humankind') ||
      combined.includes('nsc matric') ||
      combined.includes('trc') ||
      item.f?.startsWith('za_') ||
      item.c?.startsWith('CAPS-') ||
      item.c?.startsWith('NSC-')
    );
  }

  private static isNigeriaHighYieldItem(item: HighYieldItem): boolean {
    const combined = `${item.s || ''} ${item.p || ''} ${item.c || ''} ${item.f || ''} ${item.topic || ''} ${item.q || ''}`.toLowerCase();
    return (
      item.f?.startsWith('ng_') ||
      item.c?.startsWith('WAEC-') ||
      item.c?.startsWith('BECE-') ||
      item.c?.startsWith('UBE-') ||
      combined.includes('nigeria') ||
      combined.includes('waec') ||
      combined.includes('jamb')
    );
  }

  private static isKenyaHighYieldItem(item: HighYieldItem): boolean {
    const combined = `${item.s || ''} ${item.p || ''} ${item.c || ''} ${item.f || ''} ${item.topic || ''} ${item.q || ''}`.toLowerCase();
    return (
      item.f?.startsWith('ke_') ||
      item.c?.startsWith('KCSE-') ||
      item.c?.startsWith('KPSEA-') ||
      item.c?.startsWith('KJSEA-') ||
      combined.includes('kenya') ||
      combined.includes('kcse') ||
      combined.includes('kpsea')
    );
  }

  private static isZambiaHighYieldItem(item: HighYieldItem): boolean {
    const combined = `${item.s || ''} ${item.p || ''} ${item.c || ''} ${item.f || ''} ${item.topic || ''} ${item.q || ''}`.toLowerCase();
    return (
      item.f?.startsWith('zm_') ||
      item.c?.startsWith('ECZ-') ||
      combined.includes('zambia') ||
      combined.includes('ecz ')
    );
  }

  /**
   * Matches a student query against official past exam bank questions scoped to account country.
   * Returns authoritative marking scheme if similarity threshold is met.
   */
  public static async matchQuestion(
    query: string,
    preferredLevel?: string,
    country?: string
  ): Promise<ExamMatchResult | null> {
    if (!StorageManager.hasCountryCurriculumPack(country)) {
      return null;
    }
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 5) return null;

    const isZim = StorageManager.isZimbabweAccount(country);
    const isBw = StorageManager.isBotswanaAccount(country);
    const isZa = StorageManager.isSouthAfricaAccount(country);
    const isNg = StorageManager.isNigeriaAccount(country);
    const isKe = StorageManager.isKenyaAccount(country);
    const isZm = StorageManager.isZambiaAccount(country);
    const qTokens = this.tokenize(trimmed);
    if (qTokens.size === 0) return null;

    const normLevel = (preferredLevel || '').toLowerCase().replace(/[-\s]/g, '');
    const queryLower = trimmed.toLowerCase();
    const isBroadConceptualPrompt =
      /\b(explain|describe|discuss|analyze|analyse|compare|contrast|derive|in detail|stages|mechanisms|properties|principles|how do|how does|how is|how are|why do|why does|why is|why are|what is|what are|process of|uses of|functions of|importance of)\b/i.test(
        queryLower
      ) && qTokens.size >= 2;
    const requestedIasMatch = queryLower.match(/\bias\s*(\d+)\b/i);

    // Guard: Civic, presidential, and governance queries are handled with 100% precision by the dedicated governance handler
    const isCivicQuery =
      queryLower.includes('president') ||
      queryLower.includes('head of state') ||
      queryLower.includes('vice president') ||
      queryLower.includes('deputy president') ||
      queryLower.includes('mnangagwa') ||
      queryLower.includes('duma boko') ||
      queryLower.includes('seretse khama') ||
      queryLower.includes('ramaphosa') ||
      queryLower.includes('nelson mandela') ||
      queryLower.includes('leader of zimbabwe') ||
      queryLower.includes('leaders of zimbabwe') ||
      queryLower.includes('who rules zimbabwe') ||
      queryLower.includes('who leads zimbabwe') ||
      queryLower.includes('leader of botswana') ||
      queryLower.includes('leaders of botswana') ||
      queryLower.includes('who leads botswana') ||
      queryLower.includes('leader of south africa') ||
      queryLower.includes('leaders of south africa') ||
      queryLower.includes('who leads south africa');

    let bestItem: HighYieldItem | null = null;
    let bestScore = 0;

    const itemsPool: HighYieldItem[] = isBw
      ? [...BOTSWANA_HIGH_YIELD_ITEMS, ...this.highYieldItems]
      : isZa
      ? [...SOUTH_AFRICA_HIGH_YIELD_ITEMS, ...this.highYieldItems]
      : isNg
      ? [...NIGERIA_HIGH_YIELD_ITEMS, ...this.highYieldItems]
      : isKe
      ? [...KENYA_HIGH_YIELD_ITEMS, ...this.highYieldItems]
      : isZm
      ? [...ZAMBIA_HIGH_YIELD_ITEMS, ...this.highYieldItems]
      : this.highYieldItems;

    // 1. Scan high-yield pre-indexed questions (0ms synchronous lookup)
    for (const item of itemsPool) {
      if (!isZim && this.isZimbabweHighYieldItem(item)) {
        continue;
      }
      if (!isBw && this.isBotswanaHighYieldItem(item)) {
        continue;
      }
      if (!isZa && this.isSouthAfricaHighYieldItem(item)) {
        continue;
      }
      if (!isNg && this.isNigeriaHighYieldItem(item)) {
        continue;
      }
      if (!isKe && this.isKenyaHighYieldItem(item)) {
        continue;
      }
      if (!isZm && this.isZambiaHighYieldItem(item)) {
        continue;
      }
      // If civic query, never match unrelated exam questions
      if (isCivicQuery && !item.q.toLowerCase().includes('president') && !item.q.toLowerCase().includes('head of state')) {
        continue;
      }

      const itemAnswerTrim = (item.a || '').trim();
      const itemQLower = (item.q || '').toLowerCase();

      // Never let shallow MCQs or placeholder entries hijack broad conceptual study queries
      if (isBroadConceptualPrompt && (item.isMcq || itemAnswerTrim.length < 480)) {
        continue;
      }
      // Guard specific accounting standards (e.g. IAS 7 vs IAS 10)
      if (requestedIasMatch) {
        const candIasMatch = `${itemQLower} ${itemAnswerTrim.toLowerCase()}`.match(/\bias\s*(\d+)\b/i);
        if (candIasMatch && candIasMatch[1] !== requestedIasMatch[1]) {
          continue;
        }
      }
      // Guard specific integration/calculus sub-formulas
      if (queryLower.includes('integration by parts') && !itemAnswerTrim.toLowerCase().includes('uv')) {
        continue;
      }

      const cTokens = this.tokenize(item.q);
      if (cTokens.size === 0) continue;

      let intersectionCount = 0;
      for (const token of qTokens) {
        if (cTokens.has(token)) {
          intersectionCount++;
        }
      }

      if (intersectionCount === 0) continue;

      // Strict precision guard:
      // For short queries (<= 2 tokens), ALL tokens must match!
      if (qTokens.size <= 2 && intersectionCount < qTokens.size) {
        continue;
      }
      // For general queries, at least 2 distinct tokens must match
      if (intersectionCount < 2 && !queryLower.includes('ww1') && !queryLower.includes('ww2')) {
        continue;
      }

      // Token overlap ratios (check both query coverage and candidate specificity)
      const qRatio = intersectionCount / Math.max(qTokens.size, 1);
      const cRatio = intersectionCount / Math.max(cTokens.size, 1);
      if (qRatio < 0.50 || cRatio < 0.30) {
        continue;
      }

      let score = qRatio;

      if (
        (queryLower.includes('first world war') || queryLower.includes('ww1')) &&
        (itemQLower.includes('first world war') || itemQLower.includes('1914-1918'))
      ) {
        score += 0.45;
      }

      if (
        (queryLower.includes('second world war') || queryLower.includes('ww2')) &&
        (itemQLower.includes('second world war') || itemQLower.includes('1939-1945'))
      ) {
        score += 0.45;
      }

      if (queryLower.includes('treaty of versailles') && itemQLower.includes('treaty of versailles')) {
        score += 0.45;
      }

      if (queryLower.includes('league of nations') && itemQLower.includes('league of nations')) {
        score += 0.45;
      }

      // Level affinity bonus
      if (normLevel && item.l && item.l.toLowerCase().replace(/[-\s]/g, '').includes(normLevel)) {
        score += 0.05;
      }

      if (score > bestScore) {
        bestScore = score;
        bestItem = item;
      }
    }

    // Require high threshold (>= 0.60)
    if (bestItem && bestScore >= 0.60) {
      return this.buildResult(bestItem, bestScore, isBw, isZa, isNg, isKe, isZm);
    }

    // 3. Fallback: Search dynamic paper banks scoped by account country
    try {
      if (isCivicQuery) return null;

      const manifest = isBw
        ? [...(await ExamStore.getPapers(preferredLevel || 'all', undefined, 'Botswana')), ...(await ExamStore.loadManifest())]
        : isZa
        ? [...(await ExamStore.getPapers(preferredLevel || 'all', undefined, 'South Africa')), ...(await ExamStore.loadManifest())]
        : isNg
        ? [...(await ExamStore.getPapers(preferredLevel || 'all', undefined, 'Nigeria')), ...(await ExamStore.loadManifest())]
        : isKe
        ? [...(await ExamStore.getPapers(preferredLevel || 'all', undefined, 'Kenya')), ...(await ExamStore.loadManifest())]
        : isZm
        ? [...(await ExamStore.getPapers(preferredLevel || 'all', undefined, 'Zambia')), ...(await ExamStore.loadManifest())]
        : await ExamStore.loadManifest();
      const targetManifestItems = manifest.filter((m) => {
        if (!isZim && ExamStore.isZimbabweSpecificPaper(m)) return false;
        if (!isBw && ExamStore.isBotswanaSpecificPaper(m)) return false;
        if (!isZa && ExamStore.isSouthAfricaSpecificPaper(m)) return false;
        if (!isNg && ExamStore.isNigeriaSpecificPaper(m)) return false;
        if (!isKe && ExamStore.isKenyaSpecificPaper(m)) return false;
        if (!isZm && ExamStore.isZambiaSpecificPaper(m)) return false;

        const fileLower = (m.file || '').toLowerCase();
        const subLower = (m.subject || '').toLowerCase();
        const pLvl = (m.level || '').toLowerCase();

        // Level affinity guard
        if (normLevel) {
          if (normLevel.includes('primary') && (pLvl.includes('alevel') || pLvl.includes('olevel'))) return false;
          if (normLevel.includes('alevel') && pLvl.includes('primary')) return false;
        }

        // Direct token or subject name match
        for (const token of qTokens) {
          if (token.length >= 3 && (subLower.includes(token) || fileLower.includes(token))) return true;
        }

        // Subject domain associations
        if (subLower.includes('history') && (qTokens.has('war') || qTokens.has('hitler') || qTokens.has('mutapa') || qTokens.has('treaty') || qTokens.has('versailles') || qTokens.has('chimurenga') || qTokens.has('peace'))) return true;
        if (subLower.includes('geography') && (qTokens.has('river') || qTokens.has('weather') || qTokens.has('erosion') || qTokens.has('oxbow') || qTokens.has('plate') || qTokens.has('climate') || qTokens.has('delta'))) return true;
        if (subLower.includes('biology') && (qTokens.has('photosynthesis') || qTokens.has('respiration') || qTokens.has('cell') || qTokens.has('enzyme') || qTokens.has('mitosis') || qTokens.has('meiosis') || qTokens.has('genetics') || qTokens.has('dna'))) return true;
        if (subLower.includes('accounting') && (qTokens.has('depreciation') || qTokens.has('ledger') || qTokens.has('accrual') || qTokens.has('journal') || qTokens.has('balance') || qTokens.has('cash') || qTokens.has('entry'))) return true;
        if (subLower.includes('economics') && (qTokens.has('surplus') || qTokens.has('elasticity') || qTokens.has('monopoly') || qTokens.has('inflation') || qTokens.has('demand') || qTokens.has('supply') || qTokens.has('gdp'))) return true;
        if (subLower.includes('computer') && (qTokens.has('algorithm') || qTokens.has('cpu') || qTokens.has('hardware') || qTokens.has('software') || qTokens.has('python') || qTokens.has('programming') || qTokens.has('expert'))) return true;
        if (subLower.includes('physics') && (qTokens.has('transformer') || qTokens.has('current') || qTokens.has('voltage') || qTokens.has('refraction') || qTokens.has('lens') || qTokens.has('circuit') || qTokens.has('velocity') || qTokens.has('acceleration'))) return true;
        if (subLower.includes('chemistry') && (qTokens.has('atom') || qTokens.has('mole') || qTokens.has('stoichiometry') || qTokens.has('electrolysis') || qTokens.has('acid') || qTokens.has('base') || qTokens.has('titration') || qTokens.has('reaction'))) return true;
        if (subLower.includes('agriculture') && (qTokens.has('soil') || qTokens.has('nitrogen') || qTokens.has('crop') || qTokens.has('livestock') || qTokens.has('cattle') || qTokens.has('fertilizer') || qTokens.has('pesticide'))) return true;
        if (isZim && (subLower.includes('shona') || subLower.includes('chishona')) && (qTokens.has('tsumo') || qTokens.has('madimikira') || qTokens.has('nyaudzosingwi') || qTokens.has('rondedzero') || qTokens.has('zviera') || qTokens.has('ukama'))) return true;
        if (subLower.includes('commerce') && (qTokens.has('retail') || qTokens.has('wholesale') || qTokens.has('insurance') || qTokens.has('banking') || qTokens.has('advertising') || qTokens.has('trade'))) return true;
        if (subLower.includes('mathematics') && (qTokens.has('algebra') || qTokens.has('trigonometry') || qTokens.has('calculus') || qTokens.has('geometry') || qTokens.has('matrix') || qTokens.has('fraction') || qTokens.has('equation'))) return true;

        return false;
      });

      // Prefer Paper 2 (structured questions with detailed marking guides) then Paper 1
      targetManifestItems.sort((a, b) => {
        const aP2 = (a.file || '').toLowerCase().includes('paper2') ? 1 : 0;
        const bP2 = (b.file || '').toLowerCase().includes('paper2') ? 1 : 0;
        return bP2 - aP2;
      });

      const loadedPapers = await Promise.all(
        targetManifestItems.slice(0, 8).map(async (targetItem) => ({
          targetItem,
          paper: await ExamStore.loadPaperDetails(targetItem)
        }))
      );

      let bestDynScore = 0;
      let bestDynResult: ExamMatchResult | null = null;

      for (const { targetItem, paper } of loadedPapers) {
        if (paper && Array.isArray(paper.questions)) {
          let dynamicBestQ: any = null;
          let dynamicBestScore = 0;

          for (const q of paper.questions) {
            const isCandMcq = Array.isArray(q.options) && q.options.length > 0;
            const expTrim = (q.explanation || '').trim();
            if (isBroadConceptualPrompt && (isCandMcq || expTrim.length < 480)) continue;

            if (requestedIasMatch) {
              const candIasMatch = `${(q.questionText || '').toLowerCase()} ${expTrim.toLowerCase()}`.match(/\bias\s*(\d+)\b/i);
              if (candIasMatch && candIasMatch[1] !== requestedIasMatch[1]) continue;
            }
            if (queryLower.includes('integration by parts') && !expTrim.toLowerCase().includes('uv')) {
              continue;
            }

            const qTokensCand = this.tokenize(q.questionText || '');
            if (qTokensCand.size === 0) continue;
            let inter = 0;
            for (const tk of qTokens) {
              if (qTokensCand.has(tk)) inter++;
            }
            if (qTokens.size <= 2 && inter < qTokens.size) continue;
            if (inter < 2 && !queryLower.includes('ww1') && !queryLower.includes('ww2')) continue;

            const s = inter / Math.max(qTokens.size, 1);
            const cRatio = inter / Math.max(qTokensCand.size, 1);
            if (s < 0.55 || cRatio < 0.30) continue;

            if (s > dynamicBestScore) {
              dynamicBestScore = s;
              dynamicBestQ = q;
            }
          }

          if (dynamicBestQ && dynamicBestScore >= 0.60 && dynamicBestQ.explanation && dynamicBestScore > bestDynScore) {
            const dynItem: HighYieldItem = {
              q: dynamicBestQ.questionText,
              a: dynamicBestQ.explanation,
              s: targetItem.subject,
              l: targetItem.level,
              p: targetItem.paperName,
              c: targetItem.paperCode,
              f: targetItem.file,
              topic: dynamicBestQ.topic,
              isMcq: Array.isArray(dynamicBestQ.options) && dynamicBestQ.options.length > 0,
              correctAnswer: dynamicBestQ.correctAnswer
            };
            bestDynScore = dynamicBestScore;
            bestDynResult = this.buildResult(dynItem, dynamicBestScore, isBw, isZa, isNg, isKe, isZm);
          }
        }
      }
      if (bestDynResult) {
        return bestDynResult;
      }
    } catch {
      // Dynamic search fallback
    }

    return null;
  }

  /**
   * Constructs a professionally structured, textbook-grade answer
   * formatted for the ZEXA AI chat interface.
   */
  private static buildResult(
    item: HighYieldItem,
    score: number,
    isBw: boolean = false,
    isZa: boolean = false,
    isNg: boolean = false,
    isKe: boolean = false,
    isZm: boolean = false
  ): ExamMatchResult {
    const formatted = this.formatExamAnswer(item, isBw, isZa, isNg, isKe, isZm);
    return {
      questionText: item.q,
      explanation: item.a,
      subject: item.s,
      level: item.l,
      paperName: item.p,
      paperCode: item.c,
      topic: item.topic,
      isMcq: item.isMcq,
      correctAnswer: item.correctAnswer,
      score,
      formattedResponse: formatted
    };
  }

  /**
   * Turns raw exam bank explanations into polished, structured, multi-section markdown
   */
  private static formatExamAnswer(
    item: HighYieldItem,
    isBw: boolean = false,
    isZa: boolean = false,
    isNg: boolean = false,
    isKe: boolean = false,
    isZm: boolean = false
  ): string {
    const subjectTitle = item.s ? `${item.s}` : 'Curriculum';
    const paperLabel = item.c ? `(${item.c})` : item.p ? `• ${item.p}` : '';
    const boardTag = isBw
      ? 'BEC'
      : isZa
      ? 'CAPS / NSC'
      : isNg
      ? 'WAEC / NECO'
      : isKe
      ? 'KNEC / KCSE'
      : isZm
      ? 'ECZ'
      : 'ZIMSEC';
    const levelLabel = item.l ? `${boardTag} ${item.l}` : boardTag;

    let body = item.a
      .replace(/\*\*Correct Answer\s*\([A-D]\):\*\*\s*Standard curriculum concept\s*[A-D]\.?\s*/gi, '')
      .replace(/Standard curriculum concept\s*[A-D]\.?/gi, '')
      .trim();

    // If body already has markdown headers (###), preserve clean structure
    if (body.includes('### ') || body.includes('#### ')) {
      return `### ${levelLabel} ${subjectTitle} ${paperLabel} · Verified Marking Scheme\n\n**Official Question:** ${item.q}\n\n${body}`;
    }

    // Special formatting for First World War causes
    if (
      item.q.toLowerCase().includes('first world war') &&
      item.q.toLowerCase().includes('cause')
    ) {
      return `### ${levelLabel} ${subjectTitle} ${paperLabel} · Verified Marking Scheme

**Official Question:** ${item.q}

#### 1. Executive Summary & Overview
The First World War (1914–1918) was triggered by a combination of long-term structural rivalries among European Great Powers and an immediate spark in the Balkans. In official ZIMSEC History marking schemes, full-mark responses must clearly distinguish between the underlying structural causes (M.A.I.N. factors) and the immediate trigger.

#### 2. Long-Term Causes [M.A.I.N. Factors]
- **Alliance System:** Europe was divided into two armed rival camps:
  - *The Triple Alliance (1882):* Germany, Austria-Hungary, and Italy.
  - *The Triple Entente (1907):* Britain, France, and Russia.
  *Significance:* Mutual defense pacts guaranteed that a localized conflict between any two powers would rapidly escalate into a general continental war.
- **Militarism:** An intense military buildup and arms race:
  - The Anglo-German naval race (construction of dreadnought battleships) stoked paranoia and competitive expansion.
  - Large standing conscript armies and inflexible railway mobilization timetables (e.g. Germany's Schlieffen Plan) left no time for diplomacy once mobilized.
- **Imperialism:** Colonial rivalries for overseas territories:
  - The Scramble for Africa and the Moroccan Crises (1905 and 1911) intensified diplomatic friction between France and Germany.
  - Competition for raw materials, markets, and strategic trade routes heightened geopolitical rivalry.
- **Nationalism:** Aggressive national pride and Slavic self-determination:
  - Rising Pan-Slavic nationalism in the Balkans ("the powder keg of Europe"), championed by Serbia and backed by Russia against Austro-Hungarian control.
  - French revanchism: The enduring national desire in France to reclaim the border provinces of Alsace-Lorraine, lost to Germany in 1871.

#### 3. The Immediate Cause (Sarajevo Crisis, 28 June 1914)
- **The Assassination:** On 28 June 1914 in Sarajevo, Archduke Franz Ferdinand, heir to the Austro-Hungarian throne, and his wife Sophie were assassinated by Gavrilo Princip, a 19-year-old Bosnian-Serb nationalist belonging to the *Black Hand* secret society.
- **The Escalation Mechanism:**
  - Austria-Hungary issued a severe 10-point Ultimatum to Serbia on 23 July 1914.
  - When Serbia accepted all points except those compromising its legal sovereignty, Austria-Hungary declared war on Serbia (28 July 1914).
  - Russia mobilized to protect its Slavic ally Serbia.
  - Germany declared war on Russia (1 August) and France (3 August), invading neutral Belgium.
  - Britain entered the war on 4 August 1914 to defend Belgian neutrality under the 1839 Treaty of London.

#### 4. ZIMSEC Examiner Mark Scheme Guidance [Total: 8–12 Marks]
- **Level 3 Descriptor (4–6 Marks):** Candidates list or describe individual causes without explaining how each specifically contributed to the outbreak of the war.
- **Level 4 Descriptor (7–8+ Marks - Full Marks):** Candidates clearly distinguish between long-term underlying causes and the immediate trigger, analyze the mechanism by which the Sarajevo assassination activated the alliance obligations, and provide balanced historical evaluation.`;
    body = '';
    }

    // Standard structured formatting: Convert plain text into organized sections
    const lines = body.split('\n').filter((l) => l.trim().length > 0);
    const formattedSections: string[] = [];
    let currentBulletList: string[] = [];

    lines.forEach((line) => {
      const trimmed = line.trim();
      const lower = trimmed.toLowerCase();

      if (
        lower.startsWith('key points') ||
        lower.startsWith('long-term causes:') ||
        lower.startsWith('immediate cause:') ||
        lower.startsWith('mark scheme guidance:') ||
        lower.startsWith('expected answer:') ||
        lower.startsWith('marking scheme:')
      ) {
        if (currentBulletList.length > 0) {
          formattedSections.push(currentBulletList.join('\n'));
          currentBulletList = [];
        }
        const cleanTitle = trimmed.replace(/:$/, '');
        formattedSections.push(`#### ${cleanTitle}`);
      } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        currentBulletList.push(trimmed);
      } else {
        if (currentBulletList.length > 0) {
          formattedSections.push(currentBulletList.join('\n'));
          currentBulletList = [];
        }
        formattedSections.push(trimmed);
      }
    });

    if (currentBulletList.length > 0) {
      formattedSections.push(currentBulletList.join('\n'));
    }

    return `### ${levelLabel} ${subjectTitle} ${paperLabel} · Verified Marking Scheme

**Official Question:** ${item.q}

${formattedSections.join('\n\n')}`;
  }
}
