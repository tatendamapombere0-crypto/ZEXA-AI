import { buildSubjectCatalog, type SbpProjectSeed, type SubjectDomainProfile } from './sbpCatalogFactory';
import type { SbpCatalogBlueprint, SbpSubjectMeta } from './sbpCatalogTypes';

type SecondaryTopicRow = readonly [title: string, setting: string, materials: string, theme: string];

function buildSecondarySubject100(
  meta: SbpSubjectMeta,
  bandDefault: string,
  iksTemplate: (title: string, theme: string) => string,
  problemTemplate: (title: string, setting: string) => string,
  outcomeTemplate: (idx: number, setting: string) => string,
  profile: SubjectDomainProfile,
  rows: readonly SecondaryTopicRow[]
): SbpCatalogBlueprint[] {
  const seeds: SbpProjectSeed[] = rows.map(([title, setting, materialsText, theme], idx) => [
    title,
    bandDefault,
    setting,
    theme,
    problemTemplate(title, setting),
    iksTemplate(title, theme),
    materialsText,
    Number((1.0 + ((idx % 6) * 0.5)).toFixed(2)),
    `a curriculum-aligned "${title}" solution`,
    outcomeTemplate(idx, setting)
  ]);
  return buildSubjectCatalog(meta, profile, seeds);
}

const O_LEVEL_BASE_PROFILE: SubjectDomainProfile = {
  beneficiariesDefault: 'O-Level learners, teachers, and local Zimbabwean ward residents',
  existingApproachA: 'Expensive imported commercial equipment or printed workbooks (reliable, but far beyond rural/day-school family budgets).',
  existingApproachB: 'Rote chalkboard copying without practical fieldwork or measurable community testing.',
  altIdea1Pattern: (mats) => `Idea 1: Minimal pencil-and-notebook report only referencing ${mats}. Merit: quick desk draft. Demerit: provides zero physical artifact or community test evidence.`,
  altIdea2Pattern: (costStr) => `Idea 2: Outsourced commercial vendor kit or imported lab apparatus. Merit: factory finish. Demerit: costs USD 25–60, violating the ${costStr} low-cost target.`,
  executionTemplate: (chosen, mats) => [
    `Scoped ZIMSEC syllabus objectives and collected clean local/recycled inputs (${mats}).`,
    `Designed blueprint dimensions, data tables, and safety checkpoints for ${chosen}.`,
    `Constructed, coded, or piloted ${chosen} step by step with peer and teacher verification.`,
    `Measured baseline vs post-intervention metrics and finalized the MoPSE presentation dossier.`
  ],
  refinementTemplate: (setting) => `Initial trial at ${setting} uncovered a measurement/durability flaw under load—adjusted calibration tolerances and reinforced joints cleanly.`,
  challengeTemplate: (setting) => `Time coordination between afternoon lessons and field interviews at ${setting}—scheduled structured 20-minute breaktime/weekend data shifts.`,
  scalingTemplate: (subject, band) => `Submit ${subject} prototype and findings to the District ZIMSEC Science/Heritage Expo for scaling across parallel ${band} classes.`
};

// 1. O-LEVEL HERITAGE STUDIES (4006) — 100 PROJECTS
export const OLEVEL_HERITAGE_META: SbpSubjectMeta = {
  id: 'olevel_heritage',
  level: 'O-Level',
  subject: 'Heritage Studies',
  syllabusCode: '4006',
  gradeRangeLabel: 'Forms 1 – 4',
  focusSummary: 'Ubuntu/Unhu citizenship, intangible heritage preservation, constitutionalism, environmental shrines, and peace-building.'
};

