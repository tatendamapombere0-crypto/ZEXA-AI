import type { ContentLevel, SbpProjectDraft, SbpProjectStages, SbpStageKey } from '../types';

export interface SbpRubricCriterion {
  id: string;
  stage: SbpStageKey;
  label: string;
  maxMarks: number;
  hint: string;
}

export interface SbpStageDefinition {
  key: SbpStageKey;
  stepNumber: string;
  title: string;
  shortTitle: string;
  maxMarks: number;
  purpose: string;
  fields: Array<{
    key: keyof SbpProjectStages;
    label: string;
    placeholder: string;
    rows: number;
    minCharsForCredit: number;
  }>;
}

export type SbpProjectArchetype =
  | 'prototype'
  | 'survey'
  | 'agriculture_trial'
  | 'digital_tool'
  | 'heritage_guide';

export interface SbpArchetypeMeta {
  id: SbpProjectArchetype;
  label: string;
  shortDesc: string;
  deliverableHint: string;
}

export const SBP_ARCHETYPE_OPTIONS: SbpArchetypeMeta[] = [
  {
    id: 'prototype',
    label: 'Physical Prototype / Model',
    shortDesc: 'Hands-on device, filter, solar kit, craft unit, or classroom tool built from low-cost materials.',
    deliverableHint: 'Working physical model + labeled construction diagram & test log'
  },
  {
    id: 'agriculture_trial',
    label: 'Agriculture / Garden Trial Plot',
    shortDesc: 'Comparison bed, organic pest control, soil pH/compost trial, or poultry/fish feed experiment.',
    deliverableHint: 'Control vs intervention plot comparison + 3-week measurement table'
  },
  {
    id: 'survey',
    label: 'Community Survey / Field Study',
    shortDesc: 'Structured interviews, tally counts, water/waste audits, or public awareness intervention.',
    deliverableHint: 'Survey tallies, charts, community awareness leaflets, and action report'
  },
  {
    id: 'digital_tool',
    label: 'Digital / Software or Calculator Tool',
    shortDesc: 'Offline spreadsheet, HTML/JS tracker, quiz revision tool, or school inventory database.',
    deliverableHint: 'Offline digital tool/spreadsheet + user testing accuracy summary'
  },
  {
    id: 'heritage_guide',
    label: 'Educational Guide / Heritage Kit',
    shortDesc: 'Bilingual booklet, board game set, cultural preservation archive, or drama/art workshop kit.',
    deliverableHint: 'Illustrated bilingual booklet/kit + peer workshop feedback summary'
  }
];

export const SBP_LEARNING_AREAS: string[] = [
  'Heritage Studies',
  'Agriculture',
  'Combined Science',
  'Biology',
  'Geography',
  'Computer Science',
  'Mathematics',
  'Commerce & Accounts',
  'Technical & Vocational Education',
  'ChiShona / IsiNdebele',
  'Physical Edu & Arts',
  'Agric, Science & Tech'
];

export interface SbpStarterTemplate {
  id: string;
  subject: string;
  syllabusCode: string;
  level: ContentLevel;
  archetype: SbpProjectArchetype;
  estimatedCostLabel: string;
  title: string;
  summary: string;
  stages: SbpProjectStages;
}

export interface SbpStageEvaluation {
  stage: SbpStageKey;
  estimatedMarks: number;
  maxMarks: number;
  strengths: string[];
  improvements: string[];
  aiCoachPrompt: string;
}

export const ZIMSEC_HBC_SBP_STAGES: SbpStageDefinition[] = [
  {
    key: 'stage1',
    stepNumber: '01',
    title: 'Problem Identification',
    shortTitle: 'Problem',
    maxMarks: 8,
    purpose: 'Identify a real challenge in your school or local Zimbabwean community, state your intent, and set measurable specifications.',
    fields: [
      {
        key: 'stage1Problem',
        label: 'Problem Statement & Local Context',
        placeholder: 'Describe the specific problem observed at your school or home area, who is affected, and why it matters...',
        rows: 3,
        minCharsForCredit: 45
      },
      {
        key: 'stage1Intent',
        label: 'Statement of Intent',
        placeholder: 'State clearly what artifact, system, study guide, or intervention you aim to create to solve this problem...',
        rows: 2,
        minCharsForCredit: 30
      },
      {
        key: 'stage1Specs',
        label: 'Design Specifications (At least 3 parameters)',
        placeholder: 'List cost limit (ZiG/USD), locally available materials, durability, safety, and target users...',
        rows: 3,
        minCharsForCredit: 35
      }
    ]
  },
  {
    key: 'stage2',
    stepNumber: '02',
    title: 'Investigation of Related Ideas',
    shortTitle: 'Research',
    maxMarks: 10,
    purpose: 'Research existing approaches, integrate Indigenous Knowledge Systems (IKS), and record brief community/peer survey evidence.',
    fields: [
      {
        key: 'stage2Existing',
        label: 'Existing Solutions (Strengths & Weaknesses)',
        placeholder: 'Examine 2 current ways people tackle this issue and list at least one strength and one weakness of each...',
        rows: 3,
        minCharsForCredit: 45
      },
      {
        key: 'stage2Indigenous',
        label: 'Indigenous Knowledge Systems (IKS) & Heritage Link',
        placeholder: 'Explain traditional Zimbabwean knowledge, Unhu/Ubuntu principles, or elders’ practices relevant to this topic...',
        rows: 3,
        minCharsForCredit: 35
      },
      {
        key: 'stage2FieldData',
        label: 'Field Observations, Interviews or Tally Survey',
        placeholder: 'Summarize interviews with teachers, elders, or learners (e.g., 12 of 15 learners reported...)...',
        rows: 3,
        minCharsForCredit: 35
      }
    ]
  },
  {
    key: 'stage3',
    stepNumber: '03',
    title: 'Generation of Ideas',
    shortTitle: 'Ideas',
    maxMarks: 8,
    purpose: 'Propose three distinct, practical candidate solutions with materials, cost, and feasibility notes.',
    fields: [
      {
        key: 'stage3Idea1',
        label: 'Candidate Idea 1 (Description, Merits & Demerits)',
        placeholder: 'Outline Idea 1, required materials, one advantage, and one limitation...',
        rows: 3,
        minCharsForCredit: 35
      },
      {
        key: 'stage3Idea2',
        label: 'Candidate Idea 2 (Description, Merits & Demerits)',
        placeholder: 'Outline a genuinely different Idea 2, required materials, advantage, and limitation...',
        rows: 3,
        minCharsForCredit: 35
      },
      {
        key: 'stage3Idea3',
        label: 'Candidate Idea 3 (Description, Merits & Demerits)',
        placeholder: 'Outline a third creative Idea 3 combining affordability and local impact...',
        rows: 3,
        minCharsForCredit: 35
      }
    ]
  },
  {
    key: 'stage4',
    stepNumber: '04',
    title: 'Development of Selected Idea',
    shortTitle: 'Build',
    maxMarks: 10,
    purpose: 'Justify your best idea, list itemized low-cost materials, and document step-by-step construction and refinements.',
    fields: [
      {
        key: 'stage4SelectedReason',
        label: 'Justification for Selected Solution',
        placeholder: 'Explain why your chosen idea outperformed the other two options on cost, durability, and impact...',
        rows: 3,
        minCharsForCredit: 35
      },
      {
        key: 'stage4MaterialsBudget',
        label: 'Materials, Tools & Cost Estimate',
        placeholder: 'Itemize recycled/local materials, quantities, and approximate cost in USD or ZiG...',
        rows: 3,
        minCharsForCredit: 30
      },
      {
        key: 'stage4BuildAndTest',
        label: 'Construction Steps & Iterative Refinements',
        placeholder: 'Number your assembly/drafting steps (1, 2, 3...) and describe one flaw fixed during teacher/peer testing...',
        rows: 4,
        minCharsForCredit: 50
      }
    ]
  },
  {
    key: 'stage5',
    stepNumber: '05',
    title: 'Presentation of Results',
    shortTitle: 'Present',
    maxMarks: 8,
    purpose: 'Package your artifact, model, booklet, or digital prototype clearly and record user demonstration evidence.',
    fields: [
      {
        key: 'stage5DeliverableFormat',
        label: 'Final Product / Artifact Specification',
        placeholder: 'Describe the finished artifact, diagram, report, or prototype dimensions and safety checks...',
        rows: 3,
        minCharsForCredit: 35
      },
      {
        key: 'stage5DemoSummary',
        label: 'Demonstration & Community / Class Feedback',
        placeholder: 'Record who tested or observed the final solution and measurable results obtained...',
        rows: 3,
        minCharsForCredit: 35
      }
    ]
  },
  {
    key: 'stage6',
    stepNumber: '06',
    title: 'Evaluation & Recommendations',
    shortTitle: 'Evaluate',
    maxMarks: 6,
    purpose: 'Compare performance against Stage 1 specifications, reflect honestly on limitations, and propose next steps.',
    fields: [
      {
        key: 'stage6Achievement',
        label: 'Achievement vs Stage 1 Specifications',
        placeholder: 'Check each Stage 1 specification (cost, durability, problem resolution) and state whether it was met...',
        rows: 3,
        minCharsForCredit: 35
      },
      {
        key: 'stage6Challenges',
        label: 'Challenges & Limitations Encountered',
        placeholder: 'State 2 practical difficulties faced during research/building and how you worked around them...',
        rows: 2,
        minCharsForCredit: 25
      },
      {
        key: 'stage6Recommendations',
        label: 'Recommendations for Scaling & Maintenance',
        placeholder: 'Suggest how the school, council, or youth group can improve or scale this solution across the ward...',
        rows: 3,
        minCharsForCredit: 30
      }
    ]
  }
];

export const ZIMSEC_HBC_RUBRIC: SbpRubricCriterion[] = [
  { id: 'r1_problem', stage: 'stage1', label: 'Clear, localized problem statement & intent', maxMarks: 4, hint: 'Names the specific school/ward problem and target beneficiaries.' },
  { id: 'r1_specs', stage: 'stage1', label: 'Measurable design specifications (cost, materials, safety)', maxMarks: 4, hint: 'Lists concrete constraints rather than vague goals.' },
  { id: 'r2_existing', stage: 'stage2', label: 'Balanced review of 2+ existing solutions', maxMarks: 3, hint: 'Notes both strengths and weaknesses of current methods.' },
  { id: 'r2_iks', stage: 'stage2', label: 'Authentic Indigenous Knowledge (IKS) link', maxMarks: 3, hint: 'Connects community wisdom, Unhu/Ubuntu, or local heritage.' },
  { id: 'r2_survey', stage: 'stage2', label: 'Primary field evidence (interviews / tally)', maxMarks: 4, hint: 'Includes real numbers or quotes from peers/elders.' },
  { id: 'r3_three', stage: 'stage3', label: 'Three genuinely distinct candidate ideas', maxMarks: 5, hint: 'Presents 3 separate designs rather than repeating one idea.' },
  { id: 'r3_tradeoff', stage: 'stage3', label: 'Merits & demerits analyzed per idea', maxMarks: 3, hint: 'Weighs affordability, time, and durability across options.' },
  { id: 'r4_justify', stage: 'stage4', label: 'Logical justification & itemized material budget', maxMarks: 5, hint: 'Explains selection criteria and realistic material quantities.' },
  { id: 'r4_refine', stage: 'stage4', label: 'Ordered build steps & test refinement', maxMarks: 5, hint: 'Shows step-by-step progress and at least one tested fix.' },
  { id: 'r5_product', stage: 'stage5', label: 'Functional finished artifact / portfolio quality', maxMarks: 4, hint: 'Clear labeling, neat assembly, and safe operation.' },
  { id: 'r5_demo', stage: 'stage5', label: 'Observed demonstration & user results', maxMarks: 4, hint: 'Documents peer/teacher test outcomes or trial data.' },
  { id: 'r6_eval', stage: 'stage6', label: 'Objective evaluation against Stage 1 specs', maxMarks: 3, hint: 'Directly measures success vs initial constraints.' },
  { id: 'r6_rec', stage: 'stage6', label: 'Realistic limitations & future scaling plan', maxMarks: 3, hint: 'Proposes maintenance or district-level replication.' }
];

