import { KnowledgeChunk } from '../types';
import { StorageManager } from './storage';
import universalGlossaryData from '../data/zimsec_universal_glossary_terms.json';
import grade7HbcQAData from '../data/zimsec_grade7_hbc_line_by_line_qa.json';
import oLevelBiologyQAData from '../data/o_level_biology_qa_notes.json';
import oLevelBiologyChunks from '../data/o_level_biology_chunks.json';
import { COMPREHENSIVE_STUDY_PACKS } from '../data/comprehensiveStudyPacks';
import { ZIMBABWE_ENCYCLOPEDIA_ENTRIES } from '../data/zimbabweEncyclopedia';
import { BOTSWANA_ENCYCLOPEDIA_ENTRIES } from '../data/botswanaEncyclopedia';
import { BOTSWANA_CURRICULUM_CHUNKS } from '../data/botswanaCurriculum';
import { SOUTH_AFRICA_ENCYCLOPEDIA_ENTRIES } from '../data/southAfricaEncyclopedia';
import { SOUTH_AFRICA_CURRICULUM_CHUNKS } from '../data/southAfricaCurriculum';
import { NIGERIA_ENCYCLOPEDIA_ENTRIES, NIGERIA_CURRICULUM_CHUNKS } from '../data/nigeriaPack';
import { KENYA_ENCYCLOPEDIA_ENTRIES, KENYA_CURRICULUM_CHUNKS } from '../data/kenyaPack';
import { ZAMBIA_ENCYCLOPEDIA_ENTRIES, ZAMBIA_CURRICULUM_CHUNKS } from '../data/zambiaPack';
import assetsKnowledgeIndex from '../data/assets_knowledge_index.json';
import { extractTopicsFromJsonAsset, ExtractedAssetTopic } from './jsonAssetExtractor';

export interface UniversalGlossaryEntry {
  id: string;
  term: string;
  canonicalName: string;
  aliases: string[];
  subject: string;
  definition: string;
  levels?: string[];
  topic?: string;
  content?: string;
  keywords?: string[];
}

export interface AssetKnowledgeIndexItem {
  id: string;
  t: string; // topic
  s: string; // subject
  l: string; // level
  f: string; // file name
  idx: number;
  kw: string[];
  snip: string;
}

interface ScoredChunk {
  chunk: KnowledgeChunk;
  score: number;
  matchedWords: Set<string>;
}

export interface SearchResult {
  results: ScoredChunk[];
  queryWords: string[];
}

export class KnowledgeStore {
  private static chunks: KnowledgeChunk[] = [];
  private static isLoaded = false;
  private static cache = new Map<string, SearchResult>();
  public static universalGlossary: Map<string, UniversalGlossaryEntry> = new Map();
  private static sortedGlossaryKeys: Array<[string, UniversalGlossaryEntry]> = [];
  private static assetsIndex: AssetKnowledgeIndexItem[] = Array.isArray(assetsKnowledgeIndex)
    ? (assetsKnowledgeIndex as unknown as AssetKnowledgeIndexItem[])
    : [];
  private static loadedAssetFiles = new Map<string, any>();

  private static loadedAssetTopics = new Map<string, ExtractedAssetTopic[]>();

  /**
   * Loads full markdown syllabus content for an indexed asset file on demand with caching.
   */
  public static async loadAssetFileContent(fileName: string, entryIdx: number, fallbackSnip: string): Promise<string> {
    try {
      let topics = this.loadedAssetTopics.get(fileName);
      if (!topics) {
        let fileData = this.loadedAssetFiles.get(fileName);
        if (!fileData && typeof fetch === 'function') {
          const controller = new AbortController();
          const tid = setTimeout(() => controller.abort(), 3000);
          const url = typeof window === 'undefined'
            ? `http://localhost:3000/assets/${encodeURIComponent(fileName)}`
            : `/assets/${encodeURIComponent(fileName)}`;
          const res = await fetch(url, { signal: controller.signal });
          clearTimeout(tid);
          if (res.ok) {
            fileData = await res.json();
            this.loadedAssetFiles.set(fileName, fileData);
          }
        }
        if (fileData) {
          topics = extractTopicsFromJsonAsset(fileData, fileName);
          this.loadedAssetTopics.set(fileName, topics);
        }
      }
      if (topics && typeof entryIdx === 'number' && topics[entryIdx]?.content) {
        return topics[entryIdx].content;
      }
    } catch {
      // Graceful fallback to snippet
    }
    return fallbackSnip;
  }

  static {
    // Synchronously index all 2,640+ universal curriculum terms at bundle time (0ms latency)
    if (Array.isArray(universalGlossaryData)) {
      for (const entry of universalGlossaryData) {
        KnowledgeStore.registerGlossaryEntry(entry as any);
      }
      KnowledgeStore.sortedGlossaryKeys = Array.from(KnowledgeStore.universalGlossary.entries()).sort(
        (a, b) => b[0].length - a[0].length
      );
    }
  }

  public static registerGlossaryEntry(entry: UniversalGlossaryEntry): void {
    if (!entry || !entry.canonicalName) return;
    const cleanKey = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
    
    const cKey = cleanKey(entry.canonicalName);
    if (cKey) this.universalGlossary.set(cKey, entry);

    const tKey = cleanKey(entry.term);
    if (tKey) this.universalGlossary.set(tKey, entry);

    if (Array.isArray(entry.aliases)) {
      for (const alias of entry.aliases) {
        const aKey = cleanKey(alias);
        if (aKey) this.universalGlossary.set(aKey, entry);
      }
    }
  }

  public static lookupGlossaryTerm(query: string): UniversalGlossaryEntry | null {
    if (!query) return null;
    const cleanKey = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
    const qClean = cleanKey(query);

    // 1. Direct match on full query
    if (this.universalGlossary.has(qClean)) {
      return this.universalGlossary.get(qClean)!;
    }

    // 2. Multi-stage prefix, filler, and article stripping (English, ChiShona, IsiNdebele)
    let stripped = qClean
      // Conversational preambles
      .replace(/^(can you please|could you please|can you|could you|please|i want to know|tell me about|explain to me|i would like to know|give me|tell me|who was|who is|who were)\s+/, '')
      // Question stems & definition starters
      .replace(/^(what is the definition of|what is meant by the term|what is the meaning of|what is meant by|meaning of the term|definition of|meaning of|what is|what are|what was|what were|define|explain|describe|give|state)\s+/, '')
      // ChiShona & IsiNdebele interrogatives
      .replace(/^(chii chinonzi|chinonzi chii|chinorevei|dudziro ye|zvinorevei|tsanangura chii chinonzi|tsanangura|ndiudze nezve|kuyini|kutshoni|chaza)\s+/, '')
      .trim();

    // Strip leading articles (a, an, the, chero, mumwe)
    stripped = stripped.replace(/^(a|an|the|mumwe|chero)\s+/, '').trim();
    // Strip trailing fillers
    stripped = stripped.replace(/\s+(mean|means|meaning|definition|concept|system|process|in zimsec|in religion|in christianity|in islam|in biology|in chemistry|in physics|in science|in building|in accounts|in commerce|in history|in literature|in english|in shona|chinonzi chii|zvinorevei)$/, '').trim();

    if (stripped && this.universalGlossary.has(stripped)) {
      return this.universalGlossary.get(stripped)!;
    }

    const noArticle = stripped.replace(/^(a|an|the)\s+/, '').trim();
    if (noArticle && this.universalGlossary.has(noArticle)) {
      return this.universalGlossary.get(noArticle)!;
    }

    // 3. Exact word-boundary token matching (longest keys evaluated first)
    // Only allow partial-key matching when the query is genuinely focused on that term
    // (avoid hijacking multi-concept "and/vs/compare" questions with subwords like "form", "network", "family", or "climate")
    const isCompoundOrBroadExplain =
      /\b(and|vs|versus|compare|contrast|difference|differences|distinguish|explain how|stages of|steps of|causes and|perspectives on|principles,|pathophysiology|epidemiology|quantization|solid|eigenvalues|multivariable|hydrographs|drainage|landforms|world war|industrial revolution|formal letters|trial balance|calvin cycle|integration by parts|carrying capacity|financial reporting|ias 7)\b/i.test(
        query
      );

    if (isCompoundOrBroadExplain) {
      return null;
    }

    const GLOSSARY_STOP = new Set([
      'what', 'is', 'are', 'was', 'were', 'the', 'a', 'an', 'of', 'in', 'to', 'for', 'and', 'or',
      'how', 'why', 'do', 'does', 'did', 'you', 'can', 'please', 'tell', 'me', 'about', 'explain',
      'describe', 'define', 'give', 'state', 'list', 'name', 'discuss', 'analyze', 'analyse',
      'summarize', 'outline', 'mean', 'means', 'meaning', 'definition', 'concept', 'system',
      'process', 'work', 'works', 'used', 'with', 'from', 'into', 'like', 'such', 'their', 'they'
    ]);
    const qSubstantive = (stripped || qClean)
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !GLOSSARY_STOP.has(w));

    if (qSubstantive.length > 4) {
      return null;
    }

    if (this.sortedGlossaryKeys.length === 0) {
      this.sortedGlossaryKeys = Array.from(this.universalGlossary.entries()).sort(
        (a, b) => b[0].length - a[0].length
      );
    }

    for (const [key, entry] of this.sortedGlossaryKeys) {
      if (key.length >= 4) {
        const keyWords = key.split(/\s+/).filter((w) => w.length >= 3 && !GLOSSARY_STOP.has(w));
        if (keyWords.length === 0) continue;
        // Require matched glossary key to cover the majority of the student's actual query terms
        if (qSubstantive.length > 0 && keyWords.length / qSubstantive.length < 0.6) {
          continue;
        }
        const escaped = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const reg = new RegExp(`(^|\\s)${escaped}(\\s|$)`);
        if (reg.test(qClean) || reg.test(stripped)) {
          return entry;
        }
      }
    }