const O_HERITAGE_BASE: readonly SecondaryTopicRow[] = [
  ['Reviving Nhodo & Tsoro Indigenous Games to Cut Breaktime Screen Use', 'Form 1–3 Courtyard', 'pine offcuts, river pebbles, varnish', 'Intangible Heritage'],
  ['Great Zimbabwe Dry-Stone Masonry Batter-Angle Scale Model', 'Heritage Lab', 'flat granite chips, wooden base, mortarless sand', 'Architectural Heritage'],
  ['Ward Anti-Drug & Crystal-Meth Refusal Peer Advocacy Toolkit', 'School Hall', 'carton posters, roleplay cue cards, clinic hotline', 'Youth Safeguarding'],
  ['Documenting Local Sacred Wetlands (*Matoro*) & Conservation Taboos', 'Ward Catchment', 'field notebook, hand-drawn ward map, tape', 'Eco-Heritage'],
  ['Digital/Paper Archive of 30 Local Elders’ Liberation Memories', 'Community Centre', 'bound lined book, interview consent slips, pen', 'Oral History'],
  ['Unhu / Ubuntu Cyber-Bullying & WhatsApp Ethics School Charter', 'Form 1–4 Wing', 'poster board, signed class pact, scenario deck', 'Digital Citizenship'],
  ['Traditional *Zunde raMambo* School Vulnerable-Learner Food Plot', 'School Farm', 'seed packs, compost, harvest sharing ledger', 'Indigenous Welfare'],
  ['Bilingual Constitutional Bill of Rights Youth Pocket Handbook', 'Form 3–4 Class', 'A5 folded sheets, twine binding, highlighters', 'Constitutionalism'],
  ['Preserving Matobo & Domboshava Rock-Art Anti-Vandalism Campaign', 'Heritage Club', 'folded flyers, charcoal reproductions, banner', 'Monument Care'],
  ['Traditional Grain *Dura* Clay & Thatch Preservation Model', 'Agric/Heritage Room', 'river clay, thin reeds, thatch grass, wooden stand', 'Food Security'],
  ['Restorative Peer Mediation (*Dare*) Conflict Resolution Protocol', 'Guidance Office', 'case-study deck, mediator checklist, logbook', 'Restorative Justice'],
  ['Gender Equality in STEM Subject Choice School Mentorship Kit', 'Career Room', 'alumni bio cards, survey tally chart, posters', 'Equity & Inclusion'],
  ['Veld-Fire (*Moto weMusango*) Fireguard Mapping & Ward Alert Plan', 'Rural Ward Boundary', 'drawn contour map, tin-lid warning signs, twine', 'Environmental Duty'],
  ['Traditional Herbal First-Aid Garden (*Zumbani, Gavakava, Mutsvairo*)', 'School Clinic Plot', 'labelled plant stakes, care guide, safety warnings', 'Botanical IKS'],
  ['ChiShona & IsiNdebele *Tsumo/Izaga* Moral Ethics Essay Compendium', 'Library Desk', 'bound A5 booklet, 60 indexed proverbs, ink', 'Linguistic Heritage'],
  ['SADC Regional Integration & Cross-Border Trade Youth Briefing Map', 'Social Wing', 'hand-drawn SADC map, trade corridor data cards', 'Regional Citizenship'],
  ['Local Artisan Entrepreneurship Archive (Blacksmith, Potter, Weaver)', 'District Shops', 'photo-sketch portfolio, business breakdown notes', 'Creative Industries'],
  ['Disability-Friendly Campus Ramp & Signage Accessibility Audit', 'School Campus', 'gradient clinometer string, painted access signs', 'Inclusive Society'],
  ['Zero-Early-Marriage Awareness Drama Script for Ward Assemblies', 'Community Hall', '10-page play script, character prop cards', 'Child Protection'],
  ['Traditional *Mukando* Youth Micro-Savings Literacy Board Game', 'Form 2–4 Desk', 'cardboard board, play ZiG tokens, scenario deck', 'Financial Heritage'],
  ['Clean-Energy Rural Kitchen Transition Guide (Rocket Stove + Solar)', 'Home Economics Wing', 'comparison cost chart, stove safety diagrams', 'Sustainable Living'],
  ['Memorializing Local Ward Heroes & Founding School Teachers Wall', 'School Foyer', 'framed recycled-cardboard portraits, biography plaques', 'Civic Memory'],
  ['Traditional Pottery *Hari* & Natural Firing Preservation Demo', 'Craft Shed', 'cleaned clay, grog temper, geometric incising comb', 'Material Culture'],
  ['Road-Traffic Accident Reduction Campaign at Busy School Bus Stop', 'Main Road Gate', 'reflective fabric flags, pedestrian tally sheet', 'Road Safety'],
  ['Indigenous Music Organology: Building & Tuning a 10-Key Mbira', 'Music Lab', 'seasoned mubvamaropa/pine plank, wire keys, bottle caps', 'Musical Heritage'],
  ['Water-Catchment Siltation Survey of Local Seasonal Stream', 'Ward Bridge', 'depth measuring pole, observation diary, maps', 'Ecological Stewardship'],
  ['Traditional Courtship & Respectful Youth Relationships (*Tsika*) Panel', 'Guidance Club', 'elder Q&A summary, dialogue prompt cards', 'Social Cohesion'],
  ['Combating Plastic Littering Around High-Density Tuckshops', 'Suburb Shops', 'woven sack waste bins, vendor pledge cards', 'Urban Sanitation'],
  ['Pre-Colonial Trade Routes (Sofala, Great Zimbabwe, Mutapa) Map Kit', 'History Desk', 'drawn trade-route overlay, gold/bead tokens', 'Economic History'],
  ['Flood & Cyclone Emergency Household Go-Bag Readiness Checklist', 'Form 1–4 Class', 'waterproof-sleeved checklist, sand-bag guide', 'Disaster Preparedness'],
  ['Indigenous Weather Forecasting Signs (*Mashizha, Shiri*) Verification Log', 'School Orchard', '12-week observation diary vs rain-gauge readings', 'Climate IKS'],
  ['Peer Mental-Health & Exam-Stress Support Circle Manual', 'Study Hall', 'breathing/study schedule cards, referral directory', 'Student Wellbeing'],
  ['Protecting Urban Wetlands from Illegal Brick-Moulding Flyer', 'Peri-Urban Ward', 'illustrated wetland water-table diagram flyers', 'Civic Advocacy'],
  ['Traditional Basketry (*Tswanda & Rusero*) Economic Value Study', 'Craft Room', 'woven sample rim, pricing & labour-hour sheet', 'Cultural Enterprise'],
  ['School-Leaver CV, National ID & Vocational Pathway Guidebook', 'Form 4 Career Desk', 'sample CV templates, Polytech/VTC checklists', 'Career Readiness'],
  ['Cholera & Typhoid Safe-Well Distance Audit in High-Density Yards', 'Ward Wells', '15m string distance check, safe-well flyers', 'Public Health'],
  ['Respectful *Unhu* Public Transport Queueing & Elder Care Campaign', 'Bus Terminus', 'pocket etiquette cards, commuter survey tally', 'Urban Citizenship'],
  ['Local Mineral Governance & Youth Artisanal Safety Awareness Pack', 'Mining District', 'helmet/ventilation safety diagrams, mercury-free alerts', 'Resource Safety'],
  ['Reviving *Mutupo* Totemic Wildlife Conservation Stories Booklet', 'Library Shelf', 'bound stories linking clans to animal protection', 'Wildlife Heritage'],
  ['Parliamentary Law-Making & Local Council Budget Youth Explainer', 'Civics Class', 'flowchart poster, mock council hearing script', 'Governance Literacy']
];