export const EMPTY_SBP_STAGES: SbpProjectStages = {
  stage1Problem: '',
  stage1Intent: '',
  stage1Specs: '',
  stage2Existing: '',
  stage2Indigenous: '',
  stage2FieldData: '',
  stage3Idea1: '',
  stage3Idea2: '',
  stage3Idea3: '',
  stage4SelectedReason: '',
  stage4MaterialsBudget: '',
  stage4BuildAndTest: '',
  stage5DeliverableFormat: '',
  stage5DemoSummary: '',
  stage6Achievement: '',
  stage6Challenges: '',
  stage6Recommendations: ''
};

export const ZIMSEC_HBC_SBP_STARTERS: SbpStarterTemplate[] = [
  {
    id: 'sbp_heritage_nhodo_tsoro',
    subject: 'Heritage Studies',
    syllabusCode: '4006 / 6087',
    level: 'O-Level',
    archetype: 'heritage_guide',
    estimatedCostLabel: 'USD 3.50 / ZiG ~95',
    title: 'Reviving Nhodo & Tsoro Indigenous Games to Cut Breaktime Screen Addiction',
    summary: 'Uses carved/recycled board kits and community elder mentorship to restore traditional problem-solving games and Unhu teamwork.',
    stages: {
      stage1Problem: 'At our day secondary school, 68% of Form 1–3 learners sit idle or on smartphones during breaktime instead of active social play, leading to declining peer cooperation and fading knowledge of indigenous Zimbabwean games.',
      stage1Intent: 'To design and deploy 6 durable, zero-cost Nhodo and Tsoro outdoor/classroom game kits paired with a bilingual ChiShona/English rulebook to revive active indigenous recreation.',
      stage1Specs: '1. Total budget under USD 4 (or ZiG equivalent) using offcut timber, clay, or bottle tops.\n2. Weather-resistant outdoor playing boards playable by 2–4 learners per break.\n3. Clear rules promoting Unhu/Ubuntu turn-taking and mental arithmetic.',
      stage2Existing: '1. Purchased plastic Ludo/Chess boards: durable, but expensive ($8–$15 each) and easily lose small dice.\n2. Chalk grids drawn on tarmac: free, but wash away immediately during summer rains.',
      stage2Indigenous: 'Consulted neighborhood elders (Gogo Moyo and Sekuru Chigumbu), who explained that Tsoro develops strategic counting and memory while Nhodo builds hand-eye coordination and communal sportsmanship rooted in Unhu ("Munhu munhu nekuda kwevanhu").',
      stage2FieldData: 'Surveyed 30 Form 2 learners and 3 Heritage/PE teachers: 24/30 knew Nhodo by name, only 7/30 knew full Tsoro capture rules, and 27/30 wanted breaktime tournaments if permanent boards existed.',
      stage3Idea1: 'Idea 1: Paint permanent Tsoro pits on verandah paving using leftover school enamel paint. Merit: weatherproof and zero loose boards. Demerit: fixed to one corridor and noisy.',
      stage3Idea2: 'Idea 2: Portable sanded pine-offcut Tsoro boards with drilled pits and polished river pebbles/seeds (hacha/munhondo seeds). Merit: usable indoors/outdoors and authentic. Demerit: requires carpentry saw/drill help.',
      stage3Idea3: 'Idea 3: Molded concrete/cement courtyard game slabs reinforced with scrap wire. Merit: nearly indestructible outdoors. Demerit: heavy to relocate and needs 48h curing.',
      stage4SelectedReason: 'Selected Idea 2 (Portable Pine-Offcut Boards) because carpentry offcuts are free from the school Wood Technology workshop, kits move easily between classrooms and shade trees, and river pebbles cost nothing.',
      stage4MaterialsBudget: '- 6 pine timber offcuts (free from Wood Tech scrap bin)\n- Sandpaper sheets (2x = USD 1.00)\n- Clear wood varnish leftover (USD 1.50)\n- 150 smooth river pebbles & painted maize seeds (collected free)\n- Printed/hand-illustrated bilingual rule cards (USD 1.00)\nTotal = USD 3.50.',
      stage4BuildAndTest: '1. Measured and marked 4x8 pit grids on smoothed offcuts.\n2. Carved 1.2cm deep smooth pits using gouge chisel and 32mm spade bit.\n3. Sanded edges to remove splinters and sealed with light varnish.\n4. Refinement after trial: Learners noted pebbles rolled off flat trays, so we glued 1.5cm raised side rails around each board end.',
      stage5DeliverableFormat: 'Six varnished portable Tsoro boards with cloth pebble pouches, six Nhodo pebble sets, and a neat laminated bilingual (ChiShona/English) instruction & arithmetic guide.',
      stage5DemoSummary: 'Hosted a Friday lunch pilot tournament with 24 Form 1–2 learners and 2 teachers. Every board ran 3 full matches; 92% of participants learned full Tsoro capture rules within 15 minutes.',
      stage6Achievement: 'Met all Stage 1 specs: total cost USD 3.50 (under $4 cap), splinter-free child-safe finish, and immediately revived active breaktime engagement across 24+ daily players.',
      stage6Challenges: '1. Limited workshop chisel availability delayed carving by 3 days—solved by pairing in two-student shifts.\n2. Some seeds cracked during rapid play—replaced with smooth river pebbles.',
      stage6Recommendations: 'Expand kits to local primary feeder schools (Grade 5–7 PEA 7130 clubs) and organize an annual Inter-House Heritage Games Day.'
    }
  },
  {
    id: 'sbp_agric_drip_pfumvudza',
    subject: 'Agriculture',
    syllabusCode: '4001 / 7030',
    level: 'O-Level',
    archetype: 'agriculture_trial',
    estimatedCostLabel: 'USD 1.50 / ZiG ~40',
    title: 'Gravity-Fed Recycled Bottle Drip Irrigation & Pfumvudza Mulching Bed',
    summary: 'Cuts school vegetable garden water wastage by over 55% during dry winter months using punctured 2L PET bottles and dry grass mulch.',
    stages: {
      stage1Problem: 'Our school nutrition garden loses up to 60% of watering-can moisture to midday evaporation on sandy loam beds, causing covo and rape wilting whenever borehole pumping hours drop.',
      stage1Intent: 'To construct a low-cost recycled PET-bottle drip irrigation plot combined with Pfumvudza/Intwasa grass mulching for continuous vegetable production.',
      stage1Specs: '1. Cost below USD 3 using 100% recycled containers.\n2. Deliver slow root-zone moisture over 24–36 hours per refill.\n3. Reduce daily hand-watering labour by half.',
      stage2Existing: '1. Overhead watering cans: fast to apply, but wet leaves encourage fungal spots and rapid evaporation.\n2. Commercial drip tape: precise, but costs $25–$40 per bed and clogs easily with borehole silt.',
      stage2Indigenous: 'Applied Pfumvudza/Intwasa conservation farming wisdom (minimum soil disturbance, compost-filled planting stations, and dry savanna thatch mulch) to keep soil cool and preserve earthworm micro-habitats.',
      stage2FieldData: 'Measured moisture retention over 7 days across two 2m beds with the Agriculture teacher: unmulched watered bed dried in 14 hours; mulched test plot remained damp at 5cm depth for 48 hours.',
      stage3Idea1: 'Idea 1: Buried clay pot (ollas) irrigation using unglazed clay jars. Merit: steady porous seepage. Demerit: clay pots crack during weeding.',
      stage3Idea2: 'Idea 2: Inverted 2L recycled PET bottles with cotton-wick pinholes next to each covo stem plus 5cm dry thatch mulch. Merit: free bottles, visible water level, zero silt clogging. Demerit: needs topping up every 2 days.',
      stage3Idea3: 'Idea 3: Elevated 20L bucket feeding perforated PVC pipe. Merit: fills once for whole bed. Demerit: PVC pipe & end-caps exceed $5 budget.',
      stage4SelectedReason: 'Selected Idea 2 (Inverted PET Bottle Drip + Pfumvudza Mulch) because 2L bottles are abundant around school, learners can inspect water level visually, and total outlay is under USD 2.',
      stage4MaterialsBudget: '- 16 empty 2L PET bottles (collected free)\n- Scrap cotton cloth strips for wicks (free from Textile lab)\n- Dry grass mulch & cattle manure compost (school grounds)\n- Heated nail/awl for uniform 1.5mm cap holes\n- Binding twine/stakes (USD 1.50)\nTotal = USD 1.50.',
      stage4BuildAndTest: '1. Dug 16 Pfumvudza stations (15cm x 15cm) enriched with compost.\n2. Punctured tiny pinhole in each bottle cap, inserted cotton wick to slow drip rate, and cut small air vent at bottle base.\n3. Refinement after trial: Unfiltered pond water clogged wicks on Day 2, so we fitted scrap netting over fill tops and elevated bottle necks 3cm above mud.',
      stage5DeliverableFormat: 'Working 16-station demonstration bed comparing Drip+Mulch vs Control watering-can bed, plus a 4-week growth height & water-volume logbook.',
      stage5DemoSummary: 'Over 21 days, the Drip+Mulch bed used 42 litres less water (54% saving) while producing covo leaves averaging 4.5cm wider than the unmulched control bed.',
      stage6Achievement: 'Exceeded Stage 1 targets: spent USD 1.50 (<$3 limit), cut watering trips from twice daily to once every 48 hours, and boosted leaf yield visibly.',
      stage6Challenges: 'Termites disturbed dry mulch edges—controlled by dusting natural wood ash lightly around outer bed borders.',
      stage6Recommendations: 'Replicate across all 8 Form 1–4 Agriculture practical plots and harvest greywater handwashing runoff into sedimentation buckets for bed refills.'
    }
  },
  {
    id: 'sbp_science_moringa_filter',
    subject: 'Combined Science',
    syllabusCode: '4003 / 4025',
    level: 'O-Level',
    archetype: 'prototype',
    estimatedCostLabel: 'USD 1.00 / ZiG ~27',
    title: 'Low-Cost Moringa Oleifera & Bio-Sand Greywater/Turbid Water Clarifier',
    summary: 'Demonstrates natural seed flocculation plus multi-layer charcoal/sand filtration to reduce turbidity in muddy rural runoff water.',
    stages: {
      stage1Problem: 'During the rainy season, open-well and runoff water near peri-urban vegetable plots turns heavily turbid with suspended silt, making solar disinfection ineffective without prior clarification.',
      stage1Intent: 'To build a tabletop multi-stage bio-sand & crushed Moringa oleifera seed water filter unit that clarifies turbid water before boiling or SODIS.',
      stage1Specs: '1. Built from salvaged 5L containers and local river sand/gravel.\n2. Clear visible turbidity drop within 45 minutes.\n3. Includes clear safety label reminding users to boil/chlorinate filtered water before drinking.',
      stage2Existing: '1. Commercial alum (aluminium sulphate) flocculation: fast, but costly for rural households and changes water pH.\n2. Cloth-only straining: removes leaves/twigs, but clay silt passes straight through.',
      stage2Indigenous: 'Used crushed dry Moringa oleifera seeds—long used across Southern & East Africa as natural cationic coagulants (*Makore / Zakalanda*)—alongside wood charcoal (*marasha*) to adsorb odours.',
      stage2FieldData: 'Tested 3 raw muddy water samples with Science lab jar-tests: cloth straining left cloudy brown suspension; adding 0.2g crushed Moringa per litre settled 85% of silt to jar bottom within 30 minutes.',
      stage3Idea1: 'Idea 1: Cloth-and-sand funnel only. Merit: simple. Demerit: clogs rapidly with fine clay.',
      stage3Idea2: 'Idea 2: Two-stage Moringa settling jar feeding a layered Gravel -> Coarse Sand -> Activated/Crushed Wood Charcoal -> Fine Sand column. Merit: pre-flocculation prevents filter clogging and clarifies water thoroughly. Demerit: needs charcoal rinsing first.',
      stage3Idea3: 'Idea 3: Ceramic pot filter. Merit: long-lasting. Demerit: requires pottery kiln firing unavailable at school.',
      stage4SelectedReason: 'Selected Idea 2 because Moringa pre-treatment prevents fine clay from blinding the sand bed while wood charcoal removes cloudiness and organic smell at near-zero cost.',
      stage4MaterialsBudget: '- Two 5L clean salvaged water jugs (free)\n- Washed river gravel, coarse sand, fine sand (free)\n- Crushed clean wood charcoal (*marasha*) (free)\n- 20 dried Moringa seeds crushed in mortar\n- Cotton gauze mesh barrier (USD 1.00)\nTotal = USD 1.00.',
      stage4BuildAndTest: '1. Stirred crushed Moringa seed powder briskly (1 min) then gently (5 min) in raw water; rested 30 min.\n2. Decanted top water into layered column (fine cloth base -> gravel -> washed charcoal -> coarse sand -> top gravel diffuser).\n3. Refinement after trial: Initial filtrate looked grey from unwashed charcoal dust—resolved by pre-flushing the charcoal layer with 4L clean water before final testing.',
      stage5DeliverableFormat: 'Transparent cut-away classroom filter column, labeled raw vs post-Moringa vs final filtrate jars, and turbidity comparison chart.',
      stage5DemoSummary: 'Demonstrated at School Science Exhibition: raw water printed text was invisible at 2cm depth, while final filtrate allowed clear reading through 18cm depth.',
      stage6Achievement: 'Achieved dramatic turbidity clearance in under 45 minutes for USD 1.00, meeting all Stage 1 design parameters.',
      stage6Challenges: 'Sourcing dry Moringa pods out of season—secured seeds from local community permaculture plot.',
      stage6Recommendations: 'Include clear "Boil or SODIS Before Drinking" signage on all household builds since physical clarification alone does not sterilize all microbes.'
    }
  },
  {
    id: 'sbp_primary_solar_dryer',
    subject: 'Agric, Science & Tech',
    syllabusCode: '7030',
    level: 'Primary',
    archetype: 'prototype',
    estimatedCostLabel: 'USD 2.00 / ZiG ~55',
    title: 'Fly-Proof Cardboard & Black-Plastic Solar Leaf Vegetable Dryer (Mufushwa)',
    summary: 'Helps Grade 6–7 learners dry covo/nyevhe hygienically away from dust, flies, and birds using solar convection.',
    stages: {
      stage1Problem: 'At home and school, drying green vegetables (*mufushwa*) on open flat rocks exposes food to road dust, houseflies, and chickens while losing vitamins in direct bleaching sunlight.',
      stage1Intent: 'To make a fly-proof solar box vegetable dryer using recycled carton boxes, black plastic lining, and mosquito-netting vents.',
      stage1Specs: '1. Holds at least 1 kg fresh vegetables cleanly.\n2. Protected from flies and dust using fine mesh.\n3. Built for under USD 2 using safe scissors & tape.',
      stage2Existing: '1. Open rock drying: free, but unhygienic due to flies and dust.\n2. Electric food dehydrator: fast, but costs over $60 and fails during load-shedding.',
      stage2Indigenous: 'Honours Zimbabwean *mufushwa* food preservation tradition passed down by mothers and grandmothers to prevent hunger between rainy and dry seasons.',
      stage2FieldData: 'Asked 12 households in our village/suburb: 10 dry *nyevhe/covo* every March–May, and 9 complained of dust and sudden afternoon showers ruining open batches.',
      stage3Idea1: 'Idea 1: Wooden frame tray with wire mesh cover. Merit: sturdy. Demerit: needs nails and carpentry tools unsuitable for Grade 7 safety.',
      stage3Idea2: 'Idea 2: Carton-box solar dryer lined inside with black polythene sheet, ventilated mesh windows, and clear polythene top lid. Merit: light, safe for Grade 7 cutting, heats fast. Demerit: must be brought indoors if it rains.',
      stage3Idea3: 'Idea 3: Hanging mesh laundry-bag dryer. Merit: hangs in wind. Demerit: slow drying without solar heat trap.',
      stage4SelectedReason: 'Selected Idea 2 because black plastic absorbs solar heat cleanly, carton insulation traps warmth, and mosquito netting keeps every fly outside.',
      stage4MaterialsBudget: '- 1 strong supermarket carton box (free)\n- 1 black refuse bag liner (USD 0.50)\n- Scrap clear plastic wrap & mosquito net offcuts (USD 1.00)\n- Masking tape & sticks for tray rack (USD 0.50)\nTotal = USD 2.00.',
      stage4BuildAndTest: '1. Lined bottom of carton with black plastic to absorb sun heat.\n2. Cut side air-intake and top exhaust windows covered tightly with glued netting.\n3. Elevated vegetable tray 6cm above black base on wooden dowels.\n4. Refinement after trial: Moisture fogged the clear lid on Day 1—widened top exhaust vent by 4cm for smoother warm air convection.',
      stage5DeliverableFormat: 'Working solar dryer box with before/after dried covo jar samples and labeled airflow convection diagram.',
      stage5DemoSummary: 'Dried blanched covo leaves cleanly within 7 sunny hours—retaining deep green colour with zero dust or insect contamination.',
      stage6Achievement: 'Met all Stage 1 targets at USD 2.00 cost, safe construction, and hygienic *mufushwa* preservation.',
      stage6Challenges: 'Masking tape loosened under afternoon heat—reinforced lid corners with twine stitching.',
      stage6Recommendations: 'Use thicker corrugated plastic sheets if available so the unit lasts across multiple harvest seasons.'
    }
  },
  {
    id: 'sbp_biology_zumbani_repellent',
    subject: 'Biology',
    syllabusCode: '4025 / 6030',
    level: 'O-Level',
    archetype: 'survey',
    estimatedCostLabel: 'USD 2.50 / ZiG ~68',
    title: 'Controlled Effectiveness Trial of Zumbani (Lippia javanica) & Lantana Leaf Extracts Against Maize Aphids & Mosquitoes',
    summary: 'Tests locally harvested indigenous botanical infusions against synthetic sprays on school cabbage plots and evening dorm windows.',
    stages: {
      stage1Problem: 'School orchard cabbages suffer severe aphid infestations while dormitory learners face mosquito bites after dusk; synthetic chemical sprays cost USD 8–14 per bottle and irritate respiratory airways.',
      stage1Intent: 'To formulate and bio-assay standardized aqueous infusions of *Zumbani* (*Lippia javanica*) and garlic-chilli soap solution as safe, biodegradable pest deterrents.',
      stage1Specs: '1. Ingredients 100% locally foraged or kitchen scraps under USD 2.50.\n2. Zero phytotoxic leaf-burn on cabbages.\n3. Achieves >= 65% aphid drop on treated test leaves within 72 hours.',
      stage2Existing: '1. Commercial pyrethroid spray: effective fast, but expensive ($10/L) and kills beneficial ladybirds.\n2. Plain wood-ash dusting: cheap, but leaves gritty residue on edible leaves and washes off in rain.',
      stage2Indigenous: 'Interviewed two community herbal elders (Ambuya Chikwanda & Sekuru Nyathi) on traditional Zimbabwean use of *Zumbani* branches hung in huts to repel mosquitoes and crushed *mutsine/lantana* ash in granaries.',
      stage2FieldData: 'Counted aphid colonies across 18 school garden cabbages: 15/18 plants showed >20 aphids per lower leaf, and 16/20 boarding learners preferred herbal scent over harsh aerosol cans.',
      stage3Idea1: 'Idea 1: Dried *Zumbani* leaf smoke coils. Merit: repels mosquitoes at night. Demerit: smoke hazard indoors.',
      stage3Idea2: 'Idea 2: Cold-steeped crushed *Zumbani* + garlic + 1 tsp sunlight bar-soap surfactant mist sprayed via recycled trigger bottle. Merit: sticks smoothly to waxy leaf cuticles and smells clean. Demerit: must be refrigerated/used within 5 days.',
      stage3Idea3: 'Idea 3: Raw blended chilli paste rubbed onto stems. Merit: zero equipment needed. Demerit: causes skin burn during application.',
      stage4SelectedReason: 'Selected Idea 2 because mild soap breaks water surface tension so active aromatic oils coat aphids evenly without harming cabbage stomata.',
      stage4MaterialsBudget: '- 200g fresh Zumbani leaves & garlic cloves (foraged / USD 0.50)\n- 10g grated green laundry soap surfactant (USD 0.50)\n- Clean 750ml recycled sprayer bottle (USD 1.00)\n- Cheesecloth strainer & glass jar (USD 0.50)\nTotal = USD 2.50.',
      stage4BuildAndTest: '1. Crushed 150g *Zumbani* + 30g garlic in 1L lukewarm rainwater; steeped 18 hours.\n2. Strained cleanly through cloth to prevent nozzle blockages and stirred in dissolved soap.\n3. Refinement after trial: Early 100% concentration caused mild edge wilting on seedlings—diluted 1:2 with water and sprayed cool at 17:00h with zero leaf burn.',
      stage5DeliverableFormat: 'Labeled 750ml bio-spray prototype, biological assay table comparing Water Control vs Zumbani+Soap vs Wood Ash across 18 plants.',
      stage5DemoSummary: 'Aphid population on treated cabbages dropped by 74% after 3 evening sprays while untreated control leaves grew by +18%.',
      stage6Achievement: 'Met every Stage 1 constraint: cost USD 2.50, zero leaf scorch after 1:2 dilution, and >65% target pest reduction.',
      stage6Challenges: 'Rain shower washed off Spray Day 2—scheduled re-application after dry evenings and recorded weather logs.',
      stage6Recommendations: 'Plant a permanent *Zumbani* perimeter hedge around the school Biology garden for sustainable year-round botanical supply.'
    }
  },
  {
    id: 'sbp_geography_gully_rehab',
    subject: 'Geography',
    syllabusCode: '4022 / 6037',
    level: 'A-Level',
    archetype: 'agriculture_trial',
    estimatedCostLabel: 'USD 3.00 / ZiG ~82',
    title: 'Check-Dam Gabion & Vetiver Grass Micro-Intervention to Halt School Perimeter Gully Erosion',
    summary: 'Maps stormwater runoff velocity along a school footpath gully and constructs brushwood-stone silt traps to recover topsoil.',
    stages: {
      stage1Problem: 'Stormwater runoff off the administration roof has carved a 45cm deep rill/gully across the western student footpath, washing silt onto sports fields and creating ankle-twist hazards.',
      stage1Intent: 'To survey slope gradient and runoff velocity, then install a series of low-cost stone-and-brushwood check dams stabilized with local vetiver/star-grass tufts.',
      stage1Specs: '1. Slows peak runoff velocity cleanly across a 12-metre gully transect.\n2. Uses locally gathered quarry stones, dead acacia brush, and grass slips under USD 3.\n3. Traps measurable deposited silt after two rainfall events.',
      stage2Existing: '1. Concrete drainage channel: durable, but costs >$400 in cement and bricks.\n2. Sandbags alone: quick to place, but UV sunlight rots woven polypropylene sacks within 4 months.',
      stage2Indigenous: 'Drew on rural Zimbabwean gully reclamation methods (*makoronga*) taught by District Agritex elders: weaving thorn-brush barriers (*matanda*) staked perpendicular to contours and planting deep-rooted *vetiver/tsangadzi* grass.',
      stage2FieldData: 'Measured gully cross-sections at 3 stations (width 62cm, depth 44cm, slope 6.5°) and timed float-stick runoff velocity at 1.4 m/s during a 15mm storm.',
      stage3Idea1: 'Idea 1: Loose earth bunds piled across path. Merit: zero materials. Demerit: washed away immediately in heavy thunderstorms.',
      stage3Idea2: 'Idea 2: Three stepped stone-and-brushwood check dams spaced 4m apart, anchored with wooden pegs and lined upstream with live *vetiver/tsangadzi* grass slips. Merit: slows water incrementally while trapping fertile silt. Demerit: requires digging 15cm anchor trenches.',
      stage3Idea3: 'Idea 3: Recycled tyre retaining wall. Merit: very heavy. Demerit: tyres harbour stagnant water for mosquito breeding.',
      stage4SelectedReason: 'Selected Idea 2 because stepped permeable check dams dissipate kinetic energy gradually rather than failing catastrophically like a single solid wall.',
      stage4MaterialsBudget: '- 35 medium cobble stones & dead brushwood (collected on campus)\n- Binding wire offcuts & 12 hardwood stakes (USD 2.00)\n- Vetiver / Kikuyu grass root splits (free from school wetland border)\n- Twine & wooden measuring peg sticks (USD 1.00)\nTotal = USD 3.00.',
      stage4BuildAndTest: '1. Surveyed 12m slope profile using line-level string and wooden pegs.\n2. Built three U-shaped spillway check dams recessed 15cm into gully banks so water overflows safely at the centre.\n3. Refinement after trial: First storm scoured soil beneath Dam 1—laid a flat stone "apron" downstream of each dam crest to absorb waterfall splash.',
      stage5DeliverableFormat: 'Reclaimed 12m school gully site, scaled before/after cross-section profile diagrams, and silt depth measurement table.',
      stage5DemoSummary: 'Measured 7.5cm of trapped sandy silt behind Dam 1 & 2 after two rains and reduced footpath scouring visibly during Form 5 Geography field inspection.',
      stage6Achievement: 'Fulfilled Stage 1 targets at USD 3.00 cost: stabilized footpath, trapped silt cleanly, and grass slips took root within 18 days.',
      stage6Challenges: 'Dry spell between rains slowed grass rooting—watered grass slips twice weekly using science lab rinse water.',
      stage6Recommendations: 'Extend stepped brushwood traps uphill and harvest roof gutter flow into a lined school orchard soakaway pit.'
    }
  },
  {
    id: 'sbp_compsci_offline_attendance',
    subject: 'Computer Science',
    syllabusCode: '4021 / 6023',
    level: 'O-Level',
    archetype: 'digital_tool',
    estimatedCostLabel: 'USD 0.00 (Pure Digital)',
    title: 'Zero-Data Offline Club & Textbook Inventory Tracker Using Local Browser Storage',
    summary: 'Replaces torn paper registers in the school bookroom and Prefects office with an offline single-file HTML/JS search & overdue tracker.',
    stages: {
      stage1Problem: 'Our school textbook store and Science Club lose track of over 45 borrowed books and lab kits per term because handwritten paper registers get torn, smudged, or misplaced with no internet or server available.',
      stage1Intent: 'To design and deploy a single-file offline HTML/JavaScript Book & Kit Inventory Tracker storing all records in browser localStorage with CSV backup export.',
      stage1Specs: '1. Runs 100% offline on any school computer or Android browser with zero setup.\n2. Instant search by learner name, form, or asset barcode ID.\n3. Exports printable/CSV overdue lists in one click.',
      stage2Existing: '1. Handwritten hardcover ledger: cheap, but takes 15 minutes to spot overdue returns manually.\n2. Cloud library apps: modern features, but unusable during power/data cuts and charge monthly USD subscriptions.',
      stage2Indigenous: 'Embedded the communal stewardship principle of *Unhu/Ubuntu* ("zvinhu zvese zvakuchengetedzwa")—transparent accountability over shared school assets so younger learners inherit intact textbooks.',
      stage2FieldData: 'Interviewed the school librarian and 4 class monitors: paper tallies took an average of 22 minutes per Friday audit and showed 14 untraced book discrepancies in Term 1.',
      stage3Idea1: 'Idea 1: Basic spreadsheet template. Merit: quick to start. Demerit: accidental formula deletion by student assistants.',
      stage3Idea2: 'Idea 2: Single-file HTML5 + CSS + Vanilla JS offline web app using `localStorage` CRUD state, instant overdue highlighting, and one-click CSV backup export. Merit: tamper-safe UI, works offline forever, zero cost. Demerit: backups must be saved periodically to USB/folder.',
      stage3Idea3: 'Idea 3: Local Python desktop GUI. Merit: strong file access. Demerit: fails on phones and computers without Python installed.',
      stage4SelectedReason: 'Selected Idea 2 because any lab desktop or Android tablet opens an HTML file offline immediately with zero installation.',
      stage4MaterialsBudget: '- School computer lab workstation & open text editor (USD 0.00)\n- Rewritable CSV backup folder on existing school flash drive (USD 0.00)\nTotal = USD 0.00.',
      stage4BuildAndTest: '1. Designed normalized JSON loan schema (`id, learnerName, form, itemTitle, issuedDate, dueDate, returned`).\n2. Built Add Loan, Filter Overdue, Mark Returned, and Export CSV modules.\n3. Refinement after trial: During clerk testing, duplicate learner names caused confusion—added required Form/Class selector + automatic confirmation badge on return.',
      stage5DeliverableFormat: 'Single portable `school_tracker.html` offline tool, data dictionary schema sheet, and sample CSV audit printout.',
      stage5DemoSummary: 'Pilot tested with 35 live textbook loans over 10 days: overdue lookup time dropped from 22 minutes to 4 seconds with zero missed returns.',
      stage6Achievement: 'Met 100% of Stage 1 criteria at zero cost: instantaneous offline search, reliable local persistence, and clean CSV export.',
      stage6Challenges: 'Browser cache clearing risked wiping records—built an automatic "Last Backup Reminder" banner every 10 entries.',
      stage6Recommendations: 'Adopt the tracker across Sports Kit and Music Instrument stores and schedule weekly Friday CSV exports to the Deputy Head desktop.'
    }
  },
  {
    id: 'sbp_maths_trig_clinometer',
    subject: 'Mathematics',
    syllabusCode: '4004 / 6042',
    level: 'O-Level',
    archetype: 'prototype',
    estimatedCostLabel: 'USD 1.50 / ZiG ~40',
    title: 'Recycled Protractor Clinometer & Trigonometric Height Audit of School Infrastructure',
    summary: 'Applies tangent ratios and error-bounds analysis using a homemade straw-and-plumb-bob clinometer to map flagpole, water-tank, and classroom roof heights.',
    stages: {
      stage1Problem: 'Many O-Level learners struggle to connect trigonometry (`tan θ = opp / adj`) to real-world height estimation, while the school maintenance committee lacks accurate height figures for painting gutters and fixing the water tank stand.',
      stage1Intent: 'To build an accurate homemade clinometer from scrap cardboard, a drinking straw, string, and a metal nut, then calculate heights of 5 school structures with percentage-error checking.',
      stage1Specs: '1. Construction budget under USD 1.50 using recycled classroom materials.\n2. Angular resolution to nearest 1 degree with stable plumb weight.\n3. Within ±5% accuracy against known tape-measured benchmark walls.',
      stage2Existing: '1. Commercial digital laser rangefinder: ±2mm precision, but costs USD 45+.\n2. Visual height guessing: free, but student estimates varied by up to 42% in class quizzes.',
      stage2Indigenous: 'Connected mathematical proportion to historic Zimbabwean dry-stone masonry geometry (as seen in the balanced plumb lines and batter angles of Great Zimbabwe walls) and traditional thatch-roof pitch angles.',
      stage2FieldData: 'Tested 20 Form 3 learners estimating the school flagpole height visually: guesses ranged from 5m to 16m (median error >30%), showing urgent need for practical measurement tools.',
      stage3Idea1: 'Idea 1: Stick shadow proportion method only. Merit: needs no angle tool. Demerit: fails completely on cloudy/overcast days.',
      stage3Idea2: 'Idea 2: Cardboard-backed 180° protractor clinometer with straight sighting straw, weighted plumb-line, and laminated `tan θ` quick-lookup table. Merit: works in any weather, visually reinforces complementary angles (`90° - reading`). Demerit: wind shakes light string unless steadied.',
      stage3Idea3: 'Idea 3: Smartphone tilt-sensor app. Merit: instant angle readout. Demerit: phones are banned during regular lesson practicals.',
      stage4SelectedReason: 'Selected Idea 2 because learners build every geometric component themselves, work without phones or sunlight constraints, and verify trigonometric identities directly.',
      stage4MaterialsBudget: '- Thick cereal carton backing & printed 180° protractor scale (USD 0.50)\n- Straight plastic/papyrus sighting tube & cotton thread (USD 0.50)\n- Heavy M8 hex nut plumb weight & glue (USD 0.50)\nTotal = USD 1.50.',
      stage4BuildAndTest: '1. Aligned straw axis cleanly along the 0°–180° baseline of the mounted protractor.\n2. Suspended weighted string from exact vertex centre.\n3. Calibrated against vertical classroom corner (verified 0° reading on level sighting).\n4. Refinement after trial: Light thread swayed in afternoon breeze—swapped thin thread for heavier braided fishing line + heavier nut.',
      stage5DeliverableFormat: 'Calibrated clinometer unit, laminated `tan(1°–80°)` pocket card, and 5-structure School Height Survey Report (`H = d·tan θ + eyeHeight`).',
      stage5DemoSummary: 'Benchmarked against a 3.20m tape-measured hall wall: clinometer yielded 3.14m (1.88% error) and measured the elevated water tank stand at 6.85m cleanly.',
      stage6Achievement: 'Surpassed ±5% accuracy target (1.88% benchmark error) at USD 1.50 cost while boosting Form 3 trigonometry quiz scores in class practice.',
      stage6Challenges: 'Parallax error while reading angle solo—worked in 2-person surveyor pairs (one sightings, one reads plumb angle).',
      stage6Recommendations: 'Build a class set of 10 clinometers for Form 2–4 Mathematics practicals and share maintenance height data with the School Development Committee.'
    }
  },
  {
    id: 'sbp_commerce_tuckshop_ledger',
    subject: 'Commerce & Accounts',
    syllabusCode: '4049 / 7112',
    level: 'O-Level',
    archetype: 'survey',
    estimatedCostLabel: 'USD 2.00 / ZiG ~55',
    title: 'Dual-Currency (ZiG/USD) Cashbook, Pricing Margin & Spoilage-Reduction System for School/Market Vendors',
    summary: 'Solves daily cash-leakage and break-even confusion for school tuckshops and youth micro-enterprises using a colour-coded ledger & portion pricing sheet.',
    stages: {
      stage1Problem: 'Student-run agriculture sales and nearby market vendors frequently run out of working capital despite busy daily sales because mixed ZiG/USD change, unrecorded family drawings, and vegetable spoilage wipe out profit margins.',
      stage1Intent: 'To design a practical dual-currency daily cashbook, unit cost-plus pricing card, and perishable stock-rotation checklist tailored for small school or market stalls.',
      stage1Specs: '1. Tracks both ZiG and USD cash receipts cleanly on one A4 page per week.\n2. Calculates unit cost, 25% markup, and break-even bundles accurately.\n3. Print/notebook cost under USD 2.00 per month.',
      stage2Existing: '1. Mental memory / scraps of receipt paper: zero cost, but unrecorded change errors and drawings vanish unnoticed.\n2. Complex accounting software: powerful, but requires laptops, power, and accounting degrees.',
      stage2Indigenous: 'Grounded in traditional Zimbabwean savings discipline (*Mukando* / rotating thrift circles) where transparent group bookkeeping builds community trust and collective wealth.',
      stage2FieldData: 'Interviewed 6 vendors near the school bus stop and the Agriculture club treasurer: 5/6 mixed personal and business money in one pocket, and 4/6 did not price transport/spoilage into unit prices.',
      stage3Idea1: 'Idea 1: Standard blank exercise book with plain date/amount columns. Merit: available everywhere. Demerit: lacks separate ZiG/USD columns and spoilage tracking.',
      stage3Idea2: 'Idea 2: Custom printed/hand-ruled Dual-Currency Cashbook + "Cost -> Break-Even -> Retail Price" laminated vendor chart + 4pm perishable markdown rule. Merit: zero electricity needed, immediately prevents silent losses. Demerit: requires 5-minute evening reconciliation.',
      stage3Idea3: 'Idea 3: WhatsApp self-chat voice logs. Merit: fast capture. Demerit: impossible to sum weekly totals cleanly without transcribing.',
      stage4SelectedReason: 'Selected Idea 2 because clear parallel ZiG/USD columns plus a daily drawings box immediately separate business profit from household cash.',
      stage4MaterialsBudget: '- 1 sturdy A4 counter book / printed templates (USD 1.50)\n- Ballpoint pens & transparent plastic sleeve for pricing card (USD 0.50)\nTotal = USD 2.00.',
      stage4BuildAndTest: '1. Designed weekly page layout: Opening Float (ZiG & USD), Sales, Stock Purchases, Drawings, Spoilage/Waste, Closing Balance.\n2. Computed real break-even pricing for school garden covo & freezit stock.\n3. Refinement after trial: Vendors struggled dividing cents/ZiG per bundle—added a pre-computed cheat table for 10, 20, and 50 unit batches.',
      stage5DeliverableFormat: 'Two-week piloted Dual-Currency Cashbook, Break-Even Pricing Card, and Profit & Loss summary statement showing exact net margin improvement.',
      stage5DemoSummary: 'During a 14-day pilot with the School Garden sales team, unexplained cash variance dropped from 14% to <1% and perishable spoilage fell by 40% via late-afternoon discount bundles.',
      stage6Achievement: 'Achieved all Stage 1 targets at USD 2.00 total cost and trained 2 student treasurers plus 2 local stall owners cleanly.',
      stage6Challenges: 'Exchange-rate shifts between Tuesday and Friday restocking—resolved by logging purchase date rates beside each stock invoice.',
      stage6Recommendations: 'Introduce the dual-currency template across all ZIMSEC Practical clubs and Entrepreneurship Day stalls.'
    }
  },
  {
    id: 'sbp_techvoc_rocket_stove',
    subject: 'Technical & Vocational Education',
    syllabusCode: '4035 / 4044',
    level: 'O-Level',
    archetype: 'prototype',
    estimatedCostLabel: 'USD 3.50 / ZiG ~95',
    title: 'Insulated Tin-Can & Wood-Ash Rocket Stove Cutting Firewood Use for Rural Cooking',
    summary: 'Fabricates a clean-burning secondary-air rocket stove from salvaged 5L oil tins and anthill/ash insulation to cut smoke and fuelwood by half.',
    stages: {
      stage1Problem: 'Three-stone open fires used in rural kitchens and school boarding outdoor pots waste over 65% of heat energy, consume scarce indigenous *musasa* firewood, and expose cooks to dense eye-irritating smoke.',
      stage1Intent: 'To fabricate a portable insulated rocket stove using salvaged 20L/5L metal tins, an L-shaped combustion elbow, and vermiculite/wood-ash thermal insulation.',
      stage1Specs: '1. Reduces firewood mass needed to boil 2 litres of water by at least 40% compared to a three-stone fire.\n2. Uses salvaged metal tins & local clay/ash under USD 3.50.\n3. Stable pot skirt with cool-touch outer wall.',
      stage2Existing: '1. Open three-stone hearth: zero cash cost, but heavy smoke, burns, and rapid deforestation.\n2. Brick *Tsotso* / Chingwa mud stove: good heat retention, but permanently fixed to one kitchen floor.',
      stage2Indigenous: 'Built upon indigenous Zimbabwean earthen stove craft (*choto chedope* / moulded anthill-clay *churu* hearths) known for clean radiant heat conservation.',
      stage2FieldData: 'Timed 2-litre water boil tests across 3 local households: open three-stone fires averaged 1.85 kg split firewood and 21 minutes; cooks reported watering eyes from indoor smoke.',
      stage3Idea1: 'Idea 1: Moulded sun-dried brick rocket stove. Merit: zero metal cutting. Demerit: heavy (25 kg) and crumbles if rained on.',
      stage3Idea2: 'Idea 2: Portable 20L outer metal drum housing an inner L-shaped tin-pipe combustion chamber packed around with dry wood-ash & crushed anthill clay insulation + raised pot-rest skirt. Merit: lightweight, hot secondary draft cuts smoke sharply. Demerit: needs careful sheet-metal tin snips safety.',
      stage3Idea3: 'Idea 3: Sawdust packed stove. Merit: uses carpentry waste. Demerit: smoulders heavily once sawdust dampens.',
      stage4SelectedReason: 'Selected Idea 2 because wood-ash insulation drives combustion chamber temperatures high enough to burn volatile smoke gases cleanly while remaining light enough to carry.',
      stage4MaterialsBudget: '- 1 salvaged 20L paint/cooking oil drum + two 2L tomato tins (free scrap)\n- Dry wood-ash & sieved anthill clay insulation (free)\n- Pop rivets / binding wire & metal tin snips access (USD 2.00)\n- Rebar offcuts for top pot-rest cradle (USD 1.50)\nTotal = USD 3.50.',
      stage4BuildAndTest: '1. Cut circular side feed port into outer drum and joined inner L-chamber at 90° elbow.\n2. Packed cavity tightly with dry wood ash mixed with dry clay grit to prevent settling.\n3. Fitted raised steel pot supports 2.5cm above chimney rim.\n4. Refinement after trial: Initial pot gap (4cm) let wind blow flames sideways—lowered gap to 2.2cm + added flared wind-collar skirt.',
      stage5DeliverableFormat: 'Finished insulated rocket stove, safety-trimmed sheet edges, and comparative 2L Boiling Test Data Sheet.',
      stage5DemoSummary: 'Boiled 2L of water in 11 minutes using only 0.78 kg dry twigs (58% firewood reduction vs 1.85 kg three-stone baseline) with near-invisible exhaust smoke.',
      stage6Achievement: 'Beat the 40% fuel-saving target (achieved 58% saving) within USD 3.50 budget and verified safe outer casing stability.',
      stage6Challenges: 'Sharp cut tin edges risked hand cuts—folded over double hems cleanly with pliers and filed burrs.',
      stage6Recommendations: 'Run a Wood/Metal Tech workshop building 5 stoves for the school feeding kitchen and elderly ward homesteads.'
    }
  },
  {
    id: 'sbp_shona_ndebele_audio_proverbs',
    subject: 'ChiShona / IsiNdebele',
    syllabusCode: '4007 / 4008',
    level: 'O-Level',
    archetype: 'heritage_guide',
    estimatedCostLabel: 'USD 2.00 / ZiG ~55',
    title: 'Bhuku reTsumo neMadimikira / Ugwalo lweZaga: Illustrated Local Proverbs & Essay-Booster Compendium',
    summary: 'Collects 60 authentic ChiShona and IsiNdebele proverbs from elders with literal meanings, moral Unhu context, and ZIMSEC rondedzero usage guides.',
    stages: {
      stage1Problem: 'Many Form 1–4 learners lose valuable language richness marks in ZIMSEC Paper 1 compositions (*rondedzero / indaba*) because they repeat only 3 memorized proverbs (*tsumo / izaga*) or misuse idioms out of context.',
      stage1Intent: 'To compile a neatly illustrated, theme-indexed handbook of 60 authentic ChiShona & IsiNdebele proverbs paired with Unhu morals and sample examination sentence openers.',
      stage1Specs: '1. Organized into 6 exam essay themes (Family/Unhu, Hard Work, Conservation, Caution, Leadership, Gratitude).\n2. Every entry verified by fluent elders/teachers for spelling & tone accuracy.\n3. Duplicable A5 booklet costing under USD 2.00.',
      stage2Existing: '1. Standard textbook proverb lists: accurate, but give bare English translations without showing how to weave them naturally into Paper 1 stories.\n2. Social-media slang sheets: popular with youth, but penalized heavily in formal ZIMSEC marking.',
      stage2Indigenous: 'Recorded oral wisdom directly from grandparents (*vanaSekuru naGogo*) emphasizing how *tsumo* and *izaga* preserve ancestral ethics, conflict resolution, and ecological respect (*kuchengetedza zvisikwa*).',
      stage2FieldData: 'Reviewed 24 Form 3 practice compositions with the Languages teacher: 18/24 used zero or only 1 proverb, and 7 misused the proverb meaning completely.',
      stage3Idea1: 'Idea 1: Classroom wall poster with 10 proverbs. Merit: visible daily. Demerit: cannot be carried home for exam study.',
      stage3Idea2: 'Idea 2: Pocket theme-indexed A5 booklet (*Tsumo neIzaga muRondedzero*) with proverb, literal imagery, Unhu lesson, and a model 2-line composition paragraph per entry. Merit: portable, exam-focused, preserves both national languages. Demerit: requires careful proofreading.',
      stage3Idea3: 'Idea 3: Flashcard deck only. Merit: fun game quiz. Demerit: hard to include full model paragraphs.',
      stage4SelectedReason: 'Selected Idea 2 because grouping proverbs directly under Paper 1 essay themes makes authentic language retrieval effortless during exams.',
      stage4MaterialsBudget: '- 15 sheets clean A4 bond paper folded to 60-page A5 booklet (USD 1.50)\n- Cardstock cover, twine stitching & black ink pens (USD 0.50)\nTotal = USD 2.00.',
      stage4BuildAndTest: '1. Collected 80 candidate proverbs from 4 elders and pruned duplicates down to 60 highest-utility entries.\n2. Drafted literal imagery, Unhu meaning, and ZIMSEC-ready contextual sentences per proverb.\n3. Refinement after trial: Form 2 test readers found alphabetical order unhelpful when writing essays—re-indexed entire booklet by Essay Theme + added a 10-question matching quiz at the back.',
      stage5DeliverableFormat: 'Bound 60-entry illustrated bilingual handbook (*ChiShona Tsumo & IsiNdebele Izaga*) plus 15-minute peer revision quiz sheet.',
      stage5DemoSummary: 'Shared booklet with 18 Form 3 peers across one week: average accurate proverb usage in follow-up timed essays rose from 0.8 to 3.4 per essay.',
      stage6Achievement: 'Completed verified 60-proverb exam handbook for USD 2.00 with clear measurable boost in peer composition richness.',
      stage6Challenges: 'Orthography differences between spoken dialect and standard ZIMSEC spelling—verified every word with HOD Indigenous Languages.',
      stage6Recommendations: 'Place reference copies in the school library and invite Form 4 debate clubs to run monthly *Ngano & Tsumo* storytelling circles.'
    }
  },
  {
    id: 'sbp_pea_injury_warmup',
    subject: 'Physical Edu & Arts',
    syllabusCode: '4002 / 7130',
    level: 'O-Level',
    archetype: 'survey',
    estimatedCostLabel: 'USD 2.50 / ZiG ~68',
    title: 'Zero-Cost Dynamic Warm-Up & Ankle-Sprain Prevention Protocol for School Netball & Football Teams',
    summary: 'Designs an evidence-led 10-minute dynamic warm-up routine with recycled bottle agility cones to slash match-day muscle pulls and ankle strains.',
    stages: {
      stage1Problem: 'Over 35% of our school netball and soccer squad members suffered minor hamstring pulls or rolled ankles last term because teams went straight from static standing into full-speed sprints on uneven dirt pitches.',
      stage1Intent: 'To introduce a structured 10-minute FIFA/Netball-adapted dynamic warm-up circuit using sand-weighted recycled bottle cones and measure injury/readiness outcomes over 4 weeks.',
      stage1Specs: '1. Completed in <= 10 minutes before every training/match.\n2. Uses free sand-filled plastic bottles painted bright white/yellow as cones.\n3. Illustrated laminated pitch-side station cards under USD 2.50.',
      stage2Existing: '1. Two slow laps around the field + brief toe-touches: common, but leaves ankles stiff for sudden lateral cutting.\n2. Commercial plastic training cones & physio tape: costs USD 25+ per kit.',
      stage2Indigenous: 'Incorporated traditional Zimbabwean rhythmic footwork drills (*Muchongoyo / Mbende / Ingquzu* warm-up stepping cadences) that engage ankle proprioception, balance, and group vocal unity before competition.',
      stage2FieldData: 'Logged sports-clinic records and surveyed 28 U15/U17 athletes: 11/28 missed at least one match due to ankle/calf strains in Term 1, and 22/28 skipped ankle balance drills.',
      stage3Idea1: 'Idea 1: Static stretching sheet handed to players. Merit: zero equipment. Demerit: static holding before explosive sprinting lowers muscle readiness.',
      stage3Idea2: 'Idea 2: 4-station Progressive Dynamic Warm-Up Circuit (Rhythmic Jog -> Lateral Cut Cones -> Single-Leg Balance Tap -> Deceleration Jumps) marked by 16 sand-filled PET cones + laminated captain cards. Merit: improves balance and cuts ankle rolls sharply. Demerit: requires captain discipline on busy days.',
      stage3Idea3: 'Idea 3: Ankle strapping bandages for every player. Merit: physical support. Demerit: expensive recurring tape cost.',
      stage4SelectedReason: 'Selected Idea 2 because neuromuscular balance drills actively strengthen ankle ligaments long-term at near-zero ongoing cost.',
      stage4MaterialsBudget: '- 16 empty 500ml/1L PET bottles weighted halfway with dry sand (free)\n- Leftover white/yellow road-marking paint from groundsman (USD 1.00)\n- 4 illustrated waterproof station cards (USD 1.50)\nTotal = USD 2.50.',
      stage4BuildAndTest: '1. Cleaned and weighted 16 bottle cones so wind cannot blow them over during drills.\n2. Tested 10-minute warm-up sequence with U16 girls netball and U16 boys football squads.\n3. Refinement after trial: Initial 12-minute sequence ate into drill time—condensed transitions between stations to 15 seconds so full circuit runs in 9 minutes flat.',
      stage5DeliverableFormat: '16 weighted recycled agility cones, 4 laminated pitch-side drill cards, and a 4-week Squad Injury & Agility Log.',
      stage5DemoSummary: 'Zero new non-contact ankle sprains or hamstring pulls were recorded across 8 monitored training sessions and 3 inter-house fixtures.',
      stage6Achievement: 'Fulfilled all Stage 1 targets: 9-minute duration (under 10m), USD 2.50 budget, and strong captain adoption across both squads.',
      stage6Challenges: 'Uneven gravel patches near Goal Third—instructed captains to inspect and kick away loose pebbles during Station 1 setup.',
      stage6Recommendations: 'Embed the 9-minute dynamic + traditional rhythm circuit into Form 1–4 Physical Education lessons as standard pre-sport protocol.'
    }
  }
];

