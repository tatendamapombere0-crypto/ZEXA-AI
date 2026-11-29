import { StorageManager } from '../lib/storage';
import { getUniversalStarterPrompts, StarterPromptItem } from './africanExamBoards';

function normalizeTier(level: string): 'Primary' | 'O-Level' | 'A-Level' | 'Tertiary' {
  const l = (level || '').toLowerCase();
  if (l.includes('primary')) return 'Primary';
  if (l.includes('tertiary') || l.includes('university') || l.includes('higher')) return 'Tertiary';
  if (l.includes('a-level') || l.includes('form 5') || l.includes('forms 5') || l.includes('matric') || l.includes('bgcse')) {
    return 'A-Level';
  }
  return 'O-Level';
}

const ZIMBABWE_TOPICS: Record<'Primary' | 'O-Level' | 'A-Level' | 'Tertiary', StarterPromptItem[]> = {
  Primary: [
    {
      subject: 'English',
      text: 'How do you identify context clues and main ideas in comprehension passages?'
    },
    {
      subject: 'Mathematics',
      text: 'Explain BODMAS order of operations, fractions, and percentages with examples'
    },
    {
      subject: 'Agric, Science & Tech',
      text: 'Name the 3 main soil types (Sand, Clay, Loam) and their farming properties'
    },
    {
      subject: 'Shona',
      text: 'Tsanangura tsumo yekuti: Chara chimwe hachitswanyi inda'
    },
    {
      subject: 'IsiNdebele',
      text: 'Chaza isaga sesiNdebele esithi: Umuntu ngumuntu ngabantu'
    },
    {
      subject: 'Social Science',
      text: 'What do the national symbols of Zimbabwe (Flag, Bird, Anthem) mean?'
    },
    {
      subject: 'Physical Edu & Arts',
      text: 'Give examples of Zimbabwean indigenous games and traditional musical instruments'
    },
    {
      subject: 'Agric, Science & Tech',
      text: 'How do green leaves make food through photosynthesis?'
    }
  ],
  'O-Level': [
    {
      subject: 'Biology',
      text: 'Explain cell structure, osmosis, and active transport in living organisms'
    },
    {
      subject: 'Combined Science',
      text: 'Explain the light and dark reactions of photosynthesis with word equation'
    },
    {
      subject: 'Mathematics',
      text: 'Explain Pythagoras theorem, SOHCAHTOA, and solving quadratic equations'
    },
    {
      subject: 'Chemistry',
      text: 'Compare ionic, covalent, and metallic bonding with electron diagrams'
    },
    {
      subject: 'Physics',
      text: "State Ohm's Law and compare series vs parallel electric circuits"
    },
    {
      subject: 'Geography',
      text: 'How do river erosion features like waterfalls and gorges form upstream?'
    },
    {
      subject: 'History',
      text: 'Discuss the causes and results of the 1896 First Chimurenga'
    },
    {
      subject: 'Heritage Studies',
      text: "Explain Hunhu/Ubuntu, heritage preservation, and Zimbabwe's Heritage 4006 SBP rules"
    },
    {
      subject: 'Family & Religious Studies',
      text: 'Explain how Indigenous Religion and community norms shape national identity'
    },
    {
      subject: 'Agriculture',
      text: "Describe Zimbabwe's 5 Natural Farming Regions and the agricultural nitrogen cycle"
    },
    {
      subject: 'English Language',
      text: 'How do you structure formal letters, reports, and summary writing?'
    },
    {
      subject: 'Commerce & Accounts',
      text: 'Explain the double-entry bookkeeping system and preparing a Trial Balance'
    },
    {
      subject: 'Computer Science',
      text: 'Explain logic gates (AND, OR, NOT), binary conversion, and data security'
    },
    {
      subject: 'Textile Technology and Design',
      text: 'Compare natural vs synthetic textile fibres and explain care labelling symbols'
    },
    {
      subject: 'Technical & Vocational Education',
      text: 'Outline the stages of the Design Process from problem brief to evaluation'
    },
    {
      subject: 'Shona',
      text: 'Chiredzi iri mudunhu ripi rekurima uye inozivikanwa nekuriwei?'
    }
  ],
  'A-Level': [
    {
      subject: 'Pure Mathematics',
      text: 'Explain integration by parts formula and demonstrate with integral of x*e^x dx'
    },
    {
      subject: 'Biology',
      text: 'Explain the light-dependent and Calvin cycle stages of photosynthesis in detail'
    },
    {
      subject: 'Chemistry',
      text: 'Explain Born-Haber cycles, enthalpy changes, and dynamic equilibria (Kc, Kp)'
    },
    {
      subject: 'Physics',
      text: 'Derive equations for circular motion, simple harmonic motion, and gravity'
    },
    {
      subject: 'Geography',
      text: 'Explain storm hydrographs, drainage basin hydrology, and flood management'
    },
    {
      subject: 'History',
      text: 'Analyze the domestic and international factors leading to the 1979 Lancaster House Conference'
    },
    {
      subject: 'Heritage Studies',
      text: 'Analyze A-Level Heritage 6087: IKS, biopiracy, constitutionalism, and land sovereignty'
    },
    {
      subject: 'Accounting',
      text: 'Explain IAS 7 Cash Flow Statements and company financial statement analysis'
    },
    {
      subject: 'Economics',
      text: 'Compare Perfect Competition, Monopoly, and Oligopoly market structures'
    },
    {
      subject: 'Business Studies',
      text: "Explain SWOT, PESTLE, Porter's Five Forces, and the Ansoff strategic matrix"
    },
    {
      subject: 'Statistics',
      text: 'Compare Binomial, Poisson, and Normal probability distributions with applications'
    },
    {
      subject: 'Literature in English',
      text: 'Analyze Shakespearean tragic conventions and literary criticism techniques'
    },
    {
      subject: 'Divinity',
      text: 'Discuss the message of 8th Century BCE Old Testament prophets Amos and Isaiah'
    },
    {
      subject: 'Shona',
      text: 'Tsanangura zviera, zvirahwe, uye nhetembo dzemadzinza muChiShona'
    },
    {
      subject: 'Sociology',
      text: 'Compare Functionalist, Marxist, and Feminist sociological perspectives on the family'
    },
    {
      subject: 'Technical & Vocational Education',
      text: 'Explain sustainable construction materials and engineering design tolerances'
    }
  ],
  Tertiary: [
    {
      subject: 'Business Administration',
      text: "Explain strategic management using SWOT analysis and Porter's Five Forces"
    },
    {
      subject: 'Computer Science & Engineering',
      text: 'Explain neural network quantization (4-bit) and SOLID OOP principles'
    },
    {
      subject: 'Economics & Commerce',
      text: 'Analyze the mechanics of a structured currency with physical gold backing'
    },
    {
      subject: 'Education & Pedagogy',
      text: "Compare Constructivist learning theory and Bloom's Taxonomy in curriculum design"
    },
    {
      subject: 'Law & Jurisprudence',
      text: 'Outline separation of powers and essential elements of a binding contract in Zimbabwean law'
    },
    {
      subject: 'Medicine & Health Sciences',
      text: 'Explain Primary Health Care principles, epidemiology, and pathophysiology'
    },
    {
      subject: 'Social Sciences',
      text: 'Explain Zimbabwe Education 5.0 (Heritage-Based innovation and industrialisation)'
    },
    {
      subject: 'Research Methodology',
      text: 'What are the distinctions between qualitative vs quantitative methodologies?'
    }
  ]
};