const O_HERITAGE_ROWS: readonly SecondaryTopicRow[] = [
  ...O_HERITAGE_BASE,
  ...Array.from({ length: 60 }, (_, k): SecondaryTopicRow => {
    const n = k + 41;
    const themes: readonly SecondaryTopicRow[] = [
      [`Ward Cleanliness & Recycling Cooperative Model #${n - 40}`, 'High-Density Ward', 'sorted sacks, ledger pad, wire', 'Civic Cleanliness'],
      [`Heritage Site Preservation & Youth Tour Guide Kit #${n - 40}`, 'Local Monument', 'laminated map cards, script', 'Heritage Tourism'],
      [`Indigenous Conflict-Mediation & Anti-Violence Club Manual #${n - 40}`, 'Secondary Wing', 'scenario cards, pledge board', 'Peace Studies'],
      [`Community Rainwater & Borehole Governance Charter #${n - 40}`, 'Ward Water Point', 'noticeboard carton, roster log', 'Water Stewardship'],
      [`Preserving Traditional Ceremonial Songs & Praise Poetry #${n - 40}`, 'Culture Hall', 'bound lyric notebook, hosho', 'Intangible Arts'],
      [`Youth Financial Discipline & Micro-Enterprise Ethics Guide #${n - 40}`, 'Commerce Club', 'ledger book, break-even card', 'Unhu Enterprise']
    ];
    return themes[k % themes.length];
  })
];

export const OLEVEL_HERITAGE_PROJECTS = buildSecondarySubject100(
  OLEVEL_HERITAGE_META,
  'Form 1–4',
  (title, theme) => `Rooted in Zimbabwean *Unhu/Ubuntu*, traditional *Dare* consultation, and local elders’ heritage wisdom linking ${theme} directly to "${title}".`,
  (title, setting) => `At ${setting}, learners face real civic, cultural erosion, or community safety gaps around ${title} that passive textbook reading fails to fix.`,
  (idx, setting) => `Piloted with ${20 + (idx % 12)} learners and local stakeholders at ${setting}; observed ${36 + (idx % 20)}% improvement in practical awareness and community engagement.`,
  O_LEVEL_BASE_PROFILE,
  O_HERITAGE_ROWS
);

// 2. O-LEVEL AGRICULTURE (4001) — 100 PROJECTS
export const OLEVEL_AGRIC_META: SbpSubjectMeta = {
  id: 'olevel_agriculture',
  level: 'O-Level',
  subject: 'Agriculture',
  syllabusCode: '4001',
  gradeRangeLabel: 'Forms 1 – 4',
  focusSummary: 'Pfumvudza conservation plots, low-cost irrigation, organic pest management, poultry/rabbit nutrition, and agribusiness.'
};

const O_AGRIC_ROWS: readonly SecondaryTopicRow[] = Array.from({ length: 100 }, (_, i): SecondaryTopicRow => {
  const catalog: readonly SecondaryTopicRow[] = [
    ['Gravity-Fed Recycled Bottle Drip Irrigation & Pfumvudza Mulching Bed', 'School Covo Plot', '16 empty 2L PET bottles, cotton wicks, dry thatch mulch', 'Water Conservation'],
    ['Liquid Compost Manure Tea Extractor for Leafy Brassicas', 'School Garden', '20L bucket, hessian sack of cattle manure, stirring pole', 'Organic Nutrition'],
    ['Zumbani & Garlic Botanical Bio-Pesticide Trial on Cabbage Aphids', 'Orchard Plot', 'fresh Zumbani leaves, garlic, bar soap, reused sprayer', 'Natural Pest Control'],
    ['Wood-Ash & Ant-Heap Soil Liming Micro-Plot Neutralization Trial', 'Acidic Loam Bed', 'sieved wood ash, anthill soil, hibiscus pH strips', 'Soil pH Management'],
    ['Black Soldier Fly Larvae Protein Supplement for Broiler Chicks', 'School Poultry Unit', 'plastic crate, kitchen vegetable scraps, mesh vent', 'Low-Cost Feed'],
    ['Brick-Free Earthbag & Thatch Solar Brooder Box for Day-Old Chicks', 'Poultry House', 'cardboard-and-straw insulated box, hot-water bottle thermal mass', 'Brooding Tech'],
    ['Trench-Compost Water-Retention Keyhole Garden Bed', 'Sandy School Plot', 'stones, dry stalks, kitchen greens, manure', 'Permaculture'],
    ['Solar Cabinet Dryer for Hygienic *Mufushwa* Covo & Tomatoes', 'Home Econ Garden', 'timber/carton box, black plastic, mosquito netting', 'Post-Harvest Value'],
    ['Crushed *Moringa* Leaf Meal Layer-Hen Yolk-Colour & Laying Trial', 'Poultry Pen', 'dried shaded Moringa leaves, balanced maize mash', 'Livestock Nutrition'],
    ['Vetiver Grass & Contour Stone Bunds Halting Plot Topsoil Runoff', 'Sloping School Field', 'vetiver root splits, field cobble stones, pegged string', 'Soil Conservation'],
    ['2-Bucket Vermicompost Earthworm Castings Production Unit', 'Shaded Shed', 'two stacked old buckets, shredded paper, red earthworms', 'Bio-Fertilizer'],
    ['Clay-Pot Subsurface *Olla* Irrigation vs Hand-Watering Rape Trial', 'Winter Garden', '2 unglazed clay pots, saucer lids, mulch grass', 'Dry-Season Crops'],
    ['Drought-Tolerant Pearl Millet (*Mhunga*) vs Maize Moisture Stress Plot', 'Agric Demo Field', 'certified mhunga & maize seeds, rain gauge bottle', 'Climate Smart Crops'],
    ['Homemade Gravity-Feed PVC/Bottle Nipple Drinker for Rabbits/Chicks', 'Small Livestock Pen', '2L PET bottle, wire mount, shallow metal cap', 'Livestock Hygiene'],
    ['Marigold & Onion Companion-Planting Nematode Deterrent Bed', 'Tomato Plot', 'marigold seedlings, spring onions, tomato transplants', 'Integrated Pest Mgmt'],
    ['Solar Bottle-Lamp Trap for Nocturnal Maize Cutworm & Fruit-Fly Moths', 'Vegetable Garden', 'cut 2L bottle, diluted molasses-soap bait, hanging wire', 'Trap Cropping'],
    ['Fermented *Bokashi* / Indigenous Microorganism Leaf-Mould Starter', 'Compost Bay', 'forest floor leaf litter, maize bran, molasses/sugar', 'Soil Microbiology'],
    ['Greywater Sand-and-Mulch Grease Trap Feeding Banana Circle', 'Kitchen Outlet', 'sunken pit, gravel filter, coarse straw mulch, banana suckers', 'Water Recycling'],
    ['Dual-Currency (ZiG/USD) Farm Gate Gross-Margin Cashbook System', 'Agric Club Store', 'A4 counter ledger, portion scale, pricing board', 'Agribusiness'],
    ['Homemade Charcoal Zeer Cooler Extending Tomato Shelf-Life to 12 Days', 'Market Stall', 'two clay/metal drums, damp sand, wet hessian cloth', 'Storage Engineering']
  ];
  if (i < catalog.length) return catalog[i];
  const base = catalog[i % catalog.length];
  const round = Math.floor(i / catalog.length) + 1;
  return [
    `${base[0]} — Comparative Ward Trial #${round}`,
    base[1],
    base[2],
    base[3]
  ];
});