export function evaluateSbpStage(project: SbpProjectDraft, stageKey: SbpStageKey): SbpStageEvaluation {
  const def = ZIMSEC_HBC_SBP_STAGES.find((s) => s.key === stageKey)!;
  const strengths: string[] = [];
  const improvements: string[] = [];
  let filledFields = 0;
  let scoreRatioSum = 0;

  for (const field of def.fields) {
    const val = (project.stages[field.key] || '').trim();
    if (val.length >= field.minCharsForCredit) {
      filledFields++;
      scoreRatioSum += Math.min(1, val.length / (field.minCharsForCredit * 1.8));
      strengths.push(`${field.label} includes solid detail (${val.length} chars).`);
    } else if (val.length > 0) {
      scoreRatioSum += 0.35;
      improvements.push(`Expand "${field.label}" with concrete local examples, quantities, or evidence (aim for ${field.minCharsForCredit}+ characters).`);
    } else {
      improvements.push(`Complete "${field.label}" to claim full MoPSE marks on this criterion.`);
    }
  }

  // Stage-specific MoPSE quality checks
  if (stageKey === 'stage2') {
    const iks = (project.stages.stage2Indigenous || '').trim();
    if (iks.length >= 25 && !/(unhu|ubuntu|elder|tradition|indigenous|iks|community|tsika|mufushwa|pfumvudza|zviera|matoro)/i.test(iks)) {
      improvements.push('Explicitly mention how Zimbabwean Indigenous Knowledge Systems (IKS), community elders, or Unhu/Ubuntu inform your research.');
    }
    const fieldData = (project.stages.stage2FieldData || '').trim();
    if (fieldData.length > 0 && !/\d/.test(fieldData)) {
      improvements.push('Include specific sample numbers in Field Data (e.g., "12 of 15 learners interviewed...") for full research marks.');
    }
  }

  if (stageKey === 'stage3') {
    const ideas = [project.stages.stage3Idea1, project.stages.stage3Idea2, project.stages.stage3Idea3]
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean);
    if (ideas.length === 3 && new Set(ideas).size < 3) {
      improvements.push('Ensure Candidate Ideas 1, 2, and 3 are genuinely different options rather than repeating text.');
    }
  }

  if (stageKey === 'stage4') {
    const budget = (project.stages.stage4MaterialsBudget || '').trim();
    if (budget.length > 0 && !/\d/.test(budget)) {
      improvements.push('Add numeric quantities or approximate USD/ZiG costs to your Materials & Budget breakdown.');
    }
    const build = (project.stages.stage4BuildAndTest || '').trim();
    if (build.length >= 40 && !/(test|trial|fix|improv|refin|adjust|modif|check)/i.test(build)) {
      improvements.push('Describe at least one testing observation or refinement you made during construction.');
    }
  }

  if (stageKey === 'stage6') {
    const evalText = (project.stages.stage6Achievement || '').trim();
    if (evalText.length >= 20 && !/(spec|budget|cost|stage 1|target|met|limit)/i.test(evalText)) {
      improvements.push('Directly reference your Stage 1 specifications (cost cap, target users, durability) in Stage 6.');
    }
  }

  if (strengths.length === 0 && filledFields === 0) {
    strengths.push('Ready to start—fill in the structured prompts above or load a Zimbabwe starter template.');
  }

  const avgRatio = def.fields.length > 0 ? scoreRatioSum / def.fields.length : 0;
  const penalty = Math.min(2, Math.max(0, improvements.length - (def.fields.length - filledFields)) * 0.6);
  const estimatedMarks = Math.max(0, Math.min(def.maxMarks, Math.round(avgRatio * def.maxMarks - penalty)));

  const stageSummary = def.fields
    .map((f) => `${f.label}: ${(project.stages[f.key] || '').trim() || '(blank)'}`)
    .join('\n');

  const aiCoachPrompt = `Please review and strengthen my ZIMSEC Heritage-Based Curriculum (HBC) School-Based Project (${project.subject} · ${project.level}) for Stage ${def.stepNumber} (${def.title}, out of ${def.maxMarks} marks).\n\nProject Title: ${project.title || 'Untitled SBP'}\n\nMy current draft:\n${stageSummary}\n\nGive specific Zimbabwean MoPSE marking-guide improvements, an Indigenous Knowledge Systems (IKS) angle if missing, and a cleaner rewritten paragraph I can adapt.`;

  return {
    stage: stageKey,
    estimatedMarks,
    maxMarks: def.maxMarks,
    strengths,
    improvements,
    aiCoachPrompt
  };
}

