import type { ExamManifestItem, ExamPaper, KnowledgeChunk } from '../types';

export interface KenyaHighYieldItem {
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

export const KENYA_ENCYCLOPEDIA_ENTRIES = [
  {
    id: 'ke_enc_cbc_kcse',
    subject: 'Social Studies',
    topic: 'Kenya Competency-Based Curriculum (CBC 2-6-3-3-3) & KNEC KCSE System',
    levels: ['Primary', 'O-Level', 'A-Level', 'Tertiary'],
    keywords: ['kenya', 'cbc', 'kcse', 'knec', 'kpsea', 'kjsea', '2-6-3-3-3', 'senior school'],
    content: `### Kenya Education Structure: CBC (2-6-3-3-3) & KNEC
1. **Early Years & Primary (2 + 6 Years):** Pre-Primary (PP1–PP2) and Primary Grades 1–6 culminating in **KPSEA** (Kenya Primary School Education Assessment).
2. **Junior School (Grades 7–9 · KJSEA):** Integrated Science, Mathematics, English, Kiswahili, Pre-Technical Studies, Agriculture & Nutrition, and Social Studies assessed via school-based projects and **KJSEA**.
3. **Senior School (Grades 10–12) & KCSE Pathways:** Three career pathways—**STEM**, **Social Sciences**, and **Arts & Sports Science**—preparing learners for KNEC certification, TVET colleges, and Kenyan universities.`
  },
  {
    id: 'ke_enc_geography_counties',
    subject: 'Geography',
    topic: 'Kenya Physical Geography: 47 Counties, Rift Valley, Geothermal Olkaria & Vision 2030',
    levels: ['Primary', 'O-Level', 'A-Level'],
    keywords: ['kenya', '47 counties', 'rift valley', 'olkaria', 'mount kenya', 'lake victoria', 'tea', 'eac'],
    content: `### Kenya Geography, Resources & Devolution
1. **Physical Features:** Straddles the Equator with the **East African Rift Valley**, **Mount Kenya** ($5,199\\text{ m}$ volcanic peak), **Lake Victoria** (shared freshwater basin), and **Lake Turkana**.
2. **Clean Energy & Economy:** Kenya leads Africa in geothermal electricity (**Olkaria** in Naivasha) alongside hydro power, tea, coffee, horticulture, tourism, and mobile fintech innovation (M-PESA) under **Kenya Vision 2030**.
3. **Devolved Governance:** Under the **2010 Constitution**, Kenya is governed by the National Government and **47 County Governments** anchored in Nairobi (capital) and key hubs Mombasa, Kisumu, Nakuru, and Eldoret.`
  }
];

export const KENYA_CURRICULUM_CHUNKS: KnowledgeChunk[] = [
  {
    id: 'ke_pri_kiswahili_ngeli',
    level: 'Primary',
    subject: 'Kiswahili',
    topic: 'Kiswahili Sarufi: Ngeli za Nomino (A-WA, KI-VI) na Salamu (CBC)',
    source: 'KICD CBC Primary Kiswahili Curriculum',
    keywords: ['kenya', 'kiswahili', 'ngeli', 'sarufi', 'cbc', 'a-wa', 'ki-vi', 'salamu'],
    content: `### Kiswahili CBC: Ngeli za Nomino na Matumizi Bora
1. **Ngeli ya A-WA (Viumbe hai — watu na wanyama):**
   - Umoja hutumia **m-/mw-**, wingi hutumia **wa-**: *Mtoto anasoma -> Watoto wanasoma*; *Mwalimu anafundisha -> Walimu wanafundisha*.
2. **Ngeli ya KI-VI (Vitu):**
   - Umoja hutumia **ki-/ch-**, wingi hutumia **vi-/vy-**: *Kitabu kimepotea -> Vitabu vimepotea*; *Chakula kimeiva -> Vyakula vimeiva*.
3. **Maamkizi ya Heshima:** *"Shikamoo"* (kwa wakubwa) hujibiwa *"Marahaba"*. *"Habari za asubuhi?"* -> *"Nzuri sana."`
  },
  {
    id: 'ke_pri_math_ratios',
    level: 'Primary',
    subject: 'Mathematics',
    topic: 'CBC Fractions, Kenya Shilling (KES) Budgets & Perimeter/Area',
    source: 'KICD CBC Primary Mathematics',
    keywords: ['kenya', 'kes', 'shilling', 'fractions', 'perimeter', 'area', 'kpsea', 'cbc math'],
    content: `### Kenya CBC Primary Mathematics: Budgets, Fractions & Measurement
1. **Budgeting in Kenya Shillings (KES):** Total expenditure subtracted from income gives savings or balance. Always align decimals vertically when adding KES and cents.
2. **Comparing Fractions & Ratios:** Convert to a common denominator before comparing. Example: Divide KES 1,200 between Amina and Kamau in ratio $2:3$: Total parts $= 5$; Amina gets $\\frac{2}{5} \\times 1200 = \\text{KES } 480$, Kamau gets $\\frac{3}{5} \\times 1200 = \\text{KES } 720$.`
  },
  {
    id: 'ke_js_intsci_mixtures',
    level: 'O-Level',
    subject: 'Integrated Science',
    topic: 'Separation of Mixtures, Acids/Bases & Human Reproduction (Junior School)',
    source: 'KICD CBC Junior School Integrated Science',
    keywords: ['kenya', 'integrated science', 'chromatography', 'distillation', 'litmus', 'kjsea'],
    content: `### CBC Junior School Integrated Science: Mixtures & Laboratory Safety
1. **Separating Mixtures:**
   - **Filtration:** Separates insoluble sand/mud from water.
   - **Simple Distillation:** Separates dissolved pure water from salt by boiling and condensing.
   - **Fractional Distillation:** Separates miscible liquids with close boiling points (ethanol $78^\\circ\\text{C}$ and water $100^\\circ\\text{C}$).
   - **Paper Chromatography:** Separates coloured ink dyes based on solubility rates.
2. **Acids & Bases:** Acids ($pH < 7$) turn blue litmus red; alkalis ($pH > 7$) turn red litmus blue.`
  },
  {
    id: 'ke_js_agric_waterharvest',
    level: 'O-Level',
    subject: 'Agriculture',
    topic: 'Soil Conservation, Zai Pits & Water Harvesting in Arid Kenya Counties',
    source: 'KICD CBC Junior School Agriculture & Nutrition',
    keywords: ['kenya', 'zai pits', 'terracing', 'soil erosion', 'water harvesting', 'cbc agriculture'],
    content: `### CBC Agriculture: Soil & Water Conservation Methods
1. **Preventing Soil Erosion on Slopes:**
   - **Fanya Juu Terraces:** Popular across Machakos and Murang'a hills—trenches capture runoff while embankments hold fertile topsoil.
   - **Contour Ploughing & Strip Cropping:** Slows surface water velocity down hillsides.
2. **Arid & Semi-Arid (ASAL) Techniques:** **Zai planting pits** and sunken beds concentrate rainwater and manure directly around sorghum, millet, and cowpea roots.`
  },
  {
    id: 'ke_kcse_bio_gaseous',
    level: 'A-Level',
    subject: 'Biology',
    topic: 'Gaseous Exchange in Fish, Insects & Mammals (KNEC KCSE Biology)',
    source: 'KNEC KCSE Biology (231) Syllabus',
    keywords: ['kenya', 'kcse', 'gaseous exchange', 'counter current', 'alveoli', 'spiracles', 'biology'],
    content: `### KCSE Biology: Adaptations for Gaseous Exchange
1. **Common Features of Respiratory Surfaces:** Large surface area, thin epithelium (one-cell thick) for short diffusion distance, moist lining to dissolve gases, and dense capillary network (in vertebrates).
2. **Counter-Current Flow in Bony Fish Gill Lamellae:** Water flows across gill filaments in the **opposite direction** to blood flow, maintaining a steep oxygen diffusion gradient along the entire lamella length and absorbing over 80% of dissolved oxygen.`
  },
  {
    id: 'ke_kcse_chem_moles',
    level: 'A-Level',
    subject: 'Chemistry',
    topic: 'Gas Laws, Empirical Formula & Haber/Contact Industrial Chemistry (KCSE)',
    source: 'KNEC KCSE Chemistry (233) Syllabus',
    keywords: ['kenya', 'kcse', 'haber process', 'contact process', 'gas laws', 'empirical formula', 'chemistry'],
    content: `### KCSE Chemistry: Gas Laws & Industrial Processes
1. **Combined Gas Law:** $\\frac{P_1 V_1}{T_1} = \\frac{P_2 V_2}{T_2}$ where temperature $T$ MUST be in Kelvin ($K = ^\\circ\\text{C} + 273$).
2. **Industrial Chemistry Tested in KCSE:**
   - **Haber Process (Ammonia):** $N_2 + 3H_2 \\rightleftharpoons 2NH_3$ using finely divided **Iron catalyst**, $450^\\circ\\text{C}$, $200\\text{ atm}$.
   - **Contact Process (Sulphuric Acid):** $\\text{SO}_2 \\to \\text{SO}_3$ using **Vanadium(V) oxide ($\\text{V}_2\\text{O}_5$)** catalyst, then absorbed in concentrated $\\text{H}_2\\text{SO}_4$ to form oleum.`
  },
  {
    id: 'ke_kcse_bus_ledgers',
    level: 'A-Level',
    subject: 'Business Studies',
    topic: 'Books of Original Entry, Double-Entry Ledger & M-Commerce in Kenya (KCSE)',
    source: 'KNEC KCSE Business Studies (565) Syllabus',
    keywords: ['kenya', 'kcse', 'business studies', 'cash book', 'journals', 'ledger', 'commerce'],
    content: `### KCSE Business Studies: Source Documents & Books of Original Entry
1. **Document to Journal Flow:** Invoice -> Sales/Purchases Journal; Credit Note -> Returns Inwards/Outwards Journal; Receipt/Cheque -> Cash Book.
2. **Three-Column Cash Book:** Tracks **Cash**, **Bank**, and **Discounts Allowed/Received** cleanly on Debit (receipts) and Credit (payments) sides. Contra entries (C) occur when cash is banked or withdrawn for office use.`
  }
];

export const KENYA_EXAM_MANIFEST: ExamManifestItem[] = [
  {
    id: 'ke_pri_kiswahili_p1',
    file: 'ke_pri_kiswahili_p1.json',
    subject: 'Kiswahili',
    level: 'Primary',
    paperCode: 'KPSEA-KIS-1',
    paperName: 'KPSEA CBC Kiswahili Mazoezi Paper 1',
    paperType: 'Paper 1 (Objective MCQ)',
    questionCount: 4
  },
  {
    id: 'ke_js_intsci_p1',
    file: 'ke_js_intsci_p1.json',
    subject: 'Integrated Science',
    level: 'O-Level',
    paperCode: 'KJSEA-SCI-1',
    paperName: 'CBC Junior School Integrated Science Mock Paper 1',
    paperType: 'Paper 1 (Multiple Choice)',
    questionCount: 4
  },
  {
    id: 'ke_kcse_bio_p1',
    file: 'ke_kcse_bio_p1.json',
    subject: 'Biology',
    level: 'A-Level',
    paperCode: 'KCSE-231-1',
    paperName: 'KNEC KCSE Biology Paper 1 Mock',
    paperType: 'Paper 1 (Objective MCQ)',
    questionCount: 4
  },
  {
    id: 'ke_kcse_bus_p2',
    file: 'ke_kcse_bus_p2.json',
    subject: 'Business Studies',
    level: 'A-Level',
    paperCode: 'KCSE-565-2',
    paperName: 'KNEC KCSE Business Studies Structured Paper 2',
    paperType: 'Paper 2 (Theory)',
    questionCount: 2
  }
];

export const KENYA_EXAM_PAPERS: ExamPaper[] = [
  {
    id: 'ke_pri_kiswahili_p1',
    subject: 'Kiswahili',
    level: 'Primary',
    paperCode: 'KPSEA-KIS-1',
    paperName: 'KPSEA CBC Kiswahili Mazoezi Paper 1',
    paperType: 'Paper 1 (Objective MCQ)',
    sourceFile: 'ke_pri_kiswahili_p1.json',
    questions: [
      {
        id: 'ke_k1',
        questionNumber: 1,
        questionText: 'Andika wingi wa sentensi hii: "Kitabu kizuri kimepotea."',
        options: [
          { letter: 'A', text: 'Vitabu vizuri vimepotea.' },
          { letter: 'B', text: 'Makitabu mazuri yamepotea.' },
          { letter: 'C', text: 'Vitabu kizuri zimepotea.' },
          { letter: 'D', text: 'Vyatabu vyazuri vyamepotea.' }
        ],
        correctAnswer: 'A',
        explanation: 'Nomino ya ngeli ya KI-VI (kitabu) hubadilika kuwa "vitabu" katika wingi, na vivumishi na vitenzi huchukua kiambishi "vi-".',
        answerConfidence: 'high'
      },
      {
        id: 'ke_k2',
        questionNumber: 2,
        questionText: 'Mtoto anapomsalimia mzazi wake "Shikamoo", jibu sahihi ni lipi?',
        options: [
          { letter: 'A', text: 'Asante sana' },
          { letter: 'B', text: 'Marahaba' },
          { letter: 'C', text: 'Kwaheri' },
          { letter: 'D', text: 'Hamjambo' }
        ],
        correctAnswer: 'B',
        explanation: '"Marahaba" ndilo jibu rasmi la heshima kwa salamu ya "Shikamoo".',
        answerConfidence: 'high'
      },
      {
        id: 'ke_k3',
        questionNumber: 3,
        questionText: 'Kamilisha methali: "Haraka haraka ___."',
        options: [
          { letter: 'A', text: 'hufika salama' },
          { letter: 'B', text: 'hujenga nyumba' },
          { letter: 'C', text: 'haina baraka' },
          { letter: 'D', text: 'huleta faida' }
        ],
        correctAnswer: 'C',
        explanation: 'Methali "Haraka haraka haina baraka" huonya kuwa kufanya mambo kwa pupa bila umakini husababisha makosa.',
        answerConfidence: 'high'
      },
      {
        id: 'ke_k4',
        questionNumber: 4,
        questionText: 'Nomino "mwalimu" ipo katika ngeli gani ya Kiswahili?',
        options: [
          { letter: 'A', text: 'KI-VI' },
          { letter: 'B', text: 'U-I' },
          { letter: 'C', text: 'A-WA' },
          { letter: 'D', text: 'LI-YA' }
        ],
        correctAnswer: 'C',
        explanation: 'Majina ya watu na viumbe hai (mwalimu / walimu) huingia katika ngeli ya A-WA.',
        answerConfidence: 'high'
      }
    ]
  },
  {
    id: 'ke_js_intsci_p1',
    subject: 'Integrated Science',
    level: 'O-Level',
    paperCode: 'KJSEA-SCI-1',
    paperName: 'CBC Junior School Integrated Science Mock Paper 1',
    paperType: 'Paper 1 (Multiple Choice)',
    sourceFile: 'ke_js_intsci_p1.json',
    questions: [
      {
        id: 'ke_s1',
        questionNumber: 1,
        questionText: 'Which separation method is best used to obtain pure water from muddy river water plus dissolved salt?',
        options: [
          { letter: 'A', text: 'Decanting only' },
          { letter: 'B', text: 'Filtration followed by simple distillation' },
          { letter: 'C', text: 'Magnetic separation' },
          { letter: 'D', text: 'Sieving' }
        ],
        correctAnswer: 'B',
        explanation: 'Filtration removes insoluble mud/sand, and simple distillation evaporates and condenses pure salt-free water.',
        answerConfidence: 'high'
      },
      {
        id: 'ke_s2',
        questionNumber: 2,
        questionText: 'What colour does red litmus paper turn when dipped in soapy alkaline water?',
        options: [
          { letter: 'A', text: 'Remains red' },
          { letter: 'B', text: 'Turns blue' },
          { letter: 'C', text: 'Turns green' },
          { letter: 'D', text: 'Turns colourless' }
        ],
        correctAnswer: 'B',
        explanation: 'Bases and alkaline soap solutions (pH > 7) turn red litmus paper blue.',
        answerConfidence: 'high'
      },
      {
        id: 'ke_s3',
        questionNumber: 3,
        questionText: 'Why is Olkaria in Nakuru County nationally important to Kenya?',
        options: [
          { letter: 'A', text: 'Major geothermal clean electricity generation' },
          { letter: 'B', text: 'Deep sea container port' },
          { letter: 'C', text: 'Bauxite mining' },
          { letter: 'D', text: 'Cotton textile manufacturing' }
        ],
        correctAnswer: 'A',
        explanation: 'The Olkaria geothermal fields in Kenya’s Rift Valley supply a major share of Kenya’s renewable baseload electricity.',
        answerConfidence: 'high'
      },
      {
        id: 'ke_s4',
        questionNumber: 4,
        questionText: 'How many county governments were established under the 2010 Constitution of Kenya?',
        options: [
          { letter: 'A', text: '8' },
          { letter: 'B', text: '36' },
          { letter: 'C', text: '47' },
          { letter: 'D', text: '54' }
        ],
        correctAnswer: 'C',
        explanation: 'Kenya’s devolved system created 47 County Governments alongside the National Government.',
        answerConfidence: 'high'
      }
    ]
  },
  {
    id: 'ke_kcse_bio_p1',
    subject: 'Biology',
    level: 'A-Level',
    paperCode: 'KCSE-231-1',
    paperName: 'KNEC KCSE Biology Paper 1 Mock',
    paperType: 'Paper 1 (Objective MCQ)',
    sourceFile: 'ke_kcse_bio_p1.json',
    questions: [
      {
        id: 'ke_b1',
        questionNumber: 1,
        questionText: 'What is the primary biological advantage of counter-current flow across bony fish gill lamellae?',
        options: [
          { letter: 'A', text: 'Prevents blood from clotting in cold water' },
          { letter: 'B', text: 'Maintains a steep oxygen concentration gradient across the entire gill surface' },
          { letter: 'C', text: 'Reduces surface area of gill filaments' },
          { letter: 'D', text: 'Allows anaerobic respiration during swimming' }
        ],
        correctAnswer: 'B',
        explanation: 'By flowing blood opposite to water, oxygen-rich water always meets blood with slightly lower oxygen saturation across the full lamella.',
        answerConfidence: 'high'
      },
      {
        id: 'ke_b2',
        questionNumber: 2,
        questionText: 'Which catalyst is used in the Contact Process to oxidize sulphur(IV) oxide to sulphur(VI) oxide?',
        options: [
          { letter: 'A', text: 'Finely divided iron' },
          { letter: 'B', text: 'Nickel' },
          { letter: 'C', text: 'Vanadium(V) oxide' },
          { letter: 'D', text: 'Manganese(IV) oxide' }
        ],
        correctAnswer: 'C',
        explanation: 'Vanadium(V) oxide (V₂O₅) catalyses 2SO₂ + O₂ ⇌ 2SO₃ efficiently at 450°C.',
        answerConfidence: 'high'
      },
      {
        id: 'ke_b3',
        questionNumber: 3,
        questionText: 'During inhalation in humans, the diaphragm contracts and:',
        options: [
          { letter: 'A', text: 'Domes upward while ribcage moves inward' },
          { letter: 'B', text: 'Flattens downward while external intercostal muscles lift the ribcage outward' },
          { letter: 'C', text: 'Stops pleural pressure changes' },
          { letter: 'D', text: 'Decreases thoracic cavity volume' }
        ],
        correctAnswer: 'B',
        explanation: 'Flattening the diaphragm and raising the ribcage expands thoracic volume, dropping alveolar pressure below atmospheric pressure.',
        answerConfidence: 'high'
      },
      {
        id: 'ke_b4',
        questionNumber: 4,
        questionText: 'Which Kenyan agricultural soil practice captures rainwater directly around crop roots in semi-arid counties?',
        options: [
          { letter: 'A', text: 'Zai planting pits and Fanya Juu terraces' },
          { letter: 'B', text: 'Down-slope burning' },
          { letter: 'C', text: 'Deep flood irrigation of clay swamps' },
          { letter: 'D', text: 'Continuous monocropping without mulch' }
        ],
        correctAnswer: 'A',
        explanation: 'Zai pits and Fanya Juu terraces trap sparse rainfall runoff and reduce hillside topsoil loss.',
        answerConfidence: 'high'
      }
    ]
  },
  {
    id: 'ke_kcse_bus_p2',
    subject: 'Business Studies',
    level: 'A-Level',
    paperCode: 'KCSE-565-2',
    paperName: 'KNEC KCSE Business Studies Structured Paper 2',
    paperType: 'Paper 2 (Theory)',
    sourceFile: 'ke_kcse_bus_p2.json',
    questions: [
      {
        id: 'ke_bus1',
        questionNumber: 1,
        questionText: 'Explain five benefits of mobile money (M-PESA) to small-scale traders in Kenya. [10 marks]',
        options: [],
        correctAnswer: 'KCSE Marking Scheme (10 marks)',
        explanation: `Mobile money platforms such as M-PESA significantly strengthen cash security and speed of settlement for small-scale Kenyan traders. First, receiving customer payments via Till or Paybill numbers eliminates the risk of holding large amounts of physical cash at retail kiosks or losing money during transit. Second, instant mobile transfers let shopkeepers and agricultural traders settle wholesaler invoices immediately without waiting days for bank cheques to clear.

Digital financial records also expand business growth and working-capital access across all 47 counties. Every M-PESA Till transaction generates a verifiable digital sales trail that micro-entrepreneurs can present to SACCOs, microfinance lenders, or commercial banks to qualify for inventory credit. In addition, traders save valuable operating time because they avoid long banking queues during busy morning market hours.

Finally, mobile money widens customer reach beyond physical foot traffic. Buyers located in distant estates or rural towns can pay remotely 24 hours a day, enabling small businesses in Nairobi, Kisumu, Mombasa, and rural trading centres to accept advance orders, pay utility bills electronically, and scale e-commerce deliveries smoothly.`,
        answerConfidence: 'high'
      },
      {
        id: 'ke_bus2',
        questionNumber: 2,
        questionText: 'Distinguish between a Debit Note and a Credit Note in Kenyan commercial trade. [6 marks]',
        options: [],
        correctAnswer: 'KCSE Marking Scheme (6 marks)',
        explanation: `A Debit Note and a Credit Note are both formal source documents issued by a seller to correct billing discrepancies after an original credit invoice has been dispatched. However, they adjust the buyer's ledger balance in completely opposite directions and feed into different books of original entry.

A Debit Note is issued by the seller to inform the buyer that their account has been debited—meaning the amount owed is increased. Typical business reasons include arithmetic undercharges on the initial invoice, omission of packaging or transport charges, or delivery of extra units above what was originally billed.

Conversely, a Credit Note is issued by the seller—often printed in red ink—to inform the buyer that their account has been credited, thereby reducing the amount owed. Common causes include goods returned due to damage or wrong specifications (entered in the Returns Inwards Journal), returnable crates/containers sent back, or correction of an overcharge on the original invoice.`,
        answerConfidence: 'high'
      }
    ]
  }
];

export const KENYA_HIGH_YIELD_ITEMS: KenyaHighYieldItem[] = [
  {
    q: 'Explain the Kenya CBC 2-6-3-3-3 structure and KPSEA / KJSEA / Senior School pathways',
    a: `Kenya's **Competency-Based Curriculum (CBC 2-6-3-3-3)** comprises:\n1. **Early Years (2) + Primary (6):** Grades 1–6 assessed at **KPSEA**.\n2. **Junior School (3):** Grades 7–9 assessed via **KJSEA** covering Integrated Science, Mathematics, English, Kiswahili, Agriculture, and Pre-Technical Studies.\n3. **Senior School (3):** Grades 10–12 specialized across STEM, Social Sciences, or Arts & Sports Science pathways.`,
    s: 'Social Studies',
    l: 'A-Level',
    p: 'KNEC CBC Overview',
    c: 'KCSE-CBC-1',
    f: 'ke_cbc_overview'
  },
  {
    q: 'Explain counter-current gaseous exchange in bony fish gills for KCSE Biology',
    a: `In bony fish gill lamellae, water and blood flow in **opposite directions (counter-current flow)**.\n\n**Exam Point:** Because blood continually meets fresher water with a slightly higher oxygen concentration along the entire lamella, an oxygen diffusion gradient is maintained all the way across, maximizing oxygen uptake.`,
    s: 'Biology',
    l: 'A-Level',
    p: 'KCSE Biology Paper 1',
    c: 'KCSE-231-1',
    f: 'ke_kcse_bio'
  }
];