const BOTSWANA_TOPICS: Record<'Primary' | 'O-Level' | 'A-Level' | 'Tertiary', StarterPromptItem[]> = {
  Primary: [
    {
      subject: 'English',
      text: 'Explain comprehension reading skills and punctuation rules for PSLE English'
    },
    {
      subject: 'Setswana',
      text: 'Tlhalosa seane: Motho ke motho ka batho'
    },
    {
      subject: 'Mathematics',
      text: 'Explain BODMAS, fractions, decimals, and percentages for PSLE Mathematics'
    },
    {
      subject: 'Science',
      text: 'Why is solar energy important in Botswana and how does photosynthesis work?'
    },
    {
      subject: 'Agriculture',
      text: 'Why are sorghum (mabele) and cowpeas suited to dryland farming in Botswana?'
    },
    {
      subject: 'Social Studies',
      text: 'Who were the Three Dikgosi and why did they travel to London in 1895?'
    },
    {
      subject: 'CAPA',
      text: 'What are key traditional Botswana crafts, performing arts, and workshop safety rules?'
    },
    {
      subject: 'Social Studies',
      text: "List all 10 districts of Botswana and explain the symbols on Botswana's flag"
    }
  ],
  'O-Level': [
    {
      subject: 'Setswana',
      text: 'Tlhalosa popo ya mafoko, poko ya Setswana le seane sa Motho ke motho ka batho'
    },
    {
      subject: 'Social Studies',
      text: "Explain the Kgotla system, Botswana's three arms of government, and Vision 2036"
    },
    {
      subject: 'Moral Education',
      text: 'Explain Botho, ethical decision-making, human rights, and environmental ethics'
    },
    {
      subject: 'Integrated Science',
      text: "State Ohm's Law and compare series vs parallel electric circuits"
    },
    {
      subject: 'Mathematics',
      text: 'Explain trigonometry, circle theorems, mensuration, and bearings in JCE Math'
    },
    {
      subject: 'English Language',
      text: 'How do you write guided reports, formal letters, and continuous essays?'
    },
    {
      subject: 'Agriculture',
      text: 'Explain soil science, crop agronomy, and dryland farming practices in Botswana'
    },
    {
      subject: 'Design & Technology',
      text: 'Outline the design process, orthographic projection, and workshop safety rules'
    },
    {
      subject: 'Commerce & Accounting',
      text: 'Explain double-entry bookkeeping, Trial Balance, and financial statements'
    },
    {
      subject: 'Biology',
      text: 'Describe cell ultra-structure, organelles, diffusion, and osmosis mechanisms'
    },
    {
      subject: 'Chemistry',
      text: 'Compare atomic structure, periodic trends, and ionic vs covalent bonding'
    },
    {
      subject: 'Physics',
      text: "Explain light reflection, refraction, Snell's Law, and total internal reflection"
    },
    {
      subject: 'Geography',
      text: 'Describe the hydrological cycle, drainage basins, and river profile landforms'
    },
    {
      subject: 'History',
      text: 'Why did the Three Dikgosi (Khama III, Sebele I, Bathoen I) go to London in 1895?'
    },
    {
      subject: 'Computer Science',
      text: 'Explain computer architecture, logic gates, binary, and computational thinking'
    },
    {
      subject: 'Governance & History',
      text: 'Who is the current President of Botswana and list all former Presidents?'
    }
  ],
  'A-Level': [
    {
      subject: 'Development Studies',
      text: "Explain the difference between GNP and HDI and how Vision 2036 diversifies Botswana's economy"
    },
    {
      subject: 'Setswana',
      text: 'Sekaseka tlhamo e e tseneletseng, poko ya Setswana le puo ya ngwao mo BGCSE'
    },
    {
      subject: 'Double Science',
      text: 'Integrate atomic structure, the mole concept, homeostasis, and electricity'
    },
    {
      subject: 'Pure Mathematics',
      text: 'Explain integration by substitution, integration by parts, and differential equations'
    },
    {
      subject: 'Biology',
      text: 'Explain the light-dependent reactions and Calvin cycle stages of photosynthesis'
    },
    {
      subject: 'Chemistry',
      text: 'Explain chemical energetics, Born-Haber cycles, and chemical equilibria (Kc, Kp)'
    },
    {
      subject: 'Physics',
      text: 'Derive formulas for circular motion, simple harmonic motion, and gravitational fields'
    },
    {
      subject: 'Geography',
      text: 'Why does the Okavango Delta flood during Botswana’s dry winter months?'
    },
    {
      subject: 'History',
      text: "Explain the Three Dikgosi mission (1895) and Seretse Khama's path to 1966 independence"
    },
    {
      subject: 'Agriculture',
      text: 'Explain rangeland carrying capacity, cattle breeding, and farm economics in BGCSE'
    },
    {
      subject: 'Accounting',
      text: 'Explain IAS 7 Cash Flow Statements and company financial reporting'
    },
    {
      subject: 'Economics',
      text: 'Compare Perfect Competition, Monopoly, Oligopoly, and price determination'
    },
    {
      subject: 'Business Studies',
      text: "Explain SWOT, PESTLE, Porter's Five Forces, and Ansoff strategic management"
    },
    {
      subject: 'Statistics',
      text: 'Compare Binomial, Poisson, and Normal probability distributions'
    },
    {
      subject: 'Literature in English',
      text: 'Analyze literary criticism, dramatic conventions, and Shakespearean tragedy'
    },
    {
      subject: 'Sociology',
      text: 'Evaluate the Functionalist view of the nuclear family vs conflict theories'
    }
  ],
  Tertiary: [
    {
      subject: 'Business Administration',
      text: "Explain strategic management, SWOT, and Porter's Five Forces"
    },
    {
      subject: 'Computer Science & Engineering',
      text: 'Explain object-oriented design and the five SOLID software principles'
    },
    {
      subject: 'Economics & Commerce',
      text: 'Explain how the Pula Fund and SACU help Botswana avoid Dutch Disease'
    },
    {
      subject: 'Education & Pedagogy',
      text: "Compare Constructivist learning theory, Bloom's Taxonomy, and curriculum design"
    },
    {
      subject: 'Law & Jurisprudence',
      text: 'Compare Roman-Dutch Common Law and Customary Law (Makgotla) in Botswana'
    },
    {
      subject: 'Medicine & Health Sciences',
      text: 'Explain Primary Health Care principles, epidemiology, and pathophysiology'
    },
    {
      subject: 'Social Sciences',
      text: 'Compare classical and contemporary sociological paradigms and research methods'
    },
    {
      subject: 'Governance & Development',
      text: 'Who is the current President of Botswana and how does Vision 2036 shape policy?'
    }
  ]
};