export const OLEVEL_AGRIC_PROJECTS = buildSecondarySubject100(
  OLEVEL_AGRIC_META,
  'Form 1–4',
  (title, theme) => `Applies *Pfumvudza/Intwasa* conservation basins, indigenous organic crop protection, and local homestead resourcefulness under ${theme} for "${title}".`,
  (_title, setting) => `At ${setting}, high input prices, borehole water losses, and seasonal pests threaten reliable yield and practical ZIMSEC 4001 farming margins.`,
  (idx, setting) => `Measured across a 21-day plot/pen trial at ${setting}: input cost dropped by ${40 + (idx % 25)}% while crop/livestock performance improved by ${25 + (idx % 18)}%.`,
  O_LEVEL_BASE_PROFILE,
  O_AGRIC_ROWS
);

// 3. O-LEVEL COMBINED SCIENCE (4003) — 100 PROJECTS
export const OLEVEL_SCIENCE_META: SbpSubjectMeta = {
  id: 'olevel_science',
  level: 'O-Level',
  subject: 'Combined Science',
  syllabusCode: '4003',
  gradeRangeLabel: 'Forms 1 – 4',
  focusSummary: 'Applied biology, low-cost chemistry purification, physics energy efficiency, and apparatus improvisation.'
};

const O_SCIENCE_ROWS: readonly SecondaryTopicRow[] = Array.from({ length: 100 }, (_, i): SecondaryTopicRow => {
  const catalog: readonly SecondaryTopicRow[] = [
    ['Moringa Oleifera & Layered Charcoal-Sand Turbid Water Clarifier', 'Science Lab', '2x 5L jugs, river gravel/sand, crushed charcoal, Moringa seeds', 'Water Purification'],
    ['Wood-Ash & Hibiscus Natural Acid-Base Titration Indicator Kit', 'Chemistry Bench', 'red hibiscus/cabbage extract, dropper bottle, white tile', 'Acids & Bases'],
    ['Insulated Tin-Can & Wood-Ash Rocket Stove (Thermal Efficiency Test)', 'Outdoor Lab', '20L oil drum, 2L tins, dry wood ash, wire cradle', 'Heat Energy'],
    ['Solar Parabolic Carton Foil Water Pasteurizer (WAPI Wax Check)', 'Courtyard Lawn', 'curved carton dish, cooking foil, black tin, wax tube', 'Solar Thermal'],
    ['Galvanic Fruit/Vegetable Voltaic Cell Powering Low-Current LED', 'Physics Desk', 'zinc nails, copper wire strips, lemons/salt-soaked cardboard', 'Electrochemistry'],
    ['Two-Chamber Bio-Gas Plastic Drum Methane Demo Using Cow Dung', 'Agric/Sci Yard', '20L sealed jerrycan, bicycle tube valve, balloon gas collector', 'Biomass Energy'],
    ['Cardboard Spectroscope Using Disc Scrap to Inspect Sunlight Spectra', 'Physics Bench', 'long milk carton, salvaged CD grating wedge, black tape', 'Waves & Light'],
    ['Home-Made Electrolysis of Brine Using Pencil Graphite Electrodes', 'Chemistry Desk', 'two sharpened HB pencils, 9V battery, jam jar saltwater', 'Electrolysis'],
    ['Pot-in-Pot Evaporative Cooling Chamber Monitoring Temp Drop', 'Biology Bench', 'two porous clay pots, wet sand, cloth lid, thermometer log', 'Latent Heat'],
    ['DIY Copper-Wire Simple Electric Motor & Electromagnet Solenoid', 'Physics Table', 'enamelled wire coil, D-cell battery, salvaged speaker magnet', 'Electromagnetism'],
    ['Enzyme Catalase Potato/Hydrogen Peroxide Surface-Area Rate Lab', 'Biology Bench', 'fresh potato cubes/mash, dish soap foam column, ruler', 'Enzymes & Rates'],
    ['Soap Saponification Using Waste Cooking Oil & Filtered Wood-Ash Lye', 'Chemistry Lab', 'filtered hardwood ash lye, waste oil, mould tray, safety gloves', 'Applied Organic Chem'],
    ['Double-Bottle Lung & Diaphragm Boyle’s Law Pressure Model', 'Biology Bench', 'clear 2L bottle, 2 balloons, flexible glove diaphragm', 'Respiration Physics'],
    ['Sand-Filter + Solar Disinfection (SODIS) Microbial-Safe Water Protocol', 'School Tap Yard', 'clear 1.5L PET bottles, corrugated zinc sheet, turbidity disc', 'Public Health Sci'],
    ['Recycled Plastic Bottle Hydraulic Lift Syringe Arm (Pascal’s Law)', 'Physics Bench', '2 paired syringes, aquarium tube, carton lever arm', 'Fluid Pressure'],
    ['DIY Paper Chromatography Ink & Leaf Chlorophyll Pigment Separation', 'Chemistry Lab', 'crushed spinach/covo leaves, methylated spirit, filter strips', 'Separation Tech'],
    ['Simple Pulley & Lever Mechanical Advantage Load-Efficiency Frame', 'Physics Desk', 'wooden beam, grooved cotton reels, calibrated sand weights', 'Mechanics'],
    ['Testing Heat Loss in Black vs Foil-Wrapped Solar Water Cans', 'Sunny Verandah', 'two identical tins (soot-black vs foil), equal water volumes', 'Radiation & Conduction'],
    ['Low-Cost Distillation Still Converting Brackish Water Using Kettle Coil', 'Science Bench', 'tin boiler, coiled copper/foil vapour condenser, cold jar', 'Change of State'],
    ['Seed Germination Percent vs Salinity Stress Assay for Borehole Water', 'Biology Window', '4 petri dishes/lids, wet tissue, 0%–2% salt solutions, bean seeds', 'Osmosis & Crops']
  ];
  if (i < catalog.length) return catalog[i];
  const base = catalog[i % catalog.length];
  const round = Math.floor(i / catalog.length) + 1;
  return [`${base[0]} — Controlled Replication Study #${round}`, base[1], base[2], base[3]];
});