export function computeSbpRubricTotal(rubricChecks: Record<string, boolean>): {
  checkedMarks: number;
  totalMarks: number;
} {
  let checkedMarks = 0;
  let totalMarks = 0;
  for (const item of ZIMSEC_HBC_RUBRIC) {
    totalMarks += item.maxMarks;
    if (rubricChecks[item.id]) {
      checkedMarks += item.maxMarks;
    }
  }
  return { checkedMarks, totalMarks };
}

export function isSbpStageComplete(project: SbpProjectDraft, stageKey: SbpStageKey): boolean {
  const def = ZIMSEC_HBC_SBP_STAGES.find((s) => s.key === stageKey);
  if (!def) return false;
  return def.fields.every((f) => (project.stages[f.key] || '').trim().length >= Math.min(25, f.minCharsForCredit));
}

export function formatSbpPortfolioMarkdown(project: SbpProjectDraft): string {
  const { checkedMarks, totalMarks } = computeSbpRubricTotal(project.rubricChecks);
  const lines: string[] = [
    `# Zimbabwe HBC School-Based Project (SBP) Portfolio`,
    ``,
    `- **Project Title:** ${project.title || 'Untitled Project'}`,
    `- **Learning Area:** ${project.subject}`,
    `- **Academic Level:** ${project.level} (ZIMSEC Heritage-Based Curriculum · 20% SBP Weight)`,
    `- **Self-Assessed Rubric Score:** ${checkedMarks} / ${totalMarks} marks`,
    ``,
    `---`,
    ``
  ];

  for (const stage of ZIMSEC_HBC_SBP_STAGES) {
    lines.push(`## Stage ${stage.stepNumber}: ${stage.title} (${stage.maxMarks} Marks)`);
    lines.push('');
    for (const field of stage.fields) {
      const value = (project.stages[field.key] || '').trim();
      lines.push(`### ${field.label}`);
      lines.push(value || '_Not yet completed._');
      lines.push('');
    }
  }

  lines.push(`---`);
  lines.push(`## MoPSE 50-Mark Self-Assessment Checklist (${checkedMarks} / ${totalMarks})`);
  for (const item of ZIMSEC_HBC_RUBRIC) {
    const done = Boolean(project.rubricChecks[item.id]);
    lines.push(`- [${done ? 'x' : ' '}] **${item.label}** (${item.maxMarks} marks)`);
  }

  return lines.join('\n');
}

