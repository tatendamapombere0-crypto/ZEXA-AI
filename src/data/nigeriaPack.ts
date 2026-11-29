import type { ExamManifestItem, ExamPaper, KnowledgeChunk } from '../types';

export interface NigeriaHighYieldItem {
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

export const NIGERIA_ENCYCLOPEDIA_ENTRIES = [
  {
    id: 'ng_enc_education_system',
    subject: 'Civic Education',
    topic: 'Nigeria Education Framework: UBE 9-3-4, BECE, WAEC, NECO & JAMB UTME',
    levels: ['Primary', 'O-Level', 'A-Level', 'Tertiary'],
    keywords: ['nigeria', 'waec', 'neco', 'jamb', 'utme', 'bece', 'ube', 'jss', 'sss', 'education'],
    content: `### Nigeria National Education Architecture (UBE 9-3-4)
1. **Basic Education (9 Years Compulsory — UBE):**
   - **Primary (Basic 1–6):** Literacy in English & Nigerian languages, Numeracy, Basic Science & Technology, National Values (Civic Education & Social Studies), and Pre-Vocational Studies.
   - **Junior Secondary School (JSS 1–3 · Basic 7–9):** Culminates in the **Basic Education Certificate Examination (BECE)** conducted by **NECO** and State Ministries.
2. **Senior Secondary School (SSS 1–3):**
   - Leads to **WASSCE (WAEC)** and **SSCE (NECO)** examinations, requiring Credit passes (A1–C6) in **English Language**, **Mathematics**, and three core trade/academic subjects.
3. **Tertiary Admission (JAMB UTME):**
   - University, Polytechnic, and College of Education entry is coordinated by the **Joint Admissions and Matriculation Board (JAMB)** across four relevant subjects out of 400 marks.`
  },
  {
    id: 'ng_enc_states_heritage',
    subject: 'Social Studies',
    topic: 'Nigeria Federal Republic: 36 States, FCT Abuja, 1960 Independence & ECOWAS',
    levels: ['Primary', 'O-Level', 'A-Level'],
    keywords: ['nigeria', 'abuja', 'states', 'geopolitical zones', '1960', 'ecowas', 'lugard', 'independence'],
    content: `### Federal Republic of Nigeria: Civic & Historical Foundations
1. **Political Structure:**
   - Nigeria is a federal constitutional republic with **36 States** and the **Federal Capital Territory (Abuja)** organized into **6 Geopolitical Zones** (North-Central, North-East, North-West, South-East, South-South, South-West).
   - **1914:** Amalgamation of the Northern and Southern Protectorates under Lord Lugard.
   - **1 October 1960:** Independence achieved; **1 October 1963:** Became the First Federal Republic with Dr Nnamdi Azikiwe as President and Sir Abubakar Tafawa Balewa as Prime Minister.
2. **National Symbols & Regional Leadership:**
   - **Flag:** Green (agriculture and fertile forests) and White (peace and unity).
   - **Coat of Arms:** Black shield with silver Y representing the **River Niger and River Benue** confluence at Lokoja.
   - **Regional Diplomacy:** Founding pillar of **ECOWAS** (headquartered in Abuja) and the African Union.`
  }
];

export const NIGERIA_CURRICULUM_CHUNKS: KnowledgeChunk[] = [
  // Primary (Basic 1–6)
  {
    id: 'ng_pri_math_fractions',
    level: 'Primary',
    subject: 'Mathematics',
    topic: 'BODMAS, Fractions, Percentages & Naira Word Problems (Basic 1–6)',
    source: 'Nigeria NERDC Basic Mathematics Curriculum',
    keywords: ['nigeria', 'bodmas', 'fractions', 'percentages', 'naira', 'kobo', 'primary math'],
    content: `### Nigerian Primary Mathematics: Operations, Fractions & Money
1. **BODMAS Order of Operations:** Always simplify **B**rackets, **O**rders (powers), **D**ivision, **M**ultiplication, **A**ddition, and **S**ubtraction from left to right.
2. **Naira (₦) and Kobo Currency Calculations:**
   - $100\\text{ kobo} = \\text{₦}1.00$. Convert kobo to Naira by dividing by $100$.
   - *Example:* A trader buys 3 bags of garri at $\\text{₦}4,500$ each and sells them at $\\text{₦}5,100$ each. Profit per bag $= \\text{₦}600$; Total Profit $= \\text{₦}1,800$.
   - $\\text{Percentage Profit} = \\frac{\\text{Profit}}{\\text{Cost Price}} \\times 100\\% = \\frac{1800}{13500} \\times 100\\% = 13.33\\%$.`
  },
  {
    id: 'ng_pri_english_comp',
    level: 'Primary',
    subject: 'English',
    topic: 'Parts of Speech, Subject-Verb Concord & Informal Letter Writing',
    source: 'Nigeria NERDC Basic English Curriculum',
    keywords: ['nigeria', 'english', 'concord', 'letter writing', 'parts of speech', 'basic 6'],
    content: `### Basic English Grammar & Composition (Nigeria Primary)
1. **Concord Rule:** Singular subjects take singular verbs (*"Ada writes neatly"*), whereas plural subjects take plural verbs (*"The pupils write neatly"*). Expressions joined by *"as well as"* or *"together with"* follow the first subject.
2. **Informal Letter Layout:**
   - Write your address and date at the top right corner.
   - Start with *"Dear Chinedu,"* or *"Dear Amina,"* on the left margin.
   - Use three clear paragraphs (greeting, main news, closing) and end with *"Yours sincerely,"* followed by your first name only.`
  },
  {
    id: 'ng_pri_sci_matter',
    level: 'Primary',
    subject: 'Basic Science & Technology',
    topic: 'States of Matter, Simple Machines & Clean Water Purification',
    source: 'Nigeria NERDC Basic Science & Technology',
    keywords: ['nigeria', 'states of matter', 'levers', 'water purification', 'basic science'],
    content: `### Basic Science & Technology: Matter, Simple Machines & Hygiene
1. **Three States of Matter:** Solids have fixed shape and volume; Liquids have fixed volume but take container shape; Gases expand to fill any volume. Water freezes at $0^\\circ\\text{C}$ and boils at $100^\\circ\\text{C}$.
2. **Simple Machines:** Levers (wheelbarrow, bottle opener), inclined planes (ramps), and pulleys make work easier by multiplying effort force or changing force direction.
3. **Water Purification:** Settling (sedimentation), filtration through clean cloth/sand, and boiling kill harmful cholera and typhoid germs.`
  },
  // O-Level (JSS 1–3 BECE)
  {
    id: 'ng_jss_civic_democracy',
    level: 'O-Level',
    subject: 'Civic Education',
    topic: 'Rule of Law, Nigerian Citizenship & Democratic Institutions (BECE)',
    source: 'Nigeria NERDC JSS Civic Education (BECE)',
    keywords: ['nigeria', 'rule of law', 'citizenship', 'inec', 'bece', 'jss', 'constitution'],
    content: `### JSS Civic Education: Rule of Law & Democratic Governance
1. **Principles of the Rule of Law (A.V. Dicey):**
   - **Supremacy of the Law:** The 1999 Constitution binds both leaders and ordinary citizens alike.
   - **Equality Before the Law:** Every Nigerian citizen enjoys equal protection without discrimination.
   - **Fundamental Human Rights:** Freedom of expression, fair hearing, and dignity protected by independent courts.
2. **Acquiring Nigerian Citizenship (Chapter III, 1999 Constitution):** By **Birth**, **Registration**, or **Naturalization** (requiring good character, 15 years residence, and oath of allegiance).`
  },
  {
    id: 'ng_jss_agric_soils',
    level: 'O-Level',
    subject: 'Agricultural Science',
    topic: 'Soil Conservation, Crop Rotation & Nigerian Cash Crops (BECE)',
    source: 'Nigeria NERDC JSS Agricultural Science',
    keywords: ['nigeria', 'crop rotation', 'cocoa', 'palm oil', 'cassava', 'bece', 'agriculture'],
    content: `### Agricultural Science: Crop Rotation & Nigerian Staple/Cash Crops
1. **Crop Rotation Rules (4-Year Plan):** Alternate deep-rooted crops (**yam / cassava**) with shallow-rooted cereals (**maize / millet / sorghum**), include a nitrogen-fixing legume (**cowpea / groundnut**), and leave a cover crop/fallow period to break pest cycles.
2. **Ecological Agro-Zones of Nigeria:** Southern rain forest favours **cocoa, oil palm, and rubber**; Middle Belt & Guinea Savanna produce **yam, sesame, and soybeans**; Northern Sudan Savanna excels in **groundnuts, sorghum, millet, and livestock**.`
  },
  // A-Level (SSS 1–3 WAEC / NECO / JAMB)
  {
    id: 'ng_sss_bio_osmoregulation',
    level: 'A-Level',
    subject: 'Biology',
    topic: 'Homeostasis, Mammalian Kidney Nephron & Osmoregulation (WAEC / JAMB)',
    source: 'WAEC SSCE & JAMB UTME Biology Syllabus',
    keywords: ['waec', 'jamb', 'kidney', 'nephron', 'ultrafiltration', 'adh', 'biology', 'nigeria'],
    content: `### WAEC & JAMB Biology: Kidney Structure & Osmoregulation
1. **Urine Formation Steps in the Nephron:**
   - **Ultrafiltration (Bowman's Capsule & Glomerulus):** High hydrostatic pressure pushes water, glucose, urea, and mineral salts out of blood while retaining plasma proteins and blood cells.
   - **Selective Reabsorption (Proximal Convoluted Tubule & Loop of Henle):** All glucose, amino acids, and required water/salts return to peritubular capillaries by active transport and osmosis.
2. **Hormonal Control by ADH:** When blood water potential drops (e.g., hot Harmattan afternoon), the pituitary releases **Antidiuretic Hormone (ADH)**, making collecting ducts more permeable so concentrated urine is produced.`
  },
  {
    id: 'ng_sss_econ_elasticity',
    level: 'A-Level',
    subject: 'Economics',
    topic: 'Price Elasticity of Demand, Inflation & Central Bank Monetary Tools (WAEC / JAMB)',
    source: 'WAEC SSCE & JAMB UTME Economics Syllabus',
    keywords: ['waec', 'jamb', 'elasticity', 'inflation', 'cbn', 'monetary policy', 'economics', 'nigeria'],
    content: `### WAEC & JAMB Economics: Elasticity & Monetary Control
1. **Price Elasticity of Demand (PED):**
   $$PED = \\frac{\\% \\Delta \\text{Quantity Demanded}}{\\% \\Delta \\text{Price}}$$
   - $|PED| > 1$: Elastic demand (luxury electronics); lowering price raises total revenue.
   - $|PED| < 1$: Inelastic demand (staple garri/fuel/salt); price rise increases consumer expenditure share.
2. **Central Bank of Nigeria (CBN) Monetary Instruments:** Open Market Operations (OMO treasury bills), Cash Reserve Ratio (CRR), Monetary Policy Rate (MPR), and moral suasion to curb demand-pull inflation.`
  },
  {
    id: 'ng_sss_chem_stoichiometry',
    level: 'A-Level',
    subject: 'Chemistry',
    topic: 'Molarity, Faraday Electrolysis Laws & Hydrocarbon Reactions (WAEC / JAMB)',
    source: 'WAEC SSCE & JAMB UTME Chemistry Syllabus',
    keywords: ['waec', 'jamb', 'faraday', 'electrolysis', 'molarity', 'alkanes', 'chemistry', 'nigeria'],
    content: `### WAEC & JAMB Chemistry: Quantitative Electrolysis & Stoichiometry
1. **Titration Equation:** $\\frac{C_A V_A}{C_B V_B} = \\frac{n_A}{n_B}$ where $C$ is concentration in $\\text{mol/dm}^3$ and $V$ is volume in $\\text{cm}^3$.
2. **Faraday's First & Second Laws of Electrolysis:**
   - Quantity of electricity $Q = I \\times t$ (Coulombs); $1\\text{ Faraday} = 96,500\\text{ C/mol } e^-$.
   - Mass deposited $m = \\frac{M \\times I \\times t}{n \\times 96500}$, where $n$ is ion valency (e.g., $\\text{Cu}^{2+}$ uses $n=2$).`
  }
];

export const NIGERIA_EXAM_MANIFEST: ExamManifestItem[] = [
  {
    id: 'ng_pri_math_p1',
    file: 'ng_pri_math_p1.json',
    subject: 'Mathematics',
    level: 'Primary',
    paperCode: 'UBE-PRY-MTH1',
    paperName: 'Nigeria Common Entrance Mathematics Mock Paper 1',
    paperType: 'Paper 1 (Objective MCQ)',
    questionCount: 4
  },
  {
    id: 'ng_bece_civic_p1',
    file: 'ng_bece_civic_p1.json',
    subject: 'Civic Education',
    level: 'O-Level',
    paperCode: 'BECE-CIV-1',
    paperName: 'NECO BECE Civic Education Practice Paper 1',
    paperType: 'Paper 1 (Multiple Choice)',
    questionCount: 4
  },
  {
    id: 'ng_waec_bio_p1',
    file: 'ng_waec_bio_p1.json',
    subject: 'Biology',
    level: 'A-Level',
    paperCode: 'WAEC-BIO-5041',
    paperName: 'WAEC SSCE / JAMB Biology Practice Paper 1',
    paperType: 'Paper 1 (Objective MCQ)',
    questionCount: 4
  },
  {
    id: 'ng_waec_econ_p2',
    file: 'ng_waec_econ_p2.json',
    subject: 'Economics',
    level: 'A-Level',
    paperCode: 'WAEC-ECN-2',
    paperName: 'WAEC SSCE Economics Structured Essay Paper 2',
    paperType: 'Paper 2 (Theory)',
    questionCount: 2
  }
];

export const NIGERIA_EXAM_PAPERS: ExamPaper[] = [
  {
    id: 'ng_pri_math_p1',
    subject: 'Mathematics',
    level: 'Primary',
    paperCode: 'UBE-PRY-MTH1',
    paperName: 'Nigeria Common Entrance Mathematics Mock Paper 1',
    paperType: 'Paper 1 (Objective MCQ)',
    sourceFile: 'ng_pri_math_p1.json',
    questions: [
      {
        id: 'ng_m1',
        questionNumber: 1,
        questionText: 'Evaluate 36 ÷ (4 + 2) × 5 − 8 using BODMAS.',
        options: [
          { letter: 'A', text: '22' },
          { letter: 'B', text: '30' },
          { letter: 'C', text: '18' },
          { letter: 'D', text: '24' }
        ],
        correctAnswer: 'A',
        explanation: 'Brackets first: 4 + 2 = 6. Then 36 ÷ 6 = 6. Multiply 6 × 5 = 30. Subtract 30 − 8 = 22.',
        answerConfidence: 'high'
      },
      {
        id: 'ng_m2',
        questionNumber: 2,
        questionText: 'A pupil buys a textbook for ₦2,000 and sells it for ₦2,500. What is the percentage profit?',
        options: [
          { letter: 'A', text: '20%' },
          { letter: 'B', text: '25%' },
          { letter: 'C', text: '30%' },
          { letter: 'D', text: '50%' }
        ],
        correctAnswer: 'B',
        explanation: 'Profit = ₦2,500 − ₦2,000 = ₦500. Percentage Profit = (500 / 2,000) × 100% = 25%.',
        answerConfidence: 'high'
      },
      {
        id: 'ng_m3',
        questionNumber: 3,
        questionText: 'Express 450 kobo in Naira (₦).',
        options: [
          { letter: 'A', text: '₦45.00' },
          { letter: 'B', text: '₦0.45' },
          { letter: 'C', text: '₦4.50' },
          { letter: 'D', text: '₦450.00' }
        ],
        correctAnswer: 'C',
        explanation: 'Since 100 kobo = ₦1, dividing 450 by 100 gives ₦4.50.',
        answerConfidence: 'high'
      },
      {
        id: 'ng_m4',
        questionNumber: 4,
        questionText: 'Find the perimeter of a rectangular school field measuring 35 m by 20 m.',
        options: [
          { letter: 'A', text: '55 m' },
          { letter: 'B', text: '700 m' },
          { letter: 'C', text: '110 m' },
          { letter: 'D', text: '90 m' }
        ],
        correctAnswer: 'C',
        explanation: 'Perimeter = 2 × (Length + Width) = 2 × (35 + 20) = 2 × 55 = 110 m.',
        answerConfidence: 'high'
      }
    ]
  },
  {
    id: 'ng_bece_civic_p1',
    subject: 'Civic Education',
    level: 'O-Level',
    paperCode: 'BECE-CIV-1',
    paperName: 'NECO BECE Civic Education Practice Paper 1',
    paperType: 'Paper 1 (Multiple Choice)',
    sourceFile: 'ng_bece_civic_p1.json',
    questions: [
      {
        id: 'ng_c1',
        questionNumber: 1,
        questionText: 'On the Nigerian Coat of Arms, what does the silver Y-shaped wavy band represent?',
        options: [
          { letter: 'A', text: 'The Niger Delta oil fields' },
          { letter: 'B', text: 'The confluence of Rivers Niger and Benue' },
          { letter: 'C', text: 'The six geopolitical zones' },
          { letter: 'D', text: 'National railway lines' }
        ],
        correctAnswer: 'B',
        explanation: 'The silver wavy Y band symbolises the two great rivers, River Niger and River Benue, meeting at Lokoja.',
        answerConfidence: 'high'
      },
      {
        id: 'ng_c2',
        questionNumber: 2,
        questionText: 'Which commission conducts presidential, National Assembly, and gubernatorial elections in Nigeria?',
        options: [
          { letter: 'A', text: 'EFCC' },
          { letter: 'B', text: 'NYSC' },
          { letter: 'C', text: 'INEC' },
          { letter: 'D', text: 'NAFDAC' }
        ],
        correctAnswer: 'C',
        explanation: 'The Independent National Electoral Commission (INEC) is constitutionally empowered to organize federal and state elections.',
        answerConfidence: 'high'
      },
      {
        id: 'ng_c3',
        questionNumber: 3,
        questionText: 'Which of the following is NOT one of the ways to acquire Nigerian citizenship under the 1999 Constitution?',
        options: [
          { letter: 'A', text: 'Birth' },
          { letter: 'B', text: 'Registration' },
          { letter: 'C', text: 'Naturalization' },
          { letter: 'D', text: 'Tourism visa' }
        ],
        correctAnswer: 'D',
        explanation: 'Nigerian citizenship is acquired strictly by birth, registration, or naturalization—never through a temporary tourist visa.',
        answerConfidence: 'high'
      },
      {
        id: 'ng_c4',
        questionNumber: 4,
        questionText: 'What does the green colour on Nigeria’s national flag represent?',
        options: [
          { letter: 'A', text: 'Peace and unity' },
          { letter: 'B', text: 'Mineral wealth' },
          { letter: 'C', text: 'Agriculture and lush natural forests' },
          { letter: 'D', text: 'Coastal waters' }
        ],
        correctAnswer: 'C',
        explanation: 'The two green bands signify Nigeria’s agricultural fertility and natural resources, while the white band signifies peace.',
        answerConfidence: 'high'
      }
    ]
  },
  {
    id: 'ng_waec_bio_p1',
    subject: 'Biology',
    level: 'A-Level',
    paperCode: 'WAEC-BIO-5041',
    paperName: 'WAEC SSCE / JAMB Biology Practice Paper 1',
    paperType: 'Paper 1 (Objective MCQ)',
    sourceFile: 'ng_waec_bio_p1.json',
    questions: [
      {
        id: 'ng_b1',
        questionNumber: 1,
        questionText: 'In the mammalian nephron, ultrafiltration occurs primarily between the glomerulus and:',
        options: [
          { letter: 'A', text: 'Loop of Henle' },
          { letter: 'B', text: "Bowman's capsule" },
          { letter: 'C', text: 'Collecting duct' },
          { letter: 'D', text: 'Urethra' }
        ],
        correctAnswer: 'B',
        explanation: 'High arterial pressure in the glomerulus forces water, urea, glucose, and salts through capillary walls into Bowman’s capsule.',
        answerConfidence: 'high'
      },
      {
        id: 'ng_b2',
        questionNumber: 2,
        questionText: 'Which hormone increases water reabsorption in the kidney collecting ducts during dehydration?',
        options: [
          { letter: 'A', text: 'Insulin' },
          { letter: 'B', text: 'Adrenaline' },
          { letter: 'C', text: 'Antidiuretic hormone (ADH)' },
          { letter: 'D', text: 'Thyroxine' }
        ],
        correctAnswer: 'C',
        explanation: 'ADH (vasopressin) increases the permeability of the distal convoluted tubule and collecting duct to water.',
        answerConfidence: 'high'
      },
      {
        id: 'ng_b3',
        questionNumber: 3,
        questionText: 'Which nitrogen-fixing bacteria live symbiotically inside root nodules of cowpea and groundnut?',
        options: [
          { letter: 'A', text: 'Rhizobium' },
          { letter: 'B', text: 'Nitrosomonas' },
          { letter: 'C', text: 'Vibrio cholerae' },
          { letter: 'D', text: 'Plasmodium' }
        ],
        correctAnswer: 'A',
        explanation: 'Rhizobium bacteria convert atmospheric nitrogen gas into nitrates inside leguminous root nodules.',
        answerConfidence: 'high'
      },
      {
        id: 'ng_b4',
        questionNumber: 4,
        questionText: 'During aerobic respiration, most ATP molecules are synthesized in which cell organelle?',
        options: [
          { letter: 'A', text: 'Golgi body' },
          { letter: 'B', text: 'Ribosome' },
          { letter: 'C', text: 'Mitochondrion' },
          { letter: 'D', text: 'Lysosome' }
        ],
        correctAnswer: 'C',
        explanation: 'Mitochondria carry out the Krebs cycle and oxidative phosphorylation to generate abundant cellular ATP.',
        answerConfidence: 'high'
      }
    ]
  },
  {
    id: 'ng_waec_econ_p2',
    subject: 'Economics',
    level: 'A-Level',
    paperCode: 'WAEC-ECN-2',
    paperName: 'WAEC SSCE Economics Structured Essay Paper 2',
    paperType: 'Paper 2 (Theory)',
    sourceFile: 'ng_waec_econ_p2.json',
    questions: [
      {
        id: 'ng_e1',
        questionNumber: 1,
        questionText: 'Explain four instruments used by the Central Bank of Nigeria (CBN) to control inflation in the economy. [12 marks]',
        options: [],
        correctAnswer: 'Marking Scheme (12 marks)',
        explanation: `Open Market Operations (OMO) and the Monetary Policy Rate (MPR) form the primary market-based tools of the Central Bank of Nigeria. Under OMO, the CBN sells treasury bills and government bonds to commercial banks, directly absorbing excess Naira liquidity from circulation and dampening aggregate demand. Raising the benchmark Monetary Policy Rate increases commercial banks' cost of borrowing from the central bank, which translates into higher lending rates and curbs excessive consumer and speculative credit.

Reserve and liquidity ratios reinforce interest-rate policy by restricting how much deposit money banks can lend. When the CBN raises the Cash Reserve Ratio (CRR) or minimum Liquidity Ratio, commercial banks must keep a larger fraction of customer deposits sterile at the CBN or in liquid government assets, shrinking the credit-creation multiplier across the Nigerian banking sector.

Finally, qualitative controls such as Moral Suasion and Selective Credit Directives guide credit toward productive domestic sectors rather than consumption imports. By persuading banks to fund agriculture, manufacturing, and small enterprises while restricting luxury import financing, the CBN stabilizes the Naira exchange rate and expands real output to tame cost-push and demand-pull inflation sustainably.`,
        answerConfidence: 'high'
      },
      {
        id: 'ng_e2',
        questionNumber: 2,
        questionText: 'Distinguish between Price Elasticity of Demand (PED) greater than 1 and less than 1, giving one Nigerian market example each. [8 marks]',
        options: [],
        correctAnswer: 'Marking Scheme (8 marks)',
        explanation: `Price Elasticity of Demand (PED) measures the responsiveness of quantity demanded of a commodity to a percentage change in its price, calculated as (% Change in Quantity Demanded) / (% Change in Price). Because demand usually moves inversely to price, economists compare the absolute magnitude |PED| against unity (1.0) to classify how sensitive buyers are to price shifts.

When |PED| > 1, demand is described as price elastic because a given percentage change in price causes a proportionally larger percentage change in quantity demanded. This occurs for goods with many close substitutes or luxury items such as branded bottled soft drinks or smartphones in Lagos markets: if one brand raises prices by 10%, buyers switch quickly to rival brands, causing total sales revenue to fall.

Conversely, when |PED| < 1, demand is price inelastic because quantity demanded changes by a smaller percentage than price. Essential commodities with few close substitutes—such as table salt, staple garri, or prescribed insulin—exhibit inelastic demand, meaning consumers continue buying nearly the same quantity even after moderate price increases.`,
        answerConfidence: 'high'
      }
    ]
  }
];

export const NIGERIA_HIGH_YIELD_ITEMS: NigeriaHighYieldItem[] = [
  {
    q: 'Explain the Nigerian UBE 9-3-4 system, BECE, WAEC, and JAMB UTME',
    a: `Nigeria operates the **9-3-4 Universal Basic Education (UBE)** system:\n1. **6 Years Primary + 3 Years JSS (BECE):** Compulsory basic foundation leading to the **Basic Education Certificate Examination (BECE)**.\n2. **3 Years Senior Secondary (WAEC / NECO):** Prepares candidates for **WASSCE** and **NECO SSCE**, where university admission requires 5 credit passes including English and Mathematics.\n3. **4+ Years Tertiary (JAMB UTME):** Coordinated by **JAMB** out of 400 marks across four UTME subjects.`,
    s: 'Civic Education',
    l: 'A-Level',
    p: 'WAEC Civic & General Studies',
    c: 'WAEC-CIV-1',
    f: 'ng_waec_civic'
  },
  {
    q: 'State Faraday first law of electrolysis and formula for mass deposited',
    a: `**Faraday's First Law of Electrolysis:** The mass ($m$) of a substance liberated or deposited at an electrode is directly proportional to the quantity of electricity ($Q = I \\times t$) passed through the electrolyte.\n\n**Formula:** $m = \\frac{M \\times I \\times t}{n \\times F}$, where $M$ is molar mass, $n$ is ion charge, and $F = 96,500\\text{ C/mol}$.`,
    s: 'Chemistry',
    l: 'A-Level',
    p: 'WAEC SSCE Chemistry',
    c: 'WAEC-CHM-2',
    f: 'ng_waec_chem'
  }
];