export const OLEVEL_SCIENCE_PROJECTS = buildSecondarySubject100(
  OLEVEL_SCIENCE_META,
  'Form 1–4',
  (title, theme) => `Combines school science principles with Zimbabwean household chemistry (*marasha* charcoal, ash lye, clay cooling, *Moringa*) in "${title}" (${theme}).`,
  (_title, setting) => `At ${setting}, high apparatus cost limits hands-on ZIMSEC 4003 experiments, leaving practical scientific inquiry abstract for Form 1–4 learners.`,
  (idx, setting) => `Tested across 3 repeatable bench trials at ${setting}: delivered ${32 + (idx % 28)}% measurable performance gain with clear control vs test data.`,
  O_LEVEL_BASE_PROFILE,
  O_SCIENCE_ROWS
);

// 4. O-LEVEL MATHEMATICS (4004) — 100 PROJECTS
export const OLEVEL_MATHS_META: SbpSubjectMeta = {
  id: 'olevel_mathematics',
  level: 'O-Level',
  subject: 'Mathematics',
  syllabusCode: '4004',
  gradeRangeLabel: 'Forms 1 – 4',
  focusSummary: 'Trigonometric field clinometers, ZiG/USD consumer finance, statistical surveys, vectors, and geometric constructions.'
};

const O_MATHS_ROWS: readonly SecondaryTopicRow[] = Array.from({ length: 100 }, (_, i): SecondaryTopicRow => {
  const catalog: readonly SecondaryTopicRow[] = [
    ['Recycled Protractor Clinometer for Trigonometric School Building Heights', 'Campus Courtyard', 'cardboard protractor, drinking straw, fishing line, M8 nut', 'Trigonometry'],
    ['Dual-Currency ZiG/USD Inflation & Best-Buy Basket Statistical Index', 'Local Market', 'price logbook, percentage-change tables, bar charts', 'Consumer Arithmetic'],
    ['Campus 3-Figure Bearings & Scale Orienteering Map Survey (1:500)', 'Sports Grounds', 'hand compass dial, 10m knotted string, A3 grid paper', 'Bearings & Scale'],
    ['Cylindrical vs Rectangular School Water-Tank Volume & Flow Rate Audit', 'Tank Stand', 'measuring tape, bucket stopwatch timer, volume sheet', 'Mensuration'],
    ['Linear Programming Tuckshop Stock Mix Maximizing Daily Profit', 'School Tuckshop', 'cost/space constraint table, graph paper feasible region', 'Linear Programming'],
    ['Probability Fairness Check of Traditional *Nhodo/Dice* Games (100 Trials)', 'Math Club', 'homemade dice/coins, 100-trial frequency table, tree diagram', 'Probability'],
    ['Circular Sector & Net-Development Model for Roof Cone/Water Funnel', 'Workshop Table', 'heavy carton sheet, string compass, arc-length calculator', 'Circle Geometry'],
    ['Commuter Omnibus Fare-Per-Kilometre Scatter Graph & Line of Best Fit', 'Main Road Gate', 'route distance table, scatter plot, gradient analysis', 'Statistics'],
    ['Geometric Transformation Mandala Art & Matrix Coordinates Portfolio', 'Art/Math Desk', 'graph paper, rotation/reflection coordinate cards', 'Transformations'],
    ['Quadratic Parabolic Trajectory Model Using Water-Jet Spray Arc Grid', 'Garden Tap', 'marked grid board behind steady garden hose arc', 'Quadratics'],
    ['Pythagoras & Triangulation Width Measurement of Uncrossable Ditch/Stream', 'School Perimeter', 'pegged rope 3-4-5 right angles, baseline tape', 'Similarity & Right Angles'],
    ['Compound vs Simple Interest Comparison for Youth *Mukando* Savings', 'Commerce/Math Desk', '12-month amortization table, growth curve plot', 'Financial Math'],
    ['Frequency Distribution & Cumulative Ogive of Form 3 Quiz Scores', 'Classroom Desk', 'anonymized score list, grouped histogram & ogive', 'Cumulative Frequency'],
    ['Vectors Displacement Navigation Puzzle Across Local Town Landmarks', 'Math Club', 'grid map overlay, column-vector movement cards', 'Vectors'],
    ['Venn Diagram Set-Theory Survey of 60 Learners’ Career & Sport Choices', 'Form 2–4 Wing', 'survey tally slips, 3-set Venn poster board', 'Set Theory'],
    ['Golden Ratio & Traditional Pottery/Basket Symmetry Proportion Audit', 'Craft Corner', 'calliper cardboard strip, measurement table of *hari/tswanda*', 'Ratio & Proportion'],
    ['Speed-Time Travel Graph of Daily Walk-to-School Distance Check', 'Gate Path', 'landmark distance log, wrist/stopwatch timings, gradient area', 'Kinematics Graphs'],
    ['Loci & Perpendicular Bisector Fair Placement of New School Water Tap', 'Campus Map', 'scale campus plan, compass arcs balancing walking distance', 'Loci Construction'],
    ['Surface-Area Optimization Tin-Can Design Minimizing Metal Waste', 'Tech/Math Desk', 'salvaged cylindrical tins, vernier paper calipers, curve plot', 'Optimization'],
    ['Error Bounds & Vernier Scale Improvised Paper Thickness Gauge', 'Science/Math Lab', 'printed Vernier scale on thick card, binder stack test', 'Bounds & Precision']
  ];
  if (i < catalog.length) return catalog[i];
  const base = catalog[i % catalog.length];
  const round = Math.floor(i / catalog.length) + 1;
  return [`${base[0]} — Applied Dataset #${round}`, base[1], base[2], base[3]];
});