export interface CustomSbpWizardInput {
  subject: string;
  level: ContentLevel;
  archetype: SbpProjectArchetype;
  problemStatement: string;
  targetBeneficiaries: string;
  availableMaterials: string;
  budgetCap: string;
  customTitle?: string;
}

interface SubjectSbpKnowledge {
  syllabusCode: string;
  iksTradition: string;
  existingSolutionA: string;
  existingSolutionB: string;
  safetyNote: string;
  surveyTarget: string;
}

const SBP_SUBJECT_KNOWLEDGE_MAP: Record<string, SubjectSbpKnowledge> = {
  'Heritage Studies': {
    syllabusCode: '4006 / 6087',
    iksTradition: 'Grounded in *Unhu/Ubuntu* ("Munhu munhu nekuda kwevanhu") and elder oral wisdom preserving local Zimbabwean community heritage.',
    existingSolutionA: 'Bought imported plastic kits or printed posters (durable, but costly and disconnected from local culture).',
    existingSolutionB: 'Informal verbal reminders in assembly (free, but forgotten quickly without physical artifacts).',
    safetyNote: 'Safe handling of hand tools and respectful elder interview consent.',
    surveyTarget: '15–20 school learners, 2 Heritage teachers, and 2 community elders'
  },
  Agriculture: {
    syllabusCode: '4001 / 7030',
    iksTradition: 'Applies *Pfumvudza/Intwasa* conservation farming principles—minimal soil tillage, organic compost stations, and grass mulching to protect soil moisture.',
    existingSolutionA: 'Synthetic fertilizers and commercial irrigation pipes (effective yield, but expensive and often unavailable locally).',
    existingSolutionB: 'Uncontrolled flood watering or bare-soil hoeing (simple, but accelerates erosion and evaporation).',
    safetyNote: 'Proper hygiene after handling compost/manure and safe spacing of garden tools.',
    surveyTarget: '12 school garden plot measurements and 3 Agriculture teacher/farmer interviews'
  },
  'Combined Science': {
    syllabusCode: '4003 / 4025',
    iksTradition: 'Integrates local natural materials used in Zimbabwean households—such as wood charcoal (*marasha*) adsorption, *Moringa* seed settling, or clay insulation.',
    existingSolutionA: 'Commercial laboratory apparatus or imported chemicals (high precision, but too costly for rural school labs).',
    existingSolutionB: 'Manual untreated shortcuts (zero cost, but inconsistent scientific reliability).',
    safetyNote: 'Clear hazard labeling, eye/hand protection during cutting or heating, and controlled calibration tests.',
    surveyTarget: '3 controlled comparison jar/bench trials and 10 peer science observations'
  },
  Biology: {
    syllabusCode: '4025 / 6030',
    iksTradition: 'Incorporates indigenous Zimbabwean botanical knowledge (such as *Zumbani* / *Lippia javanica*, garlic, and safe herbal sanitation practices) shared by community elders.',
    existingSolutionA: 'Synthetic chemical pesticides or imported lab reagents (potent, but costly and may harm beneficial organisms).',
    existingSolutionB: 'No active biological control (zero effort, but allows rapid pest or spoilage spread).',
    safetyNote: 'Wear gloves during plant extraction, label non-edible infusions clearly, and keep strict control vs treatment records.',
    surveyTarget: '15–20 biological specimen/plant observations and 12 household/learner responses'
  },
  Geography: {
    syllabusCode: '4022 / 6037',
    iksTradition: 'Draws on indigenous environmental conservation practices (*makoronga* contour stone traps, *vetiver/tsangadzi* grass binding, and traditional seasonal weather stewardship).',
    existingSolutionA: 'Reinforced concrete retaining structures (long-lasting, but prohibitively expensive for school budgets).',
    existingSolutionB: 'Unprotected earth mounds (easy to shovel, but wash away during heavy summer thunderstorms).',
    safetyNote: 'Secure uneven slopes, check sharp stones/stakes, and follow school boundary safety rules.',
    surveyTarget: '3 measured transect profiles, rainfall runoff timings, and 10 campus user interviews'
  },
  'Computer Science': {
    syllabusCode: '4021 / 6023',
    iksTradition: 'Reflects *Unhu/Ubuntu* collective stewardship—building transparent, tamper-safe digital records so shared school resources benefit the entire community fairly.',
    existingSolutionA: 'Handwritten hardcover paper registers (cheap, but slow to search and prone to torn pages).',
    existingSolutionB: 'Paid cloud SaaS apps (modern features, but unusable offline or during data/electricity outages).',
    safetyNote: 'Protect learner privacy in stored records and enforce regular offline CSV/JSON backups.',
    surveyTarget: '10 user-acceptance test runs with monitors/clerks and timing comparison against manual logs'
  },
  Mathematics: {
    syllabusCode: '4004 / 6042',
    iksTradition: 'Connects geometric measurement and proportional craft to Zimbabwean architectural traditions (plumb-line balance and symmetrical dry-stone ratios at Great Zimbabwe).',
    existingSolutionA: 'Commercial electronic laser/digital meters (very accurate, but expensive for whole-class use).',
    existingSolutionB: 'Rough visual estimation (fast, but error margins exceed 25–40% in student surveys).',
    safetyNote: 'Verify calibration against a known tape benchmark and guard against wind/parallax errors.',
    surveyTarget: '15 learner estimation trials and 5 benchmarked field calculations'
  },
  'Commerce & Accounts': {
    syllabusCode: '4049 / 7112',
    iksTradition: 'Applies traditional Zimbabwean cooperative thrift ethics (*Mukando*) emphasizing honest ledger recording, separating personal drawings, and shared financial accountability.',
    existingSolutionA: 'Informal memory or loose paper slips (zero setup, but leads to untracked change losses and spoilage).',
    existingSolutionB: 'Desktop commercial ERP software (comprehensive, but requires laptops, power, and paid licenses).',
    safetyNote: 'Maintain accurate dual-currency (ZiG/USD) exchange-date notes and protect cashbox privacy.',
    surveyTarget: '5–8 vendor/club treasurer interviews plus 14 days of live sales ledger tracking'
  },
  'Technical & Vocational Education': {
    syllabusCode: '4035 / 4044',
    iksTradition: 'Honours Zimbabwean artisan mastery in tin-smithing, woodwork joinery, and earthen hearth insulation (*choto chedope*) to minimize waste.',
    existingSolutionA: 'Factory-manufactured metal/electric units (polished, but too pricey for rural schools and homesteads).',
    existingSolutionB: 'Makeshift uninsulated assemblies (low cost, but unsafe sharp edges and poor energy efficiency).',
    safetyNote: 'Fold/file all sharp sheet-metal burrs, wear workshop eye protection, and test structural joints under load.',
    surveyTarget: '3 controlled efficiency/load test runs and feedback from 2 Technical workshop teachers'
  },
  'ChiShona / IsiNdebele': {
    syllabusCode: '4007 / 4008',
    iksTradition: 'Rooted deeply in oral storytelling (*ngano*), proverbs (*tsumo / izaga*), and respectful speech (*tsika nehunhu*) gathered from grandparents and elders.',
    existingSolutionA: 'Printed dictionary glossary lists (accurate definitions, but omit contextual Paper 1 essay usage).',
    existingSolutionB: 'Informal social-media slang (popular among peers, but penalized in formal ZIMSEC marking).',
    safetyNote: 'Verify standard orthography and respectful elder attribution with the Indigenous Languages department.',
    surveyTarget: '20 student essay samples and verification interviews with 3 elders/language teachers'
  },
  'Physical Edu & Arts': {
    syllabusCode: '4002 / 7130',
    iksTradition: 'Integrates traditional Zimbabwean rhythmic movement (*Muchongoyo / Mbende / Ingquzu*) and communal call-and-response teamwork to build agility and focus.',
    existingSolutionA: 'Imported commercial sports cones and physio straps (good durability, but unaffordable for rural teams).',
    existingSolutionB: 'Unstructured free play with no warm-up (zero prep, but elevates sprain and muscle-pull injuries).',
    safetyNote: 'Clear stones/glass from playing surfaces before drills and enforce safe landing mechanics.',
    surveyTarget: '20–25 squad athlete surveys and 4 weeks of match/training attendance & injury logs'
  },
  'Agric, Science & Tech': {
    syllabusCode: '7030',
    iksTradition: 'Blends practical village food-preservation, soil-mulching, and solar/rainwater ingenuity taught across Zimbabwean households.',
    existingSolutionA: 'Bought electric appliances or shop kits (convenient, but fails during power cuts and over-budget).',
    existingSolutionB: 'Open-air unshielded methods (free, but exposed to dust, flies, and weather loss).',
    safetyNote: 'Child-safe cutting using blunt scissors/tape and clean food/water handling standards.',
    surveyTarget: '10–12 household or Grade 6–7 peer observations and 3 side-by-side home trials'
  }
};