const SOUTH_AFRICA_TOPICS: Record<'Primary' | 'O-Level' | 'A-Level' | 'Tertiary', StarterPromptItem[]> = {
  Primary: [
    {
      subject: 'English',
      text: 'Explain comprehension clues, parts of speech, and summary writing for CAPS'
    },
    {
      subject: 'Languages (isiZulu & Afrikaans)',
      text: 'Explain Ubuntu (Umuntu ngumuntu ngabantu), isiZulu noun classes, and Afrikaans woordorde'
    },
    {
      subject: 'Mathematics',
      text: 'Explain BODMAS, place value, fractions, decimals, and percentages in CAPS'
    },
    {
      subject: 'Natural Sciences & Technology',
      text: 'How do plants make food through photosynthesis and how do food chains work?'
    },
    {
      subject: 'Social Sciences',
      text: "Tell me about the Kingdom of Mapungubwe and South Africa's 3 national capitals"
    },
    {
      subject: 'Economic & Management Sciences',
      text: 'Explain the history of money, needs vs wants, entrepreneurs, and budgets in Grade 7 EMS'
    },
    {
      subject: 'Physical Edu & Arts',
      text: 'Explore South African heritage performing arts, rhythm, and physical fitness'
    },
    {
      subject: 'Life Skills & Civics',
      text: 'List all 9 provinces of South Africa and all 12 official languages including SASL'
    }
  ],
  'O-Level': [
    {
      subject: 'Mathematics',
      text: 'Explain trigonometry, circle theorems, mensuration, and bearings in Grades 8–9'
    },
    {
      subject: 'Natural Sciences',
      text: "Compare series and parallel electric circuits and Ohm's Law"
    },
    {
      subject: 'Economic & Management Sciences',
      text: 'Explain the Accounting Equation (A = O + L) and budgets in CAPS Senior Phase EMS'
    },
    {
      subject: 'Social Sciences',
      text: 'Explain the Mineral Revolution (1867–1886) and the 1913 Natives Land Act'
    },
    {
      subject: 'Technology',
      text: 'Outline the CAPS IDMEC design process, structures, gears, levers, and hydraulics'
    },
    {
      subject: 'Life Orientation',
      text: 'Explain the Bill of Rights, FET career streams, and effective study methods'
    },
    {
      subject: 'English Language',
      text: 'How do you write structured reports, continuous essays, and comprehension answers?'
    },
    {
      subject: 'Biology',
      text: 'Explain cell organelles, diffusion, and osmosis across cell membranes'
    },
    {
      subject: 'Chemistry',
      text: 'Compare atomic structure, periodic trends, and ionic vs covalent bonding'
    },
    {
      subject: 'Physics',
      text: "Explain reflection, refraction, Snell's Law, and total internal reflection"
    },
    {
      subject: 'Geography',
      text: 'Explain 1:50,000 topographic mapwork, drainage basins, and river landforms'
    },
    {
      subject: 'History',
      text: 'Explain the 1996 Constitution, three arms of state, and Chapter 9 institutions'
    },
    {
      subject: 'Computer Science',
      text: 'Explain computer architecture, logic gates, binary, and computational thinking'
    },
    {
      subject: 'Governance & Geography',
      text: 'List all 9 provinces of South Africa and all post-1994 Presidents'
    }
  ],
  'A-Level': [
    {
      subject: 'Mathematics',
      text: 'Explain integral calculus by substitution, integration by parts, and differential equations'
    },
    {
      subject: 'Mathematical Literacy',
      text: 'Explain 15% VAT calculations, PAYE tax tables, tariffs, BMI, and scale maps/plans'
    },
    {
      subject: 'Physical Sciences',
      text: 'Explain the Doppler Effect formula and applications in CAPS Grade 12 Physical Sciences'
    },
    {
      subject: 'Life Sciences',
      text: 'Explain the light-dependent reactions and Calvin cycle stages of photosynthesis'
    },
    {
      subject: 'Accounting',
      text: 'Explain IAS 7 Cash Flow Statements and NSC company financial statements'
    },
    {
      subject: 'Economics',
      text: 'Compare Perfect Competition, Monopoly, Oligopoly, and price determination'
    },
    {
      subject: 'Business Studies',
      text: "Explain SWOT, PESTLE, Porter's Five Forces, and Ansoff strategic management"
    },
    {
      subject: 'History',
      text: 'Summarize Apartheid, the 1976 Soweto Uprising, CODESA, and the 1994 Constitution'
    },
    {
      subject: 'Geography',
      text: 'Explain storm hydrographs, fluvial landforms, and flood management'
    },
    {
      subject: 'Life Orientation',
      text: 'Explain the 12 official languages (including SASL), Ubuntu philosophy, and UNESCO sites'
    },
    {
      subject: 'Biology',
      text: 'Compare mitosis, meiosis, DNA replication, and cellular respiration pathways'
    },
    {
      subject: 'Chemistry',
      text: 'Explain Born-Haber cycles, enthalpy changes, and chemical equilibria (Kc, Kp)'
    },
    {
      subject: 'Physics',
      text: 'Derive equations for circular motion, simple harmonic motion, and gravity'
    },
    {
      subject: 'Statistics',
      text: 'Compare Binomial, Poisson, and Normal probability distributions'
    },
    {
      subject: 'Literature in English',
      text: 'Analyze literary criticism, dramatic conventions, and Shakespearean tragedy'
    },
    {
      subject: 'DBE NSC Pass Rules',
      text: "Explain the DBE NSC Matric Bachelor's, Diploma, and Higher Certificate pass rules"
    }
  ],
  Tertiary: [
    {
      subject: 'Business Administration',
      text: "Explain strategic management, SWOT, and Porter's Five Forces"
    },
    {
      subject: 'Computer Science & Engineering',
      text: 'Explain object-oriented design and the five SOLID software principles'
    },
    {
      subject: 'Economics & Commerce',
      text: "Explain SARB inflation targeting, the Bushveld Platinum Complex, and South Africa's economy"
    },
    {
      subject: 'Education & Pedagogy',
      text: "Compare Constructivist learning theory, Bloom's Taxonomy, and curriculum design"
    },
    {
      subject: 'Law & Jurisprudence',
      text: 'Explain transformative constitutionalism, Ubuntu, and Section 36 limitations in SA law'
    },
    {
      subject: 'Medicine & Health Sciences',
      text: 'Explain Primary Health Care principles, epidemiology, and pathophysiology'
    },
    {
      subject: 'Social Sciences',
      text: 'Analyze CODESA negotiations, the 1996 Constitution, and the Truth and Reconciliation Commission'
    },
    {
      subject: 'Governance & Civics',
      text: 'Who is the current President of South Africa and list all post-1994 Presidents?'
    }
  ]
};