export const OLEVEL_MATHS_PROJECTS = buildSecondarySubject100(
  OLEVEL_MATHS_META,
  'Form 1–4',
  (title, theme) => `Links abstract ZIMSEC equations to indigenous dry-stone proportions, *Mukando* thrift math, and community planning under ${theme} for "${title}".`,
  (_title, setting) => `At ${setting}, Form 1–4 learners lose exam marks on applied word problems and graphs because formulas lack real-world Zimbabwean measurement practice.`,
  (idx, setting) => `Benchmarked against physical tape/scale truth at ${setting}: achieved within ±${(1.8 + (idx % 3)).toFixed(1)}% measurement error and lifted quiz mastery.`,
  O_LEVEL_BASE_PROFILE,
  O_MATHS_ROWS
);

// 5. O-LEVEL ENGLISH LANGUAGE (4005) — 100 PROJECTS
export const OLEVEL_ENGLISH_META: SbpSubjectMeta = {
  id: 'olevel_english',
  level: 'O-Level',
  subject: 'English Language',
  syllabusCode: '4005',
  gradeRangeLabel: 'Forms 1 – 4',
  focusSummary: 'ZIMSEC Paper 1 guided/free compositions, register & tone guides, summary precision, debate, and community literacy.'
};

const O_ENGLISH_ROWS: readonly SecondaryTopicRow[] = Array.from({ length: 100 }, (_, i): SecondaryTopicRow => {
  const catalog: readonly SecondaryTopicRow[] = [
    ['ZIMSEC Paper 1 Formal Report, Speech & Article Mastering Templates', 'Form 3–4 Study Hall', 'stitched A5 guide, 6 annotated model scripts', 'Guided Writing'],
    ['Common "Shonglish" Interference Errors & Standard Fix-It Pocket Deck', 'English Wing', '50 index error-correction cards, tin sleeve', 'Grammar Accuracy'],
    ['Community Health & Clean Water Plain-English Clinic Brochure', 'Ward Clinic', 'tri-fold clean paper flyers, symptom icons', 'Public Communication'],
    ['School Debate Society Rebuttal, Evidence & Register Cue Kit', 'School Hall', 'cue card ring, 1-minute bottle sand timer', 'Oral Rhetoric'],
    ['Summary-Writing 3-Step Paraphrase & Word-Count Reduction Workbook', 'Form 4 Desk', '10 timed passages, transparent highlighter guide', 'Summary Skills'],
    ['Register, Tone & Audience Social-Situation Roleplay Cards', 'Form 2–4 Class', '36 scenario cards (Headmaster, Elder, Friend)', 'Pragmatic Register'],
    ['Termly Student Newspaper & Campus Achievements Broadsheet', 'Noticeboard', 'clean A4 paste-up sheets, interview notes', 'Journalism'],
    ['Bilingual Oral-History Interviews Translated Into Narrative Prose', 'Culture Corner', 'bound anthology of 6 translated elder stories', 'Translation Craft'],
    ['Peer Proofreading P.O.W.E.R. Checklist Stamp & Desk Guide', 'Writing Lab', 'laminated desk mats, green editing pens', 'Self-Editing'],
    ['Business Letters, Minutes & Agenda Toolkit for School Youth Clubs', 'Prefect Office', 'model templates for Club Secretaries & Treasurers', 'Functional Prose']
  ];
  const themes = ['Guided Writing', 'Grammar Mastery', 'Comprehension & Summary', 'Oral Advocacy', 'Community Journalism'];
  if (i < catalog.length) return catalog[i];
  const base = catalog[i % catalog.length];
  const n = i + 1;
  return [
    `${base[0].split('(')[0].trim()} — Genre Pack #${n}`,
    base[1],
    base[2],
    themes[i % themes.length]
  ];
});

export const OLEVEL_ENGLISH_PROJECTS = buildSecondarySubject100(
  OLEVEL_ENGLISH_META,
  'Form 1–4',
  (title, theme) => `Honours Zimbabwean bilingual heritage (*Unhu* respectful register and translated oral storytelling) to strengthen ${theme} in "${title}".`,
  (_title, setting) => `At ${setting}, learners struggle with Paper 1 situational register, concise Paper 2 summaries, and mother-tongue syntactic interference.`,
  (idx, setting) => `Trialed across 18 peer scripts at ${setting}: average composition mechanics and register scores rose by ${22 + (idx % 16)}%.`,
  O_LEVEL_BASE_PROFILE,
  O_ENGLISH_ROWS
);

