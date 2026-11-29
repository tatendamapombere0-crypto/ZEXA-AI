import type { ExamManifestItem, ExamPaper, KnowledgeChunk } from '../types';

export interface ZambiaHighYieldItem {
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

export const ZAMBIA_ENCYCLOPEDIA_ENTRIES = [
  {
    id: 'zm_enc_ecz_system',
    subject: 'Civic Education',
    topic: 'Zambia ECZ Examinations System: Grade 7, Grade 9 (JSSLE) & Grade 12 School Certificate',
    levels: ['Primary', 'O-Level', 'A-Level', 'Tertiary'],
    keywords: ['zambia', 'ecz', 'grade 7', 'grade 9', 'grade 12', 'school certificate', 'gce', 'lusaka'],
    content: `### Examinations Council of Zambia (ECZ) Education Framework
1. **Primary School (Grades 1–7):** Culminates in the **ECZ Grade 7 Composite Examination** (English, Mathematics, Integrated Science, Social Studies, Zambian Languages, and Special Papers 1 & 2).
2. **Junior Secondary (Grades 8–9):** Assessed at the **Grade 9 External/Internal Examination** covering Core Academic and Vocational tracks.
3. **Senior Secondary (Grades 10–12):** Leads to the **ECZ Grade 12 School Certificate (SC)**, requiring passes across English, Mathematics, Sciences, Civic Education, Geography, and Commercial options for university/college progression (UNZA, CBU, Mulungushi).`
  },
  {
    id: 'zm_enc_geography_economy',
    subject: 'Geography',
    topic: 'Zambia 10 Provinces, Copperbelt Mining, Hydro Power & 1964 Independence',
    levels: ['Primary', 'O-Level', 'A-Level'],
    keywords: ['zambia', '10 provinces', 'copperbelt', 'kafue', 'kariba', 'kaunda', '1964', 'mosi-oa-tunya'],
    content: `### Republic of Zambia: Geography, Economy & Civic Heritage
1. **Independence & Motto:** Attained independence on **24 October 1964** under founding President **Dr Kenneth Kaunda**, guided by the national motto **"One Zambia, One Nation"**.
2. **10 Provinces:** Central, Copperbelt, Eastern, Luapula, Lusaka (capital), Muchinga, Northern, North-Western, Southern (Livingstone / Mosi-oa-Tunya), and Western.
3. **Natural Resources & Energy:** Rich copper and cobalt reserves in the **Copperbelt & North-Western** provinces, hydroelectricity from **Kafue Gorge** and **Kariba North Bank**, and fertile maize/soya farming belts.`
  }
];

export const ZAMBIA_CURRICULUM_CHUNKS: KnowledgeChunk[] = [
  {
    id: 'zm_pri_sci_matter',
    level: 'Primary',
    subject: 'Integrated Science',
    topic: 'Human Body Systems, Clean Water & Copperbelt Environmental Care (ECZ Grade 7)',
    source: 'ECZ Zambia Primary Integrated Science Syllabus',
    keywords: ['zambia', 'ecz', 'grade 7', 'integrated science', 'digestive system', 'water', 'health'],
    content: `### ECZ Grade 7 Integrated Science Essentials
1. **Digestive System:** Digestion begins in the mouth (amylase breaks starch to maltose), continues in the stomach (hydrochloric acid kills bacteria; pepsin digests protein), and nutrients absorb into blood through small intestine villi.
2. **Safe Water & Sanitation:** Boiling, chlorination, and building protected pit latrines away from shallow wells prevent cholera and bilharzia across urban and rural Zambian compounds.`
  },
  {
    id: 'zm_pri_math_ratio',
    level: 'Primary',
    subject: 'Mathematics',
    topic: 'Zambian Kwacha (ZMW) Word Problems, Ratios & Averages (ECZ Grade 7)',
    source: 'ECZ Zambia Grade 7 Mathematics Syllabus',
    keywords: ['zambia', 'kwacha', 'zmw', 'ecz math', 'grade 7', 'average', 'ratio'],
    content: `### ECZ Grade 7 Mathematics: Kwacha Currency, Ratios & Averages
1. **Zambian Kwacha (ZMW / K) Transactions:** $1\\text{ Kwacha} = 100\\text{ Ngwee}$. Example: Buying 4 exercise books at $\\text{K}12.50$ each costs $\\text{K}50.00$; change from $\\text{K}100$ is $\\text{K}50.00$.
2. **Mean / Average:** $\\text{Mean} = \\frac{\\text{Sum of scores}}{\\text{Number of items}}$. Always write intermediate calculation steps clearly.`
  },
  {
    id: 'zm_g9_social_constitution',
    level: 'O-Level',
    subject: 'Social Studies',
    topic: 'Arms of Zambian Government, Independence 1964 & 10 Provinces (ECZ Grade 9)',
    source: 'ECZ Grade 9 Social Studies Syllabus',
    keywords: ['zambia', 'arms of government', 'legislature', 'executive', 'judiciary', 'grade 9', 'ecz'],
    content: `### ECZ Grade 9 Social Studies: Governance & Separation of Powers
1. **Three Organs of Government in Zambia:**
   - **Legislature (National Assembly):** Debates and passes laws; approves national budgets.
   - **Executive (President, Cabinet & Civil Service):** Implements national policies and enforces laws.
   - **Judiciary (Constitutional, Supreme, High & Subordinate Courts):** Interprets the Constitution and settles disputes fairly without bias.
2. **National Flag Symbols:** Green (natural vegetation), Red (struggle for freedom), Black (Zambian people), Orange (mineral wealth—copper), Fish Eagle (ability to rise above challenges).`
  },
  {
    id: 'zm_g9_sci_circuits',
    level: 'O-Level',
    subject: 'Integrated Science',
    topic: 'Ohm Law, Series vs Parallel Circuits & Energy Conservation (ECZ Grade 9)',
    source: 'ECZ Grade 9 Integrated Science Syllabus',
    keywords: ['zambia', 'ohms law', 'series circuit', 'parallel circuit', 'hydro power', 'ecz'],
    content: `### ECZ Grade 9 Integrated Science: Electricity & Circuits
1. **Ohm's Law:** $V = I \\times R$ (Voltage in Volts $=$ Current in Amperes $\\times$ Resistance in Ohms).
2. **Series vs Parallel:** In series, current is identical everywhere and total resistance adds ($R_T = R_1 + R_2$); in household parallel wiring (e.g., ZESCO home circuits), each bulb receives full supply voltage and stays lit if another bulb fails.`
  },
  {
    id: 'zm_g12_civic_humanrights',
    level: 'A-Level',
    subject: 'Civic Education',
    topic: 'Zambian Bill of Rights, Anti-Corruption & Electoral Systems (ECZ Grade 12)',
    source: 'ECZ Grade 12 Civic Education Syllabus',
    keywords: ['zambia', 'bill of rights', 'acc', 'first past the post', 'civic education', 'grade 12', 'ecz'],
    content: `### ECZ Grade 12 Civic Education: Constitutional Rights & Integrity
1. **Fundamental Rights & Freedoms (Part III Constitution of Zambia):** Protection of right to life, personal liberty, freedom from slavery, protection of privacy, freedom of assembly, and fair trial.
2. **Fighting Corruption:** Institutional accountability through the **Anti-Corruption Commission (ACC)**, Auditor-General audits, and citizen whistleblowing strengthens public service delivery.`
  },
  {
    id: 'zm_g12_geo_copper_hydro',
    level: 'A-Level',
    subject: 'Geography',
    topic: 'Copperbelt Mining Impacts, Kafue Gorge Hydro & Zambian Forestry (ECZ Grade 12)',
    source: 'ECZ Grade 12 Geography Syllabus',
    keywords: ['zambia', 'copperbelt', 'mining', 'kafue gorge', 'kariba', 'forestry', 'ecz geography'],
    content: `### ECZ Grade 12 Geography: Mining, Power & Sustainable Resources
1. **Copper Mining Methods:** **Open-pit mining** (near-surface ores like Nchanga/Kansanshi) vs **Underground shaft mining** (deep seams like Mufulira/Konkola).
2. **Environmental Management:** Smelter sulphur dioxide ($\\text{SO}_2$) acid rain, tailings dam management, and **ZEMA** environmental impact assessments balance export foreign exchange with ecosystem protection.`
  }
];

export const ZAMBIA_EXAM_MANIFEST: ExamManifestItem[] = [
  {
    id: 'zm_pri_sci_p1',
    file: 'zm_pri_sci_p1.json',
    subject: 'Integrated Science',
    level: 'Primary',
    paperCode: 'ECZ-G7-SCI',
    paperName: 'ECZ Grade 7 Integrated Science Practice Paper 1',
    paperType: 'Paper 1 (Objective MCQ)',
    questionCount: 4
  },
  {
    id: 'zm_g9_social_p1',
    file: 'zm_g9_social_p1.json',
    subject: 'Social Studies',
    level: 'O-Level',
    paperCode: 'ECZ-G9-SS1',
    paperName: 'ECZ Grade 9 Social Studies Practice Paper 1',
    paperType: 'Paper 1 (Multiple Choice)',
    questionCount: 4
  },
  {
    id: 'zm_g12_civic_p1',
    file: 'zm_g12_civic_p1.json',
    subject: 'Civic Education',
    level: 'A-Level',
    paperCode: 'ECZ-2030-1',
    paperName: 'ECZ Grade 12 Civic Education Practice Paper 1',
    paperType: 'Paper 1 (Objective MCQ)',
    questionCount: 4
  },
  {
    id: 'zm_g12_geo_p2',
    file: 'zm_g12_geo_p2.json',
    subject: 'Geography',
    level: 'A-Level',
    paperCode: 'ECZ-2218-2',
    paperName: 'ECZ Grade 12 Geography Structured Paper 2',
    paperType: 'Paper 2 (Theory)',
    questionCount: 2
  }
];

export const ZAMBIA_EXAM_PAPERS: ExamPaper[] = [
  {
    id: 'zm_pri_sci_p1',
    subject: 'Integrated Science',
    level: 'Primary',
    paperCode: 'ECZ-G7-SCI',
    paperName: 'ECZ Grade 7 Integrated Science Practice Paper 1',
    paperType: 'Paper 1 (Objective MCQ)',
    sourceFile: 'zm_pri_sci_p1.json',
    questions: [
      {
        id: 'zm_s1',
        questionNumber: 1,
        questionText: 'In which part of the human digestive system are most digested nutrients absorbed into the bloodstream?',
        options: [
          { letter: 'A', text: 'Oesophagus' },
          { letter: 'B', text: 'Stomach' },
          { letter: 'C', text: 'Small intestine' },
          { letter: 'D', text: 'Large intestine' }
        ],
        correctAnswer: 'C',
        explanation: 'Tiny finger-like villi lining the small intestine provide a huge surface area for absorbing glucose and amino acids.',
        answerConfidence: 'high'
      },
      {
        id: 'zm_s2',
        questionNumber: 2,
        questionText: 'Which simple household method kills disease-causing bacteria in unsafe well water?',
        options: [
          { letter: 'A', text: 'Cooling in shade' },
          { letter: 'B', text: 'Boiling water vigorously' },
          { letter: 'C', text: 'Stirring with salt' },
          { letter: 'D', text: 'Shaking in a bottle' }
        ],
        correctAnswer: 'B',
        explanation: 'Boiling water to a rolling boil destroys waterborne pathogens responsible for cholera and typhoid.',
        answerConfidence: 'high'
      },
      {
        id: 'zm_s3',
        questionNumber: 3,
        questionText: 'A pupil buys 3 pens at K8.00 each and pays with a K50.00 note. How much change should be received?',
        options: [
          { letter: 'A', text: 'K24.00' },
          { letter: 'B', text: 'K26.00' },
          { letter: 'C', text: 'K42.00' },
          { letter: 'D', text: 'K36.00' }
        ],
        correctAnswer: 'B',
        explanation: '3 × K8.00 = K24.00. Change = K50.00 − K24.00 = K26.00.',
        answerConfidence: 'high'
      },
      {
        id: 'zm_s4',
        questionNumber: 4,
        questionText: 'Which blood cells help defend the human body against infectious diseases?',
        options: [
          { letter: 'A', text: 'Red blood cells' },
          { letter: 'B', text: 'White blood cells' },
          { letter: 'C', text: 'Platelets' },
          { letter: 'D', text: 'Plasma' }
        ],
        correctAnswer: 'B',
        explanation: 'White blood cells engulf pathogens (phagocytes) or produce antibodies (lymphocytes).',
        answerConfidence: 'high'
      }
    ]
  },
  {
    id: 'zm_g9_social_p1',
    subject: 'Social Studies',
    level: 'O-Level',
    paperCode: 'ECZ-G9-SS1',
    paperName: 'ECZ Grade 9 Social Studies Practice Paper 1',
    paperType: 'Paper 1 (Multiple Choice)',
    sourceFile: 'zm_g9_social_p1.json',
    questions: [
      {
        id: 'zm_ss1',
        questionNumber: 1,
        questionText: 'On what exact date did Zambia attain independence under Dr Kenneth Kaunda?',
        options: [
          { letter: 'A', text: '24 October 1964' },
          { letter: 'B', text: '12 March 1965' },
          { letter: 'C', text: '30 September 1966' },
          { letter: 'D', text: '6 July 1964' }
        ],
        correctAnswer: 'A',
        explanation: 'Zambia attained independence on 24 October 1964 with Dr Kenneth Kaunda as founding President.',
        answerConfidence: 'high'
      },
      {
        id: 'zm_ss2',
        questionNumber: 2,
        questionText: 'On the Zambian national flag, what does the orange stripe symbolize?',
        options: [
          { letter: 'A', text: 'Lush vegetation' },
          { letter: 'B', text: 'Copper and mineral wealth' },
          { letter: 'C', text: 'Struggle for independence' },
          { letter: 'D', text: 'Lake Tanganyika' }
        ],
        correctAnswer: 'B',
        explanation: 'The orange colour represents Zambia’s abundant copper and mineral wealth.',
        answerConfidence: 'high'
      },
      {
        id: 'zm_ss3',
        questionNumber: 3,
        questionText: 'How many administrative provinces make up the Republic of Zambia?',
        options: [
          { letter: 'A', text: '8' },
          { letter: 'B', text: '9' },
          { letter: 'C', text: '10' },
          { letter: 'D', text: '12' }
        ],
        correctAnswer: 'C',
        explanation: 'Zambia comprises 10 provinces including Muchinga Province created in 2011.',
        answerConfidence: 'high'
      },
      {
        id: 'zm_ss4',
        questionNumber: 4,
        questionText: 'Which branch of government interprets laws and resolves constitutional disputes in Zambia?',
        options: [
          { letter: 'A', text: 'Legislature' },
          { letter: 'B', text: 'Executive' },
          { letter: 'C', text: 'Judiciary' },
          { letter: 'D', text: 'Local Council' }
        ],
        correctAnswer: 'C',
        explanation: 'The Judiciary—comprising independent courts—interprets laws and administers justice.',
        answerConfidence: 'high'
      }
    ]
  },
  {
    id: 'zm_g12_civic_p1',
    subject: 'Civic Education',
    level: 'A-Level',
    paperCode: 'ECZ-2030-1',
    paperName: 'ECZ Grade 12 Civic Education Practice Paper 1',
    paperType: 'Paper 1 (Objective MCQ)',
    sourceFile: 'zm_g12_civic_p1.json',
    questions: [
      {
        id: 'zm_c1',
        questionNumber: 1,
        questionText: 'Which Zambian constitutional commission investigates and prosecutes corruption offences?',
        options: [
          { letter: 'A', text: 'ECZ' },
          { letter: 'B', text: 'Anti-Corruption Commission (ACC)' },
          { letter: 'C', text: 'ZEMA' },
          { letter: 'D', text: 'Bank of Zambia' }
        ],
        correctAnswer: 'B',
        explanation: 'The Anti-Corruption Commission (ACC) leads prevention, public education, and investigation of corruption in Zambia.',
        answerConfidence: 'high'
      },
      {
        id: 'zm_c2',
        questionNumber: 2,
        questionText: 'What is the main purpose of Separation of Powers in a democratic state like Zambia?',
        options: [
          { letter: 'A', text: 'Concentrate authority in one ministry' },
          { letter: 'B', text: 'Prevent abuse of power through checks and balances across Legislature, Executive, and Judiciary' },
          { letter: 'C', text: 'Eliminate parliamentary debate' },
          { letter: 'D', text: 'Replace local councils' }
        ],
        correctAnswer: 'B',
        explanation: 'Separating lawmaking, execution, and judicial review ensures mutual accountability and protects citizen freedoms.',
        answerConfidence: 'high'
      },
      {
        id: 'zm_c3',
        questionNumber: 3,
        questionText: 'Part III of the Constitution of Zambia specifically guarantees:',
        options: [
          { letter: 'A', text: 'Mining royalties only' },
          { letter: 'B', text: 'Fundamental Human Rights and Freedoms (Bill of Rights)' },
          { letter: 'C', text: 'Municipal market fees' },
          { letter: 'D', text: 'Tourism visas' }
        ],
        correctAnswer: 'B',
        explanation: 'Part III enshrines the Bill of Rights protecting civil, political, and legal rights of individuals in Zambia.',
        answerConfidence: 'high'
      },
      {
        id: 'zm_c4',
        questionNumber: 4,
        questionText: 'Why is the environmental agency ZEMA required before opening a new Copperbelt open-pit mine?',
        options: [
          { letter: 'A', text: 'To enforce an Environmental Impact Assessment (EIA) protecting rivers and air quality' },
          { letter: 'B', text: 'To set global copper prices' },
          { letter: 'C', text: 'To grade Grade 12 exams' },
          { letter: 'D', text: 'To issue passports' }
        ],
        correctAnswer: 'A',
        explanation: 'ZEMA conducts Environmental Impact Assessments to safeguard Kafue River water quality and community health.',
        answerConfidence: 'high'
      }
    ]
  },
  {
    id: 'zm_g12_geo_p2',
    subject: 'Geography',
    level: 'A-Level',
    paperCode: 'ECZ-2218-2',
    paperName: 'ECZ Grade 12 Geography Structured Paper 2',
    paperType: 'Paper 2 (Theory)',
    sourceFile: 'zm_g12_geo_p2.json',
    questions: [
      {
        id: 'zm_geo1',
        questionNumber: 1,
        questionText: 'Explain three economic benefits and two environmental challenges of copper mining on Zambia’s Copperbelt. [10 marks]',
        options: [],
        correctAnswer: 'ECZ Geography Marking Scheme (10 marks)',
        explanation: `Copper and cobalt mining on Zambia's Copperbelt and in North-Western Province serves as the backbone of national export revenue and industrial employment. First, refined copper cathodes generate the country's largest share of foreign exchange earnings, stabilizing import capacity for fuel, medicine, and machinery. Second, mines in Kitwe, Ndola, Chingola, Mufulira, and Solwezi provide direct skilled jobs alongside indirect supplier contracts in engineering, transport, and catering, while mineral royalties fund schools, hospitals, and highways.

Despite major economic gains, large-scale smelting and extraction create serious environmental pressures that require strict mitigation. Roasting copper sulphide ores releases sulphur dioxide (SO₂) gas into the atmosphere, combining with rainwater to form acid rain that scorches nearby vegetation, acidifies soils, and corrodes metal roofs downwind of smelters.

A second major environmental challenge involves waste-rock dumps, open pits, and liquid tailings ponds containing heavy metals and residual processing chemicals. During intense wet-season rains, poorly lined tailings dams can overflow or seep into tributaries feeding the Kafue River, threatening aquatic biodiversity, drinking-water intakes, and irrigated crops unless monitored under Zambia Environmental Management Agency (ZEMA) standards.`,
        answerConfidence: 'high'
      },
      {
        id: 'zm_geo2',
        questionNumber: 2,
        questionText: 'State four physical factors favouring hydroelectric power generation at Kafue Gorge and Kariba North Bank. [8 marks]',
        options: [],
        correctAnswer: 'ECZ Geography Marking Scheme (8 marks)',
        explanation: `Both Kafue Gorge and Kariba North Bank thrive because Zambia possesses ideal river hydrology and canyon topography along the Zambezi and Kafue basins. First, both stations rely on large perennial rivers carrying huge year-round water discharges fed by high-rainfall catchments across northern Zambia and the Central African Plateau, sustaining dependable baseload generation.

Second, steep river gradients and narrow rocky gorges concentrate enormous gravitational potential energy within short distances. At Kafue Gorge, the river plunges dramatically through granite cliffs from the Kafue Flats down toward the Zambezi Valley, delivering a high hydraulic head that spins high-capacity turbines efficiently, while narrow gorge walls at Kariba reduce concrete dam-wall construction costs.

Third, strong, impervious crystalline basement rock underlying both dam foundations prevents reservoir seepage and safely anchors heavy concrete structures under immense hydrostatic water pressure. Together with sparse valley-floor settlement in the steep gorge zones, these physical factors make both sites world-class hydroelectric power stations.`,
        answerConfidence: 'high'
      }
    ]
  }
];

export const ZAMBIA_HIGH_YIELD_ITEMS: ZambiaHighYieldItem[] = [
  {
    q: 'Explain the three arms of Zambian government and 10 provinces for ECZ Social Studies',
    a: `Zambia's Constitution establishes three co-equal arms:\n1. **Legislature (National Assembly):** Enacts laws and approves public budgets.\n2. **Executive:** Implements laws and national development programmes.\n3. **Judiciary:** Interprets laws independently across courts.\n\nZambia has **10 Provinces** (including Lusaka, Copperbelt, Southern, Eastern, Northern, Luapula, Muchinga, North-Western, Central, and Western) and attained independence on **24 October 1964** under the motto *"One Zambia, One Nation"*.`,
    s: 'Social Studies',
    l: 'O-Level',
    p: 'ECZ Social Studies',
    c: 'ECZ-G9-SS1',
    f: 'zm_g9_social'
  }
];