const NIGERIA_TOPICS: Record<'Primary' | 'O-Level' | 'A-Level' | 'Tertiary', StarterPromptItem[]> = {
  Primary: [
    {
      subject: 'English',
      text: 'Explain parts of speech, subject-verb concord, and informal letter writing for Basic 6'
    },
    {
      subject: 'Mathematics',
      text: 'Explain BODMAS order of operations, fractions, percentages, and Naira word problems'
    },
    {
      subject: 'Basic Science & Technology',
      text: 'Compare the three states of matter, simple machines, and water purification methods'
    },
    {
      subject: 'Social Studies',
      text: 'Explain Nigeria’s 36 States, FCT Abuja, 6 Geopolitical Zones, and 1960 Independence'
    },
    {
      subject: 'Civic Education',
      text: 'Explain the Nigeria UBE 9-3-4 system, BECE, WAEC, NECO, and JAMB UTME'
    },
    {
      subject: 'Mathematics',
      text: 'How do green plants make food through photosynthesis?'
    }
  ],
  'O-Level': [
    {
      subject: 'Civic Education',
      text: 'Explain the Rule of Law, INEC, and ways to acquire Nigerian citizenship in BECE'
    },
    {
      subject: 'Agricultural Science',
      text: 'Explain a 4-year crop rotation plan and Nigeria’s agro-ecological cash crops'
    },
    {
      subject: 'Social Studies',
      text: 'Explain the 1914 Amalgamation, 1960 Independence, Nigerian Flag, and ECOWAS'
    },
    {
      subject: 'Biology',
      text: 'Explain cell ultra-structure, osmosis, diffusion, and active transport mechanisms'
    },
    {
      subject: 'Chemistry',
      text: 'Compare ionic, covalent, and metallic chemical bonding with examples'
    },
    {
      subject: 'Physics',
      text: "State Ohm's Law and compare series vs parallel electric circuits"
    },
    {
      subject: 'Mathematics',
      text: 'Explain SOHCAHTOA trigonometry and solving quadratic equations like 2x² - 5x - 3 = 0'
    },
    {
      subject: 'English Language',
      text: 'How do you structure formal letters, reports, and summary writing?'
    },
    {
      subject: 'Geography',
      text: 'How do river erosion landforms like waterfalls, gorges, and meanders form?'
    },
    {
      subject: 'History',
      text: 'Explain the major causes and consequences of the French Revolution and Industrialization'
    },
    {
      subject: 'Computer Science',
      text: 'Explain logic gates (AND, OR, NOT), binary conversion, and data security'
    },
    {
      subject: 'Physics',
      text: "Explain reflection, refraction, Snell's Law, and total internal reflection"
    }
  ],
  'A-Level': [
    {
      subject: 'Biology',
      text: 'Explain homeostasis, the mammalian kidney nephron, and ADH osmoregulation for WAEC'
    },
    {
      subject: 'Economics',
      text: 'Explain Price Elasticity of Demand (PED) and CBN monetary policy tools for inflation'
    },
    {
      subject: 'Chemistry',
      text: "State Faraday's first and second laws of electrolysis and titration stoichiometry"
    },
    {
      subject: 'Physics',
      text: 'Derive equations for circular motion, simple harmonic motion, and gravitational fields'
    },
    {
      subject: 'Pure Mathematics',
      text: 'Explain integration by parts formula and demonstrate with integral of x*e^x dx'
    },
    {
      subject: 'Geography',
      text: 'Explain storm hydrographs, drainage basins, and sustainable flood management'
    },
    {
      subject: 'History',
      text: 'Explain the 1914 Amalgamation, 1960 Independence, and Nigeria’s First Republic'
    },
    {
      subject: 'Accounting',
      text: 'Explain IAS 7 Cash Flow Statements and profitability ratio analysis'
    },
    {
      subject: 'Business Studies',
      text: "Explain SWOT, PESTLE, Porter's Five Forces, and the Ansoff strategic matrix"
    },
    {
      subject: 'Statistics',
      text: 'Compare Binomial, Poisson, and Normal probability distributions with applications'
    },
    {
      subject: 'Literature in English',
      text: 'Analyze Shakespearean tragic conventions and literary criticism techniques'
    },
    {
      subject: 'Civic Education',
      text: 'Compare Perfect Competition, Monopoly, and Oligopoly market structures'
    },
    {
      subject: 'Social Studies',
      text: 'Explain the Nigerian UBE 9-3-4 system, BECE, WAEC, and JAMB UTME'
    },
    {
      subject: 'Chemistry',
      text: 'Explain Born-Haber cycles, enthalpy changes, and chemical equilibria (Kc, Kp)'
    }
  ],
  Tertiary: [
    {
      subject: 'Business Administration',
      text: "Explain strategic management using SWOT, PESTLE, and Porter's Five Forces"
    },
    {
      subject: 'Computer Science & Engineering',
      text: 'Explain object-oriented SOLID principles and algorithm time complexity'
    },
    {
      subject: 'Economics & Commerce',
      text: 'Explain CBN Open Market Operations, Cash Reserve Ratio, and Monetary Policy Rate'
    },
    {
      subject: 'Education & Pedagogy',
      text: "Compare Constructivist learning theory and Bloom's Taxonomy in curriculum design"
    },
    {
      subject: 'Law & Jurisprudence',
      text: 'Outline separation of powers and essential elements of a binding contract'
    },
    {
      subject: 'Medicine & Health Sciences',
      text: 'Explain Primary Health Care principles, epidemiology, and cellular homeostasis'
    },
    {
      subject: 'Social Sciences',
      text: 'Compare qualitative vs quantitative research designs and sampling methods'
    },
    {
      subject: 'Economics & Commerce',
      text: 'Compare fiscal policy vs monetary policy for inflation targeting and growth'
    }
  ]
};