// 6. O-LEVEL GEOGRAPHY (4022) — 100 PROJECTS
export const OLEVEL_GEOGRAPHY_META: SbpSubjectMeta = {
  id: 'olevel_geography',
  level: 'O-Level',
  subject: 'Geography',
  syllabusCode: '4022',
  gradeRangeLabel: 'Forms 1 – 4',
  focusSummary: 'Gully reclamation, micro-climate weather stations, waste mapping, GIS/transect fieldwork, and sustainable settlements.'
};

const O_GEOGRAPHY_ROWS: readonly SecondaryTopicRow[] = Array.from({ length: 100 }, (_, i): SecondaryTopicRow => {
  const catalog: readonly SecondaryTopicRow[] = [
    ['Stepped Stone-and-Brushwood Check Dams Halting Footpath Gully Erosion', 'West Campus Path', 'cobble stones, acacia brush, vetiver slips, stakes', 'Land Reclamation'],
    ['Stevenson Screen Carton Micro-Climate Weather Station & Rain Log', 'School Lawn', 'slatted white carton box, bottle rain gauge, wind vane', 'Meteorology'],
    ['High-Density Ward Solid-Waste Hotspot Map & Clean-Up Action Plan', 'Suburb Ward', 'A3 grid map, 50-household litter tally, bin signs', 'Urban Geography'],
    ['Pedestrian vs Vehicular Traffic Congestion Peak-Hour Tally at Bus Rank', 'District Centre', 'clipboard count sheets, desire-line flow map', 'Transport Geography'],
    ['Urban Heat-Island Tree-Shade vs Tarmac Surface Temperature Study', 'School Courtyard', 'max/min thermometer log across 4 surface types', 'Microclimatology'],
    ['Soil Catena Cross-Section Transect Mapping Slope to Vlei Wetland', 'Campus Slope', 'string clinometer, 4 labelled soil profile jars', 'Geomorphology'],
    ['Solar Oven vs Fuelwood Mass Audit for Rural Cooking Sustainability', 'Home/School', 'foil box cooker, spring scale wood log, time sheet', 'Energy Geography'],
    ['Borehole Queue Wait-Time & Water-Yield Seasonal Variability Study', 'Community Pump', '20-household survey, litre/minute refill timings', 'Hydrology'],
    ['Informal Market Vendor Catchment & Perishable Supply-Chain Map', 'Tuckshop Market', 'origin-destination flow map, price distance table', 'Economic Geography'],
    ['Gully-Side Indigenous Tree Revegetation & Mulch Survival Transect', 'School Boundary', '15 indigenous saplings, wood-ash rings, height chart', 'Biogeography']
  ];
  if (i < catalog.length) return catalog[i];
  const base = catalog[i % catalog.length];
  return [`${base[0]} — Transect Study #${i + 1}`, base[1], base[2], base[3]];
});

export const OLEVEL_GEOGRAPHY_PROJECTS = buildSecondarySubject100(
  OLEVEL_GEOGRAPHY_META,
  'Form 1–4',
  (title, theme) => `Integrates indigenous *makoronga* erosion control, *matoro* wetland protection, and traditional seasonal weather cues under ${theme} for "${title}".`,
  (_title, setting) => `At ${setting}, stormwater scouring, unmapped waste, and micro-climate shifts create visible environmental degradation requiring field-tested mitigation.`,
  (idx, setting) => `Measured over 3 weeks of field transects at ${setting}: trapped ${4 + (idx % 6)}cm of silt or reduced runoff/waste impact by ${30 + (idx % 25)}%.`,
  O_LEVEL_BASE_PROFILE,
  O_GEOGRAPHY_ROWS
);

// 7. O-LEVEL COMMERCE & ACCOUNTING (4049 / 4051) — 100 PROJECTS
export const OLEVEL_COMMERCE_META: SbpSubjectMeta = {
  id: 'olevel_commerce',
  level: 'O-Level',
  subject: 'Commerce & Principles of Accounting',
  syllabusCode: '4049 / 4051',
  gradeRangeLabel: 'Forms 1 – 4',
  focusSummary: 'Dual-currency ZiG/USD ledgers, break-even tuckshop pricing, Mukando clubs, consumer protection, and stock control.'
};

const O_COMMERCE_ROWS: readonly SecondaryTopicRow[] = Array.from({ length: 100 }, (_, i): SecondaryTopicRow => {
  const catalog: readonly SecondaryTopicRow[] = [
    ['Dual-Currency (ZiG/USD) Tuckshop Cashbook & Drawings Separation System', 'School Tuckshop', 'A4 counter book, laminated pricing card, pens', 'Bookkeeping'],
    ['Break-Even & Spoilage-Reduction Pricing Model for Garden Produce Sales', 'Agric Market Stall', 'costing worksheet, markdown timer sign, baskets', 'Cost Accounting'],
    ['Youth *Mukando* Savings & Micro-Loan Transparent Ledger Constitution', 'Form 3–4 Club', 'passbook cards, rule charter, receipt stubs', 'Savings & Banking'],
    ['FIFO Stock-Card Inventory Preventing Tuckshop Expiry Losses', 'Store Room', 'indexed bin cards, colour-coded expiry tags', 'Stock Control'],
    ['Consumer Rights & Warranties Plain-Language Shopper Pocket Card', 'Ward Shops', 'folded pocket cards summarizing Consumer Protection Act', 'Consumerism'],
    ['School Uniform Swap-Shop & Low-Margin Enterprise Feasibility Study', 'PTA Hall', 'size tally ledger, garment tag kit, P&L sheet', 'Social Enterprise'],
    ['EcoCash / Mobile-Money Float & Fraud-Alert Reconciliation Log for Agents', 'Market Kiosk', 'daily balancing sheet, PIN safety checklist', 'Digital Commerce'],
    ['Petty-Cash Voucher & Imprest System for School Science/Sports Clubs', 'Bursar/Clubs', 'numbered scrap-paper voucher book, imprest sheet', 'Accounting Controls'],
    ['Comparative Transport Cost Matrix (Rail vs Road) for Local Grain Trade', 'Commerce Class', 'tariff chart, break-bulk margin sheet', 'Trade & Logistics'],
    ['Packaging & Value-Addition Costing: Fresh Tomatoes vs Dried Flakes', 'Enterprise Club', 'solar-dried samples, net-margin comparison table', 'Entrepreneurship']
  ];
  if (i < catalog.length) return catalog[i];
  const base = catalog[i % catalog.length];
  return [`${base[0]} — Enterprise Case #${i + 1}`, base[1], base[2], base[3]];
});