    return null;
  }

  /**
   * Directly resolves questions matching the Grade 7 Heritage-Based Curriculum (HBC) objectives
   * Returns line-by-line, in-depth ZIMSEC syllabus answers.
   */
  public static lookupGrade7HbcQuestion(query: string): { topic: string; section: string; question: string; answer: string } | null {
    if (!query) return null;
    const cleanKey = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
    const qClean = cleanKey(query);

    // 1. Direct match on question or normalized question variations
    for (const item of (grade7HbcQAData as any[])) {
      if (cleanKey(item.question) === qClean) return item;
      if (Array.isArray(item.normalizedQuestions)) {
        for (const nq of item.normalizedQuestions) {
          if (cleanKey(nq) === qClean) return item;
        }
      }
    }

    // 2. Stripped prefix match (stripping interrogatives like "describe", "explain", "what are", etc.)
    const stripped = qClean
      .replace(/^(can you please|could you please|please|tell me about|explain to me|i want to know|what is|what are|define|explain|describe|list|state|identify|suggest|examine|outline|name)\s+/, '')
      .replace(/^(a|an|the)\s+/, '')
      .trim();

    if (stripped) {
      for (const item of (grade7HbcQAData as any[])) {
        const itemStrip = cleanKey(item.question)
          .replace(/^(identify|describe|explain|list|state|define|suggest|examine|outline|name)\s+/, '')
          .replace(/^(a|an|the)\s+/, '')
          .trim();
        if (itemStrip === stripped) return item;

        if (Array.isArray(item.normalizedQuestions)) {
          for (const nq of item.normalizedQuestions) {
            const nqStrip = cleanKey(nq)
              .replace(/^(identify|describe|explain|list|state|define|suggest|examine|outline|name)\s+/, '')
              .replace(/^(a|an|the)\s+/, '')
              .trim();
            if (nqStrip === stripped) return item;
          }
        }
      }
    }

    // 3. Substring match with word boundaries for core topic concepts
    for (const item of (grade7HbcQAData as any[])) {
      if (Array.isArray(item.normalizedQuestions)) {
        for (const nq of item.normalizedQuestions) {
          const cNq = cleanKey(nq);
          if (cNq.length >= 10 && (qClean.includes(cNq) || cNq.includes(qClean))) {
            return item;
          }
        }
      }
      if (item.topic) {
        const cTopic = cleanKey(item.topic);
        if (cTopic.length >= 8 && qClean.includes(cTopic)) {
          return item;
        }
      }
    }

    return null;
  }

  /**
   * Directly resolves questions matching the Cambridge IGCSE / ZIMSEC O-Level Biology (0610 / 4025) syllabus
   * Returns exact, mark-scheme aligned answers for all 10 core & extension chapters.
   */
  public static lookupOLevelBiologyQuestion(query: string): { topic: string; question: string; answer: string } | null {
    if (!query) return null;
    const cleanKey = (str: string) => str.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
    const qClean = cleanKey(query);
    const qLower = query.toLowerCase();

    // Guard 0: Immediately exclude non-biology academic subjects so Biology QA never hijacks Chemistry,
    // Economics, Law, History, Geography, Math, Physics, Computer Science, or Agriculture queries.
    if (
      /\b(climate change|global warming|greenhouse|french revolution|estates general|world war|monopoly|oligopoly|perfect competition|market structure|born haber|enthalpy|chemical equilibria|thermodynamics|buffer equilibria|contract|roman dutch|customary law|makgotla|separation of powers|constitutionalism|ias 7|cash flow|balance sheet|trial balance|double entry|doppler|snell|total internal reflection|refraction|ohm'?s law|series vs parallel|circular motion|simple harmonic|solid|quantization|neural network|eigenvalue|multivariable|integration by parts|integration by substitution|differential equation|farming region|soil type|sandy|loam|flood management|hydrograph|swot|pestle|porter|ansoff|shakespeare|functionalist|marxist|feminist|constructivist|bloom|qualitative|quantitative|pythagoras|sohcahtoa|quadratic|bodmas|logic gate|binary)\b/i.test(
        qClean
      )
    ) {
      return null;
    }

    // Broad conceptual/multi-topic prompts need full textbook handlers rather than 1-sentence MCQ cards
    const isBroadOverviewPrompt =
      /^(what is|what are|explain|describe|discuss|compare|contrast|outline|how do|how does|why do|why does)\b/i.test(
        qLower.trim()
      ) &&
      /\b(photosynthesis|calvin cycle|light[- ]dependent|mitosis|meiosis|digestive system|cellular respiration|cell ultra[- ]?structure|organelles|osmosis|diffusion|active transport|primary health care|epidemiology|pathophysiology|homeostasis|dna replication|green plants make food)\b/i.test(
        qLower
      );

    // 1. Direct match on question text or normalized variations
    for (const item of (oLevelBiologyQAData as any[])) {
      if (isBroadOverviewPrompt && (item.answer || '').length < 420) continue;
      if (cleanKey(item.question) === qClean) return item;
      if (Array.isArray(item.normalizedQuestions)) {
        for (const nq of item.normalizedQuestions) {
          if (cleanKey(nq) === qClean) return item;
        }
      }
    }

    // 2. Stripped prefix match
    const stripped = qClean
      .replace(/^(can you please|could you please|please|tell me about|explain to me|i want to know|what is the definition of|what is meant by the term|what is meant by|what is|what are|define|explain|describe|list|state|identify|suggest|examine|outline|name|give|how does|why does|how do|why do)\s+/, '')
      .replace(/^(a|an|the)\s+/, '')
      .trim();

    if (stripped) {
      for (const item of (oLevelBiologyQAData as any[])) {
        if (isBroadOverviewPrompt && (item.answer || '').length < 420) continue;
        const itemStrip = cleanKey(item.question)
          .replace(/^(identify|describe|explain|list|state|define|suggest|examine|outline|name|give|how does|why does|how do|why do)\s+/, '')
          .replace(/^(a|an|the)\s+/, '')
          .trim();
        if (itemStrip === stripped) return item;

        if (Array.isArray(item.normalizedQuestions)) {
          for (const nq of item.normalizedQuestions) {
            const nqStrip = cleanKey(nq)
              .replace(/^(identify|describe|explain|list|state|define|suggest|examine|outline|name|give|how does|why does|how do|why do)\s+/, '')
              .replace(/^(a|an|the)\s+/, '')
              .trim();
            if (nqStrip === stripped) return item;
          }
        }
      }
    }

    if (isBroadOverviewPrompt) {
      return null;
    }

    // 3. Substring match for distinct multi-word biology queries (only when answer is substantive or exact length aligns)
    for (const item of (oLevelBiologyQAData as any[])) {
      if ((item.answer || '').length < 320 && qClean.split(/\s+/).length >= 5) continue;
      if (Array.isArray(item.normalizedQuestions)) {
        for (const nq of item.normalizedQuestions) {
          const cNq = cleanKey(nq);
          if (cNq.length >= 12 && (qClean.includes(cNq) || cNq.includes(qClean))) {
            return item;
          }
        }
      }
    }

    // 4. Token-based keyword matching with strict academic stop-word filtration & coverage check
    const STOP_WORDS = new Set([
      'what', 'is', 'an', 'the', 'of', 'in', 'why', 'does', 'to', 'be', 'for', 'and', 'or', 'a',
      'are', 'how', 'do', 'can', 'you', 'explain', 'describe', 'define', 'outline', 'state',
      'identify', 'suggest', 'which', 'when', 'where', 'with', 'from', 'by', 'that', 'this',
      'tell', 'about', 'me', 'give', 'name', 'show', 'between', 'student', 'biology', 'question',
      'answer', 'according', 'mark', 'scheme', 'who', 'was', 'were', 'first', 'second', 'third',
      'many', 'much', 'some', 'all', 'any', 'not', 'has', 'have', 'had', 'will', 'would', 'should',
      'could', 'also', 'more', 'most', 'other', 'than', 'then', 'into', 'onto', 'over', 'under',
      'used', 'using', 'during', 'through',
      // Generic academic/structural nouns that must not trigger cross-subject collisions
      'cause', 'causes', 'effect', 'effects', 'result', 'results', 'structure', 'structures',
      'compare', 'contrast', 'difference', 'differences', 'discuss', 'analyze', 'analyse',
      'chemical', 'lack', 'made', 'contain', 'common', 'law', 'principle', 'principles',
      'function', 'functions', 'system', 'systems', 'process', 'processes', 'stage', 'stages',
      'detail', 'detailed', 'main', 'major', 'role', 'roles', 'factor', 'factors',
      'method', 'methods', 'mechanism', 'mechanisms', 'type', 'types', 'form', 'forms',
      'human', 'living', 'organism', 'organisms', 'plant', 'plants', 'water', 'light',
      'energy', 'cycle', 'cycles', 'theory', 'model', 'models', 'green', 'make', 'food'
    ]);

    const qWords = qClean.split(/\s+/).filter(w => w.length >= 3 && !STOP_WORDS.has(w));
    if (qWords.length > 0) {
      let bestItem: any = null;
      let bestScore = 0;
      let directWordMatches = 0;

      for (const item of (oLevelBiologyQAData as any[])) {
        let score = 0;
        let dMatches = 0;
        const directWords = new Set<string>();

        for (const w of cleanKey(item.question).split(/\s+/)) {
          if (w.length >= 3 && !STOP_WORDS.has(w)) directWords.add(w);
        }
        if (Array.isArray(item.normalizedQuestions)) {
          for (const nq of item.normalizedQuestions) {
            for (const w of cleanKey(nq).split(/\s+/)) {
              if (w.length >= 3 && !STOP_WORDS.has(w)) directWords.add(w);
            }
          }
        }
        if (Array.isArray(item.keywords)) {
          for (const kw of item.keywords) {
            for (const w of cleanKey(kw).split(/\s+/)) {
              if (w.length >= 3 && !STOP_WORDS.has(w)) directWords.add(w);
            }
          }
        }

        const answerText = (item.answer || '').toLowerCase();
        for (const w of qWords) {
          if (directWords.has(w)) {
            score += 4;
            dMatches++;
          } else if (answerText.includes(w)) {
            score += 1;
          }
        }

        if (score > bestScore) {
          bestScore = score;
          bestItem = item;
          directWordMatches = dMatches;
        }
      }

      // Require >= 50% coverage of substantive biology tokens (min 2 for multi-word queries)
      const NON_SOLO_BIO_WORDS = new Set(['gravity', 'force', 'light', 'heat', 'mass', 'work', 'power', 'rate', 'space', 'earth', 'water', 'time', 'blood', 'acid', 'base', 'salt', 'cell', 'cells']);
      const requiredDirectMatches = qWords.length >= 2 ? Math.max(2, Math.ceil(qWords.length * 0.5)) : 1;
      if (qWords.length >= 2 && directWordMatches >= requiredDirectMatches && bestScore >= 8) {
        return bestItem;
      }
      if (qWords.length === 1 && directWordMatches === 1 && bestScore >= 4 && !NON_SOLO_BIO_WORDS.has(qWords[0])) {
        return bestItem;
      }
    }

    return null;
  }

  // Primary Education Seed Chunks (Aligned with ZIMSEC Primary / Grade 1 - 7 Heritage-Based Curriculum)
  // Primary Education Seed Chunks (Aligned with ZIMSEC Official Grade 7 6-Subject Curriculum Format)
  private static readonly PRIMARY_SEED_CHUNKS: KnowledgeChunk[] = [
    {
      id: 'g7_curriculum_six_subjects',
      level: 'Primary',
      subject: 'General / Curriculum',
      topic: 'ZIMSEC Grade 7 Six Official Subjects & Examination Structure',
      content: `The official ZIMSEC Grade Seven curriculum consists of exactly 6 examinable subjects under the Competency-Based / Heritage-Based Education Curriculum:
1. ENGLISH LANGUAGE (Syllabus 7010):
   - Paper 1: Multiple Choice (50 questions covering comprehension, grammar, concord, prepositions, vocabulary).
   - Paper 2: Free Response (Guided Composition: informal letters, formal letters, reports, narrative; Reading Comprehension with short-answer questions and summary).
2. MATHEMATICS (Syllabus 7020):
   - Paper 1: Multiple Choice (50 items on number operations, fractions, decimals, percentages, money, measures, perimeter, area, volume, data handling).
   - Paper 2: Structured Problem Solving (Compulsory multi-step questions and word problems with full workings shown).
3. AGRICULTURE, SCIENCE & TECHNOLOGY - AST (Syllabus 7030):
   - Integrates Agriculture, Natural Science, and ICT.
   - Topics: Crops, soils, animals, tools, human body systems (digestive, circulatory, respiratory), disease prevention, water cycle, weather instruments, machines, electricity, computer hardware and software.
   - Paper 1: 50 Multiple Choice questions.
   - Paper 2: Structured theory, diagrams, and experiments.
4. INDIGENOUS LANGUAGES (ChiShona 7040 / IsiNdebele 7041 / Tshivenda / Kalanga / Shangani / Tonga):
   - Paper 1: Multiple Choice (Nzwisiso/Comprehension, Zvirevo, Tsumo, Madimikira, Zviera, Ukama, Tsika dzeUnhu/Ubuntu).
   - Paper 2: Rondedzero (Composition) and structured comprehension.
5. SOCIAL SCIENCE (Syllabus 7050):
   - Combines Heritage and Social Studies (HSS), Family and Religious Studies (FAREME), and Guidance.
   - Topics: Family, national symbols (Flag, Bird, Coat of Arms), governance and 3 arms of government, liberation struggle (First and Second Chimurenga), pre-colonial states (Great Zimbabwe, Mutapa, Rozvi, Zulu/Ndebele under Mzilikazi and Lobengula), transport, disaster management.
   - Paper 1: 50 Multiple Choice questions.
   - Paper 2: Structured short-answer questions.
6. PHYSICAL EDUCATION & ARTS - PEA (Syllabus 7130 / 7060):
   - Combines Physical Education, Visual Arts, Performing Arts (Music, Dance, Theatre), and Mass Displays.
   - Topics: Athletics, gymnastics, indigenous games (pada, tsoro, nhodo), drawing, shading, painting, pottery, traditional musical instruments (mbira, hosho, ngoma), traditional dances (jerusarema/mbende, mbakumba, muchongoyo, isitshikitsha).
   - Paper 1: Multiple Choice.
   - Paper 2: Structured creative, visual, and performance design questions.`,
      source: 'ZIMSEC Official Primary School Examination Framework',
      keywords: [
        'grade 7 subjects', 'zimsec subjects', 'primary subjects', 'how many subjects', 'six subjects', '6 subjects',
        'what are the subjects in grade 7', 'grade 7 curriculum', 'subjects in grade 7', 'zimsec grade 7 subjects',
        'english', 'mathematics', 'agric science tech', 'shona', 'ndebele', 'social science', 'physical edu arts'
      ]
    },
    {
      id: 'g7_curriculum_grading_system_units',
      level: 'Primary',
      subject: 'General / Curriculum',
      topic: 'ZIMSEC Grade 7 Grading System: Units 1 to 9 & Results Slip Explanation',
      content: `The ZIMSEC Grade Seven grading system uses a Units scale ranging from 1 to 9:
1. Grading Scale (Units):
   - Unit 1: Distinction (Highest possible grade in each subject, marks ~80% - 100%).
   - Unit 2: Distinction (Marks ~70% - 79%).
   - Unit 3: Merit (Marks ~65% - 69%).
   - Unit 4: Credit (Marks ~60% - 64%).
   - Unit 5: Credit (Marks ~55% - 59%).
   - Unit 6: Pass (Marks ~50% - 54% - Minimum standard passing grade).
   - Unit 7: Weak Pass (Marks ~45% - 49%).
   - Unit 8: Weak (Marks ~40% - 44%).
   - Unit 9: Ungraded / Fail (Marks below 40%).
2. Aggregate Calculation (Total Units):
   - The total aggregate is the SUM of the unit grades across all 6 subjects: Total Units = Unit(English) + Unit(Math) + Unit(AST) + Unit(Indigenous) + Unit(Social Science) + Unit(PEA).
   - The LOWER the aggregate, the BETTER the performance!
   - 6 Units (6 points): Perfect score across all 6 subjects (Unit 1 in English, Math, AST, Shona/Ndebele, Social Science, and PEA: 1+1+1+1+1+1 = 6).
   - Highest possible aggregate (lowest mark) is 54 units (9 x 6 = 54).
3. Provisional Results Slip Layout:
   - Header: Zimbabwe School Examinations Council Grade Seven Provisional Results for the November Examinations.
   - Columns: Subject, Result (the numeric unit grade, e.g., 6, 5, 3), Status, Explanation (the word form, e.g., "(SIX)", "(FIVE)", "(THREE)").
   - Number of subjects: 6.
4. Form 1 Secondary School Selection:
   - Prestigious boarding schools (e.g., Goromonzi, Kutama, St Ignatius, Marist Nyanga, St George's, Monte Cassino, Gokomere, Fletcher) generally require aggregates of 6 to 10 units.
   - General secondary schools require Unit 6 or better in core subjects, particularly English and Mathematics.`,
      source: 'ZIMSEC Official Grading Regulations & Provisional Results Framework',
      keywords: [
        'grade 7 grading system', 'grading scale', 'units in grade 7', 'unit 1', 'unit 6', 'unit 9', 'aggregate 6',
        'six units', 'pass mark in grade 7', 'provisional results', 'results slip', 'provisional results slip',
        'zimsec result slip', 'status', 'explanation', 'six', 'five', 'three', 'seven', 'what does unit 6 mean',
        'what does unit 1 mean', 'how does grading work in grade 7'
      ]
    },
    {
      id: 'g7_eng_reading_comprehension',
      level: 'Primary',
      subject: 'English',
      topic: 'Reading Comprehension & Answering Techniques (ZIMSEC 7010)',
      content: `Mastering Grade 7 English Comprehension (Paper 1 & Paper 2):
1. How to tackle comprehension passages:
   - Read through the passage first to get the main idea and setting.
   - Read each question carefully and look for key question words: Who, What, Where, When, Why, and How.
   - Locate the paragraph where the answer is found.
   - Quote directly only when asked to "Quote" or "Pick out a phrase". Otherwise, answer in your own clear words and full sentences.
2. Vocabulary & Word Meaning:
   - When asked for the meaning of a word in context, replace it with your proposed synonym to see if the sentence still makes sense.
3. Summary & Main Idea:
   - Identify topic sentences at the beginning of each paragraph.`,
      source: 'ZIMSEC Grade 7 English Syllabus 7010',
      keywords: ['english', 'comprehension', 'reading', 'vocabulary', 'questions', 'passages', 'primary english']
    },
    {
      id: 'g7_eng_parts_of_speech',
      level: 'Primary',
      subject: 'English',
      topic: 'Parts of Speech: Nouns, Verbs, Adjectives, Adverbs, and Punctuation',
      content: `Key English Grammar Rules for Grade 7 ZIMSEC:
1. Parts of Speech:
   - Noun: Naming word for people, places, animals, or things (e.g. Tendai, Harare, cattle, pencil).
   - Verb: Action or state-of-being word (e.g. running, wrote, is, became).
   - Adjective: Describing word giving details about a noun (e.g. green leaves, tall tower, fertile soil).
   - Adverb: Word modifying a verb or adjective, often ending in -ly (e.g. sang sweetly, ran quickly, walked carefully).
   - Pronoun: Replaces a noun (e.g. he, she, it, they, us).
2. Punctuation Rules:
   - Capital Letters: First letter of sentences and proper nouns (names of people, places, days, months).
   - Full Stop (.): Ends a statement.
   - Question Mark (?): Ends a question.
   - Exclamation Mark (!): Shows strong emotion or surprise.
   - Comma (,): Separates items in a list or clauses in complex sentences.`,
      source: 'ZIMSEC Grade 7 English Language Curriculum',
      keywords: ['english grammar', 'parts of speech', 'nouns', 'verbs', 'adjectives', 'adverbs', 'punctuation', 'primary']
    },
    {
      id: 'g7_eng_collective_nouns',
      level: 'Primary',
      subject: 'English',
      topic: 'Collective Nouns for People, Animals, and Objects',
      content: `In ZIMSEC Grade 7 English Language (Syllabus 7010), collective nouns name a group or collection of people, animals, or things considered as a single unit:
1. Animals: A pride of lions, a troop of baboons/monkeys, a swarm of bees/locusts, a herd of cattle/elephants, a flock of sheep/birds, a pack of wolves/dogs, a litter of puppies/kittens, a gaggle of geese, a school/pod of whales/fish.
2. People: A choir of singers, a congregation of worshippers, a crowd of spectators, a panel of judges/doctors, a crew of sailors, a band of musicians, a staff of teachers, a bench of magistrates, a team of players.
3. Objects: A fleet of ships/cars/buses, a suite of furniture/rooms, a bouquet of flowers, a bunch of keys/bananas, a bale of cotton/tobacco, a stack of books, a chest of drawers, a range of mountains.
*Exam Rule:* Collective nouns take a singular verb when acting as one unit: 'The choir is singing harmoniously.'`,
      source: 'ZIMSEC Grade 7 English Language Syllabus 7010',
      keywords: ['collective nouns', 'pride of lions', 'flock of birds', 'swarm of bees', 'herd of cattle', 'choir of singers', 'fleet of ships', 'bale of cotton', 'english grammar']
    },
    {
      id: 'g7_eng_prepositions_collocations',
      level: 'Primary',
      subject: 'English',
      topic: 'Prepositions, Collocations, and Fixed Phrases',
      content: `Prepositions show relationships between nouns/pronouns and other sentence parts:
1. Fixed Prepositions with Adjectives:
- Afraid OF, Accused OF, Ashamed OF, Aware OF, Proud OF, Jealous OF, Fond OF.
- Good AT, Bad AT, Clever AT (He is good at mathematics - NEVER good in).
- Angry WITH a person (angry with Tendai); Angry AT a situation/thing.
- Congratulate ON (congratulate on winning - NEVER for).
- Insist ON, Depend ON, Rely ON, Keen ON.
2. Core ZIMSEC Traps:
- Prefer ... TO: 'I prefer tea to coffee' (NEVER 'prefer than').
- Superior TO, Inferior TO, Senior TO, Junior TO (NEVER than).
- Died OF a disease ('died of malaria'); Died FROM wounds/bleeding.
- Divide BETWEEN two; Divide AMONG three or more.
- Prevent FROM, Married TO (married to a doctor - NEVER with), Belong TO.
3. Prepositions of Time:
- AT (at 6 o'clock, at noon), ON (on Monday, on 18 April), IN (in May, in 2026, in the morning), BETWEEN ... AND (between 2 pm and 4 pm - NOT to).`,
      source: 'ZIMSEC Grade 7 English Language Syllabus 7010',
      keywords: ['prepositions', 'prefer to', 'congratulate on', 'good at', 'afraid of', 'died of', 'between and', 'senior to', 'divide among']
    },
    {
      id: 'g7_eng_concord_rules',
      level: 'Primary',
      subject: 'English',
      topic: 'Concord and Subject-Verb Agreement Rules in English Grammar',
      content: `Rules of Concord in Grade 7 ZIMSEC English:
1. Basic Rule: Singular subject takes singular verb (ends in -s); plural subject takes plural verb.
2. Intervening Phrases: Phrases like 'as well as', 'together with', 'accompanied by', 'along with' do not change the subject:
   - 'The teacher, as well as the pupils, was present.' (teacher is singular -> was).
   - 'The cattle, together with the shepherd, were caught in the storm.' (cattle is plural -> were).
3. 'Either ... or' and 'Neither ... nor': The verb agrees with the subject CLOSER to it:
   - 'Neither the teacher nor the students were present.'
   - 'Neither the students nor the teacher was present.'
4. Indefinite Pronouns: 'Each', 'everyone', 'everybody', 'anyone', 'nobody', 'one of' ALWAYS take a singular verb:
   - 'Each of the pupils was given a book.' (NOT were).
   - 'One of the cows has calved.'
5. Distance, Money, and Time take singular verbs: 'Ten kilometres is a long walk.' 'Fifty dollars was spent.'`,
      source: 'ZIMSEC Grade 7 English Language Syllabus 7010',
      keywords: ['concord', 'subject verb agreement', 'neither nor', 'either or', 'each of the', 'one of the', 'as well as', 'english grammar']
    },
    {
      id: 'g7_eng_direct_indirect_speech',
      level: 'Primary',
      subject: 'English',
      topic: 'Direct and Indirect (Reported) Speech Transformation',
      content: `Transforming Direct Speech into Indirect (Reported) Speech:
1. Tense Backshift Rules (when reporting in past: said, told):
- Simple Present -> Simple Past: 'I walk' -> he walked.
- Present Continuous -> Past Continuous: 'We are weeding' -> they were weeding.
- Present Perfect -> Past Perfect: 'She has eaten' -> she had eaten.
- Simple Past -> Past Perfect: 'The dog barked' -> the dog had barked.
- Will -> would, Can -> could, May -> might, Must -> had to.
2. Adverbs of Time and Place:
- now -> then, today -> that day, yesterday -> the previous day / the day before, tomorrow -> the next day / following day, here -> there, this -> that, ago -> before.
3. Questions:
- Yes/No questions use 'if' or 'whether': He asked if I had seen his pen.
- WH-questions keep question word with statement order (Subject before Verb): She asked where I lived (NOT 'where did I live').`,
      source: 'ZIMSEC Grade 7 English Language Syllabus 7010',
      keywords: ['direct speech', 'indirect speech', 'reported speech', 'said that', 'tense backshift', 'reporting questions', 'english grammar']
    },
    {
      id: 'g7_eng_question_tags',
      level: 'Primary',
      subject: 'English',
      topic: 'Question Tags: Rules and Exceptions',
      content: `Rules of Question Tags in Grade 7 ZIMSEC English:
1. Golden Rule:
- POSITIVE statement takes a NEGATIVE tag: 'She is a student, isn't she?' 'He works hard, doesn't he?' 'They arrived early, didn't they?'
- NEGATIVE statement takes a POSITIVE tag: 'You aren't tired, are you?' 'They don't know, do they?' 'He cannot swim, can he?'
2. Auxiliary Verbs: Repeat the auxiliary: 'The bus was late, wasn't it?' 'We should leave, shouldn't we?'
3. No Auxiliary: Use DO, DOES, or DID: 'They play soccer, don't they?' 'Simba loves reading, doesn't he?' 'She cooked sadza, didn't she?'
4. Special Irregular Tags:
- 'I am' takes 'aren't I?': 'I am correct, aren't I?'
- 'Let's' takes 'shall we?': 'Let us go to school, shall we?'
- Imperatives/Commands take 'will you?': 'Close the door, will you?'
- Negative words ('nobody', 'never', 'hardly', 'scarcely') take a POSITIVE tag: 'Nobody called, did they?' 'He never lies, does he?'`,
      source: 'ZIMSEC Grade 7 English Language Syllabus 7010',
      keywords: ['question tags', "aren't I", 'shall we', 'will you', 'grammar rules', 'primary english']
    },
    {
      id: 'g7_eng_paper2_letters_reports',
      level: 'Primary',
      subject: 'English',
      topic: 'Paper 2 Composition: Informal Letter, Formal Letter, and Report Layouts',
      content: `ZIMSEC Grade 7 English Paper 2 Composition Layouts:
1. Informal / Friendly Letter:
- Top right: Sender's address and date (e.g. Stand 45, Glen View 2, Harare / 24 October 2026).
- Left margin: Salutation (Dear Chipo,).
- Body: Paragraph 1 (greeting & reason), Paragraphs 2-3 (detailed news/event), Paragraph 4 (warm closing wishes).
- Sign-off: Your loving friend, / Your cousin, followed by First Name only (Tatenda).
2. Formal / Official Letter:
- Top right: Sender's address and date.
- Left margin: Recipient's Title and Full Address (e.g. The Headmaster, Goromonzi High School, P.O. Box 10, Goromonzi).
- Salutation: Dear Sir, / Dear Madam,.
- Subject Line: Capitalized and underlined (APPLICATION FOR A FORM ONE PLACE).
- Formal body: Polite, strictly factual, NO contractions (use 'do not', NOT 'don't').
- Sign-off: 'Yours faithfully,' (if recipient name unknown) or 'Yours sincerely,' (if named) + Signature + Full Name printed.
3. Report Writing:
- Title at the top: REPORT ON THE INTER-HOUSE ATHLETICS COMPETITIONS.
- Subheadings, factual tone, passive voice, conclusion, signed by Reporter with title and date.`,
      source: 'ZIMSEC Grade 7 English Language Syllabus 7010',
      keywords: ['composition', 'informal letter', 'formal letter', 'report writing', 'paper 2 english', 'friendly letter layout']
    },
    {
      id: 'g7_sci_photosynthesis',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'How Plants Make Food (Photosynthesis in Agric, Science & Tech)',
      content: `In Grade 7 Agric, Science & Tech, photosynthesis is how green plants manufacture their own food:
1. What plants require:
   - Sunlight: Trapped by chlorophyll (the green pigment in leaves).
   - Water: Absorbed from the soil through roots and transported through xylem vessels.
   - Carbon Dioxide: Gas taken in from the atmosphere through tiny leaf pores called stomata.
2. What plants produce:
   - Glucose (Starch): Food used for plant energy and growth, stored in roots, stems, and fruits.
   - Oxygen: Released into the atmosphere for humans and animals to breathe.
3. Word Equation:
   Water + Carbon Dioxide + Sunlight (in green leaves) -> Food (Glucose/Starch) + Oxygen.
*Exam Tip:* Sunlight and chlorophyll are energy agents, not raw chemical reactants.`,
      source: 'ZIMSEC Grade 7 Agric, Science & Tech Syllabus 703',
      keywords: ['photosynthesis', 'plants', 'leaves', 'chlorophyll', 'sunlight', 'food', 'oxygen', 'water', 'agric', 'science', 'tech']
    },
    {
      id: 'g7_sci_weathering_soil_profile',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Weathering of Rocks and Soil Profile Horizons (HBC Topic 4)',
      content: `Weathering and soil formation in Zimbabwe:
1. Definition of Weathering:
   - Weathering is the breaking down and disintegration of rocks into smaller particles in situ (in their original place) at or near the Earth's surface by atmospheric, chemical, and biological forces.
2. The Three Types of Weathering:
   - Physical / Mechanical Weathering: Rocks disintegrate without chemical change.
     * Exfoliation (onion-skin peeling): Extreme daily temperature changes in hot areas (like granite kopjes/dwalas) cause outer rock layers to expand by day and contract by night, peeling off in curved sheets.
     * Freeze-Thaw (Frost action): Water collects in rock cracks, freezes, expands by 9%, and wedges the rock apart.
   - Chemical Weathering: Chemical reaction changes minerals inside the rock.
     * Carbonation: Rainwater dissolves atmospheric CO₂ forming weak carbonic acid, which dissolves limestone/calcium carbonate.
     * Oxidation: Atmospheric oxygen reacts with iron in rocks, producing reddish iron oxide (rust) which crumbles easily.
     * Hydrolysis: Water breaks down feldspar rock minerals into soft kaolin clay.
   - Biological Weathering: Action of living organisms.
     * Plant roots: Grow into rock joints, expanding and splitting rocks open.
     * Burrowing animals (termites, moles): Expose deep rocks to air and water.
     * Lichens & mosses: Secrete mild organic acids that dissolve rock surfaces.
3. The Soil Profile (Horizons):
   - Horizon O: Top organic layer composed of rotting leaves, compost, and dark humus.
   - Horizon A (Topsoil): Darkest fertile mineral layer containing earthworms, roots, and dissolved plant nutrients.
   - Horizon B (Subsoil): Compact, lighter layer where leached minerals, clay, and iron accumulate.
   - Horizon C (Parent Material): Partially weathered, fractured rock fragments.
   - Horizon R (Bedrock): Solid, unweathered parent bedrock forming the foundation.`,
      source: 'ZIMSEC Grade 7 Science and Technology Syllabus 7030',
      keywords: ['weathering', 'types of weathering', 'physical weathering', 'mechanical weathering', 'chemical weathering', 'biological weathering', 'exfoliation', 'freeze thaw', 'soil profile', 'horizons of soil', 'topsoil', 'bedrock', 'subsoil', 'humus', 'rocks']
    },
    {
      id: 'g7_sci_chronic_diseases_health',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Chronic Non-Communicable Diseases (HBC Topic 1: Health & Hygiene)',
      content: `Chronic and non-communicable diseases in Grade 7 Science:
1. What are Chronic Diseases?
   - Chronic diseases are long-term, non-communicable medical conditions that develop gradually over time, last for months or a lifetime, cannot be passed from one person to another, and require consistent lifestyle management and medical care.
2. Major Chronic Diseases Tested:
   - Diabetes Mellitus:
     * Cause: The pancreas fails to produce sufficient insulin, or body cells become resistant to insulin, leading to dangerously high levels of blood sugar (glucose).
     * Symptoms: Frequent urination, extreme thirst, insatiable hunger, chronic fatigue, unexplained weight loss, and slow-healing sores.
     * Management: Balanced low-sugar, high-fibre diet, regular exercise, maintaining healthy weight, and insulin injections or oral medication.
   - Hypertension (High Blood Pressure):
     * Cause: Blood pumps against artery walls at consistently high pressure (above 140/90 mmHg). Known as the "silent killer" because it often shows no early warning symptoms.
     * Risk Factors: High dietary salt, obesity, lack of physical activity, smoking, alcohol, and stress.
     * Complications: Stroke, heart attack, and kidney failure.
     * Management: Low-salt diet, regular aerobic exercise, and antihypertensive medication.
   - Asthma:
     * Cause: Chronic inflammation and narrowing of the bronchial airways with excess mucus.
     * Triggers: Dust mites, pollen, smoke, cold air, strong perfumes, and animal fur.
     * Symptoms: Wheezing (whistling chest sound), shortness of breath, chest tightness, coughing.
     * Treatment: Using bronchodilator inhalers during attacks and avoiding known triggers.
   - Cancer:
     * Cause: Uncontrolled, abnormal division of body cells that form lumps or tumours.
     * Common types: Cervical cancer (prevented by HPV vaccination for primary school girls), breast cancer, prostate cancer.
   - Sickle Cell Anaemia:
     * Cause: Inherited red blood cell disorder where cells become crescent/sickle-shaped, clumping and blocking blood vessels.
     * Symptoms: Severe pain crises in joints and abdomen, chronic fatigue, and jaundice.`,
      source: 'ZIMSEC Grade 7 Science and Technology Syllabus 7030',
      keywords: ['chronic diseases', 'chronic disease', 'diabetes', 'hypertension', 'high blood pressure', 'asthma', 'cancer', 'sickle cell', 'non communicable', 'health and hygiene', 'pancreas', 'insulin', 'lifestyle diseases']
    },
    {
      id: 'g7_sci_food_nutrition_deficiency',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Food Choices, Balanced Diet, and Deficiency Diseases (HBC Topic 2)',
      content: `Food and nutrition guidelines in ZIMSEC Grade 7 Science:
1. The Three Essential Food Groups:
   - Energy-Giving Foods: Carbohydrates (sadza, maize, bread, sweet potatoes, cassava) and Fats/Oils (sunflower oil, peanut butter, cooking oil) providing fuel for daily body activity.
   - Body-Building Foods: Proteins (beef, poultry, beans, cowpeas, eggs, milk, fish, edible insects/madora/ishwa) for muscle growth, tissue repair, and enzyme production.
   - Protective Foods: Vitamins and Minerals (green leafy vegetables, covo, tsunga, carrots, tomatoes, wild fruits like mazhanje) that protect the immune system against infections.
2. Major Nutritional Deficiency Diseases:
   - Kwashiorkor: Severe lack of protein in the diet. Symptoms: swollen potbelly (oedema), thin discoloured brownish/reddish hair, peeling skin, apathy.
   - Marasmus: Severe deficiency of all food nutrients and energy (total starvation). Symptoms: extreme muscle wasting, visible ribs, face looks like a wrinkled old person, child looks like skin and bone.
   - Scurvy: Deficiency of Vitamin C (citrus fruits, lemons, oranges). Symptoms: bleeding swollen gums, loosened teeth, slow wound healing.
   - Rickets: Deficiency of Vitamin D and Calcium (milk, sunshine). Symptoms: soft, deformed bones resulting in bow legs or knock-knees.
   - Goitre: Deficiency of Iodine. Symptoms: large swelling of the thyroid gland in the front of the neck. Prevented by using iodised kitchen salt.
   - Anaemia: Deficiency of Iron (green vegetables, liver, red meat). Symptoms: extreme tiredness, pale tongue, lips, and inner eyelids.
   - Night Blindness: Deficiency of Vitamin A (carrots, yellow vegetables). Inability to see in low light.
3. Food Storage & Preservation:
   - Traditional: Sun drying (vegetables into mufushwa, meat into chimukuyu/biltong), smoking fish/meat, salting, grain storage in raised aerated granaries (dura / isiphala) mixed with wood ash to deter weevils.
   - Modern: Refrigeration, deep freezing, canning, pasteurisation of milk, vacuum packaging.`,
      source: 'ZIMSEC Grade 7 Science and Technology Syllabus 7030',
      keywords: ['food choices', 'nutrition', 'balanced diet', 'food groups', 'deficiency diseases', 'kwashiorkor', 'marasmus', 'scurvy', 'rickets', 'goitre', 'anaemia', 'food preservation', 'mufushwa', 'chimukuyu', 'vitamins', 'proteins']
    },
    {
      id: 'g7_sci_energy_sound_conversion',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Sound Energy, Energy Conversion, and Fuels (HBC Topic 6)',
      content: `Energy and fuels in Grade 7 Science and Technology:
1. Sound Energy:
   - Sound is a form of energy produced by vibrating objects (e.g. vibrating vocal cords, guitar strings, drum skin).
   - Medium required: Sound travels as longitudinal waves through solids, liquids, and gases. Sound CANNOT travel in a vacuum because there are no particles to vibrate.
   - Speed of sound: Travels fastest in dense solids (steel, rock), slower in liquids (water), and slowest in air (~330 m/s).
   - Pitch: The highness or lowness of sound, determined by frequency (rate of vibrations in Hertz).
   - Loudness: The volume of sound, determined by the amplitude (size/energy of vibrations).
   - Echo: A reflected sound wave bouncing off a hard, smooth surface (rock wall, building). Requires a minimum distance of about 17 metres to be heard as a distinct separate sound.
2. Energy Conversion (Law of Conservation of Energy):
   - Energy cannot be created or destroyed; it only transforms from one form to another.
   - Examples:
     * Torch / Flashlight: Chemical energy (dry battery cell) -> Electrical energy -> Light & Heat energy.
     * Solar Photovoltaic Panel: Solar / light energy -> Electrical energy.
     * Electric Iron: Electrical energy -> Thermal / Heat energy.
     * Food Digestion: Chemical energy (sadza) -> Kinetic / Mechanical energy + Thermal energy.
     * Kariba Hydroelectric Station: Gravitational Potential energy of dammed water -> Kinetic energy of falling water -> Mechanical energy of turbine -> Electrical energy.
3. Impacts of Fuels on the Environment:
   - Non-renewable fossil fuels: Coal (Hwange), petrol, diesel, paraffin.
   - Environmental consequences:
     * Air pollution: Smoke and particulate soot cause respiratory diseases in children.
     * Carbon Monoxide (CO): Poisonous odorless gas from burning charcoal in enclosed rooms (*mbaura*), causing suffocation and death.
     * Acid Rain: Sulphur dioxide and nitrogen oxides dissolve in rainwater, damaging crops, soils, and aquatic life.
     * Global Warming: Carbon dioxide builds up the greenhouse effect, driving climate change and droughts.
     * Deforestation: Uncontrolled tree cutting for firewood accelerates desertification and soil erosion.`,
      source: 'ZIMSEC Grade 7 Science and Technology Syllabus 7030',
      keywords: ['sound energy', 'energy conversion', 'impacts of fuels', 'vibrations', 'echo', 'pitch', 'loudness', 'fossil fuels', 'pollution', 'acid rain', 'carbon monoxide', 'solar energy', 'conservation of energy']
    },
    {
      id: 'g7_sci_disasters_management',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Disaster Risk Management: Natural and Man-Made Disasters (HBC Topic 7)',
      content: `Disasters and emergency preparedness in Grade 7 Science:
1. Types of Disasters in Zimbabwe:
   - Natural Disasters:
     * Tropical Cyclones (e.g. Cyclone Idai 2019 in Manicaland/Chimanimani): Heavy winds and torrential rains causing flash floods and mudslides.
     * Droughts: Caused by poor rainfall and El Niño patterns, causing crop failure, livestock deaths, and hunger.
     * Floods: River overflows in low-lying areas like Muzarabani, Middle Sabi, and Tsholotsho.
     * Lightning strikes: Zimbabwe has one of the highest lightning fatality rates due to convective storms and high granite topography.
   - Man-Made Disasters:
     * Veld fires: Uncontrolled fires destroying pastures, wildlife, crops, and human lives.
     * Road traffic accidents, industrial chemical spills, and mining shaft collapses.
2. Lightning Safety Rules (ZIMSEC Exam Facts):
   - Stay indoors inside a substantial building or fully enclosed metal vehicle.
   - Avoid open fields, hilltops, open water bodies, and isolated tall trees.
   - Do not hold metal objects (hoes, umbrellas with metal points, bicycles).
   - If caught in an open field with nowhere to run, assume the "lightning crouch": crouch down on the balls of your feet with your head tucked down and hands over ears; NEVER lie flat on the ground.
   - Install lightning conductors (copper rods with earth wires) on homes, churches, and school roofs.
3. Veld Fire Prevention & Fireguards:
   - Never harvest honey with open fire or throw glowing cigarette butts into dry grass.
   - Construct standard fireguards: Cleared or ploughed perimeter strips of at least 9 metres wide around farms, homesteads, and plantations to prevent flames from crossing.`,
      source: 'ZIMSEC Grade 7 Science and Technology Syllabus 7030',
      keywords: ['disaster', 'disasters', 'disaster risk management', 'cyclone idai', 'veld fire', 'fireguard', 'lightning safety', 'drought', 'floods', 'emergency preparedness']
    },
    {
      id: 'g7_sci_edtech_coding_ai_robotics',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Educational Technology, AI, Coding, and Robotics (HBC Topic 8)',
      content: `Educational technology and innovation in Grade 7 Science:
1. Artificial Intelligence (AI) & Emerging Technologies:
   - Definition: Artificial Intelligence refers to computer systems or machines programmed to simulate human intelligence, including learning, reasoning, pattern recognition, and problem solving.
   - Practical Applications: Voice recognition assistants, educational AI (like ZEXA AI providing 100% offline study help), automated disease diagnosis, self-driving tractors, and smart drone crop spraying.
2. Coding & Algorithms:
   - Coding is the language of instructions given to a computer to execute specific tasks.
   - Algorithm: A clear, step-by-step set of logical instructions or rules designed to accomplish a specific goal or solve a problem.
   - Key Coding Concepts:
     * Sequence: Executing commands in exact orderly steps from start to finish.
     * Selection: Making decisions based on logic conditions (IF it is raining, THEN turn off irrigation; ELSE keep watering).
     * Iteration / Loops: Repeating a specific action multiple times until a condition is satisfied.
3. Robotics & Automated Systems:
   - A robot is an automated machine that can sense its environment, process data, and carry out physical tasks.
   - Core Components:
     * Sensors: Measure temperature, light, soil moisture, or obstacles.
     * Controller (Microcontroller / Brain): Processes input data according to the algorithm.
     * Actuators: Motors, valves, and mechanical arms that produce movement.
4. Cyber Safety and Ethics:
   - Create strong, secret passwords combining letters, numbers, and symbols.
   - Never share personal information (full name, home address, school, phone number) online with strangers.
   - Respect intellectual property; avoid plagiarism and cyberbullying.`,
      source: 'ZIMSEC Grade 7 Science and Technology Syllabus 7030',
      keywords: ['artificial intelligence', 'emerging technologies', 'coding', 'robotics', 'algorithm', 'robots', 'sensors', 'actuators', 'cyber safety', 'educational technology', 'smart farming']
    },
    {
      id: 'g7_sci_soils',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Soil Types and Agricultural Properties: Sand, Clay, and Loam',
      content: `Soil composition and characteristics in Zimbabwe's farming regions:
1. Sandy Soil:
   - Large, coarse, gritty particles.
   - High drainage rate; does not hold water or soluble plant nutrients.
   - Warmed up quickly by the sun.
2. Clay Soil:
   - Extremely fine, microscopic particles tightly packed together.
   - High water-holding capacity; easily waterlogged, sticky when wet, and hard with cracks when dry.
   - High nutrient retention.
3. Loam Soil:
   - Optimum balanced mixture of sand, clay, and organic matter (humus).
   - Ideal drainage and aeration; best agricultural soil for maize, vegetables, and fruit orchards.`,
      source: 'ZIMSEC Grade 7 Agric, Science & Tech Syllabus 703',
      keywords: ['soil', 'types of soil', 'sand', 'clay', 'loam', 'drainage', 'humus', 'farming', 'agric']
    },
    {
      id: 'g7_agri_farm_tools',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Farm Tools, Simple Machines, and Safety Precautions',
      content: `Care, uses, and safety of tools in Agric, Science & Tech:
1. Common Farm Tools & Implements:
   - Hoe (Badza): Digging soil, creating furrows, and removing weeds.
   - Shovel: Scooping and spreading manure, compost, or sand.
   - Spade: Cutting clean edges, turning compost heaps, and transplanting seedlings.
   - Garden Fork: Loosening hard or rocky soil without damaging roots.
   - Rake: Gathering dry weeds, breaking clods, and leveling seedbeds.
   - Watering Can: Gentle watering with a rose sprinkler to avoid washing away seeds.
2. Tool Maintenance:
   - Clean off dirt and soil after each use.
   - Oil metal blades to prevent rust and oxidation.
   - Store sharp blades pointing downwards on racks in the tool shed.`,
      source: 'ZIMSEC Grade 7 Agric, Science & Tech Syllabus 703',
      keywords: ['farm tools', 'badza', 'hoe', 'shovel', 'spade', 'maintenance', 'safety', 'simple machines']
    },
    {
      id: 'g7_math_place_value_rounding',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Place Value, Expanded Notation, and Rounding Off',
      content: `In ZIMSEC Grade 7 Mathematics (Syllabus 7020), learners work with whole numbers up to and beyond 1 000 000:
1. Place Value Columns: Millions (M), Hundred Thousands (HTh), Ten Thousands (TTh), Thousands (Th), Hundreds (H), Tens (T), Units (U).
   Example in 4 738 219: 4 is in Millions (4 000 000), 7 in HTh (700 000), 3 in TTh (30 000), 8 in Th (8 000), 2 in H (200), 1 in T (10), 9 in U (9).
   Expanded Notation: 4 738 219 = 4 000 000 + 700 000 + 30 000 + 8 000 + 200 + 10 + 9.
2. Rounding Off Rules:
   Look at the digit immediately to the right of the target place value:
   - If 5 or more (5, 6, 7, 8, 9) -> Round UP (add 1 to target digit).
   - If less than 5 (0, 1, 2, 3, 4) -> Round DOWN (keep target digit the same).
   - All digits to the right become zeros.
   Examples for 3 847:
   - Nearest 10: 3 850 (look at 7 -> round up)
   - Nearest 100: 3 800 (look at 4 -> round down)
   - Nearest 1 000: 4 000 (look at 8 -> round up)
3. Roman Numerals: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. (e.g. XLVII = 47, XCIV = 94).`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['place value', 'expanded notation', 'rounding off', 'nearest ten', 'nearest hundred', 'nearest thousand', 'roman numerals', 'primary math']
    },
    {
      id: 'g7_math_operations_bodmas',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Order of Operations (BODMAS) and Four Operations',
      content: `BODMAS governs the order in which multi-step operations must be calculated in ZIMSEC Mathematics:
- B: Brackets first (perform calculations inside brackets first)
- O: Of / Orders (powers, roots, or fraction 'of' a quantity, e.g. 1/2 of 50 = 25)
- D: Division (left to right)
- M: Multiplication (left to right)
- A: Addition (left to right)
- S: Subtraction (left to right)
Worked Examples:
1. 12 + 6 × 3 - 4 = 12 + 18 - 4 = 30 - 4 = 26 (multiplication done before addition/subtraction).
2. (8 + 2) × (15 ÷ 3) = 10 × 5 = 50 (brackets first).
3. 40 - 20 ÷ 4 + 3 = 40 - 5 + 3 = 35 + 3 = 38.
*Exam Tip:* Never perform addition before division or multiplication just because it appears first on the left!`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['bodmas', 'order of operations', 'brackets', 'multiplication', 'division', 'addition', 'subtraction', 'primary math']
    },
    {
      id: 'g7_math_factors_hcf_lcm',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Number Theory: Factors, Multiples, Prime Numbers, HCF and LCM',
      content: `Number Theory concepts tested in ZIMSEC Grade 7 Papers 1 & 2:
1. Factors: Numbers that divide into a given number exactly without remainder.
   - Factors of 24: 1, 2, 3, 4, 6, 8, 12, 24.
2. Prime Numbers: Numbers with EXACTLY TWO factors (1 and itself).
   - Prime numbers under 30: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29.
   *Note:* 1 is NOT a prime number (has only 1 factor). 2 is the ONLY even prime number.
3. Highest Common Factor (HCF):
   The largest factor shared by two or more numbers.
   - To find HCF of 18 and 24:
     Factors of 18: 1, 2, 3, 6, 9, 18.
     Factors of 24: 1, 2, 3, 4, 6, 8, 12, 24.
     Common factors: 1, 2, 3, 6 -> HCF = 6.
4. Lowest Common Multiple (LCM):
   The smallest non-zero multiple shared by two or more numbers.
   - Multiples of 4: 4, 8, 12, 16, 20, 24...
   - Multiples of 6: 6, 12, 18, 24...
   - Common multiples: 12, 24... -> LCM = 12.
   *Application:* LCM is used to find the Common Denominator when adding or subtracting fractions!`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['factors', 'multiples', 'prime numbers', 'hcf', 'lcm', 'highest common factor', 'lowest common multiple', 'primary math']
    },
    {
      id: 'g7_math_fractions_operations',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Fractions: Types, Conversions, and Four Operations',
      content: `Rules for operating on common fractions in Grade 7 ZIMSEC:
1. Types of Fractions:
   - Proper: Numerator < Denominator (e.g. 3/5, value < 1).
   - Improper: Numerator ≥ Denominator (e.g. 9/4, value ≥ 1).
   - Mixed Number: Whole number + fraction (e.g. 2 1/4).
2. Adding and Subtracting Fractions:
   Find the Lowest Common Multiple (LCM) of denominators first:
   - Example: 2/3 + 1/4 -> LCM of 3 and 4 is 12.
     (2 × 4)/12 + (1 × 3)/12 = 8/12 + 3/12 = 11/12.
3. Multiplying Fractions:
   Multiply numerators together, and denominators together; simplify to lowest terms:
   - Example: 3/5 × 2/7 = (3 × 2) / (5 × 7) = 6/35.
   - Mixed numbers: Convert to improper fractions first! (1 1/2 × 2/3 = 3/2 × 2/3 = 6/6 = 1).
4. Dividing Fractions (The Reciprocal Rule):
   Multiply by the reciprocal (turn the second fraction upside down):
   - Example: 3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8 = 1 7/8.`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['fractions', 'adding fractions', 'subtracting fractions', 'multiplying fractions', 'dividing fractions', 'reciprocal', 'lcm', 'proper improper']
    },
    {
      id: 'g7_math_decimals_percentages',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Decimals, Percentages, and Conversions',
      content: `Conversions and operations across Decimals and Percentages:
1. Place Value of Decimals: Units . Tenths (1/10) Hundredths (1/100) Thousandths (1/1000).
   Example: In 47.386, 3 = 3/10, 8 = 8/100, 6 = 6/1000.
2. Conversion Triad:
   - Fraction to Decimal: Divide numerator by denominator (3/8 = 3 ÷ 8 = 0.375).
   - Decimal to Percentage: Multiply by 100% (0.45 × 100% = 45%).
   - Percentage to Fraction: Put over 100 and simplify (35% = 35/100 = 7/20).
   - Fraction to Percentage: Multiply fraction by 100% (3/4 × 100% = 75%).
3. Percentage of a Quantity:
   - Find 15% of $240: (15 / 100) × 240 = 3600 / 100 = $36.
4. Percentage Change:
   - Percentage Increase / Decrease = (Actual Change / Original Amount) × 100%.`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['decimals', 'percentages', 'fraction to percentage', 'percentage of quantity', 'conversions', 'primary math']
    },
    {
      id: 'g7_math_commercial_arithmetic_money',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Commercial Arithmetic: Profit, Loss, Discount, and Simple Interest',
      content: `Commercial mathematics applied in Zimbabwean commerce and exams:
1. Profit and Loss:
   - Profit = Selling Price (SP) - Cost Price (CP)  [when SP > CP]
   - Loss = Cost Price (CP) - Selling Price (SP)    [when CP > SP]
   - Percentage Profit = (Profit / Cost Price) × 100%
   - Percentage Loss = (Loss / Cost Price) × 100%
   Example: An item bought for $40 is sold for $50.
   Profit = $50 - $40 = $10. Percentage Profit = (10 / 40) × 100% = 25%.
2. Discount and VAT:
   - Discount = Marked Price × Discount Rate.
   - Selling Price = Marked Price - Discount.
3. Simple Interest (SI):
   - Formula: Simple Interest = (Principal × Rate × Time) / 100   [I = (P × R × T) / 100]
   - Total Amount = Principal + Simple Interest
   Example: $500 invested at 6% per annum for 3 years:
   I = (500 × 6 × 3) / 100 = 9000 / 100 = $90. Total Amount = $500 + $90 = $590.`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['commercial arithmetic', 'profit', 'loss', 'discount', 'simple interest', 'cost price', 'selling price', 'principal rate time']
    },
    {
      id: 'g7_math_ratio_rate_speed',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Ratio, Rate, and Speed-Distance-Time',
      content: `Ratios, rates, and kinematic formulas in Grade 7 ZIMSEC:
1. Simplifying Ratios:
   Divide all terms by their HCF. Convert to the same units first:
   - Example: 250g to 2kg -> 250g : 2000g = 1 : 8.
2. Sharing in a Given Ratio:
   Step 1: Add ratio parts to find total shares.
   Step 2: Divide total quantity by total shares to find 1 share.
   Step 3: Multiply 1 share by each person's ratio number.
   Example: Share $360 in the ratio 4 : 5.
   Total parts = 4 + 5 = 9. Value of 1 part = $360 ÷ 9 = $40.
   Shares: 4 × $40 = $160; 5 × $40 = $200 (Check: 160 + 200 = 360).
3. Speed, Distance, and Time Formulas:
   - Speed = Distance / Time (measured in km/h or m/s)
   - Distance = Speed × Time
   - Time = Distance / Speed
   Example: A bus travels 240 km in 4 hours.
   Average Speed = 240 km ÷ 4 h = 60 km/h.`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['ratio', 'rate', 'speed', 'distance', 'time', 'sharing in ratio', 'average speed', 'primary math']
    },
    {
      id: 'g7_math_measures_perimeter_area',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Measures: Perimeter and Area of 2D Shapes',
      content: `Formulas for Perimeter and Area in Grade 7 ZIMSEC:
1. Metric Length Conversions:
   10 mm = 1 cm | 100 cm = 1 m | 1 000 m = 1 km.
2. Perimeter (Total boundary distance):
   - Rectangle: P = 2 × (Length + Width) = 2(l + w)
   - Square: P = 4 × side = 4s
   - Triangle: P = a + b + c (sum of all three sides)
   - Circle (Circumference): C = 2πr = πd (using π ≈ 22/7 or 3.14)
3. Area (Flat surface space covered):
   - Rectangle: Area = Length × Width (cm² or m²)
   - Square: Area = side × side = s²
   - Triangle: Area = 1/2 × Base × Perpendicular Height = 1/2(b × h)
   - Circle: Area = π × radius² = πr² (Example: r = 7m -> 22/7 × 7 × 7 = 154 m²)
4. Farmland Units:
   1 Hectare (ha) = 10 000 m².`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['perimeter', 'area', 'rectangle', 'square', 'triangle', 'circumference', 'circle', 'hectare', 'primary math']
    },
    {
      id: 'g7_math_measures_volume_capacity_mass',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Measures: Mass, Capacity, and Volume',
      content: `Standard units of Mass, Capacity, and Volume:
1. Mass Conversions:
   1 000 mg = 1 g | 1 000 g = 1 kg | 1 000 kg = 1 tonne (t).
   Example: 3.5 tonnes = 3 500 kg.
2. Capacity Conversions:
   1 000 ml = 1 litre (l).
   Example: 2.5 litres = 2 500 ml.
3. Volume of 3D Solids:
   - Cuboid: Volume = Length × Width × Height = l × w × h (cm³ or m³).
   - Cube: Volume = side³ = s × s × s.
   Example: A box measuring 12 cm × 8 cm × 5 cm has Volume = 12 × 8 × 5 = 480 cm³.
4. Bridge between Volume and Capacity:
   1 cm³ = 1 ml  and  1 000 cm³ = 1 litre.
   Example: A water tank of 480 000 cm³ holds 480 litres.`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['mass', 'capacity', 'volume', 'litres', 'millilitres', 'grams', 'kilograms', 'tonnes', 'cuboid volume']
    },
    {
      id: 'g7_math_time_clocks_calendars',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Measures: Time, Clocks, Timetables, and Calendars',
      content: `Time systems, duration calculations, and calendars:
1. 12-Hour vs 24-Hour Time:
   - 12-hour uses am (morning) and pm (afternoon/evening).
   - 24-hour uses 4 digits (00:00 to 23:59). To convert pm to 24-hour, add 12 to hours (3:15 pm -> 15:15; 11:30 pm -> 23:30; 12:00 am midnight -> 00:00).
2. Calculating Journey Duration:
   Subtract departure from arrival time. Borrow 60 minutes when needed:
   - Example: Bus leaves at 08:35 and arrives at 13:10.
     13h 10m - 08h 35m -> borrow 1h (60m): 12h 70m - 08h 35m = 4 hours 35 minutes.
3. Calendar Facts:
   - 60 seconds = 1 minute | 60 minutes = 1 hour | 24 hours = 1 day | 7 days = 1 week.
   - Months: 30 days has September, April, June, and November. All the rest have 31, except February with 28 days (29 in a leap year).
   - Leap years occur every 4 years (divisible by 4). Year = 365 days (366 in leap year).`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['time', '24 hour clock', '12 hour clock', 'duration', 'calendar', 'leap year', 'timetables', 'primary math']
    },
    {
      id: 'g7_math_geometry_angles_polygons',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Geometry: Angles, Triangles, Quadrilaterals, and Polygons',
      content: `Geometric properties of angles and 2D shapes:
1. Angle Types:
   - Acute: < 90°
   - Right Angle: Exactly 90°
   - Obtuse: 90° < angle < 180°
   - Straight Angle: Exactly 180°
   - Reflex Angle: 180° < angle < 360°
   - Revolution / Full Turn: 360°
2. Key Angle Rules:
   - Angles on a straight line add up to 180°.
   - Angles at a point add up to 360°.
   - Vertically opposite angles are equal.
   - Complementary angles sum to 90°. Supplementary angles sum to 180°.
3. Polygons and Angle Sums:
   - Interior angles of any triangle always add up to 180°.
   - Interior angles of any quadrilateral always add up to 360°.
   - Sum of interior angles of any n-sided polygon = (n - 2) × 180°.
     * Pentagon (5 sides): (5 - 2) × 180° = 540°.
     * Hexagon (6 sides): (6 - 2) × 180° = 720°.
     * Octagon (8 sides): (8 - 2) × 180° = 1 080°.`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['angles', 'acute obtuse reflex', 'triangle angle sum', 'quadrilateral', 'polygon angle sum', 'complementary supplementary', 'geometry']
    },
    {
      id: 'g7_math_geometry_3d_solids_euler',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Geometry: 3D Solids, Nets, and Euler\'s Formula',
      content: `Properties of 3D solids and nets in Grade 7 ZIMSEC:
1. Faces, Edges, and Vertices:
   - Cube: 6 square faces, 12 edges, 8 vertices.
   - Cuboid (Rectangular Prism): 6 rectangular faces, 12 edges, 8 vertices.
   - Square-based Pyramid: 5 faces (1 square base, 4 triangular faces), 8 edges, 5 vertices.
   - Triangular Prism: 5 faces (2 triangular, 3 rectangular), 9 edges, 6 vertices.
   - Cylinder: 3 faces (2 flat circular, 1 curved), 2 curved edges, 0 vertices.
   - Cone: 2 faces (1 flat circular, 1 curved), 1 edge, 1 vertex (apex).
   - Sphere: 1 curved face, 0 edges, 0 vertices.
2. Euler's Formula for Polyhedra:
   Faces + Vertices - Edges = 2  (F + V - E = 2).
   Check for Cube: 6 + 8 - 12 = 2.
3. Surface Area:
   - Cube with side s: Surface Area = 6 × s².
   - Cuboid: Surface Area = 2(lw + lh + wh).`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['3d shapes', 'solids', 'cube', 'cuboid', 'pyramid', 'cylinder', 'cone', 'euler formula', 'faces edges vertices', 'surface area']
    },
    {
      id: 'g7_math_statistics_averages',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Statistics: Mean, Median, Mode, Range, and Graphs',
      content: `Measures of Central Tendency and Data Representation:
1. Mean (Average):
   Mean = (Sum of all values) ÷ (Total count of values).
   Example: Marks 12, 15, 9, 18, 11 -> Sum = 65. Count = 5. Mean = 65 ÷ 5 = 13.
2. Median (Middle Value):
   Arrange numbers in ascending order from smallest to largest.
   - Odd count: The single middle number.
     Example: 4, 9, 2, 15, 7 -> Ordered: 2, 4, 7, 9, 15 -> Median = 7.
   - Even count: The average of the two middle numbers.
     Example: 6, 10, 3, 8 -> Ordered: 3, 6, 8, 10 -> Median = (6 + 8) / 2 = 7.
3. Mode:
   The value that occurs most frequently.
   Example: 5, 7, 5, 9, 5, 3, 7 -> Mode = 5 (occurs 3 times).
4. Range (Spread):
   Range = Highest Value - Lowest Value.
   Example: 23, 45, 12, 38, 19 -> Range = 45 - 12 = 33.
5. Pie Chart Sector Angles:
   Sector Angle = (Frequency / Total) × 360°.`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['statistics', 'mean', 'median', 'mode', 'range', 'averages', 'pie chart angle', 'frequency', 'primary math']
    },
    {
      id: 'g7_math_probability',
      level: 'Primary',
      subject: 'Mathematics',
      topic: 'Probability: Chance, Likelihood, and Simple Outcomes',
      content: `Probability measures how likely an event is to occur:
1. Probability Scale:
   - 0 = Impossible
   - 0.5 = Even chance (50% or 1/2, e.g. tossing heads on a fair coin)
   - 1 = Certain
2. Theoretical Probability Formula:
   P(Event) = (Number of favourable outcomes) ÷ (Total number of possible outcomes).
   Examples:
   - Rolling an even number on a 6-sided die: Favourable {2, 4, 6} (3 outcomes).
     P(even) = 3/6 = 1/2 (0.5 or 50%).
   - Picking a blue marble from 5 red, 3 blue, 2 green (total 10):
     P(blue) = 3/10 (0.3 or 30%).
3. Complementary Rule:
   P(Event does NOT happen) = 1 - P(Event happens).
   Example: If P(rain) = 0.35, then P(no rain) = 1 - 0.35 = 0.65.`,
      source: 'ZIMSEC Grade 7 Mathematics Syllabus 7020',
      keywords: ['probability', 'chance', 'likelihood', 'probability scale', 'sample space', 'favourable outcomes', 'primary math']
    },
    {
      id: 'g7_ast_pfumvudza_intwasa_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Pfumvudza / Intwasa Climate-Proofed Agriculture (ZIMSEC 7030)',
      content: `Pfumvudza / Intwasa is Zimbabwe's climate-proofed conservation agriculture concept:
1. Three Core Principles:
   - Minimum / zero soil disturbance (digging basins only, no ploughing).
   - Permanent soil cover (mulching with crop residues or veld grass).
   - Crop rotation (alternating cereals with legumes to fix nitrogen).
2. Standard Plot Dimensions (ZIMSEC Exam Facts):
   - Plot size: 39 m long × 16 m wide = 624 m² (1/16th hectare).
   - Rows: 28 rows with 52 basins each = 1,456 planting basins per plot.
   - Basin size: 15 cm length × 15 cm width × 15 cm depth.
   - Spacing: 60 cm between basins within rows, 75 cm between rows.
3. Planting & Fertilizer Micro-Dosing:
   - Basal: 1 handful manure or 1 matchbox of Compound D per basin.
   - Seed: 3 maize seeds planted per basin, thinned to 2 plants after germination (yields 2,912 plants per plot, yielding ~1 tonne grain).
   - Top dressing: 1 matchbox of Ammonium Nitrate (AN) at knee height (4-6 weeks).`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030',
      keywords: ['pfumvudza', 'intwasa', 'conservation agriculture', 'planting basins', 'mulch', 'mulching', 'micro dosing', 'zero tillage', 'primary agriculture']
    },
    {
      id: 'g7_ast_soil_science_erosion_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Soil Science: Soil Types, Fertility, and Erosion Control',
      content: `Soil components, properties, and erosion management:
1. Soil Types:
   - Sandy: Large particles, rapid drainage, low water holding, leaches easily, easy to dig.
   - Clay: Very fine particles, high water retention, poorly drained, sticky when wet, cracks deeply when dry, rich in nutrients.
   - Loam: Balanced mix of sand, silt, clay, rich in humus; best for most crops.
2. Soil Erosion Types:
   - Splash: Raindrops hit bare ground.
   - Sheet: Uniform removal of topsoil by surface runoff.
   - Rill: Small shallow channels that can be smoothed by ploughing.
   - Gully: Deep wide ravines (dongas) that cannot be crossed by tractors.
3. Soil Conservation Methods:
   - Contour ridges across slopes, vetiver grass hedgerows, terracing on hillsides, mulching, check dams in gullies, afforestation.
4. Fertilizers:
   - Compound D (N:P:K 7:14:7) used as basal dressing at planting for root development.
   - Ammonium Nitrate / AN (34.5% N) used as top dressing at knee-height for leafy growth.
   - Agricultural lime reduces soil acidity (raises soil pH).`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030',
      keywords: ['soil types', 'clay', 'sand', 'loam', 'soil erosion', 'contour ridges', 'vetiver grass', 'gully', 'compound d', 'ammonium nitrate', 'primary agriculture']
    },
    {
      id: 'g7_ast_crop_protection_pests_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Crop Husbandry: Pests, Diseases, and Problem Weeds',
      content: `Pest and disease management in primary agriculture:
1. Major Crop Pests:
   - Fall Armyworm: Attacks maize funnel and cobs; identified by inverted 'Y' on head and 4 dots on 8th segment.
   - Maize Stalk Borer: Bores into stem causing 'dead heart' and falling stems.
   - Cutworms: Cut young seedlings at soil level at night.
   - Aphids: Suck sap, transmit viral diseases (maize streak, groundnut rosette).
   - Red Spider Mites: Fine webs under tomato leaves causing leaf bronzing.
2. Plant Diseases:
   - Blight (early/late): Fungal, dark lesions and white mold on tomatoes/potatoes; controlled by copper oxychloride or Dithane M45.
   - Maize Streak Virus: Thin yellow stripes along veins, spread by leafhoppers.
   - Damping-off: Seedlings collapse at soil level in over-watered nursery beds.
3. Weeds:
   - Blackjack (Tsine): Barbed seeds sticking to clothing and animal fur.
   - Witchweed (Striga): Parasitic weed attaching to maize roots.
   - Wandering Jew: Spreads by root fragments and seeds.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030',
      keywords: ['crop pests', 'fall armyworm', 'stalk borer', 'cutworms', 'aphids', 'blight', 'blackjack', 'striga', 'weeds', 'primary agriculture']
    },
    {
      id: 'g7_ast_livestock_breeds_diseases_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Animal Husbandry: Livestock Breeds and Disease Control',
      content: `Livestock management and disease control in Zimbabwe:
1. Breeds:
   - Beef Cattle: Mashona (indigenous, hardy, tick/drought resistant), Tuli, Brahman.
   - Dairy Cattle: Friesian (highest milk yield), Jersey (rich creamy milk high in butterfat).
   - Poultry: Broilers (meat, 5-6 weeks), Layers (eggs, start laying at 18-20 weeks), Roadrunners (indigenous, hardy).
2. The "Big Four" Tick-Borne Cattle Diseases:
   - Heartwater: Transmitted by Bont tick; fluid around heart, high fever, nervous symptoms.
   - Redwater (Babesiosis): Transmitted by Blue tick; red/coffee-colored urine, anemia, fever.
   - Gall Sickness (Anaplasmosis): Transmitted by Blue tick; anemia, constipation, jaundice.
   - January Disease (Theileriosis): Transmitted by Brown ear tick; swollen lymph nodes, high summer mortality; controlled by 5-5-4 dipping interval.
3. Anthrax:
   - Fatal bacterial disease. Dark tarry un-clotted blood oozes from openings.
   - NEVER open or skin carcass! Bury at least 2 m deep with quicklime or burn completely.
4. Newcastle Disease:
   - Viral poultry disease. Twisted neck (torticollis), greenish diarrhea, high mortality. Prevented by Hitchner B1 and LaSota vaccination.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030',
      keywords: ['livestock', 'cattle breeds', 'mashona', 'friesian', 'heartwater', 'redwater', 'gall sickness', 'january disease', 'anthrax', 'newcastle disease', 'dipping', 'primary agriculture']
    },
    {
      id: 'g7_ast_simple_machines_levers_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Simple Machines: Levers, Pulleys, and Farm Tools',
      content: `Simple machines make work easier by multiplying force or speed:
1. Three Classes of Levers:
   - Class 1 (Fulcrum in Middle - L-F-E): Crowbar, scissors, pliers, see-saw, claw hammer.
   - Class 2 (Load in Middle - F-L-E): Wheelbarrow, nutcracker, bottle opener. Always a force multiplier.
   - Class 3 (Effort in Middle - F-E-L): Spade/shovel (when lifting dirt), broom, fishing rod, tongs, tweezers. Multiplies speed and distance.
2. Other Machines:
   - Inclined Plane (Ramp): Sloping plane to load heavy bags onto scotch carts or lorries.
   - Wheel and Axle: Large wheel turning small axle (windlass over well, screwdriver, steering wheel).
   - Pulley: Fixed pulley changes direction (hoisting flag); movable pulley system halves effort.
3. Hand Tools & Maintenance:
   - Hoe (Badza): Digging, weeding, ridging.
   - Spade (digging edges) vs Shovel (scooping loose dirt/manure).
   - Maintenance: Wash off dirt, dry with cloth, oil metal blades to stop rust, sharpen cutting edges, store on racks in tool shed.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030',
      keywords: ['simple machines', 'levers', 'class 1 lever', 'class 2 lever', 'class 3 lever', 'wheelbarrow', 'crowbar', 'pulley', 'farm tools', 'badza', 'primary science']
    },
    {
      id: 'g7_ast_human_body_systems_diseases_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Human Body Systems and Major Communicable Diseases',
      content: `Human anatomy, physiology, and health in Science:
1. Body Systems:
   - Digestive: Mouth (saliva/ptyalin), stomach (acid & pepsin), small intestine (villi absorb nutrients into blood), large intestine (water absorption), rectum/anus.
   - Circulatory: Heart has 4 chambers (Right Atrium/Ventricle pump deoxygenated blood to lungs; Left Atrium/Ventricle pump oxygenated blood to body). Arteries carry blood away from heart under high pressure; veins carry blood back to heart with valves.
   - Respiratory: Trachea, bronchi, alveoli (gas exchange: oxygen in, CO₂ out).
2. Major Diseases in Zimbabwe:
   - Malaria: Caused by Plasmodium, spread by female Anopheles mosquito. Prevention: treated mosquito nets (ITNs), residual spraying, clearing bushes and puddles.
   - Cholera: Caused by Vibrio cholerae bacteria in contaminated water/food. Painless 'rice-water' stool, severe dehydration. Emergency ORS: 1 litre boiled water + 6 level teaspoons sugar + 1/2 teaspoon salt.
   - Bilharzia (Schistosomiasis): Caused by Schistosoma flatworm, freshwater snail vector. Symptoms: blood in urine (haematuria). Avoid wading in stagnant water; treat with praziquantel.
   - HIV/AIDS: Attacks CD4 white blood cells. Managed with daily Antiretroviral Therapy (ART).`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030',
      keywords: ['human body', 'digestive system', 'heart', 'circulation', 'malaria', 'cholera', 'bilharzia', 'ors', 'hiv aids', 'primary science']
    },
    {
      id: 'g7_ast_weather_instruments_water_cycle_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Weather Instruments, Climate, and the Water Cycle',
      content: `Meteorology and hydrology in Primary Science:
1. Weather Instruments:
   - Rain Gauge: Measures rainfall in millimetres (mm). Installed 30 cm above ground away from trees.
   - Six's Maximum & Minimum Thermometer: Measures highest day and lowest night temperatures in °C. Placed in a wooden Stevenson Screen with louvered sides.
   - Wind Vane: Points to direction wind is blowing FROM.
   - Anemometer: Measures wind speed in km/h or knots using rotating cups.
   - Barometer: Measures atmospheric pressure in mb / hPa. Falling pressure indicates rain/storm.
   - Hygrometer: Measures relative humidity using wet and dry bulbs.
2. Water Cycle:
   - Evaporation (water to vapor by solar heat).
   - Transpiration (water loss from plant stomata).
   - Condensation (vapor cools into cloud droplets).
   - Precipitation (rain, hail falling to earth).
   - Percolation / Infiltration (water soaking into groundwater tables).`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030',
      keywords: ['weather instruments', 'rain gauge', 'thermometer', 'anemometer', 'wind vane', 'barometer', 'water cycle', 'evaporation', 'condensation', 'primary science']
    },
    {
      id: 'g7_ast_ict_hardware_software_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'ICT: Computer Hardware, Software, and Cyber Hygiene',
      content: `Information and Communication Technology in Primary Education:
1. Hardware Classification:
   - Input: Keyboard, mouse, microphone, scanner, webcam.
   - Output: Monitor, printer (laser/inkjet), speakers, projector.
   - Processing: CPU (Central Processing Unit) - contains ALU (Arithmetic Logic Unit) and Control Unit (CU).
   - Memory: RAM (temporary, volatile working memory) vs ROM (permanent boot instructions/firmware).
   - Storage: Hard drives (HDD/SSD), USB flash drives, memory cards.
2. Software:
   - System Software: Operating Systems (Windows, Android, Linux, iOS).
   - Application Software: Word processors (typing documents), Spreadsheets (calculating and graphs), Presentation (slide decks).
3. Cyber Safety:
   - Keep passwords private; do not share personal details with strangers; avoid clicking unknown links; report online bullying.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030',
      keywords: ['ict', 'hardware', 'software', 'input devices', 'output devices', 'cpu', 'ram', 'rom', 'operating system', 'cyber safety', 'primary science']
    },
    {
      id: 'g7_ast_weathering_soil_profile_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Weathering, Soil Profile, Water Scarcity, and Land Use (Environment)',
      content: `Environment in Grade 7 Science and Technology:
1. What is Weathering?
   - Weathering is the breaking down or crumbling of rocks into smaller particles and soil *in situ* (in their original position) without transport.
2. The Three Types of Weathering:
   - Physical / Mechanical Weathering: Rocks are broken down without changing their chemical composition.
     * Temperature fluctuations: Daytime heating causes rock expansion; nighttime cooling causes contraction, peeling outer layers (Exfoliation / onion-skin weathering, visible on granite domes in Domboshava and Matobo Hills).
     * Frost shattering (Freeze-thaw): Water enters rock cracks, freezes and expands by ~9%, wedging rocks apart.
   - Chemical Weathering: Chemical reactions alter the minerals within rocks.
     * Carbonation: Rainwater dissolves atmospheric CO₂ forming weak carbonic acid which dissolves limestone and calcium carbonate (forming underground caves like Chinhoyi Caves).
     * Oxidation: Oxygen reacts with iron minerals in rocks forming red/brown iron oxide (rust), weakening the rock.
     * Hydration: Minerals absorb water and swell, causing stress fractures.
   - Biological Weathering: Action of living organisms breaking down rocks.
     * Tree roots grow into small rock crevices, expanding as they thicken and wedging rock blocks apart.
     * Burrowing animals (rodents, ants, earthworms) disturb rock fragments and expose them to air and water.
     * Lichens and mosses produce organic acids that slowly dissolve rock minerals.
3. Soil Profile (Soil Horizons):
   - Horizon O: Organic layer containing decomposing leaves and litter.
   - Horizon A (Topsoil): Dark-colored, rich in organic humus and microorganisms; where crop roots grow and seeds germinate.
   - Horizon B (Subsoil): Lighter colored, rich in clay and leached minerals; poorly aerated.
   - Horizon C: Weathered rock fragments (partially broken parent material).
   - Horizon R (Bedrock): Solid, unweathered parent rock.
4. Water Scarcity and Land Use:
   - Causes of water scarcity: Drought, deforestation, siltation of dams, wasteful usage.
   - Conservation: Rainwater harvesting, mulching, drip irrigation, wetland protection.
   - Land Use: Zoning for agriculture, settlement, forestry, mining, and wildlife conservation.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030 • Environment',
      keywords: ['weathering', 'types of weathering', 'physical weathering', 'chemical weathering', 'biological weathering', 'soil profile', 'topsoil', 'subsoil', 'horizons', 'water scarcity', 'land use', 'environment', 'primary science']
    },
    {
      id: 'g7_ast_energy_sound_conversions_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Energy, Sound Energy, Energy Conversions, and Fuels (Energy & Fuels)',
      content: `Energy and Fuels in Grade 7 Science and Technology:
1. What is Energy?
   - Energy is the ability or capacity to do work. It is measured in Joules (J).
2. Sound Energy:
   - Sound is produced by mechanical vibrations of objects.
   - It travels in sound waves through solids, liquids, and gases (fastest in solids, slowest in gases).
   - Sound CANNOT travel through a vacuum because it requires a physical medium with particles to transmit vibrations.
   - Pitch: The highness or lowness of a sound, determined by frequency (vibrations per second).
   - Volume / Loudness: Determined by the amplitude of the sound waves.
   - Echo: A reflected sound wave bouncing off a hard surface (e.g. cliff or cave wall).
3. Energy Conversions & Law of Conservation of Energy:
   - Law of Conservation of Energy: Energy cannot be created or destroyed; it only changes from one form to another.
   - Major Energy Conversions:
     * Solar Panel: Light (solar) energy -> Electrical energy.
     * Electric Kettle / Heater: Electrical energy -> Heat (thermal) energy.
     * Battery Torch: Chemical energy -> Electrical energy -> Light and Heat.
     * Car Engine: Chemical energy (petrol/diesel) -> Kinetic (movement) energy + Heat.
     * Photosynthesis in Plants: Light energy -> Chemical potential energy stored in glucose.
     * Hydroelectric Power (Kariba Dam): Potential energy of dam water -> Kinetic energy of spinning turbine -> Electrical energy in generator.
4. Impacts of Fuels on the Environment:
   - Burning fossil fuels (coal, petrol, diesel) and excessive firewood releases carbon dioxide (CO₂), sulfur dioxide, and smoke.
   - Causes greenhouse effect, global warming, acid rain, respiratory diseases, and deforestation.
   - Clean Renewable Alternatives: Solar power, wind power, hydroelectricity, and biogas from cattle dung.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030 • Energy and Fuels',
      keywords: ['energy', 'sound energy', 'energy conversion', 'law of conservation of energy', 'fuels', 'sound waves', 'pitch', 'echo', 'fossil fuels', 'solar energy', 'renewable energy', 'primary science']
    },
    {
      id: 'g7_ast_disasters_risk_management_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Disaster Risk Management and Safety (Disasters)',
      content: `Disaster Risk Management in Grade 7 Science and Technology:
1. What is a Disaster?
   - A disaster is a sudden catastrophic event that causes widespread destruction of property, loss of human lives, and damage to the environment that overwhelms local response capacity.
2. Types of Disasters:
   - Natural Disasters:
     * Cyclones / Tropical Storms: Intense low-pressure systems bringing violent winds and torrential rains (e.g. Cyclone Idai in March 2019 which devastated Chimanimani and Chipinge).
     * Floods: Overflowing of rivers covering normally dry land, caused by prolonged heavy rainfall.
     * Droughts: Extended periods of severe rainfall deficit leading to crop failure, water shortages, and livestock deaths.
     * Earthquakes / Earth Tremors: Shaking of the earth's crust along geological fault lines.
   - Human-Made (Anthropogenic) Disasters:
     * Veld Fires: Uncontrolled bushfires caused by careless cigarette disposal, land clearing, or poachers, destroying crops, grazing veld, and wildlife.
     * Mine Shaft Collapses: Often occurring in unregulated artisanal mining pits.
     * Industrial Pollution & Toxic Chemical Spills.
3. Disaster Preparedness and Safety Measures:
   - Floods: Never attempt to cross flooded rivers or bridges (either on foot or in vehicles); move immediately to higher ground; boil drinking water to prevent cholera.
   - Lightning Safety: Stay inside enclosed buildings; avoid standing under tall isolated trees; stay away from open bodies of water and metal fences; do not use corded electronics.
   - Veld Fire Prevention: Construct standard 9-metre wide fireguards around homesteads and crop fields; do not start open fires in windy conditions.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030 • Disasters',
      keywords: ['disaster', 'disasters', 'natural disasters', 'cyclone idai', 'floods', 'drought', 'veld fires', 'lightning safety', 'disaster risk management', 'primary science']
    },
    {
      id: 'g7_ast_emerging_tech_ai_coding_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Educational Technology, Artificial Intelligence, Coding, and Robotics',
      content: `Educational Technology and Innovation in Grade 7 Science and Technology:
1. What is Artificial Intelligence (AI)?
   - Artificial Intelligence (AI) refers to computer software and systems engineered to simulate human intelligence and reasoning.
   - AI capabilities include learning from data, speech recognition, image detection, automated problem solving, and decision-making.
   - Examples of AI:
     * Educational assistants (e.g. ZEXA AI providing instant offline tutoring and exam answers).
     * Voice assistants and speech-to-text typing on smartphones.
     * Smart agriculture: AI drones scanning crop fields for pest infestations and nutrient deficiencies.
     * Automated disease diagnosis in healthcare.
2. Coding and Robotics:
   - What is Coding: Writing step-by-step instructions (programs) in a computer language for a machine to follow.
   - Key Coding Concepts:
     * Algorithm: A step-by-step procedure to solve a specific problem.
     * Sequence: Executing instructions in exact sequential order.
     * Loop (Repetition): Repeating a set of instructions until a condition is met.
     * Conditional (Decision): "If-Then-Else" statements directing flow based on conditions.
     * Debugging: Finding and correcting errors or bugs in computer code.
   - Robotics:
     * A robot is a programmable machine equipped with sensors (to detect light, heat, or obstacles), a controller (computer brain), and actuators (motors to move).
     * Used in automated manufacturing, precision irrigation, and hazardous tasks.
3. Technology Design, Ethics, and Safety:
   - The Design Process: 1. Identify Problem -> 2. Brainstorm Solutions -> 3. Create Design Plan -> 4. Build Prototype -> 5. Test, Evaluate, and Improve.
   - Cyber Safety & Ethics: Protect private personal data; never share passwords; respect copyright (no software piracy); dispose of e-waste safely to prevent environmental lead and mercury contamination.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030 • Educational Technology',
      keywords: ['artificial intelligence', 'ai', 'coding', 'robotics', 'algorithm', 'debugging', 'design process', 'emerging technology', 'cyber safety', 'primary science']
    },
    {
      id: 'g7_ast_food_nutrition_storage_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Food Choices, Nutrition, Food Storage, and Food Preparation',
      content: `Food and Nutrition in Grade 7 Science and Technology:
1. What is a Balanced Diet?
   - A balanced diet contains all seven essential food nutrients in the correct proportions required for healthy growth, energy, and body maintenance.
2. The Seven Essential Nutrients:
   - Carbohydrates: Provide energy for daily activities (sadza, bread, rice, potatoes, sorghum).
   - Proteins: Body-building, growth, and cellular repair (beans, meat, eggs, milk, soya, fish).
   - Fats and Oils: Concentrated energy store and thermal insulation (cooking oil, butter, groundnuts).
   - Vitamins: Protect the body from diseases and boost immunity (Vitamin A for eyesight; Vitamin C for healthy gums/immunity; Vitamin D for strong bones).
   - Minerals: Essential body functions (Calcium for strong bones and teeth; Iron for hemoglobin in red blood cells).
   - Dietary Fiber (Roughage): Aids digestion and prevents constipation (vegetables, fruits, whole grains).
   - Water: Transports nutrients, dissolves substances, and regulates body temperature.
3. Deficiency Diseases:
   - Kwashiorkor: Lack of dietary protein. Symptoms: swollen belly (edema), brown thin hair, flaky skin.
   - Marasmus: Severe deficiency of all calories/energy. Symptoms: extreme wasting, wrinkled face, loose skin over bones.
   - Scurvy: Deficiency of Vitamin C. Symptoms: bleeding gums, loose teeth, poor wound healing.
   - Rickets: Deficiency of Vitamin D and Calcium. Symptoms: soft bones, bowed legs.
   - Anaemia: Deficiency of Iron. Symptoms: extreme tiredness, paleness of inner eyelids and gums.
4. Food Storage, Preservation, and Hygiene:
   - Food Preservation Methods:
     * Sun drying: Removes moisture to prevent bacterial growth (drying vegetables to make *mufushwa*, drying kapenta fish).
     * Salting and Smoking: Rubbing coarse salt and smoking strips of meat to make *biltong / chimukuyu* (osmosis dehydrates bacterial cells).
     * Cold storage (Refrigeration/Freezing): Low temperatures slow down bacterial reproduction.
     * Canning: Sealing food in airtight sterile cans.
   - Food Preparation & Hygiene: Cook vegetables in covered pots with minimal water to conserve vitamins; wash hands before food handling; keep food covered from houseflies.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030 • Food & Nutrition',
      keywords: ['food and nutrition', 'balanced diet', 'nutrients', 'carbohydrates', 'proteins', 'vitamins', 'minerals', 'kwashiorkor', 'marasmus', 'scurvy', 'rickets', 'food preservation', 'biltong', 'primary science']
    },
    {
      id: 'g7_ast_health_hygiene_chronic_epidemics_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Health, Hygiene, Chronic Diseases, and Epidemic Diseases',
      content: `Health and Hygiene in Grade 7 Science and Technology:
1. Chronic (Non-Communicable) Diseases:
   - What are Chronic Diseases: Long-term health conditions that are not passed from person to person (non-infectious).
   - Major Chronic Diseases:
     * Diabetes Mellitus: High blood sugar level caused by failure of the pancreas to produce enough insulin. Managed by a balanced low-sugar diet, regular exercise, and insulin medication.
     * Hypertension (High Blood Pressure): Chronic force of blood against artery walls is too high. Causes: excessive salt intake, lack of exercise, obesity, smoking, and stress. Managed by lowering salt intake, exercise, and medication.
     * Asthma: Chronic inflammatory disorder of the airways causing difficulty breathing, wheezing, and chest tightness. Managed by avoiding dust/smoke triggers and using inhalers.
2. Epidemic and Infectious Diseases:
   - Cholera: Acute diarrheal infection caused by ingestion of water/food contaminated with *Vibrio cholerae* bacteria. Causes severe painless 'rice-water' diarrhea and dehydration. Treated with clean Oral Rehydration Solution (ORS: 1L boiled water + 6 teaspoons sugar + 1/2 teaspoon salt).
   - Malaria: Caused by *Plasmodium* parasite transmitted through the bite of infected female *Anopheles* mosquitoes. Symptoms: shivering chills, fever, sweating. Prevented by sleeping under insecticide-treated mosquito nets (ITNs) and clearing stagnant water.
   - Bilharzia (Schistosomiasis): Caused by parasitic flatworm *Schistosoma* using freshwater aquatic snails as intermediate hosts. Symptom: blood in urine (*haematuria*). Prevented by avoiding wading or swimming in stagnant rivers/dams.
3. Environmental Health and Emotional Intelligence:
   - Safe waste disposal: Use ventilated improved pit (VIP) latrines and refuse pits to keep water sources unpolluted.
   - Emotional Intelligence: Self-awareness of feelings, emotional self-regulation, empathy towards others, and resolving interpersonal conflicts peacefully.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030 • Health & Hygiene',
      keywords: ['health and hygiene', 'chronic diseases', 'diabetes', 'hypertension', 'asthma', 'epidemic diseases', 'cholera', 'malaria', 'bilharzia', 'ors', 'environmental health', 'emotional intelligence', 'primary science']
    },
    {
      id: 'g7_ast_crops_osmosis_transpiration_seed',
      level: 'Primary',
      subject: 'Agric, Science & Tech',
      topic: 'Photosynthesis, Osmosis, Transpiration, and Plant Reproduction',
      content: `Crops and Plants in Grade 7 Science and Technology:
1. Photosynthesis:
   - Process by which green plants manufacture glucose from carbon dioxide and water using light energy absorbed by chlorophyll:
     Carbon dioxide + Water --(Sunlight & Chlorophyll)--> Glucose + Oxygen
2. Osmosis and Transpiration:
   - What is Osmosis: Net movement of water molecules from a region of higher water potential (dilute solution) to a region of lower water potential (concentrated solution) across a partially permeable membrane.
   - Process of Osmosis:
     1. Separation: Solutions of different concentrations separated by cell membrane.
     2. Random Motion: Water molecules constantly move across membrane pores.
     3. Net Flow: Water moves toward the concentrated side down a water potential gradient.
     4. Turgidity: In plant cells, incoming water creates turgor pressure against cell walls, keeping soft stems and leaves upright and firm.
   - Transpiration: Evaporation and loss of water vapor from aerial parts of plants, mainly through leaf stomata.
   - Transpiration Pull: The upward suction force that draws water and dissolved mineral salts from soil roots through the xylem vessels to leaves.
3. Plant Reproduction:
   - Flower Structure: Stamen (Male - anther with pollen, filament) and Carpel/Pistil (Female - stigma, style, ovary with ovules).
   - Pollination: Transfer of pollen from anther to stigma (self-pollination vs cross-pollination by wind or insects).
   - Fertilization: Male gamete fuses with ovule to form seeds; ovary becomes fruit.
   - Seed Germination Requirements (WOW): Water, Oxygen, Warmth.`,
      source: 'ZIMSEC Grade 7 Agriculture, Science & Tech Syllabus 7030 • Crops & Plants',
      keywords: ['photosynthesis', 'osmosis', 'transpiration', 'process of osmosis', 'stomata', 'plant reproduction', 'pollination', 'germination', 'xylem', 'crops and plants', 'primary science']
    },
    {
      id: 'g7_heritage_national_symbols',
      level: 'Primary',
      subject: 'Social Science',
      topic: 'National Symbols of Zimbabwe and Cultural Heritage',
      content: `National symbols represent sovereignty, unity, and heritage in Social Science:
1. The Zimbabwe National Flag:
   - Green: Vegetation, agriculture, and rich natural resources.
   - Yellow/Gold: Mineral wealth (gold, chrome, platinum).
   - Red: Blood shed by gallant heroes during the Liberation Struggle (Chimurenga).
   - Black: The indigenous African black majority.
   - White Triangle: Peace, freedom, and national tranquility.
   - Red Star: High aspirations, national progress, and peace.
   - Zimbabwe Bird (Hungwe): National emblem representing history, identity, and origin at Great Zimbabwe.
2. The National Anthem ("Simudzai Mureza Wedu weZimbabwe" / "Kalibusiswe Ilizwe leZimbabwe"):
   Sung with reverence to honor the nation, heroes, and land.
3. National Monuments & Heritage Sites:
   - Great Zimbabwe Monuments (Masvingo)
   - National Heroes Acre (Harare)
   - Victoria Falls (Mosi-oa-Tunya)
   - Matobo Hills & Njelele shrine.`,
      source: 'ZIMSEC Grade 7 Social Science Syllabus 7050',
      keywords: ['national flag', 'zimbabwe bird', 'hungwe', 'national anthem', 'heroes acre', 'great zimbabwe', 'social science']
    },
    {
      id: 'g7_history_today_zig_republic',
      level: 'Primary',
      subject: 'Social Science',
      topic: 'Zimbabwe History to Today: Liberation, Unity Accord, Land Reform, and ZiG Currency',
      content: `Key historical milestones of Zimbabwe tested in Grade 7 Social Science:
1. The Liberation Struggle (First & Second Chimurenga):
   - First Chimurenga (1896-1897): Led by brave spirit mediums Mbuya Nehanda ("Mapfupa angu achamuka") and Sekuru Kaguvi against BSAC colonial rule.
   - Second Chimurenga (1966-1979): Began with the Battle of Chinhoyi on 28 April 1966. Heroic freedom fighters (ZANLA and ZIPRA) liberated the country.
   - Independence Day: Celebrated on 18 April 1980 at Rufaro Stadium.
2. Building the Nation:
   - Unity Accord: Signed on 22 December 1987 between Cde Robert Mugabe and Dr. Joshua Nkomo, celebrated every year as National Unity Day.
   - Third Chimurenga / Land Reform (2000): Returned land to the indigenous people through A1 (smallholder) and A2 (commercial) farming schemes.
3. Modern Zimbabwe & Second Republic:
   - Second Republic Vision 2030: Promoting infrastructure (roads, modern Beitbridge border post, dams like Lake Gwayi-Shangani), food security through Pfumvudza/Intwasa, and Heritage-Based Education 5.0.
   - Zimbabwe Gold (ZiG) Currency: Introduced in April 2024 by the Reserve Bank of Zimbabwe, fully backed by gold and foreign currency reserves to ensure economic stability.
   - 16 Official Languages: Recognized in the 2013 Constitution ensuring cultural equality for all.`,
      source: 'ZIMSEC Grade 7 Social Science Syllabus 7050',
      keywords: ['history of zimbabwe', 'chimurenga', 'nehanda', 'chinhoyi', 'unity accord', 'land reform', 'second republic', 'zig currency', 'social science']
    },
    {
      id: 'g7_history_bio_mugabe',
      level: 'Primary',
      subject: 'Social Science',
      topic: 'Cde Robert Gabriel Mugabe: Biography and Role in Zimbabwe History',
      content: `In Grade 7 Social Science, Cde Robert Gabriel Mugabe (1924–2019) is a major historical figure:
1. Who was Robert Mugabe?
   - The first Prime Minister of independent Zimbabwe (1980–1987) and first Executive President (1987–2017).
   - Born at Kutama Mission in Zvimba, Mashonaland West.
2. Liberation War Leader:
   - Co-founded ZANU in 1963.
   - Led the liberation movement and freedom fighters (ZANLA) from Mozambique during the Second Chimurenga.
   - Co-led the Patriotic Front delegation to the Lancaster House Conference in 1979, which brought national independence on 18 April 1980.
3. Major Achievements for Zimbabwe:
   - Universal Free Education: Built thousands of primary and secondary schools across rural Zimbabwe, creating the highest literacy rate in Africa (>90%).
   - Signed the historic Unity Accord on 22 December 1987 with Dr. Joshua Nkomo, uniting ZANU and PF-ZAPU into ZANU-PF and bringing national peace.
   - Land Reform (2000): Returned agricultural land to indigenous Zimbabwean families.
   - Declared a National Hero.`,
      source: 'ZIMSEC Grade 7 Social Science Syllabus 7050',
      keywords: ['mugabe', 'robert mugabe', 'cde mugabe', 'who is mugabe', 'who was mugabe', 'prime minister', 'president', 'social science']
    },
    {
      id: 'g7_social_unhu_family',
      level: 'Primary',
      subject: 'Social Science',
      topic: 'Unhu/Ubuntu Values, Family Roles, and Community Governance',
      content: `In Grade 7 Social Science, Unhu/Ubuntu is the moral fabric of Zimbabwean society:
1. Core Values of Unhu/Ubuntu:
   - Tsika neKuremekedza (Respect for elders, leaders, and peers).
   - Kutendeka (Honesty, trustworthiness, and upright behavior).
   - Kubatsirana (Solidarity, mutual assistance, and community compassion).
   - Kugara zvakanaka nevamwe (Living in peace and avoiding conflict).
2. Family & Community Structures:
   - Nuclear family (Father, mother, children) and Extended family (grandparents, uncles, aunts, cousins).
   - Traditional leadership: Chiefs (Madzishe/Izinduna), Headmen (Masadunhu), and Village Heads (Mabhuku/Abalisa).
   - Resolving disputes amicably at the traditional village court (Dare).`,
      source: 'ZIMSEC Grade 7 Social Science Syllabus 7050',
      keywords: ['unhu', 'ubuntu', 'values', 'family', 'traditional leaders', 'dare', 'chief', 'social science']
    },
    {
      id: 'g7_shona_tsumo',
      level: 'Primary',
      subject: 'Shona',
      topic: 'Tsumo dzeChishona dzePrimary neZvadzinoreva',
      content: `Tsumo dzinodzidzisa vana tsika dzakanaka, unhu, nekushandira pamwe muupenyu:
1. "Chara chimwe hachitswanyi inda."
   - Zvazvinoreva: Munhu mumwe chete haakwanisi kuita basa guru ari ega; panodiwa kubatana kwekushanda nevamwe.
2. "Mwana asingachemi anofira mumbereko."
   - Zvazvinoreva: Munhu anofanira kutaura zviri kumunetsa kuti awane rubatsiro.
3. "Kandiro kanoenda kunobva kamwe."
   - Zvazvinoreva: Kudyidzana nekupa vamwe zvakanaka; ukapawo vamwe vachakupawo.
4. "Aive madziva ava mazambuko."
   - Zvazvinoreva: Zvinhu zvinochinja; munhu aiva nesimba kana upfumi anogona kusara asina.
5. "Nzombe huru inotangira pakutekaira."
   - Zvazvinoreva: Basa guru kana munhu mukuru anobva pakutanga ari mudiki achikura.`,
      source: 'ZIMSEC Grade 7 Shona Syllabus 7040',
      keywords: ['tsumo', 'chishona', 'shona', 'chara chimwe', 'madimikira', 'primary shona', 'unhu']
    },
    {
      id: 'g7_ndebele_izaga',
      level: 'Primary',
      subject: 'Shona',
      topic: 'Izaga ZesiNdebele leNshoko Zazo (Indigenous Language / Ndebele Proverbs)',
      content: `Izaga zifundisa abantwana inhlonipho, ubuntu, lokuziphatha ngendlela enhle:
1. "Inyoni itshayelwa ezalela."
   - Injongo: Umuntu uncediswa lapho abantu ababona khona ukuthi uyazama ukusebenza.
2. "Isisu somhambi sasinganani, singangenso yenyoni."
   - Injongo: Isihambi kasisutsi ngokudla okunengi; sidinga ukwamukelwa ngothando.
3. "Uhlanga lwendoda kalubole."
   - Injongo: Indodana iyalandela amagugu abokhokho bayo.
4. "Izandla ziyagezana."
   - Injongo: Ukuncedisana lokusebenzisana emphakathini kuletha impumelelo.`,
      source: 'ZIMSEC Grade 7 IsiNdebele Syllabus 7041',
      keywords: ['ndebele', 'isindebele', 'izaga', 'izitsho', 'ubuntu', 'primary ndebele', 'shona']
    },
    {
      id: 'g7_pe_health_games',
      level: 'Primary',
      subject: 'Physical Edu & Arts',
      topic: 'Health, Safety, Fitness, and Traditional Games in Zimbabwe',
      content: `In Physical Education and Arts (PEA):
1. Physical Fitness & Health:
   - Exercise strengthens the heart, lungs, and muscles, and prevents obesity.
   - Importance of warm-up before sports (prevents muscle cramps and sprains) and cool-down after exercises.
2. Traditional Zimbabwean Games:
   - Pada: Hopscotch game testing agility, balance, and coordination.
   - Nhodo: Stone-picking game developing hand-eye coordination, reaction speed, and counting.
   - Tsoro Yemutwve: Strategic African board game developing mental math and critical planning.
3. Traditional Dances and Performing Arts:
   - Mbende / Jerusarema (Mashonaland East - fertility and celebratory dance).
   - Muchongoyo (Manicaland/Chipinga - Ndau war and victory dance).
   - Isitshikitsha (Matabeleland - social and royal entertainment dance).
4. Visual Arts & Crafts:
   - Shona soapstone sculpture (Chitungwiza, Tengenenge).
   - Traditional pottery, wood carving, and basketry (Tonga / Binga baskets).`,
      source: 'ZIMSEC Grade 7 Physical Edu & Arts Syllabus 7130',
      keywords: ['physical education', 'pea', 'pada', 'nhodo', 'tsoro', 'muchongoyo', 'mbende', 'jerusarema', 'arts', 'primary']
    },
    {
      id: 'g7_respiration_and_breathing',
      level: 'Primary',
      subject: 'Agriculture, Science and Technology',
      topic: 'Respiration and the Human Respiratory System',
      content: `ZIMSEC Grade 7 Science and Technology Syllabus 7030 • Topic 1: Human Body and Health:
1. What is Respiration?
   - Respiration is the chemical process taking place in all living cells where digested food (glucose) is broken down using oxygen to release energy for life processes, warmth, and movement.
   - Word Equation for Respiration:
     Glucose + Oxygen -> Carbon Dioxide + Water + Energy
2. Difference Between Respiration and Breathing:
   - Breathing (Ventilation): A physical / mechanical action where air is inhaled and exhaled using the lungs, ribs, and diaphragm. Does not produce energy.
   - Respiration: A chemical reaction occurring inside cells that releases energy (ATP) from food.
3. Organs of the Respiratory System:
   - Nose / Nasal Cavity: Warms, moistens, and filters inhaled air with cilia and mucus.
   - Trachea (Windpipe): Tube kept open by rings of cartilage.
   - Bronchi & Bronchioles: Tubes carrying air deeper into the lungs.
   - Alveoli (Air Sacs): Tiny thin-walled air sacs surrounded by blood capillaries where oxygen diffuses into the blood and carbon dioxide diffuses out.
4. Mechanism of Inhalation and Exhalation:
   - Inhalation: Diaphragm flattens downward, ribs move up and out, chest volume increases, air rushes in.
   - Exhalation: Diaphragm curves upward, ribs move down and in, chest volume decreases, air is squeezed out.`,
      source: 'ZIMSEC Grade 7 Science and Technology Syllabus 7030',
      keywords: ['respiration', 'what is respiration', 'process of respiration', 'breathing', 'respiratory system', 'lungs', 'alveoli', 'trachea', 'inhalation', 'exhalation', 'equation for respiration', 'difference between respiration and breathing']
    }
  ];

  // Secondary Education Seed Chunks (O-Level & A-Level)
  private static readonly SECONDARY_SEED_CHUNKS: KnowledgeChunk[] = [
    {
      id: 'geo_agro_regions',
      level: 'O-Level',
      subject: 'Geography',
      topic: 'Natural Farming Regions of Zimbabwe (Regions I - V)',
      content: `Zimbabwe is divided into five Natural Farming (Agro-Ecological) Regions based on rainfall, temperature, and agricultural potential:
- Region I (Specialized & Diversified): High rainfall (>1000mm/yr), cool temperatures. Eastern Highlands (Nyanga, Chimanimani). Crops: Tea, coffee, macadamia, timber, apples.
- Region II (Intensive Farming): High reliable rainfall (750-1000mm/yr). Highveld (Harare, Mazowe). Main crops: Maize, tobacco, soya beans, wheat, dairy farming.
- Region III (Semi-Intensive Farming): Moderate rainfall (500-750mm/yr), mid-season dry spells. Midlands (Gweru, Kwekwe). Drought-tolerant crops: Sorghum, sunflower, beef cattle.
- Region IV (Semi-Extensive Farming): Low rainfall (450-650mm/yr), frequent droughts, high temperatures. Matabeleland, Gokwe. Drought-resistant crops (millet, sorghum) and livestock production.
- Region V (Extensive Farming): Very low erratic rainfall (<450mm/yr), very hot. Lowveld (Chiredzi, Beitbridge, Zambezi Valley). Cattle ranching, wildlife/safaris, and extensive sugarcane/citrus under irrigation (Triangle, Hippo Valley).`,
      source: 'ZIMSEC Geography Syllabus 4022',
      keywords: ['chiredzi', 'natural region', 'agro-ecological', 'region 5', 'region 1', 'region 2', 'region 3', 'region 4', 'rainfall', 'farming', 'zimbabwe']
    },
    {
      id: 'bio_photosynthesis_olevel',
      level: 'O-Level',
      subject: 'Biology',
      topic: 'Photosynthesis in Plants (Cellular Biochemistry)',
      content: `Photosynthesis is the synthesis of glucose in chloroplasts:
Word Equation: Carbon dioxide + Water --(sunlight & chlorophyll)--> Glucose + Oxygen
Chemical Equation: 6CO2 + 6H2O -> C6H12O6 + 6O2

Biochemical Stages:
1. Light-dependent Stage: Occurs in the thylakoid membranes (grana). Sunlight energy is trapped by chlorophyll pigments, leading to photolysis of water (2H2O -> 4H+ + 4e- + O2). High-energy ATP and NADPH are synthesized.
2. Light-independent Stage (Calvin Cycle): Occurs in the stroma. Carbon dioxide fixation is catalyzed by the RuBisCO enzyme. ATP and NADPH reduce 3-phosphoglycerate into triose phosphate and glucose.

Limiting Factors: Light intensity, atmospheric carbon dioxide concentration (~0.04%), and temperature (enzyme denaturing above 45°C).`,
      source: 'ZIMSEC Biology Syllabus 4025',
      keywords: ['photosynthesis', 'chlorophyll', 'calvin cycle', 'photolysis', 'rubisco', 'glucose', 'chloroplast', 'olevel biology']
    },
    {
      id: 'hist_great_zimbabwe',
      level: 'O-Level',
      subject: 'History',
      topic: 'Great Zimbabwe State: Rise, Economy, and Decline',
      content: `Great Zimbabwe was a medieval African empire located near Masvingo, flourishing between 1200 and 1450 AD.
1. Dry-stone Architecture: Built without mortar using granite blocks shaped by thermal fracturing (Great Enclosure, Conical Tower, Hill Complex).
2. Economy: Pastoralism (large cattle herds), agriculture (sorghum, millet), long-distance trade via Sofala port (exchanged gold, ivory, iron for Chinese porcelain, glass beads, cloth).
3. Religion: Mwari cult centered on spirit mediums (Mhondoro) and soapstone Zimbabwe Birds (Hungwe).
4. Reasons for Decline (mid-15th century): Depletion of firewood and grazing land, salt shortages, population pressure, civil disputes, and trade route shift northward to Mutapa.`,
      source: 'ZIMSEC History Syllabus 2167',
      keywords: ['great zimbabwe', 'mutapa', 'dry-stone', 'stone walling', 'hungwe', 'masvingo', 'decline', 'trade', 'history']
    },
    {
      id: 'hist_zulu_shaka_mfecane',
      level: 'O-Level',
      subject: 'History',
      topic: 'The Zulu Kingdom under Shaka, Mfecane Wars, and King Mzilikazi Migration',
      content: `The Zulu Kingdom, Mfecane/Difaqane, and the Foundation of the Ndebele State (ZIMSEC History 2167/9155):
1. Rise of Shaka Zulu (1816–1828):
   - Transformed the small Zulu chiefdom into a mighty centralized empire in Nguniland.
   - Military Innovations: Short stabbing spear (iklwa), cow-horn encirclement formation (izimpondo), discarding sandals for speed, and permanent military regimental camps (amabutho).
2. The Mfecane / Difaqane (The Crushing / Scattering):
   - Widespread period of warfare, migration, and state reconstitution across Southern Africa in the 1820s.
   - Causes: Population pressure, competition for grazing and water, severe drought (Madlathule famine), and race to control Portuguese ivory trade at Delagoa Bay.
3. King Mzilikazi Khumalo and Ndebele Migration:
   - Mzilikazi, an outstanding general of Shaka, defied the Zulu King in 1822 over captured cattle.
   - Migrated northwards across the Highveld with his followers, assimilating Sotho and Tswana communities.
   - Established temporary bases at Ekupumuleni and Mosega before Boer conflicts pushed them across the Limpopo River (1838–1840).
   - Founded the Ndebele Kingdom in Matabeleland with headquarters at Gibixhegu (near Bulawayo).
4. Social Structure of the Ndebele State:
   - Zansi: Aristocratic class of original Nguni descent.
   - Enhla: Sotho and Tswana incorporated during migration.
   - Hole: Indigenous Kalanga and Shona communities assimilated in Zimbabwe.`,
      source: 'ZIMSEC History & Heritage Studies Syllabus 2167 / 9155',
      keywords: ['zulu', 'shaka', 'shaka zulu', 'mfecane', 'difaqane', 'mzilikazi', 'ndebele', 'zansi', 'enhla', 'hole', 'nguni', 'bulawayo', 'history']
    },
    {
      id: 'math_quadratic_formula',
      level: 'O-Level',
      subject: 'Mathematics',
      topic: 'Solving Quadratic Equations',
      content: `Standard Form: ax² + bx + c = 0 (where a ≠ 0).
The Quadratic Formula:
x = (-b ± √(b² - 4ac)) / (2a)
- The discriminant Δ = b² - 4ac reveals the nature of roots:
  * Δ > 0: two distinct real roots
  * Δ = 0: one repeated real root
  * Δ < 0: no real roots (complex roots)
Factoring Method: Find factors of ac that sum to b, then factor by grouping.`,
      source: 'ZIMSEC Mathematics Syllabus 4004',
      keywords: ['quadratic', 'formula', 'algebra', 'roots', 'discriminant', 'factorization']
    },
    {
      id: 'comm_double_entry',
      level: 'O-Level',
      subject: 'Accounting',
      topic: 'The Principle of Double Entry System',
      content: `Golden Rule: "For every debit transaction there must be an equal and corresponding credit transaction."
Accounting Equation: Assets = Capital + Liabilities
Rules of Debit and Credit:
- Assets: Increase = DEBIT, Decrease = CREDIT
- Liabilities: Increase = CREDIT, Decrease = DEBIT
- Capital: Increase = CREDIT, Decrease = DEBIT
- Expenses: Increase = DEBIT
- Revenue/Income: Increase = CREDIT.`,
      source: 'ZIMSEC Principles of Accounts Syllabus 4051',
      keywords: ['accounting', 'double entry', 'debit', 'credit', 'ledger', 'trial balance']
    },
    {
      id: 'hist_bio_mugabe_seed',
      level: 'O-Level',
      subject: 'History',
      topic: 'Cde Robert Gabriel Mugabe: Biography, Liberation Struggle, Prime Minister, President, and Historical Legacy',
      content: `Cde Robert Gabriel Mugabe (21 February 1924 – 6 September 2019) was a founding father of Zimbabwe, co-founder of ZANU, first Prime Minister of Zimbabwe (1980–1987), and first Executive President (1987–2017).
1. Early Life & Political Rise:
   - Born at Kutama Mission in Zvimba; attended Kutama College and Fort Hare University (BA 1951). Taught in Ghana (1958–1960), heavily inspired by Kwame Nkrumah.
   - Publicity Secretary of NDP (1960), co-founder of ZAPU (1961), and co-founder/Secretary-General of ZANU in Highfield (August 1963).
2. Detention & Liberation Struggle (Second Chimurenga):
   - Detained for 10 years without trial by the Rhodesian regime (1964–1974); obtained multiple external law and economics degrees.
   - Crossed to Mozambique in 1975 with Edgar Tekere; endorsed by ZANLA commanders in the Mgagao Declaration (1975); confirmed ZANU President at Chimoio (1977).
   - Co-led the Patriotic Front alliance with Dr. Joshua Nkomo at Lancaster House (1979).
3. Post-Independence Leadership:
   - Won 1980 elections, sworn in as Prime Minister on 18 April 1980; announced the National Reconciliation policy ("turn swords into ploughshares").
   - Transformed education and healthcare, achieving Africa's highest literacy rate (>90%).
   - Signed the 22 December 1987 Unity Accord with Dr. Joshua Nkomo, becoming Executive President.
   - Launched the Third Chimurenga / Fast-Track Land Reform Programme in 2000 under A1 and A2 models.
   - Resigned November 2017 under Section 96 of the Constitution; declared a National Hero.`,
      source: 'ZIMSEC History Syllabus 2167 / 9155',
      keywords: ['mugabe', 'robert mugabe', 'cde mugabe', 'who is mugabe', 'who was mugabe', 'president mugabe', 'prime minister mugabe', 'zanu', 'zanla', 'history']
    },
    {
      id: 'hist_third_chimurenga_seed',
      level: 'O-Level',
      subject: 'History',
      topic: 'The Third Chimurenga: Fast-Track Land Reform Programme (FTLRP 2000)',
      content: `The Fast-Track Land Reform Programme (Third Chimurenga) was launched in 2000 to correct colonial land inequalities created by the Land Apportionment Act (1930):
1. Background and Catalysts:
   - Exhaustion of the Lancaster House 10-year willing-buyer willing-seller clause (1980-1990).
   - 1997 refusal of British Blair administration to fund land purchases.
   - Svosve and war-veteran farm occupations leading to constitutional amendment Section 16A.
2. Two Resettlement Models:
   - A1 Model (Smallholder/Villagized Scheme): Decongested rural communal areas, granting plots of 5-6 hectares for crop farming plus communal grazing. Over 160,000 households resettled.
   - A2 Model (Commercial Small-to-Medium Farming): Self-contained farming units designed for commercial agricultural production (tobacco, grain, livestock, horticulture).
3. International Geopolitical Impact:
   - Western sanctions: US Zimbabwe Democracy and Economic Recovery Act (ZDERA 2001) and EU restrictive measures.
4. Long-Term Agricultural Renaissance:
   - Historic records achieved in tobacco production (>290 million kg) and wheat self-sufficiency under indigenous farmers.`,
      source: 'ZIMSEC History Syllabus 2167 / 9155',
      keywords: ['third chimurenga', 'land reform', 'fast track land reform', 'a1 model', 'a2 model', 'zdera', 'land apportionment act', 'svosve', 'history']
    },
    {
      id: 'hist_unity_accord_seed',
      level: 'O-Level',
      subject: 'History',
      topic: 'The Unity Accord of 22 December 1987 and National Unity Day',
      content: `The historic Unity Accord was signed on 22 December 1987 between ZANU (led by Cde Robert Mugabe) and PF-ZAPU (led by Dr. Joshua Mqabuko Nkomo):
1. Historical Context:
   - Ended post-independence civil disturbances in Matabeleland and the Midlands provinces.
   - Preserved Zimbabwean sovereignty, territorial integrity, and national cohesion.
2. Key Provisions of the Accord:
   - Merger of ZANU and PF-ZAPU into one united political party: ZANU-PF.
   - Creation of the Executive Presidency with two Vice Presidents (Dr. Joshua Nkomo and Simon Muzenda).
   - Total integration of political and social structures.
3. Heritage Significance:
   - 22 December is commemorated annually as a national public holiday: National Unity Day, reinforcing the national motto "Unity, Peace, and Development".`,
      source: 'ZIMSEC History Syllabus 2167 / 9155',
      keywords: ['unity accord', '1987', 'joshua nkomo', 'robert mugabe', 'national unity day', 'zanu', 'zapu', 'history']
    },
    {
      id: 'hist_second_republic_zig_seed',
      level: 'O-Level',
      subject: 'History',
      topic: 'The Second Republic, Vision 2030, and the Zimbabwe Gold (ZiG) Currency (2024)',
      content: `The Second Republic, ushered in following Operation Restore Legacy in November 2017 under President Emmerson Dambudzo Mnangagwa:
1. Vision 2030 and NDS1:
   - National Development Strategy 1 (NDS1) aims for an Upper-Middle-Income Economy by 2030.
   - Core national philosophies: "Nyika inovakwa nevene vayo / Ilizwe lakhiwa ngabaninilo" (A nation is built by its own people) and "Leaving no one and no place behind".
2. Strategic Infrastructure & Agricultural Revolution:
   - Modernization of the Beitbridge Border Post and Harare-Beitbridge Highway.
   - Hwange Thermal Power Station Expansion (Units 7 & 8 adding 600 MW).
   - Lake Gwayi-Shangani Dam construction to solve Bulawayo water shortages.
   - Pfumvudza/Intwasa climate-proofed agriculture achieving national food security and record winter wheat harvest.
3. Zimbabwe Gold (ZiG) Currency (Introduced 5 April 2024):
   - Structured local currency backed by foreign exchange reserves and physical gold/precious minerals held by the Reserve Bank of Zimbabwe (RBZ).
   - Designed to eliminate currency volatility, anchor price stability, and restore faith in legal tender.
4. Education 5.0 and Heritage-Based Curriculum:
   - Shift from theoretical education to Teaching, Research, Community Service, Innovation, and Industrialization.`,
      source: 'ZIMSEC History & Heritage Studies 2167 / 9155',
      keywords: ['second republic', 'vision 2030', 'nds1', 'zig currency', 'zimbabwe gold', 'pfumvudza', 'education 5.0', 'nyika inovakwa nevene vayo', 'history']
    },
    {
      id: 'hist_constitution_2013_seed',
      level: 'O-Level',
      subject: 'History',
      topic: 'The 2013 Constitution and the 16 Officially Recognized Languages',
      content: `The Constitution of Zimbabwe was enacted on 22 May 2013 following a historic national referendum:
1. Constitutional Foundations:
   - Replaced the Lancaster House Constitution (1979) with a homegrown supreme legal charter.
   - Comprehensive Declaration of Rights (Chapter 4) enshrining civil, political, economic, social, and cultural rights.
2. The 16 Officially Recognized Languages (Section 6):
   - Chewa, Chibarwe, English, Kalanga, Koisan, Nambya, Ndau, Ndebele, Shangani, Shona, sign language, Sotho, Tonga, Tswana, Venda, and Xhosa.
   - State obligation to advance and promote the use of all indigenous languages in schools, courts, and government business.
3. National Institutions:
   - Independent Commissions Supporting Democracy: Zimbabwe Electoral Commission (ZEC), Zimbabwe Human Rights Commission (ZHRC), National Peace and Reconciliation Commission (NPRC), and Zimbabwe Gender Commission (ZGC).`,
      source: 'ZIMSEC History & Heritage Studies 2167 / 9155',
      keywords: ['constitution 2013', '16 languages', 'official languages', 'declaration of rights', 'referendum', 'history']
    },
    {
      id: 'sec_cellular_respiration_aerobic_anaerobic',
      level: 'O-Level',
      subject: 'Combined Science / Biology',
      topic: 'Cellular Respiration (Aerobic and Anaerobic Respiration)',
      content: `ZIMSEC Combined Science 4003 / Biology 4025 • Section B: Cellular Processes:
1. What is Respiration?
   - Respiration is the biochemical oxidation of organic nutrients (glucose) inside living cells to release energy in the form of ATP (adenosine triphosphate) for biological work.
2. Aerobic Respiration:
   - Takes place in the presence of oxygen inside mitochondria.
   - Complete breakdown of glucose into carbon dioxide and water with a large yield of energy (~36-38 ATP per glucose molecule).
   - Word Equation: Glucose + Oxygen -> Carbon Dioxide + Water + Energy (ATP)
   - Balanced Chemical Equation: C₆H₁₂O₆ + 6O₂ -> 6CO₂ + 6H₂O + 2880 kJ
3. Anaerobic Respiration:
   - Takes place in the absence of oxygen strictly in the cell cytoplasm with a small yield of energy (~2 ATP per glucose molecule).
   - In Human Muscles (during intense sprint exercise):
     * Glucose -> Lactic Acid + Energy (ATP).
     * Causes muscle fatigue and cramps.
     * Generates an "Oxygen Debt" (the extra oxygen needed after exercise to oxidize lactic acid back to glucose in the liver).
   - In Yeast (Alcoholic Fermentation):
     * Glucose -> Ethanol (Alcohol) + Carbon Dioxide + Energy (ATP).
     * Utilized in brewing traditional African opaque beer (chibuku) and baking bread.
4. Key Differences:
   - Aerobic: Requires O₂, occurs in mitochondria, complete glucose breakdown, high energy yield (36-38 ATP), products are CO₂ + H₂O.
   - Anaerobic: No O₂ needed, occurs in cytoplasm, partial breakdown, low energy yield (2 ATP), products are lactic acid (animals) or ethanol + CO₂ (yeast).`,
      source: 'ZIMSEC Combined Science 4003 / Biology 4025 Syllabus',
      keywords: ['respiration', 'what is respiration', 'process of respiration', 'cellular respiration', 'aerobic respiration', 'anaerobic respiration', 'fermentation', 'lactic acid', 'oxygen debt', 'mitochondria', 'difference between respiration and breathing', 'equation for respiration', 'stages of respiration']
    },
    {
      id: 'zw_hbc_olevel_sbp_framework',
      level: 'O-Level',
      subject: 'Heritage Studies',
      topic: 'ZIMSEC Heritage-Based Curriculum (HBC) 6-Stage School-Based Project (SBP) Guide',
      content: `### ZIMSEC HBC School-Based Project (SBP) — 20% Continuous Assessment Framework
Under the Ministry of Primary and Secondary Education (MoPSE) Heritage-Based Curriculum (2024–2030), every candidate completes a practical **School-Based Project (SBP)** weighted at **20% of the final ZIMSEC grade** (alongside 80% external examination), assessed out of **50 marks** across six stages:

1. **Stage 1 — Problem Identification (5 Marks):** State the exact real-world school or community problem, affected locality in Zimbabwe, clear project title, and intended objective.
2. **Stage 2 — Investigation of Related Ideas (10 Marks):** Research at least three existing solutions (indigenous knowledge, local practices, or modern alternatives) and evaluate their strengths and weaknesses.
3. **Stage 3 — Generation of Ideas (10 Marks):** Propose three candidate solutions tailored to local materials and budget, listing pros and cons for each option.
4. **Stage 4 — Refinement of Selected Idea (10 Marks):** Justify the winning design choice, draw/explain its specifications, bill of locally sourced materials, and safety steps.
5. **Stage 5 — Presentation of Final Solution (10 Marks):** Present the built model, field trial data, community feedback, or prototype testing results clearly.
6. **Stage 6 — Evaluation & Recommendations (5 Marks):** Reflect honestly on real-world impact, limitations, cost control, and recommendations for scaling across Zimbabwe.`,
      source: 'MoPSE & ZIMSEC Heritage-Based Curriculum (HBC) SBP Official Framework',
      keywords: ['sbp', 'school based project', 'school-based project', 'hbc', 'heritage based curriculum', '6 stages', 'six stages', '20%', '50 marks', 'stage 1', 'stage 6', 'problem identification', 'mopse']
    }
  ];

  // Tertiary Education Seed Chunks (Higher Education & Research across all 7 Faculties)
  private static readonly TERTIARY_SEED_CHUNKS: KnowledgeChunk[] = [
    {
      id: 'tert_bus_strategic_mgmt',
      level: 'Tertiary',
      subject: 'Business Administration',
      topic: 'Strategic Management, SWOT & Porter’s Five Forces',
      content: `### Strategic Management Framework
University-level Business Administration evaluates how organisations build sustainable competitive advantage under dynamic market conditions:

1. **Internal Analysis (RBV & VRIO)**: Assesses whether a firm's resources and capabilities are **Valuable, Rare, Inimitable, and Organised (VRIO)**.
2. **External Macro-Environment (PESTLE)**: Examines Political, Economic, Social, Technological, Legal, and Environmental forces—for instance exchange-rate stability, digital mobile-money adoption, and SADC regional trade tariffs.
3. **Porter’s Five Forces (Industry Structure)**:
   - Threat of new entrants (barriers to entry, capital requirements, licensing)
   - Bargaining power of buyers and suppliers
   - Threat of substitute products or services
   - Intensity of competitive rivalry among existing firms
4. **Generic Competitive Strategies**: Cost leadership, broad differentiation, and focused niche positioning, measured through Balanced Scorecard financial, customer, internal-process, and learning metrics.`,
      source: 'University Tertiary Business Administration Framework',
      keywords: ['business administration', 'strategic management', 'porter five forces', 'vrio', 'pestle', 'swot', 'tertiary']
    },
    {
      id: 'tert_bus_org_governance',
      level: 'Tertiary',
      subject: 'Business Administration',
      topic: 'Corporate Governance, Organisational Behaviour & Operations',
      content: `### Corporate Governance & Operations Management
Effective enterprise leadership integrates ethical accountability with operational efficiency:

- **Corporate Governance Pillars**: Fairness, Accountability, Responsibility, and Transparency aligned with board oversight, audit committees, and stakeholder protection.
- **Organisational Leadership & Motivation**: Maslow's Hierarchy, Herzberg's Two-Factor Theory (hygiene vs motivators), and Transformational vs Transactional leadership models.
- **Operations & Supply Chain**: Lean production, Just-In-Time (JIT) inventory control, Total Quality Management (TQM), Six Sigma variance reduction, and critical path scheduling (PERT/CPM) to minimise bottlenecks.`,
      source: 'University Tertiary Business Administration Framework',
      keywords: ['corporate governance', 'organisational behaviour', 'operations management', 'lean', 'tqm', 'tertiary']
    },
    {
      id: 'tert_macro_policy',
      level: 'Tertiary',
      subject: 'Economics & Commerce',
      topic: 'Macroeconomic Fiscal and Monetary Policy Paradigms',
      content: `### Comparative Macroeconomic Models
1. **Keynesian Paradigm**: Focuses on aggregate demand rigidities, sticky wages, and the liquidity trap. Prescribes counter-cyclical discretionary fiscal policy and expansionary public spending during demand-deficient recessions, where the fiscal multiplier ($k = \\frac{1}{1 - MPC}$) amplifies autonomous expenditure.
2. **Classical / Neoclassical Paradigm**: Assumes price flexibility, Say's Law ("supply creates its own demand"), and long-run money neutrality. Emphasises supply-side incentives, deregulation, and inflation targeting via rule-based central bank monetary policy (Taylor Rule, open-market operations, reserve ratios).`,
      source: 'University Tertiary Economics & Finance Framework',
      keywords: ['macroeconomics', 'keynesian', 'monetary policy', 'fiscal policy', 'inflation', 'aggregate demand', 'tertiary']
    },
    {
      id: 'tert_econ_econometrics',
      level: 'Tertiary',
      subject: 'Economics & Commerce',
      topic: 'International Trade, Balance of Payments & Econometric Analysis',
      content: `### International Trade & Econometric Modelling
- **Comparative Advantage (Ricardian & Heckscher-Ohlin)**: Nations gain from trade by specialising in goods with lower opportunity cost or abundant factor endowments (land, labour, capital).
- **Balance of Payments (BoP)**: Records the Current Account (visible trade, services, remittances) and Capital/Financial Account (FDI, portfolio flows, reserve assets).
- **OLS Econometric Regression**: Models $Y_i = \\beta_0 + \\beta_1 X_i + u_i$ under Gauss-Markov assumptions (linearity, zero conditional mean, homoscedasticity, no autocorrelation) to produce Best Linear Unbiased Estimators (BLUE).`,
      source: 'University Tertiary Economics & Finance Framework',
      keywords: ['international trade', 'balance of payments', 'econometrics', 'ols regression', 'comparative advantage', 'tertiary']
    },
    {
      id: 'tert_software_solid',
      level: 'Tertiary',
      subject: 'Computer Science & Engineering',
      topic: 'Object-Oriented Design and SOLID Principles',
      content: `### SOLID Principles in Software Engineering
- **S — Single Responsibility Principle**: A class or module should have one, and only one, reason to change.
- **O — Open/Closed Principle**: Software entities should be open for extension, but closed for modification.
- **L — Liskov Substitution Principle**: Subtypes must be substitutable for their base types without altering correctness.
- **I — Interface Segregation Principle**: Clients should not be forced to depend on interfaces they do not use.
- **D — Dependency Inversion Principle**: High-level modules should depend on abstractions, not on low-level concretions.`,
      source: 'University Computer Science & Software Engineering',
      keywords: ['solid', 'object-oriented', 'design patterns', 'software engineering', 'computer science', 'tertiary']
    },
    {
      id: 'tert_cs_algorithms_systems',
      level: 'Tertiary',
      subject: 'Computer Science & Engineering',
      topic: 'Algorithms, Complexity Analysis (Big-O) & Operating Systems',
      content: `### Algorithms & Systems Architecture
1. **Asymptotic Complexity**: Evaluates time and space growth as input size $n \\to \\infty$ ($O(1)$, $O(\\log n)$ binary search, $O(n \\log n)$ merge sort, $O(n^2)$ nested comparisons) alongside P vs NP decidability.
2. **Data Structures**: Balanced search trees (AVL, Red-Black), Hash Tables with collision resolution, and Graph traversal (BFS, DFS, Dijkstra shortest path).
3. **Operating Systems & Concurrency**: Process scheduling, virtual memory paging, mutexes/semaphores, deadlock prevention (Coffman conditions), and ACID database transactions.`,
      source: 'University Computer Science & Software Engineering',
      keywords: ['algorithms', 'big-o', 'data structures', 'operating systems', 'concurrency', 'tertiary']
    },
    {
      id: 'tert_edu_pedagogy_bloom',
      level: 'Tertiary',
      subject: 'Education & Pedagogy',
      topic: 'Constructivist Learning Theory, Bloom’s Taxonomy & Curriculum Design',
      content: `### Educational Psychology & Curriculum Design
Modern teacher education integrates cognitive science with competency-based instruction:

1. **Constructivism & Scaffolding**:
   - **Piaget's Cognitive Stages**: Assimilation, accommodation, and schema equilibration from concrete operational to formal abstract reasoning.
   - **Vygotsky's Zone of Proximal Development (ZPD)**: Learning accelerates through guided social interaction and gradual release of scaffolding.
2. **Revised Bloom’s Taxonomy**: Structures learning objectives hierarchically from *Remembering* and *Understanding* through *Applying*, *Analysing*, *Evaluating*, and *Creating*.
3. **Education 5.0 & Heritage-Based Pedagogy**: Aligns Teaching, Research, Community Service, Innovation, and Industrialisation with Continuous Assessment and inclusive differentiation.`,
      source: 'University Faculty of Education & Teacher Training',
      keywords: ['education', 'pedagogy', 'bloom taxonomy', 'constructivism', 'vygotsky', 'zpd', 'curriculum', 'tertiary']
    },
    {
      id: 'tert_edu_assessment',
      level: 'Tertiary',
      subject: 'Education & Pedagogy',
      topic: 'Educational Measurement, Formative vs Summative Assessment',
      content: `### Educational Assessment & Psychometrics
- **Formative Assessment (Assessment for Learning)**: Diagnostic quizzes, rubrics, and descriptive feedback used mid-instruction to close conceptual gaps.
- **Summative Assessment (Assessment of Learning)**: Standardised end-of-term or national examinations measuring attainment against explicit marking schemes.
- **Validity & Reliability**: Content, construct, and criterion validity ensure items measure intended competencies; test-retest and inter-rater reliability (Cronbach's alpha) ensure consistent scoring across candidates.`,
      source: 'University Faculty of Education & Teacher Training',
      keywords: ['assessment', 'formative', 'summative', 'validity', 'reliability', 'pedagogy', 'tertiary']
    },
    {
      id: 'tert_law_constitutional',
      level: 'Tertiary',
      subject: 'Law & Jurisprudence',
      topic: 'Constitutional Law, Separation of Powers & Sources of Law',
      content: `### Foundations of Constitutional & Statutory Jurisprudence
1. **Separation of Powers & Rule of Law**: Divides state authority among the **Legislature** (law-making), **Executive** (administration and policy), and independent **Judiciary** (adjudication and constitutional review) with checks and balances.
2. **Primary Sources of Law (Roman-Dutch & Common Law Tradition)**:
   - The **Constitution** as the supreme law (any inconsistent law or conduct is void to the extent of inconsistency)
   - **Legislation / Statutes** passed by Parliament and delegated statutory instruments
   - **Judicial Precedent (Stare Decisis)** — *ratio decidendi* binds lower courts, while *obiter dicta* are persuasive
   - **Common Law** (Roman-Dutch jurists) and **Customary Law** recognised where consistent with constitutional rights.`,
      source: 'University Faculty of Law & Jurisprudence',
      keywords: ['law', 'constitutional law', 'jurisprudence', 'separation of powers', 'stare decisis', 'roman-dutch', 'tertiary']
    },
    {
      id: 'tert_law_contract_delict',
      level: 'Tertiary',
      subject: 'Law & Jurisprudence',
      topic: 'Law of Contract, Delict & Criminal Liability Principles',
      content: `### Private Law (Contract & Delict) and Criminal Law
- **Essential Elements of a Valid Contract**: Consensus (*offer and acceptance*), contractual capacity, legality, physical possibility of performance, and required formalities. Remedies for breach include specific performance, cancellation, and contractual damages.
- **Law of Delict (Aquilian Liability)**: Requires (1) conduct, (2) wrongfulness, (3) fault (*intent/dolus* or *negligence/culpa*), (4) causation (factual 'but-for' and legal remoteness), and (5) patrimonial or non-patrimonial harm.
- **Criminal Liability**: *Actus reus* (unlawful voluntary conduct) + *Mens rea* (fault/guilty mind) proved beyond a reasonable doubt.`,
      source: 'University Faculty of Law & Jurisprudence',
      keywords: ['contract law', 'delict', 'criminal law', 'mens rea', 'actus reus', 'jurisprudence', 'tertiary']
    },
    {
      id: 'tert_med_phc_epidemiology',
      level: 'Tertiary',
      subject: 'Medicine & Health Sciences',
      topic: 'Primary Health Care, Epidemiology & Pathophysiology Principles',
      content: `### Public Health, Epidemiology & Clinical Foundations
1. **Epidemiological Indicators**:
   - **Incidence**: New cases arising in a population at risk over a specified time period.
   - **Prevalence**: Total existing cases (new + old) at a point or period in time ($Prevalence \\approx Incidence \\times Duration$).
   - **Herd Immunity Threshold**: $HIT = 1 - \\frac{1}{R_0}$, guiding immunisation coverage targets against measles, polio, and endemic infections.
2. **Primary Health Care (Alma-Ata / Astana Principles)**: Universal health coverage emphasising health education, clean water and sanitation, maternal-child care, essential medicines, and disease surveillance.
3. **Homeostatic Pathophysiology**: Cellular hypoxia, inflammatory cascades (cytokines, complement), and acid-base regulation ($pH = 7.35 - 7.45$, Henderson-Hasselbalch buffering).`,
      source: 'University College of Medicine & Health Sciences',
      keywords: ['medicine', 'health sciences', 'epidemiology', 'primary health care', 'pathophysiology', 'immunity', 'tertiary']
    },
    {
      id: 'tert_med_pharmacology',
      level: 'Tertiary',
      subject: 'Medicine & Health Sciences',
      topic: 'Clinical Pharmacology: Pharmacokinetics (ADME) & Pharmacodynamics',
      content: `### Principles of Clinical Pharmacology
- **Pharmacokinetics (What the body does to the drug — ADME)**:
  - **Absorption**: Bioavailability ($F$), first-pass hepatic metabolism via portal circulation.
  - **Distribution**: Volume of distribution ($V_d$), plasma protein binding (albumin), blood-brain barrier permeability.
  - **Metabolism**: Phase I oxidation/reduction (Cytochrome P450 enzymes) and Phase II conjugation.
  - **Excretion**: Renal glomerular filtration rate (GFR), half-life ($t_{1/2} = \\frac{0.693 \\times V_d}{Cl}$).
- **Pharmacodynamics**: Receptor agonism, competitive vs non-competitive antagonism, therapeutic index ($TD_{50}/ED_{50}$), and antimicrobial stewardship.`,
      source: 'University College of Medicine & Health Sciences',
      keywords: ['pharmacology', 'pharmacokinetics', 'adme', 'pharmacodynamics', 'half-life', 'medicine', 'tertiary']
    },
    {
      id: 'tert_soc_theory_research',
      level: 'Tertiary',
      subject: 'Social Sciences',
      topic: 'Classical & Contemporary Sociological Paradigms & Research Methods',
      content: `### Sociological Theory & Social Research Methodology
1. **Three Core Theoretical Perspectives**:
   - **Structural Functionalism (Durkheim, Parsons)**: Views society as interconnected institutions maintaining stability, socialisation, and organic solidarity.
   - **Conflict Theory (Marx, Weber)**: Analyses power asymmetries, class stratification, resource inequality, and social change driven by competing interests.
   - **Symbolic Interactionism (Mead, Goffman)**: Examines micro-level meaning construction, identity, labelling, and everyday social interaction.
2. **Research Design**: Mixed-methods triangulation combining quantitative probability sampling (surveys, chi-square/regression) with qualitative ethnography, semi-structured interviews, thematic coding, and informed ethical consent.`,
      source: 'University Faculty of Social & Behavioural Sciences',
      keywords: ['social sciences', 'sociology', 'functionalism', 'conflict theory', 'symbolic interactionism', 'research methods', 'tertiary']
    },
    {
      id: 'tert_soc_development',
      level: 'Tertiary',
      subject: 'Social Sciences',
      topic: 'Development Studies, Urbanisation & African Political Economy',
      content: `### Development Studies & Governance Analysis
- **Measuring Development**: Moves beyond GDP per capita to Amartya Sen's **Capability Approach** and the **Human Development Index (HDI)** combining life expectancy, education years, and GNI per capita.
- **Modernisation vs Dependency Theory**: Contrasts internal institutional stages of growth against structural core-periphery trade imbalances in global commodity value chains.
- **Rural-Urban Migration & Social Policy**: Examines demographic transitions, informal-sector resilience, climate adaptation in smallholder agriculture, and decentralisation of local municipal service delivery.`,
      source: 'University Faculty of Social & Behavioural Sciences',
      keywords: ['development studies', 'hdi', 'political economy', 'urbanisation', 'social policy', 'tertiary']
    }
  ];

  private static loadPromise: Promise<void> | null = null;

  static async load(): Promise<void> {
    if (this.isLoaded) return;
    if (this.loadPromise) return this.loadPromise;

    // 1. Synchronously populate all comprehensive study modules, seeds, biology chunks, and glossary
    const seenIds = new Set<string>();
    const initialChunks = [
      ...(COMPREHENSIVE_STUDY_PACKS as any[]),
      ...(BOTSWANA_CURRICULUM_CHUNKS as any[]),
      ...(SOUTH_AFRICA_CURRICULUM_CHUNKS as any[]),
      ...(NIGERIA_CURRICULUM_CHUNKS as any[]),
      ...(KENYA_CURRICULUM_CHUNKS as any[]),
      ...(ZAMBIA_CURRICULUM_CHUNKS as any[]),
      ...this.PRIMARY_SEED_CHUNKS,
      ...this.SECONDARY_SEED_CHUNKS,
      ...this.TERTIARY_SEED_CHUNKS,
      ...(oLevelBiologyChunks as any[])
    ];
    this.chunks = [];
    for (const chunk of initialChunks) {
      if (!seenIds.has(chunk.id)) {
        seenIds.add(chunk.id);
        this.chunks.push(chunk);
      }
    }

    // Ingest complete offline Zimbabwe National & Heritage Encyclopedia across all education levels (0ms, 100% offline)
    if (Array.isArray(ZIMBABWE_ENCYCLOPEDIA_ENTRIES)) {
      for (const entry of ZIMBABWE_ENCYCLOPEDIA_ENTRIES) {
        const levels = Array.isArray(entry.levels) ? entry.levels : ['Primary', 'O-Level', 'A-Level', 'Tertiary'];
        for (const lvl of levels) {
          const chunkId = `${entry.id}_${lvl.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
          if (!seenIds.has(chunkId)) {
            seenIds.add(chunkId);
            this.chunks.push({
              id: chunkId,
              level: lvl,
              subject: entry.subject,
              topic: entry.topic,
              content: entry.content,
              source: 'ZEXA Verified Zimbabwe Encyclopedia • Heritage & National Studies',
              keywords: entry.keywords
            });
          }
        }
      }
    }

    // Ingest complete offline Botswana National Encyclopedia across all education levels (0ms, 100% offline)
    if (Array.isArray(BOTSWANA_ENCYCLOPEDIA_ENTRIES)) {
      for (const entry of BOTSWANA_ENCYCLOPEDIA_ENTRIES) {
        const levels = Array.isArray(entry.levels) ? entry.levels : ['Primary', 'O-Level', 'A-Level', 'Tertiary'];
        for (const lvl of levels) {
          const chunkId = `${entry.id}_${lvl.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
          if (!seenIds.has(chunkId)) {
            seenIds.add(chunkId);
            this.chunks.push({
              id: chunkId,
              level: lvl,
              subject: entry.subject,
              topic: entry.topic,
              content: entry.content,
              source: 'ZEXA Verified Botswana Encyclopedia • BEC National Studies',
              keywords: entry.keywords
            });
          }
        }
      }
    }

    // Ingest complete offline South Africa National Encyclopedia across all education levels (0ms, 100% offline)
    if (Array.isArray(SOUTH_AFRICA_ENCYCLOPEDIA_ENTRIES)) {
      for (const entry of SOUTH_AFRICA_ENCYCLOPEDIA_ENTRIES) {
        const levels = Array.isArray(entry.levels) ? entry.levels : ['Primary', 'O-Level', 'A-Level', 'Tertiary'];
        for (const lvl of levels) {
          const chunkId = `${entry.id}_${lvl.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
          if (!seenIds.has(chunkId)) {
            seenIds.add(chunkId);
            this.chunks.push({
              id: chunkId,
              level: lvl,
              subject: entry.subject,
              topic: entry.topic,
              content: entry.content,
              source: 'ZEXA Verified South Africa Encyclopedia • DBE CAPS National Studies',
              keywords: entry.keywords
            });
          }
        }
      }
    }

    // Ingest complete offline Nigeria, Kenya, and Zambia Encyclopedias (0ms, 100% offline)
    const panAfricanEncyclopedias: Array<{ entries: any[]; source: string }> = [
      { entries: NIGERIA_ENCYCLOPEDIA_ENTRIES, source: 'ZEXA Verified Nigeria Encyclopedia • WAEC & NERDC Studies' },
      { entries: KENYA_ENCYCLOPEDIA_ENTRIES, source: 'ZEXA Verified Kenya Encyclopedia • KNEC CBC & KCSE Studies' },
      { entries: ZAMBIA_ENCYCLOPEDIA_ENTRIES, source: 'ZEXA Verified Zambia Encyclopedia • ECZ National Studies' }
    ];
    for (const pack of panAfricanEncyclopedias) {
      if (!Array.isArray(pack.entries)) continue;
      for (const entry of pack.entries) {
        const levels = Array.isArray(entry.levels) ? entry.levels : ['Primary', 'O-Level', 'A-Level', 'Tertiary'];
        for (const lvl of levels) {
          const chunkId = `${entry.id}_${lvl.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
          if (!seenIds.has(chunkId)) {
            seenIds.add(chunkId);
            this.chunks.push({
              id: chunkId,
              level: lvl,
              subject: entry.subject,
              topic: entry.topic,
              content: entry.content,
              source: pack.source,
              keywords: entry.keywords
            });
          }
        }
      }
    }

    // Ingest all 2,640+ universal curriculum terms into searchable chunks for Primary, O-Level, and A-Level
    if (Array.isArray(universalGlossaryData)) {
      for (const entry of universalGlossaryData) {
        const levels = Array.isArray(entry.levels) ? entry.levels : ['Primary', 'O-Level', 'A-Level'];
        for (const lvl of levels) {
          if (lvl === 'General') continue;
          const chunkId = `glossary_${lvl}_${entry.id}`;
          if (!seenIds.has(chunkId)) {
            seenIds.add(chunkId);
            this.chunks.push({
              id: chunkId,
              level: lvl,
              subject: entry.subject || 'General Curriculum',
              topic: entry.term,
              content: entry.content || `${entry.term} (${entry.subject}): ${entry.definition}`,
              source: 'ZIMSEC Universal Curriculum Knowledge Base',
              keywords: Array.isArray(entry.keywords) ? entry.keywords : [entry.canonicalName.toLowerCase()]
            });
          }
        }
      }
    }

    // Mark loaded immediately so UI (Study Pack, Exam Mode, AI Chat) has 0ms initial load time!
    this.isLoaded = true;

    // 2. Non-blocking background loader for secondary asset JSON files (does not block UI or offline mode)
    this.loadPromise = (async () => {
      // Background load only runs if browser is online
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return;
      }
      try {
        const primaryFiles = [
          { f: 'zimsec_grade7_hbc_notes.json', s: 'General' },
          { f: 'zimsec_supplement_civics_primary.json', s: 'Social Science' },
          { f: 'zimsec_general_knowledge_current_affairs.json', s: 'Social Science' },
          { f: 'zimsec_history_heritage_comprehensive_archive.json', s: 'Social Science' },
          { f: 'zimsec_primary_heritage_grade7.json', s: 'Social Science' },
          { f: 'zimsec_heritage_social_studies.json', s: 'Social Science' },
          { f: 'zimsec_grade7_frme.json', s: 'Social Science' },
          { f: 'zimsec_mathematics_grade7.json', s: 'Mathematics' },
          { f: 'zimsec_primary_math_full_depth.json', s: 'Mathematics' },
          { f: 'zimsec_science_technology_full_depth.json', s: 'Agric, Science & Tech' },
          { f: 'zimsec_science_and_technology.json', s: 'Agric, Science & Tech' },
          { f: 'zimsec_agriculture_science_tech_grade7.json', s: 'Agric, Science & Tech' },
          { f: 'zimsec_grade_7_agriculture_full_expanded.json', s: 'Agric, Science & Tech' },
          { f: 'zimsec_ict_grade7.json', s: 'Agric, Science & Tech' },
          { f: 'zimsec_english_junior_grades_3to7.json', s: 'English' },
          { f: 'zimsec_chishona_g7_full_notes.json', s: 'Shona' },
          { f: 'zimsec_chishona_g7_studyguide.json', s: 'Shona' },
          { f: 'zimsec_ndebele_grade7.json', s: 'IsiNdebele' },
          { f: 'zimsec_primary_pe_grade7.json', s: 'Physical Edu & Arts' },
          { f: 'zimsec_visual_performing_arts.json', s: 'Physical Edu & Arts' }
        ];

        // Fetch in small background batches without blocking main thread
        for (const item of primaryFiles) {
          try {
            const controller = new AbortController();
            const tid = setTimeout(() => controller.abort(), 2000);
            const res = await fetch(`/assets/${encodeURIComponent(item.f)}`, { signal: controller.signal });
            clearTimeout(tid);
            if (res.ok) {
              const data = await res.json();
              this.extractChunksUniversal(data, item.s, 'Primary', 'ZIMSEC Grade 7 Primary Curriculum', item.f, seenIds);
            }
          } catch {
            // Non-blocking skip
          }
        }
      } catch {
        // Safe non-blocking fallback
      }
    })();

    return Promise.resolve();
  }

  /**
   * Determines whether a syllabus chunk or asset belongs strictly to Zimbabwe's
   * national/ZIMSEC heritage & indigenous curriculum (hidden for non-Zimbabwe accounts).
   */
  public static isZimbabweSpecificItem(item: {
    id?: string;
    subject?: string;
    topic?: string;
    source?: string;
    file?: string;
  }): boolean {
    const id = (item.id || '').toLowerCase();
    const subject = (item.subject || '').toLowerCase();
    const topic = (item.topic || '').toLowerCase();
    const source = (item.source || '').toLowerCase();
    const file = (item.file || '').toLowerCase();

    if (
      id.startsWith('bw_') ||
      id.startsWith('za_') ||
      id.startsWith('ng_') ||
      id.startsWith('ke_') ||
      id.startsWith('zm_') ||
      file.startsWith('ng_') ||
      file.startsWith('ke_') ||
      file.startsWith('zm_') ||
      subject.includes('setswana') ||
      subject.includes('kiswahili') ||
      subject === 'basic science & technology' ||
      subject === 'civic education' ||
      subject === 'agricultural science' ||
      subject === 'integrated science' ||
      subject === 'development studies' ||
      subject === 'moral education' ||
      subject === 'capa' ||
      subject === 'life orientation' ||
      subject === 'mathematical literacy' ||
      subject === 'economic & management sciences' ||
      subject === 'natural sciences' ||
      subject === 'natural sciences & technology' ||
      subject === 'languages (isizulu & afrikaans)' ||
      source.includes('botswana') ||
      source.includes('bec ') ||
      source.includes('south africa') ||
      source.includes('dbe caps') ||
      source.includes('saqa') ||
      source.includes('nigeria') ||
      source.includes('waec') ||
      source.includes('neco') ||
      source.includes('jamb') ||
      source.includes('nerdc') ||
      source.includes('kenya') ||
      source.includes('knec') ||
      source.includes('kicd') ||
      source.includes('kcse') ||
      source.includes('zambia') ||
      source.includes('ecz ')
    ) {
      return false;
    }

    if (
      id.startsWith('zw_') ||
      id.startsWith('g7_curriculum_') ||
      id.startsWith('g7_social_') ||
      id.startsWith('g7_heritage_') ||
      id.startsWith('g7_history_') ||
      id.startsWith('g7_shona_') ||
      id.startsWith('g7_ndebele_') ||
      id.startsWith('g7_ast_pfumvudza') ||
      id === 'g7_pe_health_games' ||
      id === 'pri_pea_fitness_traditional_arts' ||
      id.startsWith('pri_shona_') ||
      id.startsWith('pri_soc_') ||
      id === 'olevel_hist_precolonial_liberation' ||
      id.startsWith('olevel_shona_') ||
      id === 'geo_agro_regions' ||
      id === 'hist_great_zimbabwe' ||
      id === 'hist_zulu_shaka_mfecane' ||
      id.startsWith('hist_bio_mugabe') ||
      id.startsWith('hist_third_chimurenga') ||
      id.startsWith('hist_unity_accord') ||
      id.startsWith('hist_second_republic') ||
      id.startsWith('hist_constitution_2013')
    ) {
      return true;
    }

    if (
      subject.includes('shona') ||
      subject.includes('ndebele') ||
      subject === 'social science' ||
      subject.includes('heritage') ||
      subject.includes('fareme') ||
      subject.includes('civics')
    ) {
      return true;
    }

    const meta = `${file} ${source} ${topic}`;
    const zimSignals = [
      'zimbabwe',
      'zimsec_chishona',
      'zimsec_shona',
      'zimsec_isindebele',
      'zimsec_ndebele',
      'zimsec_heritage',
      'zimsec_history_heritage',
      'zimsec_history_olevel_paper1',
      'zimsec_fareme',
      'zimsec_grade7_frme',
      'zimsec_primary_heritage',
      'zimsec primary_social_studies',
      'zimsec_supplement_civics',
      'zimsec_general_knowledge_current_affairs',
      'zimsec_grade7_hbc',
      'exam_bank_primary_general_paper',
      'grade 7 six official',
      'grade 7 grading system',
      'chimurenga',
      'great zimbabwe',
      'mutapa',
      'rozvi',
      'lobengula',
      'mzilikazi',
      'pfumvudza',
      'intwasa',
      'unhu/ubuntu',
      'tsumo',
      'izaga',
      'madimikira',
      'rondedzero',
      'nzwisiso',
      'zvirungamutauro',
      'zig currency',
      'vision 2030',
      'chiredzi',
      'kariba',
      'harare',
      'bulawayo',
      'lancaster house',
      'chinhoyi',
      'nyadzonia',
      'chimoio',
      'mnangagwa',
      'mugabe',
      'nkomo',
      'tongogara',
      'chitepo',
      'nehanda',
      'kaguvi',
      'natural farming regions of zimbabwe'
    ];
    return zimSignals.some((sig) => meta.includes(sig));
  }

  /**
   * Determines whether a chunk or asset belongs strictly to Botswana's
   * national/BEC curriculum and encyclopedia (hidden for Zimbabwe and non-Botswana accounts).
   */
  public static isBotswanaSpecificItem(item: {
    id?: string;
    subject?: string;
    topic?: string;
    source?: string;
    file?: string;
  }): boolean {
    const id = (item.id || '').toLowerCase();
    const subject = (item.subject || '').toLowerCase();
    const topic = (item.topic || '').toLowerCase();
    const source = (item.source || '').toLowerCase();
    const file = (item.file || '').toLowerCase();

    if (
      id.startsWith('bw_') ||
      file.startsWith('bw_') ||
      subject.includes('setswana') ||
      subject === 'development studies' ||
      subject === 'moral education' ||
      subject === 'capa' ||
      source.includes('botswana') ||
      source.includes('bec ')
    ) {
      return true;
    }

    const meta = `${topic} ${source} ${file}`;
    return (
      meta.includes('botswana') ||
      meta.includes('setswana') ||
      meta.includes('okavango') ||
      meta.includes('three dikgosi') ||
      meta.includes('debswana') ||
      meta.includes('vision 2036') ||
      meta.includes('bechuanaland')
    );
  }

  /**
   * Determines whether a chunk or asset belongs strictly to South Africa's
   * DBE CAPS / NSC curriculum and encyclopedia (hidden for Zimbabwe, Botswana, and non-SA accounts).
   */
  public static isSouthAfricaSpecificItem(item: {
    id?: string;
    subject?: string;
    topic?: string;
    source?: string;
    file?: string;
  }): boolean {
    const id = (item.id || '').toLowerCase();
    const subject = (item.subject || '').toLowerCase();
    const topic = (item.topic || '').toLowerCase();
    const source = (item.source || '').toLowerCase();
    const file = (item.file || '').toLowerCase();

    if (
      id.startsWith('za_') ||
      file.startsWith('za_') ||
      subject === 'life orientation' ||
      subject === 'mathematical literacy' ||
      subject === 'economic & management sciences' ||
      subject === 'natural sciences' ||
      subject === 'natural sciences & technology' ||
      subject === 'languages (isizulu & afrikaans)' ||
      subject === 'physical sciences' ||
      subject === 'life sciences' ||
      subject === 'economics & business studies' ||
      subject === 'history & geography' ||
      subject === 'economics & tvet engineering' ||
      source.includes('dbe caps') ||
      source.includes('south africa') ||
      source.includes('saqa')
    ) {
      return true;
    }

    const meta = `${topic} ${source} ${file}`;
    return (
      meta.includes('south africa') ||
      meta.includes('mapungubwe') ||
      meta.includes('soweto uprising') ||
      meta.includes('sharpeville') ||
      meta.includes('apartheid') ||
      meta.includes('nsc matric') ||
      meta.includes('cradle of humankind') ||
      meta.includes('ramaphosa') ||
      meta.includes('codesa')
    );
  }

  public static isNigeriaSpecificItem(item: {
    id?: string;
    subject?: string;
    topic?: string;
    source?: string;
    file?: string;
  }): boolean {
    const id = (item.id || '').toLowerCase();
    const subject = (item.subject || '').toLowerCase();
    const topic = (item.topic || '').toLowerCase();
    const source = (item.source || '').toLowerCase();
    const file = (item.file || '').toLowerCase();
    if (
      id.startsWith('ng_') ||
      file.startsWith('ng_') ||
      subject === 'basic science & technology' ||
      subject === 'agricultural science' ||
      source.includes('nigeria') ||
      source.includes('waec') ||
      source.includes('nerdc')
    ) {
      return true;
    }
    const meta = `${topic} ${source} ${file}`;
    return (
      meta.includes('nigeria') ||
      meta.includes('waec') ||
      meta.includes('jamb') ||
      meta.includes('neco') ||
      meta.includes('abuja') ||
      meta.includes('ecowas')
    );
  }

  public static isKenyaSpecificItem(item: {
    id?: string;
    subject?: string;
    topic?: string;
    source?: string;
    file?: string;
  }): boolean {
    const id = (item.id || '').toLowerCase();
    const subject = (item.subject || '').toLowerCase();
    const topic = (item.topic || '').toLowerCase();
    const source = (item.source || '').toLowerCase();
    const file = (item.file || '').toLowerCase();
    if (
      id.startsWith('ke_') ||
      file.startsWith('ke_') ||
      subject.includes('kiswahili') ||
      source.includes('kenya') ||
      source.includes('knec') ||
      source.includes('kicd') ||
      source.includes('kcse')
    ) {
      return true;
    }
    const meta = `${topic} ${source} ${file}`;
    return (
      meta.includes('kenya') ||
      meta.includes('kcse') ||
      meta.includes('kpsea') ||
      meta.includes('kjsea') ||
      meta.includes('olkaria') ||
      meta.includes('m-pesa') ||
      meta.includes('fanya juu') ||
      meta.includes('zai pits') ||
      meta.includes('ngeli')
    );
  }

  public static isZambiaSpecificItem(item: {
    id?: string;
    subject?: string;
    topic?: string;
    source?: string;
    file?: string;
  }): boolean {
    const id = (item.id || '').toLowerCase();
    const topic = (item.topic || '').toLowerCase();
    const source = (item.source || '').toLowerCase();
    const file = (item.file || '').toLowerCase();
    if (
      id.startsWith('zm_') ||
      file.startsWith('zm_') ||
      source.includes('zambia') ||
      source.includes('ecz ')
    ) {
      return true;
    }
    const meta = `${topic} ${source} ${file}`;
    return (
      meta.includes('zambia') ||
      meta.includes('copperbelt') ||
      meta.includes('kwacha') ||
      meta.includes('kafue gorge') ||
      meta.includes('kaunda') ||
      meta.includes('zema')
    );
  }

  public static sanitizeChunkForCountry(
    chunk: KnowledgeChunk,
    isZim: boolean,
    isBw: boolean = false,
    isZa: boolean = false,
    isNg: boolean = false,
    isKe: boolean = false,
    isZm: boolean = false
  ): KnowledgeChunk {
    if (isZim) return chunk;
    const cid = String(chunk.id || '');
    if (
      cid.startsWith('bw_') ||
      cid.startsWith('za_') ||
      cid.startsWith('ng_') ||
      cid.startsWith('ke_') ||
      cid.startsWith('zm_')
    ) {
      return chunk;
    }
    const countryName = isBw
      ? 'Botswana'
      : isZa
      ? 'South Africa'
      : isNg
      ? 'Nigeria'
      : isKe
      ? 'Kenya'
      : isZm
      ? 'Zambia'
      : 'International';
    const boardPair = isBw
      ? 'Cambridge / BEC'
      : isZa
      ? 'DBE CAPS / NSC'
      : isNg
      ? 'WAEC / NECO'
      : isKe
      ? 'KNEC / KCSE'
      : isZm
      ? 'ECZ'
      : 'Cambridge / International';
    const boardShort = isBw ? 'BEC' : isZa ? 'CAPS' : isNg ? 'WAEC' : isKe ? 'KNEC' : isZm ? 'ECZ' : 'International';
    const cleanMultiline = (val: string) =>
      val
        .replace(/Cambridge\s*\(?(\d+)\)?\s*&\s*ZIMSEC\s*(O-Level|A-Level)?\s*/gi, `${boardPair} $2 `)
        .replace(/Cambridge IGCSE\s*(\d+)?\s*&\s*ZIMSEC\s*(O-Level|A-Level)?\s*/gi, isBw ? 'Cambridge IGCSE $1 / BEC $2 ' : isZa ? 'DBE CAPS / NSC $2 ' : `${boardPair} $2 `)
        .replace(/ZIMSEC\s*Universal\s*Curriculum\s*Knowledge\s*Base/gi, `${boardShort} Curriculum Knowledge Base`)
        .replace(/ZIMSEC\s*Grade\s*7\s*Primary\s*Curriculum/gi, isBw ? 'BEC PSLE Primary Curriculum' : isZa ? 'DBE CAPS GET Primary Curriculum' : `${boardShort} Primary Curriculum`)
        .replace(/In\s+ZIMSEC\s+Grade\s*7\b/gi, isBw ? 'In BEC PSLE Primary' : isZa ? 'In CAPS Primary' : `In ${boardShort} Primary`)
        .replace(/ZIMSEC\s*Combined\s*Science\s*\d*\s*&\s*/gi, isBw ? 'BEC Science & ' : isZa ? 'CAPS Natural Sciences & ' : `${boardShort} Science & `)
        .replace(/ZIMSEC\s*(Grade\s*7|Primary|O-Level|A-Level)\s*/gi, `${boardShort} $1 `)
        .replace(/\bZIMSEC\s*&\s*/gi, '')
        .replace(/\bZIMSEC\b[ \t]*/gi, '')
        .replace(/Education 5\.0 & Heritage-Based Pedagogy/gi, 'Competency & Outcomes-Based Pedagogy')
        .replace(/[ \t]*\(HBC Topic \d+[^)]*\)/gi, '')
        .replace(/[ \t]*\((?:International[ \t]*|BEC[ \t]*|CAPS[ \t]*|WAEC[ \t]*|KNEC[ \t]*|ECZ[ \t]*)?(?:7010|7030|4001|4003|4004|4021|4025|4026|1122|2248|6042|6046|9153|9154|9155|9156|9158|9188|9189|9190|9197|9198)\)/gi, '')
        .replace(/\b(Syllabus|Biology|Chemistry|Physics|Mathematics|Geography|History|Agriculture|Accounting|Commerce|Economics|Literature|Computer Science)[ \t]+(?:7010|7030|4001|4003|4004|4021|4025|4026|1122|2248|6042|6046|9153|9154|9155|9156|9158|9188|9189|9190|9197|9198)\b/gi, '$1')
        .replace(/\(ZiG vs USD\)/gi, '(FX & inflation)')
        .replace(/ and practical erosion control in Zimbabwe\./gi, isBw ? ' and practical soil erosion control in Botswana.' : isZa ? ' and practical soil erosion control in South Africa.' : isNg ? ' and practical soil erosion control in Nigeria.' : isKe ? ' and practical soil erosion control in Kenya.' : isZm ? ' and practical soil erosion control in Zambia.' : ' and practical soil erosion control.')
        .replace(/\bZimbabwean\b/gi, 'local')
        .replace(/\bZimbabwe's\b/gi, `${countryName}'s`)
        .replace(/\bZimbabwe\b/gi, countryName)
        .replace(/[ \t]{2,}/g, ' ');

    const cleanSingleLine = (val: string) => cleanMultiline(val).replace(/\s+/g, ' ').trim();

    return {
      ...chunk,
      topic: cleanSingleLine(chunk.topic || ''),
      summary: chunk.summary ? cleanSingleLine(chunk.summary) : chunk.summary,
      source: cleanSingleLine(chunk.source || ''),
      content: cleanMultiline(chunk.content || '')
    };
  }

  /**
   * Retrieves all visual topics for a given education level instantly (0ms latency)
   */
  public static getAllVisualTopics(level: string, country?: string): KnowledgeChunk[] {
    if (!StorageManager.hasCountryCurriculumPack(country)) {
      return [];
    }
    const normLevel = this.normalizeLevel(level);
    const isZim = StorageManager.isZimbabweAccount(country);
    const isBw = StorageManager.isBotswanaAccount(country);
    const isZa = StorageManager.isSouthAfricaAccount(country);
    const isNg = StorageManager.isNigeriaAccount(country);
    const isKe = StorageManager.isKenyaAccount(country);
    const isZm = StorageManager.isZambiaAccount(country);
    return (COMPREHENSIVE_STUDY_PACKS as KnowledgeChunk[])
      .filter((p) => {
        const pLvl = this.normalizeLevel(p.level);
        if (pLvl !== normLevel || !p.hasVisual || !p.diagramId) return false;
        if (!isZim && this.isZimbabweSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
          return false;
        }
        if (!isBw && this.isBotswanaSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
          return false;
        }
        if (!isZa && this.isSouthAfricaSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
          return false;
        }
        if (!isNg && this.isNigeriaSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
          return false;
        }
        if (!isKe && this.isKenyaSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
          return false;
        }
        if (!isZm && this.isZambiaSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
          return false;
        }
        return true;
      })
      .map((p) => this.sanitizeChunkForCountry(p, isZim, isBw, isZa, isNg, isKe, isZm));
  }

  /**
   * Universal chunk extractor that handles arrays, object chunks, and hierarchical form/term/topic/subtopic structures.
   */
  private static extractChunksUniversal(
    data: any,
    defaultSubject: string,
    defaultLevel: string,
    defaultSource: string,
    fileName: string,
    seenIds: Set<string>
  ): void {
    if (!data) return;

    // Case 1: Direct array of chunks
    if (Array.isArray(data)) {
      for (let i = 0; i < data.length; i++) {
        const item = data[i];
        if (item && item.topic && item.content) {
          const uniqueId = item.id ? `${fileName}_${item.id}` : `${fileName}_${i}`;
          if (!seenIds.has(uniqueId)) {
            seenIds.add(uniqueId);
            const levelSubject = defaultLevel === 'Primary'
              ? this.standardizePrimarySubject(item.subject || defaultSubject)
              : (item.subject || defaultSubject);
            this.chunks.push({
              id: uniqueId,
              level: defaultLevel,
              subject: levelSubject,
              topic: item.topic,
              content: item.content,
              source: item.source || defaultSource,
              keywords: Array.isArray(item.keywords)
                ? item.keywords.map((k: string) => String(k).toLowerCase())
                : [item.topic.toLowerCase(), levelSubject.toLowerCase()]
            });
          }
        }
      }
      return;
    }

    // Case 2: Object with chunks array
    if (Array.isArray(data.chunks)) {
      this.extractChunksUniversal(data.chunks, defaultSubject, defaultLevel, defaultSource, fileName, seenIds);
      return;
    }

    // Case 3: Object with nested structure array (Form -> Terms -> Topics -> Subtopics)
    if (Array.isArray(data.structure)) {
      let counter = 0;
      const processTopics = (topics: any[], prefix = '') => {
        if (!Array.isArray(topics)) return;
        for (const t of topics) {
          const topicTitle = t.title || t.topic || prefix;
          if (t.content && typeof t.content === 'string' && t.content.trim()) {
            const uniqueId = `${fileName}_struct_${counter++}`;
            if (!seenIds.has(uniqueId)) {
              seenIds.add(uniqueId);
              this.chunks.push({
                id: uniqueId,
                level: defaultLevel,
                subject: defaultSubject,
                topic: topicTitle,
                content: t.content,
                source: defaultSource,
                keywords: [topicTitle.toLowerCase(), defaultSubject.toLowerCase()]
              });
            }
          }
          if (Array.isArray(t.subtopics)) {
            for (const sub of t.subtopics) {
              const subTitle = sub.title || sub.subtopic || topicTitle;
              const fullTitle = `${topicTitle}: ${subTitle}`;
              let subContent = sub.content || '';
              if (Array.isArray(sub.key_terms) && sub.key_terms.length > 0) {
                subContent += '\n\nKey Terms:\n' + sub.key_terms.map((kt: any) =>
                  typeof kt === 'object' && kt.term ? `- **${kt.term}:** ${kt.definition || ''}` : `- ${kt}`
                ).join('\n');
              }
              if (subContent.trim()) {
                const uniqueId = `${fileName}_struct_${counter++}`;
                if (!seenIds.has(uniqueId)) {
                  seenIds.add(uniqueId);
                  this.chunks.push({
                    id: uniqueId,
                    level: defaultLevel,
                    subject: defaultSubject,
                    topic: fullTitle,
                    content: subContent,
                    source: defaultSource,
                    keywords: [
                      fullTitle.toLowerCase(),
                      topicTitle.toLowerCase(),
                      subTitle.toLowerCase(),
                      defaultSubject.toLowerCase()
                    ]
                  });
                }
              }
            }
          }
        }
      };

      for (const item of data.structure) {
        if (Array.isArray(item.topics)) {
          processTopics(item.topics);
        }
        if (Array.isArray(item.terms)) {
          for (const term of item.terms) {
            if (Array.isArray(term.topics)) {
              processTopics(term.topics);
            }
          }
        }
      }
    }
  }

  /**
   * Standardizes subjects according to the official ZIMSEC Grade 7 6-Subject format:
   * 1. English
   * 2. Mathematics
   * 3. Agric, Science & Tech
   * 4. Shona
   * 5. Social Science
   * 6. Physical Edu & Arts
   */
  public static standardizePrimarySubject(raw: string, isBw: boolean = false, isZa: boolean = false): string {
    const s = (raw || '').toLowerCase();
    if (s.includes('english')) return 'English';
    if (s.includes('math')) return 'Mathematics';
    if (isZa) {
      if (s.includes('isizulu') || s.includes('afrikaans') || s.includes('languages')) return 'Languages (isiZulu & Afrikaans)';
      if (s.includes('economic') || s.includes('ems')) return 'Economic & Management Sciences';
      if (s.includes('life orientation')) return 'Life Orientation';
      if (
        s.includes('physical') ||
        /\b(pe|pea|arts?)\b/i.test(s) ||
        s.includes('sport') ||
        s.includes('music')
      ) {
        return 'Physical Edu & Arts';
      }
      if (s.includes('social') || s.includes('general') || s.includes('history') || s.includes('geography')) {
        return 'Social Sciences';
      }
      if (s.includes('natural') || s.includes('science') || s.includes('tech') || s.includes('ict') || s.includes('agri')) {
        return 'Natural Sciences & Technology';
      }
      return 'Social Sciences';
    }
    if (isBw) {
      if (s.includes('setswana')) return 'Setswana';
      if (
        s.includes('capa') ||
        s.includes('physical') ||
        /\b(pe|pea|arts?)\b/i.test(s) ||
        s.includes('sport') ||
        s.includes('music')
      ) {
        return 'CAPA';
      }
      if (
        s.includes('social') ||
        s.includes('moral') ||
        s.includes('civic') ||
        s.includes('religion') ||
        s.includes('general')
      ) {
        return 'Social Studies';
      }
      if (s.includes('agri') && !s.includes('science')) return 'Agriculture';
      if (s.includes('science') || s.includes('ict') || s.includes('tech')) return 'Science';
      return 'Social Studies';
    }
    if (s.includes('ndebele')) return 'IsiNdebele';
    if (s.includes('shona') || s.includes('chishona')) return 'Shona';
    if (
      s.includes('physical') ||
      s.includes('7130') ||
      /\b(pe|pea|arts?)\b/i.test(s) ||
      s.includes('sport') ||
      s.includes('music')
    ) {
      return 'Physical Edu & Arts';
    }
    if (
      s.includes('social') ||
      s.includes('heritage') ||
      s.includes('705') ||
      s.includes('frme') ||
      s.includes('religion') ||
      s.includes('moral') ||
      s.includes('general') ||
      s.includes('civic')
    ) {
      return 'Social Science';
    }
    if (
      s.includes('agri') ||
      s.includes('technology') ||
      s.includes('tech') ||
      s.includes('ict') ||
      (s.includes('science') && !s.includes('social'))
    ) {
      return 'Agric, Science & Tech';
    }
    return 'Social Science';
  }

  private static normalizeLevel(level: string): string {
    const l = (level || '').replace(/-/g, '').replace(/\s+/g, '').toLowerCase();
    if (l.includes('primary') || l.includes('grade')) return 'primary';
    if (l.includes('alevel') || l.includes('form5') || l.includes('form6')) return 'alevel';
    if (l.includes('olevel') || l.includes('secondary') || l.includes('form1') || l.includes('form2') || l.includes('form3') || l.includes('form4')) return 'olevel';
    if (l.includes('tertiary') || l.includes('university') || l.includes('college')) return 'tertiary';
    return l;
  }

  private static stem(word: string): string {
    return word
      .toLowerCase()
      .replace(/ies$/, 'y')
      .replace(/es$/, '')
      .replace(/s$/, '')
      .replace(/ing$/, '')
      .replace(/ed$/, '');
  }

  /**
   * Strictly filters knowledge chunks for the target education level and account country!
   */
  static async searchScored(query: string, level: string, country?: string): Promise<SearchResult> {
    if (!StorageManager.hasCountryCurriculumPack(country)) {
      return { results: [], queryWords: [] };
    }
    await this.load();
    const isZim = StorageManager.isZimbabweAccount(country);
    const isBw = StorageManager.isBotswanaAccount(country);
    const isZa = StorageManager.isSouthAfricaAccount(country);
    const isNg = StorageManager.isNigeriaAccount(country);
    const isKe = StorageManager.isKenyaAccount(country);
    const isZm = StorageManager.isZambiaAccount(country);
    const countryCode = isZim ? 'zw' : isBw ? 'bw' : isZa ? 'za' : isNg ? 'ng' : isKe ? 'ke' : isZm ? 'zm' : 'intl';
    const cacheKey = `${query}|${level}|${countryCode}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    // Extract preferred subject prefix if present (e.g. "Combined Science: Explain...")
    let preferredSubject = '';
    let coreQuery = query.trim();
    const prefixMatch = coreQuery.match(/^([A-Za-z0-9,\s&–-]+):\s*(.+)$/);
    if (prefixMatch && prefixMatch[1].length < 35) {
      preferredSubject = prefixMatch[1].trim().toLowerCase();
      coreQuery = prefixMatch[2].trim();
    }

    const stopWords = new Set([
      'what', 'when', 'where', 'which', 'who', 'whom', 'whose', 'why', 'how',
      'the', 'and', 'for', 'with', 'from', 'that', 'this', 'these', 'those', 'is', 'are', 'in', 'of',
      'explain', 'describe', 'discuss', 'state', 'identify', 'name', 'outline', 'detail', 'solve',
      'calculate', 'using', 'between', 'give', 'list', 'show', 'acts', 'much', 'about', 'your',
      'process', 'processes', 'processing', 'steps', 'definition', 'define', 'meaning', 'concept',
      'concepts', 'tell', 'write', 'notes', 'answer', 'answers', 'work', 'works', 'working',
      'does', 'did', 'done', 'can', 'could', 'would', 'should', 'will',
      'need', 'help', 'homework', 'please', 'assist', 'assistance', 'assignment', 'assignments',
      'study', 'studying', 'tutor', 'schoolwork', 'want', 'got', 'have', 'some', 'today'
    ]);

    // Comparison words should be ignored as search target unless query specifically asks for potential difference
    if (!coreQuery.toLowerCase().includes('potential difference') && !coreQuery.toLowerCase().includes('common difference')) {
      stopWords.add('difference');
      stopWords.add('differences');
      stopWords.add('distinguish');
      stopWords.add('compare');
      stopWords.add('contrast');
      stopWords.add('versus');
    }

    const words = coreQuery
      .toLowerCase()
      .split(/[^a-zA-Z0-9]+/)
      .filter((w) => w.length > 2 && !stopWords.has(w));

    const effectiveWords = words;

    if (effectiveWords.length === 0) {
      return { results: [], queryWords: [] };
    }

    const normLevel = this.normalizeLevel(level);

    // STRICT LEVEL & COUNTRY FILTERING:
    // Primary ONLY matches Primary / Grade 7
    // O-Level ONLY matches O-Level (Forms 1 - 4)
    // A-Level ONLY matches A-Level (Forms 5 - 6)
    // Tertiary ONLY matches Tertiary
    // Non-Zimbabwe accounts exclude Zimbabwe-only data and heritage modules
    const candidates = this.chunks.filter((c) => {
      if (!isZim && this.isZimbabweSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      if (!isBw && this.isBotswanaSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      if (!isZa && this.isSouthAfricaSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      if (!isNg && this.isNigeriaSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      if (!isKe && this.isKenyaSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      if (!isZm && this.isZambiaSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      const cLevel = this.normalizeLevel(c.level);
      if (normLevel === 'primary') {
        return cLevel === 'primary' || cLevel === 'grade7';
      }
      if (normLevel === 'alevel') {
        return cLevel === 'alevel';
      }
      if (normLevel === 'olevel') {
        return cLevel === 'olevel';
      }
      if (normLevel === 'tertiary') {
        return cLevel === 'tertiary';
      }
      if (normLevel === 'all') {
        return true;
      }
      return cLevel === normLevel;
    });

    const scored: ScoredChunk[] = [];

    const qLower = coreQuery.toLowerCase();
    const isPersonQuery = qLower.includes('who') || qLower.includes('biography') || qLower.includes('profile') || qLower.includes('about');

    for (const chunk of candidates) {
      let score = 0;
      const matchedWords = new Set<string>();
      const topicLower = chunk.topic.toLowerCase();
      const subjectLower = chunk.subject.toLowerCase();
      const contentLower = chunk.content.toLowerCase();
      const kwLower = chunk.keywords.map((k) => k.toLowerCase());

      // Subject preference boost if prefix was provided
      if (preferredSubject && (subjectLower.includes(preferredSubject) || preferredSubject.includes(subjectLower))) {
        score += 60;
      }

      // Demote generic syllabus scope and meta overviews so specific factual topics win
      if (topicLower.includes('syllabus scope') || topicLower.includes('study guide') || topicLower.includes('scheme of work')) {
        score -= 150;
      }

      // Bigram and exact phrase matching boost for precise syllabus topic matching
      for (let i = 0; i < effectiveWords.length - 1; i++) {
        const bigram = `${effectiveWords[i]} ${effectiveWords[i + 1]}`;
        if (topicLower.includes(bigram)) {
          score += 300;
        } else if (kwLower.some((k) => k.includes(bigram))) {
          score += 200;
        } else if (contentLower.includes(bigram)) {
          score += 80;
        }
      }

      // Exact phrase match from coreQuery
      if (coreQuery.length > 5 && topicLower.includes(coreQuery.toLowerCase())) {
        score += 400;
      }

      for (const word of effectiveWords) {
        const stemmed = this.stem(word);
        let wordMatched = false;
        const isShortWord = word.length <= 4;
        const matchesTopic = isShortWord
          ? new RegExp(`\\b${word}\\b`, 'i').test(topicLower)
          : (topicLower.includes(word) || topicLower.includes(stemmed));

        // Direct topic match is the highest relevance signal
        if (matchesTopic) {
          score += 140;
          wordMatched = true;
          if (topicLower.startsWith(word) || topicLower.endsWith(word)) score += 30;
        }
        if (kwLower.some((k) => k === word || (!isShortWord && k.includes(word)))) {
          score += 70;
          wordMatched = true;
        }
        if (isShortWord ? new RegExp(`\\b${word}\\b`, 'i').test(contentLower) : contentLower.includes(word)) {
          score += 25;
          wordMatched = true;
        }
        if (subjectLower.includes(word)) {
          score += 15;
          wordMatched = true;
        }

        if (wordMatched) matchedWords.add(word);
      }

      // Exact biographical query boost for historical and national figures
      if (isPersonQuery && (topicLower.includes('biography') || topicLower.includes('profile') || topicLower.includes('cde ') || topicLower.includes('king '))) {
        for (const word of effectiveWords) {
          if (topicLower.includes(word)) {
            score += 150;
          }
        }
      }

      const threshold = effectiveWords.length <= 2 ? 1 : Math.max(2, Math.floor(effectiveWords.length * 0.5));
      if (score >= 20 && matchedWords.size >= threshold) {
        scored.push({ chunk, score, matchedWords });
      }
    }

    // 2. Search across indexed syllabus topics filtered by level and account country
    const indexCandidates = this.assetsIndex.filter((item) => {
      if (!isZim && this.isZimbabweSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
        return false;
      }
      if (!isBw && this.isBotswanaSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
        return false;
      }
      if (!isZa && this.isSouthAfricaSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
        return false;
      }
      if (!isNg && this.isNigeriaSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
        return false;
      }
      if (!isKe && this.isKenyaSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
        return false;
      }
      if (!isZm && this.isZambiaSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
        return false;
      }
      const cLevel = this.normalizeLevel(item.l);
      if (normLevel === 'primary') return cLevel === 'primary' || cLevel === 'grade7';
      if (normLevel === 'alevel') return cLevel === 'alevel';
      if (normLevel === 'olevel') return cLevel === 'olevel';
      if (normLevel === 'tertiary') return cLevel === 'tertiary';
      if (normLevel === 'all') return true;
      return cLevel === normLevel;
    });

    interface ScoredAssetMatch {
      item: AssetKnowledgeIndexItem;
      score: number;
      matchedWords: Set<string>;
    }
    const scoredAssetMatches: ScoredAssetMatch[] = [];

    for (const item of indexCandidates) {
      let score = 0;
      const matchedWords = new Set<string>();
      const topicLower = item.t.toLowerCase();
      const subjectLower = item.s.toLowerCase();
      const snipLower = item.snip.toLowerCase();
      const kwLower = (item.kw || []).map((k) => k.toLowerCase());

      if (preferredSubject && (subjectLower.includes(preferredSubject) || preferredSubject.includes(subjectLower))) {
        score += 60;
      }

      if (topicLower.includes('syllabus scope') || topicLower.includes('study guide') || topicLower.includes('scheme of work')) {
        score -= 150;
      }

      // Exact phrase match from coreQuery
      if (coreQuery.length > 5 && topicLower.includes(coreQuery.toLowerCase())) {
        score += 450;
      }

      // Bigram matching
      for (let i = 0; i < effectiveWords.length - 1; i++) {
        const bigram = `${effectiveWords[i]} ${effectiveWords[i + 1]}`;
        if (topicLower.includes(bigram)) {
          score += 320;
        } else if (kwLower.some((k) => k.includes(bigram))) {
          score += 200;
        } else if (snipLower.includes(bigram)) {
          score += 80;
        }
      }

      for (const word of effectiveWords) {
        const stemmed = this.stem(word);
        let wordMatched = false;
        const isShortWord = word.length <= 4;
        const matchesTopic = isShortWord
          ? new RegExp(`\\b${word}\\b`, 'i').test(topicLower)
          : (topicLower.includes(word) || topicLower.includes(stemmed));

        if (matchesTopic) {
          score += 150;
          wordMatched = true;
          if (topicLower.startsWith(word) || topicLower.endsWith(word)) score += 30;
        }
        if (kwLower.some((k) => k === word || (!isShortWord && k.includes(word)))) {
          score += 75;
          wordMatched = true;
        }
        if (isShortWord ? new RegExp(`\\b${word}\\b`, 'i').test(snipLower) : snipLower.includes(word)) {
          score += 30;
          wordMatched = true;
        }
        if (subjectLower.includes(word)) {
          score += 20;
          wordMatched = true;
        }

        if (wordMatched) matchedWords.add(word);
      }

      // Exact biographical boost
      if (isPersonQuery && (topicLower.includes('biography') || topicLower.includes('profile') || topicLower.includes('cde ') || topicLower.includes('king '))) {
        for (const word of effectiveWords) {
          if (topicLower.includes(word)) {
            score += 150;
          }
        }
      }

      const threshold = effectiveWords.length <= 2 ? 1 : Math.max(2, Math.floor(effectiveWords.length * 0.5));
      if (score >= 40 && matchedWords.size >= threshold) {
        scoredAssetMatches.push({ item, score, matchedWords });
      }
    }

    scoredAssetMatches.sort((a, b) => b.score - a.score);

    // For the top matching asset items, resolve their full in-depth content from the JSON asset file
    for (const match of scoredAssetMatches.slice(0, 3)) {
      const fullContent = await this.loadAssetFileContent(match.item.f, match.item.idx, match.item.snip);
      const syllabusPrefix = isZim ? 'ZIMSEC Syllabus' : isBw ? 'BEC Syllabus' : isZa ? 'DBE CAPS Syllabus' : isNg ? 'WAEC / NERDC Syllabus' : isKe ? 'KNEC / KICD Syllabus' : isZm ? 'ECZ Syllabus' : 'International Syllabus';
      const chunk: KnowledgeChunk = {
        id: match.item.id,
        level: match.item.l,
        subject: match.item.s,
        topic: match.item.t,
        content: fullContent,
        source: `${syllabusPrefix} (${match.item.f.replace('.json', '').replace(/_/g, ' ').replace(/^zimsec\s+/i, '')})`,
        keywords: match.item.kw || [match.item.t.toLowerCase()]
      };
      scored.push({
        chunk,
        score: match.score,
        matchedWords: match.matchedWords
      });
    }

    scored.sort((a, b) => b.score - a.score);
    const topResults = scored.slice(0, 5).map((item) => ({
      ...item,
      chunk: this.sanitizeChunkForCountry(item.chunk, isZim, isBw, isZa, isNg, isKe, isZm)
    }));
    const finalResult = { results: topResults, queryWords: effectiveWords };
    this.cache.set(cacheKey, finalResult);
    return finalResult;
  }

  /**
   * Returns subjects specific to the given level.
   * Primary: ZIMSEC Primary Heritage-Based Curriculum.
   * O-Level: ZIMSEC O-Level (Forms 1 - 4).
   * A-Level: ZIMSEC Advanced Level (Forms 5 - 6).
   */
  public static standardizeOLevelSubject(raw?: string, topic?: string, isBw: boolean = false, isZa: boolean = false): string {
    const s = (raw || '').toLowerCase();
    const t = (topic || '').toLowerCase();
    if (isZa) {
      if (s === 'social sciences') return 'Social Sciences';
      if (s === 'natural sciences') return 'Natural Sciences';
      if (s === 'economic & management sciences') return 'Economic & Management Sciences';
      if (s === 'technology') return 'Technology';
      if (s === 'life orientation') return 'Life Orientation';
      if (s.includes('combined science') || s.includes('general science')) return 'Natural Sciences';
      if (s.includes('account') || s.includes('commerce') || s.includes('business') || t.includes('ledger') || t.includes('balance sheet')) {
        return 'Economic & Management Sciences';
      }
      if (
        s.includes('design') ||
        s.includes('textile') ||
        s.includes('wood technology') ||
        s.includes('metal technology') ||
        s.includes('building technology') ||
        s.includes('food technology') ||
        s.includes('technical')
      ) {
        return 'Technology';
      }
    }
    if (isBw) {
      if (s.includes('setswana')) return 'Setswana';
      if (s.includes('moral')) return 'Moral Education';
      if (s.includes('social studies') || s.includes('civic')) return 'Social Studies';
      if (
        s.includes('design') ||
        s.includes('textile') ||
        s.includes('wood technology') ||
        s.includes('metal technology') ||
        s.includes('building technology') ||
        s.includes('food technology') ||
        s.includes('technical')
      ) {
        return 'Design & Technology';
      }
      if (s.includes('combined science') || s.includes('general science') || s.includes('integrated science')) {
        return 'Integrated Science';
      }
      if (s.includes('account') || s.includes('commerce') || s.includes('business') || t.includes('ledger') || t.includes('balance sheet')) {
        return 'Commerce & Accounting';
      }
    }
    if (s.includes('bio') || t.includes('photosynthesis') || t.includes('cell') || t.includes('enzyme') || t.includes('digestion') || t.includes('genetics') || t.includes('circulation')) {
      if (!s.includes('combined') && !s.includes('integrated') && !s.includes('natural science')) return 'Biology';
    }
    if (s.includes('chem') || t.includes('periodic table') || t.includes('atomic') || t.includes('electrolysis') || t.includes('mole')) {
      if (!s.includes('combined') && !s.includes('integrated') && !s.includes('natural science')) return 'Chemistry';
    }
    if (s.includes('physic') || t.includes('circuit') || t.includes('optics') || t.includes('electricity') || t.includes('wave')) {
      if (!s.includes('combined') && !s.includes('integrated') && !s.includes('natural science')) return 'Physics';
    }
    if (s.includes('combined science') || s.includes('general science') || s.includes('integrated science')) {
      return isBw ? 'Integrated Science' : isZa ? 'Natural Sciences' : 'Combined Science';
    }
    if (s.includes('textile')) return isBw ? 'Design & Technology' : isZa ? 'Technology' : 'Textile Technology and Design';
    if (
      s.includes('wood technology') ||
      s.includes('metal technology') ||
      s.includes('building technology') ||
      s.includes('food technology') ||
      s.includes('technical graphics') ||
      s.includes('design and technology') ||
      s.includes('design & technology')
    ) {
      return isBw ? 'Design & Technology' : isZa ? 'Technology' : 'Technical & Vocational Education';
    }
    if (s.includes('heritage') || s.includes('curriculum overview')) return 'Heritage Studies';
    if (s.includes('religious') || s.includes('fareme')) return 'Family & Religious Studies';
    if (s.includes('agric') || t.includes('soil') || t.includes('crop') || t.includes('livestock') || t.includes('nitrogen')) return 'Agriculture';
    if (s.includes('geog') || t.includes('weather') || t.includes('river') || t.includes('rock') || t.includes('plate') || t.includes('water cycle')) return 'Geography';
    if (s.includes('hist') || t.includes('chimurenga') || t.includes('mutapa') || t.includes('great zimbabwe')) return 'History';
    if (s.includes('math') || t.includes('algebra') || t.includes('geometry') || t.includes('trigonometry') || t.includes('circle') || t.includes('bearing')) return 'Mathematics';
    if (s.includes('english') || s.includes('literature') || t.includes('comprehension') || t.includes('composition') || t.includes('grammar')) return 'English Language';
    if (s.includes('account') || s.includes('commerce') || s.includes('business') || t.includes('ledger') || t.includes('balance sheet')) {
      return isBw ? 'Commerce & Accounting' : isZa ? 'Economic & Management Sciences' : 'Commerce & Accounts';
    }
    if (s.includes('comput') || s.includes('ict') || t.includes('algorithm') || t.includes('logic') || t.includes('cpu')) return 'Computer Science';
    if (s.includes('shona') || s.includes('ndebele') || s.includes('indigenous')) return 'Shona';
    return isBw ? 'Integrated Science' : isZa ? 'Natural Sciences' : 'Combined Science';
  }

  public static standardizeALevelSubject(raw?: string, topic?: string, isBw: boolean = false, isZa: boolean = false): string {
    const s = (raw || '').toLowerCase();
    const t = (topic || '').toLowerCase();
    if (isZa) {
      if (s === 'mathematical literacy') return 'Mathematical Literacy';
      if (s === 'physical sciences') return 'Physical Sciences';
      if (s === 'life sciences') return 'Life Sciences';
      if (s === 'life orientation') return 'Life Orientation';
      if (s === 'social sciences') return 'Geography';
      if (s === 'mathematics') return 'Mathematics';
      if (s === 'accounting') return 'Accounting';
      if (s === 'economics & business studies') return 'Economics';
      if (s === 'history & geography') return 'History';
    }
    if (isBw) {
      if (s.includes('development studies') || s.includes('dev studies')) return 'Development Studies';
      if (s.includes('double science')) return 'Double Science';
      if (s.includes('setswana')) return 'Setswana';
      if (s.includes('agric')) return 'Agriculture';
    }
    if (!isBw && !isZa && (s.includes('heritage') || s.includes('curriculum overview'))) return 'Heritage Studies';
    if (s.includes('stat') || t.includes('hypothesis') || t.includes('distribution')) return 'Statistics';
    if (s.includes('math') || t.includes('calculus') || t.includes('algebra') || t.includes('differential') || t.includes('integral')) {
      return isZa ? 'Mathematics' : 'Pure Mathematics';
    }
    if (s.includes('bio') || t.includes('respiration') || t.includes('calvin') || t.includes('photosynthesis') || t.includes('macromolecule')) return 'Biology';
    if (s.includes('chem') || t.includes('born-haber') || t.includes('equilibrium') || t.includes('energetics') || t.includes('organic')) return 'Chemistry';
    if (s.includes('physic') || t.includes('shm') || t.includes('gravitational') || t.includes('circular') || t.includes('quantum')) return 'Physics';
    if (s.includes('geog') || t.includes('hydrology') || t.includes('hydrograph') || t.includes('atmosphere')) return 'Geography';
    if (s.includes('hist') || t.includes('bismarck') || t.includes('berlin') || t.includes('war') || t.includes('imperialism')) return 'History';
    if (s.includes('account') || t.includes('cash flow') || t.includes('ias 7')) return 'Accounting';
    if (s.includes('econ') || t.includes('market') || t.includes('monopoly') || t.includes('elasticity')) return 'Economics';
    if (s.includes('business') || t.includes('marketing') || t.includes('management')) return 'Business Studies';
    if (s.includes('literature') || s.includes('english')) return 'Literature in English';
    if (s.includes('divinity') || s.includes('religion')) return 'Divinity';
    if (s.includes('shona')) return 'Shona';
    if (s.includes('sociology')) return 'Sociology';
    if (
      s.includes('technical') ||
      s.includes('wood') ||
      s.includes('metal') ||
      s.includes('building') ||
      s.includes('food') ||
      s.includes('textile') ||
      s.includes('design')
    ) {
      return 'Technical & Vocational Education';
    }
    return isZa ? 'Mathematics' : 'Pure Mathematics';
  }

  private static matchesRequestedSubject(
    normLevel: string,
    subLower: string,
    itemSub: string,
    itemFile: string
  ): boolean {
    const s = itemSub.toLowerCase().trim();
    const f = itemFile.toLowerCase();

    if (s === subLower) return true;

    if (normLevel === 'primary') {
      if (subLower === 'english') return s === 'english' || s === 'english language';
      if (subLower === 'mathematics') return s === 'mathematics';
      if (subLower === 'shona') return (s.includes('shona') || s.includes('chishona')) && !s.includes('ndebele');
      if (subLower === 'isindebele') return s.includes('ndebele');
      if (subLower === 'setswana') return s.includes('setswana');
      if (subLower === 'physical edu & arts' || subLower === 'capa') {
        return (
          s.includes('capa') ||
          s.includes('physical') ||
          s.includes('arts') ||
          s.includes('music') ||
          s.includes('mass displays') ||
          s.includes('performing')
        );
      }
      if (subLower === 'social science' || subLower === 'social studies' || subLower === 'social sciences') {
        return (
          s.includes('social') ||
          s.includes('heritage') ||
          s.includes('fareme') ||
          s.includes('religious') ||
          s.includes('religion') ||
          s.includes('general knowledge') ||
          s.includes('civics')
        );
      }
      if (subLower === 'languages (isizulu & afrikaans)') {
        return s.includes('isizulu') || s.includes('afrikaans') || s.includes('languages');
      }
      if (subLower === 'economic & management sciences') {
        return s.includes('economic') || s.includes('ems');
      }
      if (subLower === 'natural sciences & technology') {
        return (s.includes('science') || s.includes('tech') || s.includes('ict')) && !s.includes('social');
      }
      if (subLower === 'science') {
        return (s.includes('science') || s.includes('ict') || s.includes('tech')) && !s.includes('social') && !s.includes('agri');
      }
      if (subLower === 'agriculture') {
        return s.includes('agri');
      }
      if (subLower === 'agric, science & tech') {
        return (
          (s.includes('agri') ||
            s.includes('science') ||
            s.includes('ict') ||
            s.includes('technology') ||
            s.includes('computer')) &&
          !s.includes('social') &&
          !s.includes('textile')
        );
      }
      return false;
    }

    if (normLevel === 'olevel') {
      if (subLower === 'biology') return s === 'biology';
      if (subLower === 'combined science' || subLower === 'integrated science' || subLower === 'natural sciences') {
        return s === 'combined science' || s === 'general science' || s === 'integrated science' || s === 'natural sciences';
      }
      if (subLower === 'mathematics') return s === 'mathematics';
      if (subLower === 'chemistry') return s === 'chemistry';
      if (subLower === 'physics') return s === 'physics';
      if (subLower === 'geography') return s.startsWith('geography');
      if (subLower === 'history') return s.startsWith('history');
      if (subLower === 'heritage studies') return s === 'heritage studies' || s === 'curriculum overview';
      if (subLower === 'social studies') return s === 'social studies';
      if (subLower === 'social sciences') return s === 'social sciences';
      if (subLower === 'life orientation') return s === 'life orientation';
      if (subLower === 'moral education') return s === 'moral education';
      if (subLower === 'setswana') return s === 'setswana';
      if (subLower === 'family & religious studies') {
        return s === 'family and religious studies' || s === 'religious studies';
      }
      if (subLower === 'agriculture') return s === 'agriculture' && !f.includes('zimsec_tve');
      if (subLower === 'english language') {
        return s === 'english language' || s === 'literature' || s === 'literature in english';
      }
      if (
        subLower === 'commerce & accounts' ||
        subLower === 'commerce & accounting' ||
        subLower === 'economic & management sciences'
      ) {
        return (
          s === 'commerce' ||
          s === 'principles of accounting' ||
          s === 'principles of accounts' ||
          s === 'commerce & accounting' ||
          s === 'economic & management sciences'
        );
      }
      if (subLower === 'computer science') return s === 'computer science' && !f.includes('zimsec_tve');
      if (subLower === 'textile technology and design') return s === 'textile technology and design';
      if (subLower === 'technical & vocational education' || subLower === 'design & technology' || subLower === 'technology') {
        return (
          f.includes('zimsec_tve') ||
          s.includes('technical graphics') ||
          s.includes('wood technology') ||
          s.includes('metal technology') ||
          s.includes('building technology') ||
          s.includes('food technology') ||
          s === 'design and technology' ||
          s === 'design & technology' ||
          s === 'technology' ||
          s === 'textile technology and design'
        );
      }
      if (subLower === 'shona') return s === 'shona' || s === 'chishona';
      return false;
    }

    if (normLevel === 'alevel') {
      if (subLower === 'pure mathematics' || subLower === 'mathematics') {
        return s === 'pure mathematics' || s === 'mathematics';
      }
      if (subLower === 'mathematical literacy') return s === 'mathematical literacy';
      if (subLower === 'physical sciences') return s === 'physical sciences' || s === 'physics' || s === 'chemistry';
      if (subLower === 'life sciences') return s === 'life sciences' || s === 'biology';
      if (subLower === 'life orientation') return s === 'life orientation';
      if (subLower === 'literature in english') return s === 'literature in english' || s === 'english literature';
      if (subLower === 'accounting') return s === 'accounting' || s === 'principles of accounts';
      if (subLower === 'economics') return s === 'economics' || s === 'economics & business studies';
      if (subLower === 'business studies') return s === 'business studies' || s === 'economics & business studies';
      if (subLower === 'geography') return s === 'geography' || s === 'history & geography' || s === 'social sciences';
      if (subLower === 'history') return s === 'history' || s === 'history & geography';
      if (subLower === 'development studies') return s === 'development studies';
      if (subLower === 'double science') return s === 'double science';
      if (subLower === 'setswana') return s === 'setswana';
      if (subLower === 'agriculture') return s === 'agriculture';
      if (subLower === 'technical & vocational education') {
        return f.includes('zimsec_tve') && !['agriculture', 'computer science'].includes(s);
      }
      return s === subLower;
    }

    return s === subLower;
  }

  /**
   * Returns subjects specific to the given level and selected country curriculum.
   * Zimbabwe accounts see full ZIMSEC Primary (with IsiNdebele & ChiShona), O-Level, A-Level & Tertiary subjects.
   * Botswana accounts see authentic BEC PSLE, JCE, BGCSE, and BQA Tertiary subjects.
   * South Africa accounts see authentic DBE CAPS GET (Gr 1–7, Gr 8–9), FET/NSC Matric (Gr 10–12), and SAQA Tertiary subjects.
   */
  static async getSubjects(level: string, country?: string): Promise<string[]> {
    if (!StorageManager.hasCountryCurriculumPack(country)) {
      return [];
    }
    await this.load();
    const normLevel = this.normalizeLevel(level);
    const isZim = StorageManager.isZimbabweAccount(country);
    const isBw = StorageManager.isBotswanaAccount(country);
    const isZa = StorageManager.isSouthAfricaAccount(country);
    const isNg = StorageManager.isNigeriaAccount(country);
    const isKe = StorageManager.isKenyaAccount(country);
    const isZm = StorageManager.isZambiaAccount(country);

    if (normLevel === 'primary') {
      if (isNg) {
        return [
          'English',
          'Mathematics',
          'Basic Science & Technology',
          'Social Studies',
          'Civic Education'
        ];
      }
      if (isKe) {
        return [
          'English',
          'Kiswahili',
          'Mathematics',
          'Social Studies',
          'Geography'
        ];
      }
      if (isZm) {
        return [
          'English',
          'Mathematics',
          'Integrated Science',
          'Civic Education',
          'Geography'
        ];
      }
      if (isZa) {
        return [
          'English',
          'Languages (isiZulu & Afrikaans)',
          'Mathematics',
          'Natural Sciences & Technology',
          'Social Sciences',
          'Economic & Management Sciences',
          'Physical Edu & Arts'
        ];
      }
      if (isBw) {
        return [
          'English',
          'Setswana',
          'Mathematics',
          'Science',
          'Agriculture',
          'Social Studies',
          'CAPA'
        ];
      }
      return isZim
        ? [
            'English',
            'Mathematics',
            'Agric, Science & Tech',
            'Shona',
            'IsiNdebele',
            'Social Science',
            'Physical Edu & Arts'
          ]
        : [
            'English',
            'Mathematics',
            'Agric, Science & Tech',
            'Physical Edu & Arts'
          ];
    }

    if (normLevel === 'olevel') {
      if (isNg) {
        return [
          'Civic Education',
          'Agricultural Science',
          'Social Studies',
          'Biology',
          'Chemistry',
          'Physics',
          'Mathematics',
          'English Language',
          'Geography',
          'History',
          'Computer Science'
        ];
      }
      if (isKe) {
        return [
          'Integrated Science',
          'Agriculture',
          'Social Studies',
          'Geography',
          'Biology',
          'Chemistry',
          'Physics',
          'Mathematics',
          'English Language',
          'History',
          'Computer Science'
        ];
      }
      if (isZm) {
        return [
          'Integrated Science',
          'Social Studies',
          'Civic Education',
          'Geography',
          'Biology',
          'Chemistry',
          'Physics',
          'Mathematics',
          'English Language',
          'Agriculture',
          'History',
          'Computer Science'
        ];
      }
      if (isZa) {
        return [
          'Mathematics',
          'Natural Sciences',
          'Economic & Management Sciences',
          'Social Sciences',
          'Technology',
          'Life Orientation',
          'English Language',
          'Biology',
          'Chemistry',
          'Physics',
          'Geography',
          'History',
          'Computer Science'
        ];
      }
      if (isBw) {
        return [
          'Setswana',
          'Social Studies',
          'Moral Education',
          'Integrated Science',
          'Mathematics',
          'English Language',
          'Agriculture',
          'Design & Technology',
          'Commerce & Accounting',
          'Biology',
          'Chemistry',
          'Physics',
          'Geography',
          'History',
          'Computer Science'
        ];
      }
      const base = [
        'Biology',
        'Combined Science',
        'Mathematics',
        'Chemistry',
        'Physics',
        'Geography',
        'History',
        'Agriculture',
        'English Language',
        'Commerce & Accounts',
        'Computer Science',
        'Textile Technology and Design',
        'Technical & Vocational Education'
      ];
      return isZim
        ? [
            ...base.slice(0, 7),
            'Heritage Studies',
            'Family & Religious Studies',
            ...base.slice(7),
            'Shona'
          ]
        : base;
    }

    if (normLevel === 'alevel') {
      if (isNg) {
        return [
          'Biology',
          'Economics',
          'Chemistry',
          'Physics',
          'Pure Mathematics',
          'Geography',
          'History',
          'Accounting',
          'Business Studies',
          'Statistics',
          'Literature in English',
          'Civic Education',
          'Social Studies'
        ];
      }
      if (isKe) {
        return [
          'Biology',
          'Chemistry',
          'Business Studies',
          'Physics',
          'Pure Mathematics',
          'Geography',
          'History',
          'Accounting',
          'Economics',
          'Statistics',
          'Literature in English',
          'Social Studies'
        ];
      }
      if (isZm) {
        return [
          'Civic Education',
          'Geography',
          'Pure Mathematics',
          'Biology',
          'Chemistry',
          'Physics',
          'History',
          'Accounting',
          'Economics',
          'Business Studies',
          'Statistics',
          'Literature in English'
        ];
      }
      if (isZa) {
        return [
          'Mathematics',
          'Mathematical Literacy',
          'Physical Sciences',
          'Life Sciences',
          'Accounting',
          'Economics',
          'Business Studies',
          'History',
          'Geography',
          'Life Orientation',
          'Biology',
          'Chemistry',
          'Physics',
          'Statistics',
          'Literature in English'
        ];
      }
      if (isBw) {
        return [
          'Development Studies',
          'Setswana',
          'Double Science',
          'Pure Mathematics',
          'Biology',
          'Chemistry',
          'Physics',
          'Geography',
          'History',
          'Agriculture',
          'Accounting',
          'Economics',
          'Business Studies',
          'Statistics',
          'Literature in English',
          'Sociology'
        ];
      }
      const base = [
        'Pure Mathematics',
        'Biology',
        'Chemistry',
        'Physics',
        'Geography',
        'History',
        'Accounting',
        'Economics',
        'Business Studies',
        'Statistics',
        'Literature in English',
        'Divinity',
        'Sociology',
        'Technical & Vocational Education'
      ];
      return isZim ? [...base.slice(0, 6), 'Heritage Studies', ...base.slice(6, 12), 'Shona', ...base.slice(12)] : base;
    }

    if (normLevel === 'tertiary') {
      return [
        'Business Administration',
        'Computer Science & Engineering',
        'Economics & Commerce',
        'Education & Pedagogy',
        'Law & Jurisprudence',
        'Medicine & Health Sciences',
        'Social Sciences'
      ];
    }

    return isBw
      ? ['Integrated Science', 'Mathematics', 'Geography', 'History', 'English Language', 'Setswana']
      : isZa
      ? ['Mathematics', 'Physical Sciences', 'Life Sciences', 'Accounting', 'Geography', 'History']
      : ['Combined Science', 'Mathematics', 'Geography', 'History', 'English Language'];
  }

  /**
   * Retrieves comprehensive study modules and substantial textbook notes for the selected subject and country.
   * Excludes single-sentence dictionary definitions and isolates Zimbabwe, Botswana & South Africa packs mutually.
   */
  static async getTopics(level: string, subject: string, country?: string): Promise<KnowledgeChunk[]> {
    if (!StorageManager.hasCountryCurriculumPack(country)) {
      return [];
    }
    await this.load();
    const normLevel = this.normalizeLevel(level);
    const subLower = subject.toLowerCase().trim();
    const isZim = StorageManager.isZimbabweAccount(country);
    const isBw = StorageManager.isBotswanaAccount(country);
    const isZa = StorageManager.isSouthAfricaAccount(country);
    const isNg = StorageManager.isNigeriaAccount(country);
    const isKe = StorageManager.isKenyaAccount(country);
    const isZm = StorageManager.isZambiaAccount(country);
    const isPanAfricanPacked = isNg || isKe || isZm;

    // 1. Pick from COMPREHENSIVE_STUDY_PACKS (high-depth textbook lessons with visual diagrams)
    const primaryPacks = (COMPREHENSIVE_STUDY_PACKS as KnowledgeChunk[]).filter((p) => {
      const pLvl = this.normalizeLevel(p.level);
      if (pLvl !== normLevel) return false;
      if (!isZim && this.isZimbabweSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
        return false;
      }
      if (!isBw && this.isBotswanaSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
        return false;
      }
      if (!isZa && this.isSouthAfricaSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
        return false;
      }
      if (!isNg && this.isNigeriaSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
        return false;
      }
      if (!isKe && this.isKenyaSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
        return false;
      }
      if (!isZm && this.isZambiaSpecificItem({ id: p.id, subject: p.subject, topic: p.topic, source: p.source })) {
        return false;
      }
      if (isBw) {
        const mapped = normLevel === 'primary'
          ? this.standardizePrimarySubject(p.subject, true, false)
          : normLevel === 'olevel'
          ? this.standardizeOLevelSubject(p.subject, p.topic, true, false)
          : normLevel === 'alevel'
          ? this.standardizeALevelSubject(p.subject, p.topic, true, false)
          : p.subject;
        return mapped.toLowerCase() === subLower;
      }
      if (isZa) {
        const mapped = normLevel === 'primary'
          ? this.standardizePrimarySubject(p.subject, false, true)
          : normLevel === 'olevel'
          ? this.standardizeOLevelSubject(p.subject, p.topic, false, true)
          : normLevel === 'alevel'
          ? this.standardizeALevelSubject(p.subject, p.topic, false, true)
          : p.subject;
        if (mapped.toLowerCase() === subLower) return true;
        if (subLower === 'physical sciences' && (p.subject.toLowerCase() === 'physics' || p.subject.toLowerCase() === 'chemistry')) return true;
        if (subLower === 'life sciences' && p.subject.toLowerCase() === 'biology') return true;
        if (subLower === 'pure mathematics' && p.subject.toLowerCase() === 'pure mathematics') return true;
        return false;
      }
      return p.subject.toLowerCase() === subLower;
    });

    // 2. Pick substantial chunks from this.chunks (exclude 1-sentence dictionary definitions)
    const extraChunks = this.chunks.filter((c) => {
      const cLvl = this.normalizeLevel(c.level);
      if (cLvl !== normLevel) return false;
      if (c.id.startsWith('glossary_') || c.content.length < 300) return false;
      if (!isZim && this.isZimbabweSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      if (!isBw && this.isBotswanaSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      if (!isZa && this.isSouthAfricaSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      if (!isNg && this.isNigeriaSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      if (!isKe && this.isKenyaSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }
      if (!isZm && this.isZambiaSpecificItem({ id: c.id, subject: c.subject, topic: c.topic, source: c.source })) {
        return false;
      }

      if (isPanAfricanPacked && c.subject.toLowerCase() === subLower) {
        return true;
      }

      if (isZa) {
        const csLower = c.subject.toLowerCase();
        if (subLower === 'business studies' && csLower === 'economics & business studies') return true;
        if (subLower === 'geography' && (csLower === 'history & geography' || csLower === 'social sciences')) return true;
        if (subLower === 'history' && csLower === 'history & geography') return true;
        if (subLower === 'law & jurisprudence' && csLower === 'law') return true;
        if (subLower === 'economics & commerce' && csLower === 'economics & tvet engineering') return true;
        if (subLower === 'physics' && csLower === 'physical sciences') return true;
        if (subLower === 'chemistry' && csLower === 'physical sciences') return true;
        if (subLower === 'biology' && csLower === 'life sciences') return true;
      }

      let stdSubj = c.subject;
      if (normLevel === 'primary') {
        stdSubj = this.standardizePrimarySubject(c.subject, isBw, isZa);
      } else if (normLevel === 'olevel') {
        stdSubj = this.standardizeOLevelSubject(c.subject, c.topic, isBw, isZa);
      } else if (normLevel === 'alevel') {
        stdSubj = this.standardizeALevelSubject(c.subject, c.topic, isBw, isZa);
      }

      return stdSubj.toLowerCase() === subLower;
    });

    // 3. Draw matching topics from all indexed syllabus asset files (excluding exam banks & universal dictionary)
    const isAlevelTve =
      !isBw && !isZa && !isPanAfricanPacked && normLevel === 'alevel' && subLower === 'technical & vocational education';
    const indexMatches = this.assetsIndex
      .filter((item) => {
        const fLower = item.f.toLowerCase();
        if (fLower.includes('exam_bank') || fLower === 'zimsec_universal_glossary_terms.json') {
          return false;
        }
        if (!isZim && this.isZimbabweSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
          return false;
        }
        if (!isBw && this.isBotswanaSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
          return false;
        }
        if (!isZa && this.isSouthAfricaSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
          return false;
        }
        if (!isNg && this.isNigeriaSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
          return false;
        }
        if (!isKe && this.isKenyaSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
          return false;
        }
        if (!isZm && this.isZambiaSpecificItem({ id: item.id, subject: item.s, topic: item.t, file: item.f })) {
          return false;
        }
        const cLvl = this.normalizeLevel(item.l);
        if (isAlevelTve) {
          if (!fLower.includes('zimsec_tve')) return false;
        } else if (cLvl !== normLevel) {
          return false;
        }
        return this.matchesRequestedSubject(normLevel, subLower, item.s, item.f);
      })
      .slice(0, 250)
      .map((item) => ({
        id: item.id,
        level: item.l,
        subject: subject,
        topic: item.t,
        content: item.snip,
        summary: item.snip,
        source: `${isZim ? 'ZIMSEC Syllabus' : isBw ? 'BEC Syllabus' : isZa ? 'DBE CAPS Syllabus' : isNg ? 'WAEC / NERDC Syllabus' : isKe ? 'KNEC / KICD Syllabus' : isZm ? 'ECZ Syllabus' : 'International Syllabus'} (${item.f.replace('.json', '').replace(/_/g, ' ').replace(/^zimsec\s+/i, '')})`,
        keywords: item.kw || [item.t.toLowerCase()],
        assetFile: item.f,
        assetIdx: item.idx
      }));

    // Deduplicate by topic title
    const seenTopics = new Set<string>();
    const results: KnowledgeChunk[] = [];

    for (const item of [...primaryPacks, ...extraChunks, ...indexMatches]) {
      const sanitized = this.sanitizeChunkForCountry(item, isZim, isBw, isZa, isNg, isKe, isZm);
      const normTopic = sanitized.topic.toLowerCase().trim();
      if (!seenTopics.has(normTopic)) {
        seenTopics.add(normTopic);
        results.push(sanitized);
      }
    }

    return results;
  }
}