const KENYA_TOPICS: Record<'Primary' | 'O-Level' | 'A-Level' | 'Tertiary', StarterPromptItem[]> = {
  Primary: [
    {
      subject: 'English',
      text: 'Explain context clues, parts of speech, and summary writing skills'
    },
    {
      subject: 'Kiswahili',
      text: 'Eleza Ngeli ya A-WA na Ngeli ya KI-VI katika Kiswahili cha CBC na maamkizi'
    },
    {
      subject: 'Mathematics',
      text: 'Explain CBC fractions, ratios, and Kenya Shilling (KES) household budgets'
    },
    {
      subject: 'Social Studies',
      text: 'Explain the Kenya CBC 2-6-3-3-3 structure, KPSEA, KJSEA, and Senior School pathways'
    },
    {
      subject: 'Geography',
      text: 'Explore Kenya’s 47 Counties, Rift Valley, Mount Kenya, and Olkaria geothermal power'
    },
    {
      subject: 'Mathematics',
      text: 'Explain BODMAS order of operations, fractions, and percentages with examples'
    }
  ],
  'O-Level': [
    {
      subject: 'Integrated Science',
      text: 'Explain separation of mixtures by filtration, distillation, and chromatography in CBC'
    },
    {
      subject: 'Agriculture',
      text: 'Explain Fanya Juu terraces, contour ploughing, and Zai pits for water harvesting'
    },
    {
      subject: 'Social Studies',
      text: 'Explain Kenya’s 47 devolved County Governments under the 2010 Constitution'
    },
    {
      subject: 'Geography',
      text: 'Explain Olkaria geothermal clean energy, Lake Victoria, and Kenya Vision 2030'
    },
    {
      subject: 'Biology',
      text: 'Explain cell ultra-structure, osmosis, diffusion, and active transport mechanisms'
    },
    {
      subject: 'Chemistry',
      text: 'Compare ionic, covalent, and metallic chemical bonding with examples'
    },
    {
      subject: 'Physics',
      text: "State Ohm's Law and compare series vs parallel electric circuits"
    },
    {
      subject: 'Mathematics',
      text: 'Explain quadratic formula solving 2x² - 5x - 3 = 0 and Pythagoras theorem'
    },
    {
      subject: 'English Language',
      text: 'How do you structure formal letters, reports, and summary writing?'
    },
    {
      subject: 'History',
      text: 'Explain the major causes and consequences of the French Revolution'
    },
    {
      subject: 'Computer Science',
      text: 'Explain logic gates (AND, OR, NOT), binary conversion, and data security'
    },
    {
      subject: 'Physics',
      text: "Explain reflection, refraction, Snell's Law, and total internal reflection"
    }
  ],
  'A-Level': [
    {
      subject: 'Biology',
      text: 'Explain counter-current gaseous exchange in bony fish gills for KCSE Biology'
    },
    {
      subject: 'Chemistry',
      text: 'Explain the Haber Process, Contact Process (V₂O₅), and Combined Gas Law in KCSE'
    },
    {
      subject: 'Business Studies',
      text: 'Explain books of original entry, three-column cash book, and M-PESA commerce in Kenya'
    },
    {
      subject: 'Physics',
      text: 'Derive equations for circular motion, simple harmonic motion, and gravitational fields'
    },
    {
      subject: 'Pure Mathematics',
      text: 'Explain integration by parts formula and demonstrate with integral of x*e^x dx'
    },
    {
      subject: 'Geography',
      text: 'Explain storm hydrographs, drainage basins, and sustainable flood management'
    },
    {
      subject: 'History',
      text: 'Explain Kenya’s 2010 devolved governance, 47 Counties, and Vision 2030'
    },
    {
      subject: 'Accounting',
      text: 'Explain IAS 7 Cash Flow Statements and profitability ratio analysis'
    },
    {
      subject: 'Economics',
      text: 'Compare Perfect Competition, Monopoly, and Oligopoly market structures'
    },
    {
      subject: 'Statistics',
      text: 'Compare Binomial, Poisson, and Normal probability distributions with applications'
    },
    {
      subject: 'Literature in English',
      text: 'Analyze Shakespearean tragic conventions and literary criticism techniques'
    },
    {
      subject: 'Social Studies',
      text: 'Explain the Kenya CBC 2-6-3-3-3 structure and KPSEA / KJSEA / Senior School pathways'
    }
  ],
  Tertiary: [
    {
      subject: 'Business Administration',
      text: "Explain strategic management using SWOT, PESTLE, and Porter's Five Forces"
    },
    {
      subject: 'Computer Science & Engineering',
      text: 'Explain object-oriented SOLID principles and algorithm time complexity'
    },
    {
      subject: 'Economics & Commerce',
      text: 'Compare fiscal policy vs monetary policy for inflation targeting and growth'
    },
    {
      subject: 'Education & Pedagogy',
      text: "Compare Constructivist learning theory and Bloom's Taxonomy in curriculum design"
    },
    {
      subject: 'Law & Jurisprudence',
      text: 'Outline separation of powers and essential elements of a binding contract'
    },
    {
      subject: 'Medicine & Health Sciences',
      text: 'Explain Primary Health Care principles, epidemiology, and cellular homeostasis'
    },
    {
      subject: 'Social Sciences',
      text: 'Compare qualitative vs quantitative research designs and sampling methods'
    },
    {
      subject: 'Economics & Commerce',
      text: 'Explain IAS 7 Cash Flow Statements and profitability ratio analysis'
    }
  ]
};