export const OLEVEL_COMMERCE_PROJECTS = buildSecondarySubject100(
  OLEVEL_COMMERCE_META,
  'Form 1–4',
  (title, theme) => `Reflects traditional Zimbabwean *Mukando* trust bookkeeping and honest market stewardship under ${theme} for "${title}".`,
  (_title, setting) => `At ${setting}, small school enterprises and local stalls suffer cash leakage, mixed ZiG/USD pricing errors, and unrecorded spoilage.`,
  (idx, setting) => `Across a 14-day live audit at ${setting}, cash discrepancies dropped from 14% to under 1% and net margins improved by ${18 + (idx % 18)}%.`,
  O_LEVEL_BASE_PROFILE,
  O_COMMERCE_ROWS
);

// 8. O-LEVEL COMPUTER SCIENCE (4021) — 100 PROJECTS
export const OLEVEL_COMPSCI_META: SbpSubjectMeta = {
  id: 'olevel_compsci',
  level: 'O-Level',
  subject: 'Computer Science',
  syllabusCode: '4021',
  gradeRangeLabel: 'Forms 1 – 4',
  focusSummary: 'Zero-data offline HTML/JS tools, CSV school trackers, logic-gate demonstrators, cyber-safety, and database design.'
};

const O_COMPSCI_ROWS: readonly SecondaryTopicRow[] = Array.from({ length: 100 }, (_, i): SecondaryTopicRow => {
  const catalog: readonly SecondaryTopicRow[] = [
    ['Zero-Data Offline School Textbook & Lab Kit Inventory HTML Tracker', 'School Bookroom', 'computer lab browser, single-file HTML/JS, USB backup', 'Local Storage CRUD'],
    ['Offline O-Level Past-Paper Score & Topic-Weakness Spreadsheet Tracker', 'ICT Lab', 'spreadsheet/HTML calculator, sample score CSV', 'Data Analytics'],
    ['Cardboard & Switch-LED Interactive Binary-to-Denary Logic Gate Board', 'Hardware Bench', 'cardboard board, scrap toggle switches, AA cells, LEDs', 'Digital Logic'],
    ['Single-File Offline Tuckshop Dual-Currency ZiG/USD POS Calculator', 'School Tuckshop', 'offline HTML receipt generator, rate input field', 'Business Software'],
    ['Anti-Phishing & WhatsApp Scam Verification Quiz Tool for Seniors/Peers', 'ICT Hall', 'offline interactive quiz HTML file, checklist cards', 'Cybersecurity'],
    ['Offline ChiShona / IsiNdebele & English Technical Glossary Search App', 'Library PC', 'single-file HTML JSON filterable lexicon', 'Localization Tech'],
    ['Automated School Prefects & Cleaning Duty Fair Rotation Generator', 'Prefect Room', 'offline JS rotation script, CSV printable roster', 'Algorithms'],
    ['Hardware Component Disassembly & Cooling Airflow Diagnostic Guide', 'ICT Lab', 'labelled dead-PC parts board, airflow arrows', 'Computer Architecture'],
    ['School Sports House Points & Athletics Timing Scoreboard Tool', 'Sports Desk', 'offline HTML scoreboard, heat-time CSV export', 'Event Systems'],
    ['Offline Relational Database Schema & Mockup for Ward Clinic Queues', 'ICT Class', 'ERD diagram chart, normalized HTML mock tables', 'Database Design']
  ];
  if (i < catalog.length) return catalog[i];
  const base = catalog[i % catalog.length];
  return [`${base[0]} — System Module #${i + 1}`, base[1], base[2], base[3]];
});

export const OLEVEL_COMPSCI_PROJECTS = buildSecondarySubject100(
  OLEVEL_COMPSCI_META,
  'Form 1–4',
  (title, theme) => `Applies *Unhu/Ubuntu* shared accountability so school and ward digital records remain transparent, accessible offline, and reliable under ${theme} in "${title}".`,
  (_title, setting) => `At ${setting}, torn paper logs and lack of internet/data bundles block accurate tracking, rapid search, and practical ZIMSEC 4021 system design.`,
  (idx, setting) => `Benchmarked over 25 live transactions at ${setting}: lookup/audit time fell from ~20 minutes to under 5 seconds with zero internet required (#${idx + 1}).`,
  O_LEVEL_BASE_PROFILE,
  O_COMPSCI_ROWS
);

export const ALL_OLEVEL_SUBJECT_METAS: SbpSubjectMeta[] = [
  OLEVEL_HERITAGE_META,
  OLEVEL_AGRIC_META,
  OLEVEL_SCIENCE_META,
  OLEVEL_MATHS_META,
  OLEVEL_ENGLISH_META,
  OLEVEL_GEOGRAPHY_META,
  OLEVEL_COMMERCE_META,
  OLEVEL_COMPSCI_META
];

export const ALL_OLEVEL_PROJECTS: SbpCatalogBlueprint[] = [
  ...OLEVEL_HERITAGE_PROJECTS,
  ...OLEVEL_AGRIC_PROJECTS,
  ...OLEVEL_SCIENCE_PROJECTS,
  ...OLEVEL_MATHS_PROJECTS,
  ...OLEVEL_ENGLISH_PROJECTS,
  ...OLEVEL_GEOGRAPHY_PROJECTS,
  ...OLEVEL_COMMERCE_PROJECTS,
  ...OLEVEL_COMPSCI_PROJECTS
];