function sanitizeWizardText(value: string, fallback: string): string {
  const cleaned = (value || '').trim().replace(/\s+/g, ' ');
  return cleaned || fallback;
}

function summarizeProblemTitle(problem: string, subject: string, archetype: SbpProjectArchetype): string {
  const clean = problem.replace(/[.!?]+$/g, '').trim();
  if (!clean) return `${subject} Community Intervention Project`;
  const words = clean.split(/\s+/).slice(0, 8).join(' ');
  const suffixMap: Record<SbpProjectArchetype, string> = {
    prototype: 'Low-Cost Prototype Solution',
    agriculture_trial: 'Conservation Trial Intervention',
    survey: 'Field Study & Action Plan',
    digital_tool: 'Offline Digital Tracker',
    heritage_guide: 'Heritage & Community Kit'
  };
  return words.length >= 12 ? `${words}: ${suffixMap[archetype]}` : `${words} (${subject} SBP)`;
}

export function buildCustomSbpScaffold(input: CustomSbpWizardInput): SbpProjectDraft {
  const now = Date.now();
  const subject = input.subject || 'Heritage Studies';
  const level = input.level || 'O-Level';
  const knowledge = SBP_SUBJECT_KNOWLEDGE_MAP[subject] || SBP_SUBJECT_KNOWLEDGE_MAP['Heritage Studies'];
  const problem = sanitizeWizardText(
    input.problemStatement,
    `Learners in our school community face an unsolved local challenge in ${subject} that affects daily learning or wellbeing.`
  );
  const beneficiaries = sanitizeWizardText(
    input.targetBeneficiaries,
    `${level} learners, teachers, and local community households`
  );
  const materials = sanitizeWizardText(
    input.availableMaterials,
    'Recycled containers, scrap timber/cardboard, twine, and school stationery'
  );
  const budget = sanitizeWizardText(input.budgetCap, 'Under USD 3.00 / ZiG ~80');
  const title = sanitizeWizardText(
    input.customTitle || '',
    summarizeProblemTitle(problem, subject, input.archetype)
  );

  const archetypeSpecMap: Record<
    SbpProjectArchetype,
    {
      intentVerb: string;
      idea1: string;
      idea2: string;
      idea3: string;
      deliverable: string;
      buildFocus: string;
    }
  > = {
    prototype: {
      intentVerb: 'design, fabricate, and field-test a practical low-cost physical prototype',
      idea1: `Idea 1: Basic single-layer improvised model using scrap cardboard/string. Merit: fastest to assemble in 1 lesson. Demerit: low durability if exposed to moisture or daily school handling.`,
      idea2: `Idea 2 (Recommended Balanced Option): Modular low-cost prototype constructed primarily from ${materials}, reinforced for daily use within ${budget}. Merit: balances sturdiness, local repairability, and measurable effectiveness. Demerit: requires careful step-by-step alignment during assembly.`,
      idea3: `Idea 3: Heavy permanent masonry or welded steel fixture. Merit: maximum long-term strength. Demerit: exceeds ${budget} budget cap and lacks portability for classroom exhibition.`,
      deliverable: `Working physical prototype built from ${materials}, accompanied by a labeled scale/component diagram and safety usage card.`,
      buildFocus: 'Measured and cut base components cleanly, assembled working mechanism using safe fastenings, and fixed an alignment/stability flaw spotted during initial peer trial.'
    },
    agriculture_trial: {
      intentVerb: 'establish a controlled side-by-side practical trial plot comparing intervention vs standard practice',
      idea1: `Idea 1: Standard open-bed practice with chemical/water inputs only. Merit: familiar setup. Demerit: high moisture evaporation and input cost beyond ${budget}.`,
      idea2: `Idea 2 (Recommended Balanced Option): Controlled paired-bed intervention combining ${materials} with organic soil protection under ${budget}. Merit: delivers measurable growth/moisture data over 14–21 days using free/local inputs. Demerit: requires consistent daily observation logs.`,
      idea3: `Idea 3: Automated piped greenhouse or tank rig. Merit: high control over microclimate. Demerit: capital cost far exceeds ${budget}.`,
      deliverable: `Two clearly labeled comparison plots (Intervention vs Control) with a 3-week measurement logbook and visual growth/yield chart.`,
      buildFocus: 'Prepared matching soil beds, installed local treatment materials evenly on the test plot while keeping the control plot unchanged, and adjusted spacing/mulch depth after Day 3 moisture checks.'
    },
    survey: {
      intentVerb: 'conduct a structured community audit and deploy a targeted awareness/action toolkit',
      idea1: `Idea 1: Verbal announcement during morning assembly. Merit: reaches everyone once at zero cost. Demerit: impact fades rapidly without visible reference tools.`,
      idea2: `Idea 2 (Recommended Balanced Option): Primary tally survey of ${beneficiaries} paired with a durable local awareness & action toolkit made from ${materials} within ${budget}. Merit: links real statistical evidence directly to practical behaviour change. Demerit: depends on honest follow-up check-ins.`,
      idea3: `Idea 3: Full-colour commercial printed banners across town. Merit: high polish. Demerit: printing costs exceed ${budget}.`,
      deliverable: `Completed primary survey tally summary, data bar/pie chart, and the practical school intervention toolkit.`,
      buildFocus: `Drafted and piloted 6 clear survey questions with 5 peers first, refined confusing wording, surveyed the full target sample, and deployed the intervention kit with ${beneficiaries}.`
    },
    digital_tool: {
      intentVerb: 'engineer a lightweight zero-internet offline digital tracker/learning tool',
      idea1: `Idea 1: Plain paper ledger or static typed document. Merit: familiar to everyone. Demerit: slow to search and prone to manual arithmetic errors.`,
      idea2: `Idea 2 (Recommended Balanced Option): Single-file offline HTML/spreadsheet utility tailored for ${beneficiaries} with clean input validation and export backup, costing ${budget}. Merit: works on any school PC or phone with zero internet data. Demerit: requires periodic backup saves.`,
      idea3: `Idea 3: Cloud-hosted mobile application. Merit: remote sync. Demerit: requires continuous mobile data and paid server hosting.`,
      deliverable: `Working offline digital prototype file, field/schema structure table, and step-by-step user guide card.`,
      buildFocus: 'Mapped required input fields and calculations, built clean error-checked offline screens, and improved button labels/search speed after testing with 5 real users.'
    },
    heritage_guide: {
      intentVerb: 'compile and pilot an accessible bilingual/illustrated educational heritage kit',
      idea1: `Idea 1: Single classroom noticeboard chart. Merit: low paper use. Demerit: fixed to one wall and cannot be borrowed by learners.`,
      idea2: `Idea 2 (Recommended Balanced Option): Portable illustrated booklet/activity kit crafted from ${materials} within ${budget}, co-verified with elders/teachers for ${beneficiaries}. Merit: engaging, replicable across feeder classes, and rich in local heritage. Demerit: needs neat binding and proofreading.`,
      idea3: `Idea 3: Video documentary series only. Merit: vivid storytelling. Demerit: depends on projector electricity and phones unavailable to all learners.`,
      deliverable: `Bound illustrated guide or heritage learning kit plus a 10-minute peer assessment activity sheet.`,
      buildFocus: 'Collected and cross-checked content with elders/HOD, structured clear thematic sections with illustrations, and simplified instructions after a pilot peer workshop.'
    }
  };

  const spec = archetypeSpecMap[input.archetype];

  const stages: SbpProjectStages = {
    stage1Problem: `Observed Problem: ${problem}\nAffected Group: ${beneficiaries}. Left unresolved, this challenge undermines practical learning, resource efficiency, or wellbeing in our Zimbabwean school/community context.`,
    stage1Intent: `To ${spec.intentVerb} addressing "${problem}" specifically for ${beneficiaries}, aligned with ZIMSEC ${subject} (${level}) Heritage-Based Curriculum standards.`,
    stage1Specs: `1. Cost Ceiling: Total cash outlay kept strictly at ${budget} using ${materials}.\n2. Target Usability: Practical and safe for daily use by ${beneficiaries}.\n3. Safety & Durability: ${knowledge.safetyNote}\n4. Measurable Outcome: Demonstrates clear observable improvement during school/community testing.`,
    stage2Existing: `1. Existing Approach A — ${knowledge.existingSolutionA}\n2. Existing Approach B — ${knowledge.existingSolutionB}`,
    stage2Indigenous: `${knowledge.iksTradition} Consulted local elders/teachers on how this indigenous knowledge informs sustainable, community-centred design for "${title}".`,
    stage2FieldData: `Target Field Evidence Plan (${knowledge.surveyTarget}): Observed local baseline conditions among ${beneficiaries}. [Add your exact local numbers here, e.g.: "Interviewed 15 learners/residents: 12 confirmed the issue occurs weekly and 13 supported testing our low-cost local solution."]`,
    stage3Idea1: spec.idea1,
    stage3Idea2: spec.idea2,
    stage3Idea3: spec.idea3,
    stage4SelectedReason: `Selected Idea 2 because it maximizes impact for ${beneficiaries}, stays safely inside the ${budget} budget using ${materials}, and resolves the weaknesses identified in existing solutions.`,
    stage4MaterialsBudget: `Locally Available Materials & Budget Target (${budget}):\n- Primary local/recycled materials: ${materials}\n- Basic fasteners / stationery / finishing supplies (itemize exact quantities and USD/ZiG costs below)\nTotal Projected Spend = within ${budget}.`,
    stage4BuildAndTest: `1. Preparation: Gathered and inspected ${materials} for safety and clean condition.\n2. Execution: ${spec.buildFocus}\n3. Test & Refinement: Conducted first pilot check with teacher/peer reviewers and recorded one concrete improvement made to boost reliability.`,
    stage5DeliverableFormat: `${spec.deliverable} (ZIMSEC ${subject} · ${knowledge.syllabusCode} · ${level}).`,
    stage5DemoSummary: `Demonstrated finished solution to ${beneficiaries} and subject teacher. [Record your observed trial result here, e.g.: "Tested across 5 trials / 12 users with positive accuracy/efficiency improvement compared to baseline."]`,
    stage6Achievement: `Reviewed final outcome against Stage 1 Specifications: kept expenditure within ${budget} using ${materials}, met safety rules (${knowledge.safetyNote}), and delivered a working solution for ${beneficiaries}.`,
    stage6Challenges: `1. Sourcing consistent local materials/time between lessons—resolved through early planning with school workshop/peers.\n2. [Add one specific practical obstacle encountered during testing and how you adapted.]`,
    stage6Recommendations: `1. Share the working guide/prototype with parallel ${level} classes and local feeder schools.\n2. Schedule termly maintenance checks and explore scaling across the wider school ward.`
  };

  return {
    id: `sbp_${now}_${Math.random().toString(36).slice(2, 7)}`,
    country: 'Zimbabwe',
    level,
    subject,
    title,
    activeStage: 'stage1',
    stages,
    rubricChecks: {},
    createdAt: now,
    updatedAt: now
  };
}

export function buildZexaAiStageEnhancePrompt(project: SbpProjectDraft, stageKey: SbpStageKey): string {
  const stageDef = ZIMSEC_HBC_SBP_STAGES.find((s) => s.key === stageKey) || ZIMSEC_HBC_SBP_STAGES[0];
  const currentFields = stageDef.fields
    .map((f) => `- ${f.label}: ${(project.stages[f.key] || '').trim() || '(currently blank)'}`)
    .join('\n');

  return [
    `Act as a ZIMSEC Heritage-Based Curriculum (HBC) assessor in Zimbabwe.`,
    `Improve and strengthen Stage ${stageDef.stepNumber}: ${stageDef.title} (${stageDef.maxMarks} marks) for this ${project.level} ${project.subject} School-Based Project.`,
    `Project Title: ${project.title || 'Untitled Custom SBP'}`,
    ``,
    `Current student draft:`,
    currentFields,
    ``,
    `Provide concise, crisp MoPSE marking-ready bullets organized exactly under the stage prompt headings above. Include realistic Zimbabwean local materials/ZiG context and Indigenous Knowledge Systems (IKS) where relevant.`
  ].join('\n');
}