const ZAMBIA_TOPICS: Record<'Primary' | 'O-Level' | 'A-Level' | 'Tertiary', StarterPromptItem[]> = {
  Primary: [
    {
      subject: 'English',
      text: 'Explain context clues, parts of speech, and summary writing skills'
    },
    {
      subject: 'Mathematics',
      text: 'Explain Zambian Kwacha (ZMW) word problems, ratios, and averages for Grade 7'
    },
    {
      subject: 'Integrated Science',
      text: 'Explain the human digestive system and clean water sanitation for ECZ Grade 7'
    },
    {
      subject: 'Civic Education',
      text: 'Explain the ECZ Grade 7, Grade 9, and Grade 12 School Certificate framework'
    },
    {
      subject: 'Geography',
      text: 'List Zambia’s 10 Provinces, Copperbelt resources, and 24 October 1964 Independence'
    },
    {
      subject: 'Mathematics',
      text: 'Explain BODMAS order of operations, fractions, and percentages with examples'
    }
  ],
  'O-Level': [
    {
      subject: 'Integrated Science',
      text: "Explain Ohm's Law and series vs parallel home wiring for ECZ Grade 9 Science"
    },
    {
      subject: 'Social Studies',
      text: 'Explain the three arms of Zambian government, flag symbols, and 10 Provinces'
    },
    {
      subject: 'Civic Education',
      text: 'Explain the Zambia ECZ examination tiers and separation of powers'
    },
    {
      subject: 'Geography',
      text: 'Explain Kafue Gorge hydro power, Kariba North Bank, and Copperbelt mining'
    },
    {
      subject: 'Biology',
      text: 'Explain cell ultra-structure, osmosis, diffusion, and active transport mechanisms'
    },
    {
      subject: 'Chemistry',
      text: 'Compare ionic, covalent, and metallic chemical bonding with examples'
    },
    {
      subject: 'Physics',
      text: "Explain reflection, refraction, Snell's Law, and total internal reflection"
    },
    {
      subject: 'Mathematics',
      text: 'Explain quadratic formula solving 2x² - 5x - 3 = 0 and Pythagoras theorem'
    },
    {
      subject: 'English Language',
      text: 'How do you structure formal letters, reports, and summary writing?'
    },
    {
      subject: 'Agriculture',
      text: 'Explain soil pH correction by liming, crop rotation, and soil erosion control'
    },
    {
      subject: 'History',
      text: 'Explain the major causes and consequences of the French Revolution'
    },
    {
      subject: 'Computer Science',
      text: 'Explain logic gates (AND, OR, NOT), binary conversion, and data security'
    }
  ],
  'A-Level': [
    {
      subject: 'Civic Education',
      text: 'Explain the Zambian Bill of Rights (Part III) and Anti-Corruption Commission (ACC)'
    },
    {
      subject: 'Geography',
      text: 'Compare open-pit vs underground copper mining and ZEMA environmental protection'
    },
    {
      subject: 'Pure Mathematics',
      text: 'Explain integration by parts formula and demonstrate with integral of x*e^x dx'
    },
    {
      subject: 'Biology',
      text: 'Explain the light-dependent and Calvin cycle stages of photosynthesis in detail'
    },
    {
      subject: 'Chemistry',
      text: 'Explain Born-Haber cycles, enthalpy changes, and chemical equilibria (Kc, Kp)'
    },
    {
      subject: 'Physics',
      text: 'Derive equations for circular motion, simple harmonic motion, and gravitational fields'
    },
    {
      subject: 'History',
      text: 'Explain Zambia’s 1964 Independence, Kenneth Kaunda, and 10 Provinces'
    },
    {
      subject: 'Accounting',
      text: 'Explain IAS 7 Cash Flow Statements and profitability ratio analysis'
    },
    {
      subject: 'Economics',
      text: 'Compare Perfect Competition, Monopoly, and Oligopoly market structures'
    },
    {
      subject: 'Business Studies',
      text: "Explain SWOT, PESTLE, Porter's Five Forces, and the Ansoff strategic matrix"
    },
    {
      subject: 'Statistics',
      text: 'Compare Binomial, Poisson, and Normal probability distributions with applications'
    },
    {
      subject: 'Literature in English',
      text: 'Analyze Shakespearean tragic conventions and literary criticism techniques'
    }
  ],
  Tertiary: [
    {
      subject: 'Business Administration',
      text: "Explain strategic management using SWOT, PESTLE, and Porter's Five Forces"
    },
    {
      subject: 'Computer Science & Engineering',
      text: 'Explain object-oriented SOLID principles and algorithm time complexity'
    },
    {
      subject: 'Economics & Commerce',
      text: 'Compare fiscal policy vs monetary policy for inflation targeting and growth'
    },
    {
      subject: 'Education & Pedagogy',
      text: "Compare Constructivist learning theory and Bloom's Taxonomy in curriculum design"
    },
    {
      subject: 'Law & Jurisprudence',
      text: 'Outline separation of powers and essential elements of a binding contract'
    },
    {
      subject: 'Medicine & Health Sciences',
      text: 'Explain Primary Health Care principles, epidemiology, and cellular homeostasis'
    },
    {
      subject: 'Social Sciences',
      text: 'Compare qualitative vs quantitative research designs and sampling methods'
    },
    {
      subject: 'Business Administration',
      text: 'Explain IAS 7 Cash Flow Statements and profitability ratio analysis'
    }
  ]
};

export function getRecommendedTopics(
  countryName: string,
  contentLevel: string
): StarterPromptItem[] {
  const tier = normalizeTier(contentLevel);

  if (StorageManager.isZimbabweAccount(countryName)) {
    return ZIMBABWE_TOPICS[tier];
  }
  if (StorageManager.isBotswanaAccount(countryName)) {
    return BOTSWANA_TOPICS[tier];
  }
  if (StorageManager.isSouthAfricaAccount(countryName)) {
    return SOUTH_AFRICA_TOPICS[tier];
  }
  if (StorageManager.isNigeriaAccount(countryName)) {
    return NIGERIA_TOPICS[tier];
  }
  if (StorageManager.isKenyaAccount(countryName)) {
    return KENYA_TOPICS[tier];
  }
  if (StorageManager.isZambiaAccount(countryName)) {
    return ZAMBIA_TOPICS[tier];
  }

  return getUniversalStarterPrompts(countryName, contentLevel);
}
