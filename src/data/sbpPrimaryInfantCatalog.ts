import { buildSubjectCatalog, type SbpProjectSeed } from './sbpCatalogFactory';
import type { PrimaryHbcGrade, SbpCatalogBlueprint, SbpSubjectMeta } from './sbpCatalogTypes';
import {
  PRIMARY_ENGLISH_META,
  PRIMARY_ENGLISH_PROFILE,
  PRIMARY_INDIGENOUS_META,
  PRIMARY_INDIGENOUS_PROFILE,
  PRIMARY_MATHS_META,
  PRIMARY_MATHS_PROFILE
} from './sbpPrimaryCatalogPart1';
import {
  PRIMARY_PEA_META,
  PRIMARY_PEA_PROFILE,
  PRIMARY_SCITECH_META,
  PRIMARY_SCITECH_PROFILE,
  PRIMARY_SOCIAL_META,
  PRIMARY_SOCIAL_PROFILE
} from './sbpPrimaryCatalogPart2';

type InfantTopicRow = readonly [
  title: string,
  setting: string,
  theme: string,
  materialsText: string
];

function buildInfantGradeProjects(
  meta: SbpSubjectMeta,
  grade: 'ECD' | 'Grade 1' | 'Grade 2',
  gradeSlug: 'ecd' | 'g1' | 'g2',
  rows: readonly InfantTopicRow[]
): SbpCatalogBlueprint[] {
  const gradeLabel = grade === 'ECD' ? 'ECD (ECD A & B)' : grade;
  const profile =
    meta.id === 'primary_english'
      ? PRIMARY_ENGLISH_PROFILE
      : meta.id === 'primary_maths'
      ? PRIMARY_MATHS_PROFILE
      : meta.id === 'primary_indigenous'
      ? PRIMARY_INDIGENOUS_PROFILE
      : meta.id === 'primary_scitech'
      ? PRIMARY_SCITECH_PROFILE
      : meta.id === 'primary_social'
      ? PRIMARY_SOCIAL_PROFILE
      : PRIMARY_PEA_PROFILE;

  const seeds: SbpProjectSeed[] = rows.map(([title, setting, theme, materialsText], idx) => {
    const cost = Number((0.2 + (idx % 4) * 0.25).toFixed(2));
    if (meta.id === 'primary_english') {
      return [
        title,
        gradeLabel,
        setting,
        theme,
        `Young ${gradeLabel} learners at ${setting} struggle with early sound recognition, pencil grip, or naming everyday objects in English because tactile classroom kits are scarce.`,
        `Blends *Unhu* guided play, caregiver storytelling (*ngano*), and safe salvaged materials from Zimbabwean homes so early literacy grows joyfully.`,
        materialsText,
        cost,
        `a child-safe "${title}" Infant English play-and-learn kit`,
        `Tested across 2 weeks with 16 ${gradeLabel} pupils: letter-sound recognition and oral naming rose by ${32 + (idx % 18)}%.`
      ];
    }
    if (meta.id === 'primary_maths') {
      return [
        title,
        gradeLabel,
        setting,
        theme,
        `${gradeLabel} pupils at ${setting} memorize numbers verbally without touching real objects, causing confusion with quantities, shapes, or patterns.`,
        `Draws on Zimbabwean seed-counting games (*nhodo/tsoro*), gourd sorting, and local clay patterns so early numeracy feels concrete and playful.`,
        materialsText,
        cost,
        `a tactile "${title}" Infant Mathematics station`,
        `Across 18 ${gradeLabel} learners in morning play-maths groups, accurate counting and sorting improved by ${35 + (idx % 16)}%.`
      ];
    }
    if (meta.id === 'primary_indigenous') {
      return [
        title,
        gradeLabel,
        setting,
        theme,
        `Infant ${gradeLabel} learners at ${setting} need gentle exposure to respectful ChiShona/IsiNdebele greetings, rhymes, and family words using visual props.`,
        `Grounded in *vanaGogo* lullabies, polite *kuchingamidza* greeting habits, and *Unhu/Ubuntu* kindness taught at home and school.`,
        materialsText,
        cost,
        `an illustrated "${title}" Infant Indigenous Language pack`,
        `In 10-day morning circle trials with 15 ${gradeLabel} children, mother-tongue rhyme recall and polite greeting fluency rose by ${38 + (idx % 15)}%.`
      ];
    }
    if (meta.id === 'primary_scitech') {
      return [
        title,
        gradeLabel,
        setting,
        theme,
        `${gradeLabel} learners at ${setting} learn best by touching, sorting, watering, and observing safely rather than sitting through abstract talks.`,
        `Applies everyday homestead stewardship—clean water habits, seed care, sun-shade awareness, and zero-waste sorting—with child-safe scraps.`,
        materialsText,
        cost,
        `a supervised "${title}" Infant discovery station`,
        `Observed over 2 weeks with 20 ${gradeLabel} learners: daily handwash/observation participation improved by ${40 + (idx % 18)}%.`
      ];
    }
    if (meta.id === 'primary_social') {
      return [
        title,
        gradeLabel,
        setting,
        theme,
        `${gradeLabel} children at ${setting} are building their very first habits of sharing, road safety, hygiene, and national belonging.`,
        `Rooted in *Unhu/Ubuntu* sharing, family respect (*kuremekedza vakuru*), and safe school-yard companionship.`,
        materialsText,
        cost,
        `an interactive "${title}" Infant Social & Citizenship kit`,
        `Piloted across 18 ${gradeLabel} pupils at ${setting}: safe queue habits, sharing, and helper compliance climbed by ${36 + (idx % 18)}%.`
      ];
    }
    return [
      title,
      gradeLabel,
      setting,
      theme,
      `${gradeLabel} learners at ${setting} need soft, child-safe movement toys, rhythm shakers, and earth pigments to build fine and gross motor skills safely.`,
      `Uses authentic Zimbabwean clay, seed shakers, sisal braids, and yard clapping games built from salvaged materials.`,
      materialsText,
      cost,
      `a splinter-free "${title}" Infant PE & Creative Arts kit`,
      `Tested across 4 play sessions with 22 ${gradeLabel} pupils: coordination, balance, and cheerful group participation rose by ${37 + (idx % 17)}%.`
    ];
  });

  return buildSubjectCatalog(meta, profile, seeds, {
    gradeLevel: grade as PrimaryHbcGrade,
    subjectGroupId: meta.id,
    subjectIdOverride: `${meta.id}_${gradeSlug}`,
    gradeBandOverride: gradeLabel
  });
}

// ============================================================================
// ECD (ECD A & B) — 6 SUBJECTS × 15 PROJECTS = 90 PROJECTS
// ============================================================================
const ECD_ENGLISH: readonly InfantTopicRow[] = [
  ['ECD Tactile Sandpaper & Mealie-Cob Letter Tracing Mat', 'ECD Play Corner', 'Pre-Reading Tactile', 'cardboard squares, fine river sand, flour glue'],
  ['ECD Colour-Picture Name Match Peg Wheel', 'ECD Carpet', 'Oral Vocabulary', 'cereal carton disc, cut magazine pictures, wooden clothes-pegs'],
  ['ECD Classroom Toy & Furniture Label Flash Strip', 'ECD Classroom', 'Print Awareness', 'manila strips, masking tape, bright crayon letters'],
  ['ECD Morning Weather & Mood Smile-Face Chart', 'ECD Circle Wall', 'Oral Expression', 'carton board, happy/sunny/rainy cutout tokens, twine'],
  ['ECD Giant Cloth & Cardboard Alphabet Floor Puzzle', 'ECD Play Mat', 'Letter Recognition', '26 large A–Z carton tiles, cloth carry bag'],
  ['ECD Picture Book of My Family & Pets (Word-Free to Print)', 'ECD Reading Basket', 'Home-School Literacy', 'folded recycled A4 sheets, twine stitch, crayon family drawings'],
  ['ECD Animal Picture-to-Sound Puppet Finger Caps', 'ECD Story Corner', 'Listening & Phonics', 'rolled paper finger sleeves, drawn cow/hen/dog ears'],
  ['ECD Fruit & Vegetable Market Basket Word Cards', 'ECD Dramatic Corner', 'Nutrition Words', 'small woven/carton basket, illustrated banana/mango/covo cards'],
  ['ECD Big-vs-Small Action Verb Picture Fan', 'ECD Activity Desk', 'Concept Language', '5 riveted carton blades showing jump, sit, clap, wash, sleep'],
  ['ECD Nursery Rhyme Picture Sequence Pocket Strip', 'ECD Wall', 'Sequencing', 'folded newspaper strip pockets, 6 rhyme illustration cards'],
  ['ECD Name-Tag Flower Petal Attendance Board', 'ECD Doorway', 'Name Recognition', 'cardboard flower centre, movable petal name cards'],
  ['ECD Soft Sock Alphabet Beanbag Toss Cards', 'ECD Lawn', 'Active Literacy', 'cloth beanbags, large ground vowel cards (A E I O U)'],
  ['ECD Clean-Hands Step-by-Step Picture Song Poster', 'ECD Tap Station', 'Health Literacy', 'clear carrier-bag sleeved poster, 4 soap-and-water sketches'],
  ['ECD Matching Pair Memory Lids for Beginning Sounds', 'ECD Table', 'Phonemic Awareness', '20 large jar lids with paired picture stickers inside'],
  ['ECD Storytelling Felt-and-Carton Magic Hat Props', 'ECD Reading Tree', 'Imagination & Talk', 'decorated paper-band crown, 6 cut story character cards']
];

const ECD_MATHS: readonly InfantTopicRow[] = [
  ['ECD 1–5 Giant Bottle-Cap Finger Counting Board', 'ECD Math Corner', 'One-to-One Counting', '5 numbered jar lids, cereal carton board, traced hand'],
  ['ECD Rainbow Pebble Size-Sorting Nesting Bowls', 'ECD Shelf', 'Seriation & Size', '3 cut plastic bottle bottoms, 15 smooth graded river pebbles'],
  ['ECD Giant Foam/Carton 4-Shape Posting Box (Circle–Triangle)', 'ECD Floor Mat', '2D Shape Match', 'cut shoebox with 4 shape slots, thick painted carton blocks'],
  ['ECD Egg-Tray 1–6 Counting & Maize Seed Scoop Game', 'ECD Play Table', 'Quantity Sense', '6-cup egg tray, dry clean maize seeds, wooden spoon'],
  ['ECD Bead-Pattern Caterpillar Pipe-Cleaner / Wire Threader', 'ECD Fine Motor Desk', 'AB Patterning', 'smooth bent wire, dyed macaroni/clay beads'],
  ['ECD Long-vs-Short Stick Comparison Bundle Box', 'ECD Discovery Shelf', 'Length Comparison', '10 smooth graded guava/reed sticks, tin storage'],
  ['ECD Heavy-vs-Light Seesaw Ruler Balance Toy', 'ECD Table', 'Early Mass', 'wooden ruler balanced over clay-fixed bottle, cotton vs pebble'],
  ['ECD 1–10 Hungry Caterpillar Cup Stacker', 'ECD Carpet', 'Number Order', '10 numbered yoghurt/paper cups, marker ink'],
  ['ECD Full-Empty-Half Sand & Water Bottle Trio', 'ECD Sand Pit', 'Early Capacity', '3 clear 500ml PET bottles marked Full, Half, Empty'],
  ['ECD Colour-Matching Clothespin Counting Wheel', 'ECD Desk', 'Colour & Number', 'cardboard pie wheel, 10 coloured wooden pegs'],
  ['ECD Up-Down-In-Out Toy Box Position Cards', 'ECD Play Rug', 'Spatial Words', 'decorated small carton box, carved block, 6 picture cards'],
  ['ECD Footstep Counting Mat (1 to 10) for Morning Jumps', 'ECD Verandah', 'Gross-Motor Counting', 'painted sackcloth runner with 10 numbered footprints'],
  ['ECD Seed-Pod Matching Dominoes (Dots 1–6)', 'ECD Table', 'Subitizing Dots', '21 thick carton domino tiles with bottle-dot prints'],
  ['ECD Tall-vs-Short Paper Cup Tower Challenge Set', 'ECD Block Area', 'Height Measurement', '12 recycled paper cups, height strip chart'],
  ['ECD Morning-Afternoon-Night Sun & Moon Dial', 'ECD Circle Wall', 'Time Awareness', 'rotating carton sky disc showing sunrise, lunch, bedtime']
];

const ECD_INDIGENOUS: readonly InfantTopicRow[] = [
  ['ECD Mangwanani / Livuka Kanjani Greeting Picture Book', 'ECD Entrance', 'Unhu Greetings', '8-page sewn card booklet showing child-to-elder greeting'],
  ['ECD Ngano dzaTsuro Cardboard Stick-Puppet Box', 'ECD Story Rug', 'Oral Folktales', 'cardboard box stage, cut-out Hare & Tortoise stick puppets'],
  ['ECD Nhengo dzeMuviri (My Body Parts) Singing Doll', 'ECD Corner', 'Body Vocabulary', 'large jointed cardboard doll naming *musoro, ruoko, gumbo*'],
  ['ECD Mazita eMhuri (Family Members) Finger Puppet Gloves', 'ECD Home Corner', 'Kinship Pride', 'old woollen/cotton glove fingers dressed as *Amai, Baba, Gogo, Sekuru*'],
  ['ECD Mhuka dzemumusha (Goats, Hens, Cows) Sound Flashcards', 'ECD Table', 'Animal Sounds', '12 bold animal picture cards with local sound words'],
  ['ECD Mavara (Colours) Woven Ribbon & Bead Wheel', 'ECD Shelf', 'Colour Words', 'cardboard disc wrapped in bright wool/chitenge strips'],
  ['ECD Nziyo dzeVana Action-Clap Picture Board', 'ECD Circle', 'Rhythmic Songs', 'illustrated song chart for *Chibata mabvi / Nyama yekugocha*'],
  ['ECD Zvokudya zvedu (Sadza, Mukaka, Michero) Felt Plates', 'ECD Play Kitchen', 'Healthy Foods', 'paper plates glued with drawings of maize, milk, mango, pumpkin'],
  ['ECD Miti neMaruva (Trees & Flowers) Pressed Leaf Album', 'ECD Nature Table', 'Nature Words', '4 pressed leaves taped inside scrap booklet with Shona/Ndebele names'],
  ['ECD Kuverenga 1–5 (Poshi, Piri, Tatu) Clay Counting Balls', 'ECD Carpet', 'Mother-Tongue Count', '5 baked river-clay balls in a painted egg cup strip'],
  ['ECD Tsika dzekutenda ("Ndinotenda / Ngiyabonga") Praise Chart', 'ECD Wall', 'Gratitude Unhu', 'star-chart celebrating polite thank-yous during snack sharing'],
  ['ECD Mvura neZuva (Weather Song) Moving Window Strip', 'ECD Window', 'Weather Words', 'cardboard cloud/sun slider naming *zuva, mvura, mhepo*'],
  ['ECD Nzvimbo dzemumusha (Hut, Tap, Garden) Diorama Box', 'ECD Shelf', 'Home Community', 'shoebox homestead model teaching village place nouns'],
  ['ECD Zvipfeko zvevana (Hat, Shirt, Shoes) Peg Sorting Line', 'ECD Line', 'Clothing Words', 'stretched string with cut cardboard garment silhouettes'],
  ['ECD Kuimba neHosho Mini Baby-Rattle Rhymes Kit', 'ECD Music Box', 'Sound & Rhythm', 'two safe sealed plastic-bottle seed shakers + song card']
];

const ECD_SCITECH: readonly InfantTopicRow[] = [
  ['ECD Safe Five-Senses Discovery Mystery Touch Bag', 'ECD Science Table', 'Five Senses', 'cloth drawstring bag holding smooth stone, feather, sponge, pine cone'],
  ['ECD Sink-or-Float Leaf, Twig & Pebble Water Basin Kit', 'ECD Outdoor Verandah', 'Early Properties', 'plastic wash bowl, 8 safe sorted yard objects, picture tally chart'],
  ['ECD Clear-Cup Bean Seed Germination Window Watch', 'ECD Sunny Sill', 'Living Plants', 'clear plastic yoghurt cup, wet cotton/tissue, 3 dry sugar beans'],
  ['ECD Clean-Water vs Muddy-Water Sieve Funnel Play Lab', 'ECD Water Bench', 'Water Cleanliness', 'cut 2L PET bottle neck, clean cloth filter, river sand + water'],
  ['ECD Giant Cardboard Magnifying Frame for Garden Bugs', 'ECD Lawn', 'Nature Observation', 'cardboard handheld ring with clear tightly stretched wrapper'],
  ['ECD Safe Magnet Fishing Pond (Paperclip Fish Sorting)', 'ECD Desk', 'Magnet Attraction', 'wooden stick, tied small speaker magnet, cardboard paperclip fish'],
  ['ECD Day-vs-Night Light & Shadow Torch Puppet Screen', 'ECD Corner', 'Light & Shadow', 'tissue-paper window box, cardboard hand shapes, small torch'],
  ['ECD Clean Hands Glitter/Ash Germ-Wash Demonstration', 'ECD Tap Station', 'Personal Hygiene', 'cooking oil + maize-meal pinch test showing why soap works'],
  ['ECD Safe Fruit & Leaf Smell Sniffing Jars (Lemon, Zumbani)', 'ECD Nature Shelf', 'Sense of Smell', '4 punctured yoghurt cups holding mint, lemon peel, guava leaf'],
  ['ECD Plastic-Bottle Wind-Streamer Flag for Breeze Direction', 'ECD Play Yard', 'Air & Wind', 'lightweight carrier-bag ribbons tied to smooth stick'],
  ['ECD Sun-Warmth vs Shade Ice/Butter Melt Watch Tray', 'ECD Courtyard', 'Sun Heat', 'two jar lids placing wet cloth/margarine in sun vs shade'],
  ['ECD Cardboard Sorting Bins for Paper vs Leaf Litter', 'ECD Classroom', 'Care for Campus', '2 smiling decorated shoeboxes separating leaves from paper scraps'],
  ['ECD Sound-Shaker Noise-Matching Sealed Bottle Pairs', 'ECD Table', 'Sense of Hearing', '6 opaque sealed yoghurt bottles paired by sand, pebbles, beans'],
  ['ECD Safe Smooth vs Rough Texture Collage Book', 'ECD Touch Shelf', 'Material Textures', 'cardboard pages glued with bark, foil, cotton wool, sackcloth'],
  ['ECD Toy Wheelbarrow Rolling Ramp (Push & Pull Play)', 'ECD Block Area', 'Forces & Motion', 'sloped plank, plastic bottle-cap toy truck, soft push-pull cards']
];

const ECD_SOCIAL: readonly InfantTopicRow[] = [
  ['ECD Safe Helping Hands Classroom Duty Wheel', 'ECD Wall', 'Shared Responsibility', 'rotating paper wheel showing watering plants, tidying blocks, wiping'],
  ['ECD Zimbabwe National Flag Tissue-Paper & Carton Banner', 'ECD Entrance', 'National Identity', 'large carton flag crafted from torn green/yellow/red/black paper'],
  ['ECD Road-Safety Red-Stop Green-Go Walk Game Signs', 'ECD Yard', 'Safe Crossing', 'two wooden-stick paddles painted bold red STOP and green WALK'],
  ['ECD Happy-Sad-Calm Feeling Faces Mirror Card Set', 'ECD Calm Mat', 'Emotional Skills', '4 cardboard face cards helping toddlers name emotions kindly'],
  ['ECD Sharing-is-Caring Two-Seat Snack Mat Cloth', 'ECD Eating Shade', 'Ubuntu Sharing', 'stitched clean sack/cloth placemat decorated with two handprints'],
  ['ECD My Family Helpers Illustrated Accordion Album', 'ECD Book Basket', 'Family Love', 'folded 6-panel card book drawn by child showing caregivers'],
  ['ECD Safe Fire & Hot-Pot Keep-Back Warning Cards', 'ECD Kitchen Corner', 'Home Safety', 'bold red picture cards teaching safe distance from stoves/fires'],
  ['ECD Clean Teeth Giant Cardboard Smile & Brush Toy', 'ECD Health Corner', 'Dental Habits', 'painted smiling carton mouth + oversized cardboard toothbrush'],
  ['ECD Stranger-Safety "Stay With Teacher/Mom" Badge Set', 'ECD Gate', 'Child Safety', 'cardboard star badges reinforcing trusted-adult pickup rules'],
  ['ECD Polite Waiting-Turn Queue Footprints Floor Strip', 'ECD Tap Line', 'Patience & Order', '5 cut footprints placed at 40cm spacing near handwash tap'],
  ['ECD Our Community Heroes Toy Helmet & Nurse Cap Box', 'ECD Roleplay', 'Community Roles', 'paper nurse cap, cardboard traffic baton, farmer straw hat'],
  ['ECD Kind Words Flower Garden Wall Chart', 'ECD Classroom', 'Gentle Speech', 'paper petals added daily when pupils say *Please / Thank you / Sorry*'],
  ['ECD Clean Bedroom / Tidy Toy-Box Picture Checklist', 'ECD Shelf', 'Orderliness', '3-step illustrated tidy-up strip (Blocks -> Books -> Crayons)'],
  ['ECD Safe Playground Slide & Swing Turn-Taking Poster', 'ECD Swings', 'Play Safety', 'simple two-picture Do/Don’t board preventing pushing'],
  ['ECD Traditional Hut & School Model From Clay & Thatch', 'ECD Heritage Table', 'Local Homes', 'cardboard base, small coiled clay rondavel with grass roof']
];

const ECD_PEA: readonly InfantTopicRow[] = [
  ['ECD Soft Rag-Ball Roll & Catch Target Tunnel', 'ECD Lawn', 'Gross Motor Roll', 'rolled clean sock ball, large cut archways in carton box'],
  ['ECD Bean-Filled Soft Hand-Eye Catch Pillows (6-Pack)', 'ECD Play Area', 'Catching Skills', 'sewn scrap cotton squares stuffed safely with dry maize/rice'],
  ['ECD Low Cardboard-Brick Zig-Zag Stepping Path', 'ECD Verandah', 'Balance Walk', '6 taped milk cartons stuffed with newspaper for steady stepping'],
  ['ECD Safe Seed-Shaker Bottle Maracas for Rhyme Beats', 'ECD Music Basket', 'Steady Beat', 'sealed clear 300ml water bottles holding 20 colourful seeds'],
  ['ECD Mealie-Flour & Beetroot Safe Finger-Paint Tubs', 'ECD Art Lawn', 'Sensory Art', 'cooked thick cornflour paste tinted with beetroot & spinach juice'],
  ['ECD Cardboard Animal Headband Dance Parade Kit', 'ECD Circle Yard', 'Creative Movement', 'paper strip headbands with bunny, elephant & lion ears'],
  ['ECD Colourful Ribbon-Wind Dancing Sticks (Set of 8)', 'ECD Open Grass', 'Arm Coordination', 'smooth 30cm sticks tied with recycled plastic bag streamers'],
  ['ECD Giant Potato-Stamp Pattern Printing Mat', 'ECD Art Table', 'Stamp Art', 'teacher-cut potato circles/stars dipped in mud/poster paint'],
  ['ECD Egg-Box Painted Caterpillar Craft & Play Kit', 'ECD Shelf', '3D Assembly', '6-cup carton strip, painted green/yellow, twig antennae'],
  ['ECD Giant Twine & Newspaper Ring-Toss Peg Game', 'ECD Courtyard', 'Aim & Toss', '3 taped newspaper rings tossed onto sand-filled bottle peg'],
  ['ECD Rainy-Day Animal Walk Movement Picture Dice', 'ECD Carpet', 'Locomotor Play', 'large carton cube showing Hop like Frog, Fly like Bird, March'],
  ['ECD Natural Sand-Tray Swirl & Pattern Drawing Frame', 'ECD Desk', 'Pre-Writing Strokes', 'shallow cardboard lid filled with fine clean river sand'],
  ['ECD Hardwood-Spoon & Plastic-Bowl Marching Rhythm Kit', 'ECD Music Corner', 'Rhythm Play', '2 upturned clean yoghurt tubs, smooth wooden stirring spoons'],
  ['ECD Torn-Paper Rainbow Collage Sun Artwork Pack', 'ECD Wall', 'Tearing & Pasting', 'scrap magazine colour bits pasted neatly onto sun disc'],
  ['ECD Safe Soft-Rope Jump & Snake-Wiggle Ribbon Line', 'ECD Grass', 'Jumping Balance', '2m braided soft cloth/plastic strip moved gently along grass']
];

// ============================================================================
// GRADE 1 — 6 SUBJECTS × 15 PROJECTS = 90 PROJECTS
// ============================================================================
const G1_ENGLISH: readonly InfantTopicRow[] = [
  ['Grade 1 CVC Three-Letter Word Slider Strips', 'Grade 1 Desk', 'Word Blending', 'slotted carton sleeve, sliding vowel/consonant strips'],
  ['Grade 1 Dolch First-50 Sight Word Fishing Pond', 'Grade 1 Carpet', 'Word Fluency', 'paperclip word fish, bamboo twig rod, salvaged magnet'],
  ['Grade 1 Capital-to-Small Letter Matching Snap Deck', 'Grade 1 Table', 'Letter Cases', '52 cut cereal-box cards pairing A–a through Z–z'],
  ['Grade 1 Illustrated Phonics Initial-Sound Alphabet Box', 'Grade 1 Shelf', 'Beginning Sounds', 'divided carton tray with 26 bottle-top letter pockets'],
  ['Grade 1 My First 3-Word Sentence Pocket Holder', 'Grade 1 Desk', 'Sentence Order', 'folded paper strip pocket holding I / see / a / dog cards'],
  ['Grade 1 Days-of-the-Week Train Wall Display', 'Grade 1 Wall', 'Calendar Literacy', '7 colourful paper train carriages linked along string'],
  ['Grade 1 Consonant Digraph (sh, ch, th) Flip Flap Book', 'Grade 1 Reading Group', 'Phonics Blends', 'stapled mini flap booklet with picture clues'],
  ['Grade 1 Classroom Action Verb Charades Card Tin', 'Grade 1 Friday Club', 'Action Words', 'washed coffee tin holding 24 illustrated verb cards'],
  ['Grade 1 Vowel-House Short Sound Sorting Mats', 'Grade 1 Table', 'Short Vowels', '5 paper house cutouts (a, e, i, o, u) with picture tiles'],
  ['Grade 1 Polite Classroom Request Speech-Bubble Board', 'Grade 1 Front', 'Spoken Courtesy', 'bold "May I borrow...", "Excuse me..." wall strips'],
  ['Grade 1 Rhyming Pair Word-Family Egg-Carton Match', 'Grade 1 Corner', 'Rhyming Patterns', '12-cup egg tray pairing *cat-hat, pen-hen, dog-log*'],
  ['Grade 1 Colour & Number Caption Mini-Reader Book', 'Grade 1 Book Box', 'Early Reading', 'hand-sewn 8-page picture reader ("Two red mangoes")'],
  ['Grade 1 Punctuation Full-Stop & Question Mark Paddles', 'Grade 1 Class', 'Sentence Ending', 'two handheld cardboard paddles raised during read-aloud'],
  ['Grade 1 Animal Home & Food Caption Match Cards', 'Grade 1 Table', 'Comprehension Match', '16 matched picture-caption carton rectangles'],
  ['Grade 1 Alphabetical Order Washing-Line Peg Game', 'Grade 1 Courtyard', 'Letter Sequence', '2m twine washing line + 26 pegged A–Z bottle caps']
];

const G1_MATHS: readonly InfantTopicRow[] = [
  ['Grade 1 0–50 Bottle-Top Counting & Skip-by-2s Strip', 'Grade 1 Desk', 'Number Sequence', '50 numbered bottle tops arranged on folded carton board'],
  ['Grade 1 Two-Colour Ten-Frame Pebble Addition Tray', 'Grade 1 Bench', 'Addition to 20', 'cardboard 10-grid, 10 white + 10 dark painted river beans'],
  ['Grade 1 Coat-Hanger Addition Number-Bond Clothespin Bar', 'Grade 1 Wall', 'Fact Families', 'wire coat-hanger holding 10 sliding wooden clothes-pegs'],
  ['Grade 1 Giant 2D Shape Corner & Side Counting Book', 'Grade 1 Math Shelf', '2D Properties', 'sewn card book gluing matchstick-edged triangle/square'],
  ['Grade 1 Left-and-Right Painted Handprint Direction Mat', 'Grade 1 Floor', 'Spatial Orientation', 'cardboard mat with bold Left/Right hand & arrow traces'],
  ['Grade 1 Half-and-Whole Paper Fruit Sharing Kit', 'Grade 1 Table', 'Equal Halves', 'cut circle apples/oranges sliced cleanly down centre'],
  ['Grade 1 O’Clock Cardboard Teaching Clock With Big Hands', 'Grade 1 Front', 'Telling Hour Time', 'cereal carton clock dial, split-pin red/blue hands'],
  ['Grade 1 Play Tuckshop Coin Match (1c–50c ZiG/USD Coins)', 'Grade 1 Shop Corner', 'Money Recognition', 'crayon coin rubbings glued on thick carton tokens'],
  ['Grade 1 Subtraction Take-Away Cup Knock-Down Board', 'Grade 1 Verandah', 'Take-Away Meaning', '10 light paper cups, soft rag ball, dry-erase tally card'],
  ['Grade 1 Missing-Number Caterpillar Puzzle Tiles (1–30)', 'Grade 1 Desk', 'Number Gaps', 'interlocking circular card pieces with blank mystery spots'],
  ['Grade 1 Non-Standard Paperclip Classroom Object Ruler', 'Grade 1 Room', 'Measuring Length', 'linked paperclip measuring chain + pencil recording sheet'],
  ['Grade 1 Pictograph Favourite School Fruit Voting Chart', 'Grade 1 Wall', 'First Data Graph', 'cardboard column grid with apple/mango/orange tokens'],
  ['Grade 1 Greater-More vs Fewer Seed Jar Comparison Kit', 'Grade 1 Table', 'Comparing Quantities', '2 clear spice jars with labelled More / Less tags'],
  ['Grade 1 Repeating 3-Element Bead & Bottle-Top Pattern Track', 'Grade 1 Desk', 'Pattern Extension', 'grooved cardboard ruler track + 24 red/blue/yellow lids'],
  ['Grade 1 Doubles-Addition Ladybird Spot Match Cards', 'Grade 1 Shelf', 'Double Facts', '10 folding wing cards showing 2+2=4 through 10+10=20']
];

const G1_INDIGENOUS: readonly InfantTopicRow[] = [
  ['Grade 1 Vowels & Syllable Matrix Board (Ba-Be-Bi-Bo-Bu)', 'Grade 1 Wall', 'Syllabic Reading', '6x5 cardboard grid of consonant-vowel syllables'],
  ['Grade 1 Kukwazisa Vakuru (Morning-Afternoon-Evening) Wheel', 'Grade 1 Desk', 'Polite Greetings', 'three-sector rotating sun wheel pairing time with greeting'],
  ['Grade 1 Mazita eMhuka neVana Vadzo Picture Dominoes', 'Grade 1 Table', 'Animals & Young', '24 card dominoes linking *mombe–mhuru, mbudzi–mbudzana*'],
  ['Grade 1 Ngano dzeMusha Mini Story-Cube Dice', 'Grade 1 Story Ring', 'Oral Storytelling', '2 rolled carton cubes showing characters & village settings'],
  ['Grade 1 Chishona/IsiNdebele 1–20 Finger & Seed Counting Pad', 'Grade 1 Bench', 'Number Names', 'stapled card chart pairing *motsi, piri / kunye, kubili* with seeds'],
  ['Grade 1 Zvinhu zvemuKirasi (Classroom Object Labels Kit)', 'Grade 1 Room', 'Reading Environment', 'taped labels naming *tafura, chigaro, bhodhi, bhuku*'],
  ['Grade 1 Mwedzi yeVhiki (Days of the Week) Song Chart', 'Grade 1 Wall', 'Calendar Words', '7 colourful card strips from *Muvhuro* / *UMvulo* onward'],
  ['Grade 1 Zvikafu zvakanaka (Healthy Local Foods) Book', 'Grade 1 Book Box', 'Food Vocabulary', 'hand-drawn booklet featuring *bota, nyemba, manhanga*'],
  ['Grade 1 Kuita Basa Pamba (Home Chores) Matching Cards', 'Grade 1 Table', 'Helping Family', '12 action cards showing sweeping, fetching water, feeding hens'],
  ['Grade 1 Tsumo Pfupi dzeVana (5 Simple Child Proverbs) Poster', 'Grade 1 Front', 'Early Wisdom', '5 illustrated proverbs simplified cleanly for Grade 1'],
  ['Grade 1 Mavara eMuzimbabwe Flag & Nature Word Wheel', 'Grade 1 Shelf', 'Descriptive Colours', 'card wheel matching *shava, tema, chena, girinhi*'],
  ['Grade 1 Zviito Zvichaitwa (Simple Verbs) Jump-and-Read Mats', 'Grade 1 Verandah', 'Active Verbs', '6 floor cards (*mhanya, svetuka, gara, nyora*)'],
  ['Grade 1 Kudzidzisa Kunyora Mavara (Sand-Box Tracing Slate)', 'Grade 1 Table', 'Letter Formation', 'painted wooden lid tray with bamboo stylus & sample strip'],
  ['Grade 1 Mhuri Yangu (My Home Family Tree) Collage', 'Grade 1 Wall', 'Kinship Pride', 'cardboard tree cutout glued with family role drawings'],
  ['Grade 1 Mitemo yeKushandisa Mabhuku (Book Care Rules) Strip', 'Grade 1 Shelf', 'Book Stewardship', '4 simple bilingual comic panels protecting readers']
];

const G1_SCITECH: readonly InfantTopicRow[] = [
  ['Grade 1 Living vs Non-Living Yard Specimen Tray', 'Grade 1 Science Desk', 'Living Things', 'shoebox divider tray holding leaf, pebble, plastic spoon, insect jar'],
  ['Grade 1 Five-Step Handwashing Soap-Tippy Song Station', 'Grade 1 Tap', 'Hygiene Action', 'hanging 2L bottle dripper + laminated 5-step picture board'],
  ['Grade 1 Plant Parts Labelled Plastic-Cup Flower Demo', 'Grade 1 Window', 'Plant Structure', 'uprooted common garden weed pressed between clear tape sleeves'],
  ['Grade 1 Healthy vs Junk Snack Tooth-Care Sorting Board', 'Grade 1 Health Corner', 'Nutrition Science', 'two smiling/frowning carton teeth glued with clean food wrappers'],
  ['Grade 1 Weather Watch Dial (Sunny, Cloudy, Rainy, Windy)', 'Grade 1 Window Wall', 'Daily Weather', 'cardboard circle with clothespin arrow updated each morning'],
  ['Grade 1 Safe & Unsafe Sharp-Object Classroom Picture Kit', 'Grade 1 Desk', 'Safety Science', 'green/red border cards sorting scissors, thorns, balls, crayons'],
  ['Grade 1 Domestic vs Wild Animals Habitat Sorting Mat', 'Grade 1 Shelf', 'Animal Habitats', 'two-zone painted mat (Homestead vs Bush) + animal cutouts'],
  ['Grade 1 Paper Pinwheel Wind-Catcher on Pencils', 'Grade 1 Courtyard', 'Moving Air', 'square scrap paper, straight pin into pencil eraser'],
  ['Grade 1 Clear-Bottle Dirty-to-Clean Cloth Water Strainer', 'Grade 1 Verandah', 'Clean Water', 'halved 2L bottle, clean cotton cloth, sand sediment water'],
  ['Grade 1 Soil-vs-Sand Touch & Water Hold Comparison Cups', 'Grade 1 Garden Shelf', 'Local Soils', '2 clear punctured cups measuring how fast water drains through sand vs loam'],
  ['Grade 1 Simple Ramp Toy-Car Speed Tester (High vs Low)', 'Grade 1 Floor', 'Slope & Motion', '2 wooden planks propped on 1 vs 3 bricks, bottle-top cars'],
  ['Grade 1 Day-Sky vs Night-Sky Sun, Moon & Stars Spinner', 'Grade 1 Front Wall', 'Sky Patterns', 'two-sided painted sky disc rotating in cardboard pocket'],
  ['Grade 1 Natural vs Man-Made Materials Touch Book', 'Grade 1 Table', 'Material Origins', 'bound card book pairing wood/stone/wool vs plastic/tin/glass'],
  ['Grade 1 Fruit Seed Collection Display Box (Maize, Bean, Pumpkin)', 'Grade 1 Nature Corner', 'Seed Variety', 'matchbox/egg-tray grid preserving dried local crop seeds'],
  ['Grade 1 Clean Toilet Fly-Trap & Lid-Cover Awareness Model', 'Grade 1 Health Club', 'Sanitation Tech', 'demonstration hinged cardboard toilet-seat cover model']
];

const G1_SOCIAL: readonly InfantTopicRow[] = [
  ['Grade 1 My School Helpers Thank-You Booklet', 'Grade 1 Classroom', 'Civic Gratitude', 'cards thanking headteacher, caretaker, cleaner, cook'],
  ['Grade 1 Safe Road Crossing Zebra-Stripe Floor Mat', 'Grade 1 Courtyard', 'Traffic Safety', 'painted white-stripe black sackcloth mat + Look-Left-Right card'],
  ['Grade 1 Zimbabwe Flag Colours & Bird Meaning Puzzle', 'Grade 1 Front Wall', 'Patriotic Heritage', '5 interlocking painted cardboard strips building the flag'],
  ['Grade 1 My Family Chores & Kindness Chore Chart', 'Grade 1 Home Link', 'Family Duty', 'weekly grid tracking bed-making, plate washing, sweeping'],
  ['Grade 1 Classroom Sharing & Turn-Taking Token Jar', 'Grade 1 Shelf', 'Unhu Friendship', 'clear plastic jar collecting bean tokens for kind teamwork'],
  ['Grade 1 Safe Water Sources (Borehole vs Pond) Poster', 'Grade 1 Health Corner', 'Clean Water Care', 'two-panel drawing showing covered borehole vs unsafe pond'],
  ['Grade 1 Traditional vs Modern Homes Comparison Diorama', 'Grade 1 Heritage Bench', 'Shelter Heritage', 'mini clay-and-thatch hut paired with brick tin-roof house'],
  ['Grade 1 Emergency Phone & Parent Contact Card Tag', 'Grade 1 School Bag', 'Child Protection', 'laminated fold-over card clipped safely inside homework bag'],
  ['Grade 1 Good Manners Magic Words Desk Tent', 'Grade 1 Desks', 'Polite Conduct', 'folded card pyramid showing *Please, Thank You, Excuse Me, Sorry*'],
  ['Grade 1 Our National Foods Plate Collage', 'Grade 1 Nutrition Wall', 'Food Culture', 'illustrated paper plate showcasing sadza, greens, groundnuts'],
  ['Grade 1 Left-Right-Front-Back School Map Walk Trail', 'Grade 1 Campus', 'Local Geography', '4 arrow cards guiding new pupils to office, tap, gate, hall'],
  ['Grade 1 Keeping School Uniforms & Shoes Neat Checklist', 'Grade 1 Mirror Corner', 'Self-Care', 'morning 4-item mirror checklist (buttons, socks, nails, hair)'],
  ['Grade 1 Respecting Elderly Grandparents Story Cards', 'Grade 1 Reading Mat', 'Intergenerational Care', '6 drawn scenes showing carrying parcels and polite greetings'],
  ['Grade 1 Anti-Littering Green Team Wristbands', 'Grade 1 Playground', 'Clean Environment', 'braided green plastic/fabric bands worn by daily yard monitors'],
  ['Grade 1 Healthy vs Unsafe Electrical Socket Picture Guide', 'Grade 1 Classroom Wall', 'Home Safety', '4 clear Do/Don’t cards warning against wet hands near plugs']
];

const G1_PEA: readonly InfantTopicRow[] = [
  ['Grade 1 Rolled Sock-and-Sisal Mini Target Balls (Set of 8)', 'Grade 1 Field', 'Throwing & Catching', 'paired worn socks stuffed with cloth scraps & twine stitched'],
  ['Grade 1 Seed-Filled Bottle Hosho Pair With Painted Handles', 'Grade 1 Music Corner', 'Percussion Craft', '2 small clear bottles, dry canna seeds, wooden handle dowels'],
  ['Grade 1 Traditional *Pada* Portable Chalk Grid Stencil', 'Grade 1 Verandah', 'Hopping Balance', 'cut cardboard stencil drawing neat 1–8 hopscotch squares'],
  ['Grade 1 River-Clay Pinched Animals & Fruit Display', 'Grade 1 Art Table', '3D Clay Modelling', 'kneaded river clay figurines painted with earth ochre'],
  ['Grade 1 Primary Colour (Red-Blue-Yellow) Mixing Window Spinner', 'Grade 1 Art Wall', 'Colour Mixing', 'cellophane/tissue colour wheels held to sunlight to show green/orange'],
  ['Grade 1 Paper-Plate Animal Masks for School Choir Plays', 'Grade 1 Drama Desk', 'Dramatic Arts', 'paper-plate cutouts, string ties, zebra/giraffe/bird patterns'],
  ['Grade 1 Smooth Hardwood Clapper Rhythm Pairs (Makwa)', 'Grade 1 Music Tray', 'Tempo Literacy', '2 sanded flat timber sticks producing crisp rhythmic claps'],
  ['Grade 1 Leaf-Print & Wax-Crayon Rubbing Nature Folio', 'Grade 1 Orchard', 'Visual Pattern', '8 recycled paper pages capturing textures of school tree leaves'],
  ['Grade 1 Soft Twine-Loop Skipping Ropes for Early Jumpers', 'Grade 1 Assembly Yard', 'Jump Coordination', '2m braided carrier-bag ropes with knotted easy-grip ends'],
  ['Grade 1 Tissue & Magazine Torn-Paper Mosaic Flag', 'Grade 1 Art Wall', 'Mosaic Craft', 'cardboard sheet filled cleanly with sorted magazine colour squares'],
  ['Grade 1 Animal-Movement Fitness Warm-Up Cards (Frog, Crane)', 'Grade 1 Grass Pitch', 'Movement Creativity', '10 large card drawings modelling stretches and balanced hops'],
  ['Grade 1 Tin-Lid & String Mini Shaker Tambourine', 'Grade 1 Music Shelf', 'Musical Beat', 'flattened metal bottle tops wired along cardboard ring'],
  ['Grade 1 Rolled-Newspaper Safety Relay Sticks (Set of 4)', 'Grade 1 Athletics Lawn', 'Relay Handoff', 'tightly rolled tape-wrapped batons in 4 house colours'],
  ['Grade 1 Play-Dough Homemade Flour & Salt Modelling Set', 'Grade 1 Craft Bench', 'Fine Motor Grip', 'flour, salt, water, drops of natural turmeric/beetroot tint'],
  ['Grade 1 Cardboard Tube Binoculars for Nature Walk Dance', 'Grade 1 Verandah', 'Props & Drama', '2 toilet-paper tubes taped together with shoulder string']
];

// ============================================================================
// GRADE 2 — 6 SUBJECTS × 15 PROJECTS = 90 PROJECTS
// ============================================================================
const G2_ENGLISH: readonly InfantTopicRow[] = [
  ['Grade 2 Long-Vowel Team (ai, oa, ee, oo) Flip Strip', 'Grade 2 Reading Group', 'Phonics Fluency', 'slotted card base with interchangeable vowel-team cards'],
  ['Grade 2 Noun-Verb-Adjective Colour-Coded Word Jar', 'Grade 2 Study Bench', 'Sentence Building', '3 tin jars sorting naming, action, and describing cards'],
  ['Grade 2 Illustrated Picture-Story Sequencing Comic (6 Panels)', 'Grade 2 Class', 'Narrative Flow', 'folded A4 comic book drawn & captioned by learner'],
  ['Grade 2 Contraction Matching Rocket Cards (do not -> don’t)', 'Grade 2 Desk', 'Word Shortening', '20 split cardboard rockets matching full form to contraction'],
  ['Grade 2 Opposites Window-Flap Pocket Flashbook', 'Grade 2 Table', 'Vocabulary Contrast', '8 folded paper flaps revealing *tall/short, wet/dry, clean/dirty*'],
  ['Grade 2 Singular & Plural (-s / -es) Egg-Tray Sort', 'Grade 2 Shelf', 'Grammar Plurals', 'divided egg tray sorting *box-boxes, cat-cats, dish-dishes*'],
  ['Grade 2 Simple Question-Answer Buddy Conversation Strip', 'Grade 2 Pairs', 'Oral Comprehension', 'two-column prompt cards ("Where do you live? / What do you like?")'],
  ['Grade 2 Compound-Word Match Puzzle (sun + flower)', 'Grade 2 Corner', 'Word Formation', '24 interlocking jigsaw-cut carton pairs'],
  ['Grade 2 My Weekend Mini-Diary Folded Zine Booklet', 'Grade 2 Writing Desk', 'Early Recount', 'single A4 sheet cut & folded into 8-page personal diary'],
  ['Grade 2 Consonant-Blend (bl, tr, st, cr) Spinner Wheel', 'Grade 2 Desk', 'Cluster Blending', 'two rotating cardboard wheels pairing blends with endings'],
  ['Grade 2 Classroom Weather & Calendar Reporter Clipboard', 'Grade 2 Morning Spot', 'Functional Writing', 'cardboard clipboard + erasable plastic sleeve daily script'],
  ['Grade 2 Animal Riddle Guess-Who Envelope Book', 'Grade 2 Reading Tree', 'Inference Reading', '8 stitched envelopes hiding riddle clues & animal picture'],
  ['Grade 2 Alphabetical-Order 2nd-Letter Pocket Organizer', 'Grade 2 Shelf', 'Dictionary Prep', 'slotted paper chart teaching sorting *ant, axe* & *bat, boy*'],
  ['Grade 2 Polite Invitation Card Kit for School Open Day', 'Grade 2 Art/Eng Desk', 'Functional Texts', 'folded carton invites teaching When, Where, Who, RSVP'],
  ['Grade 2 Bossy-Verb (Imperative) Clean-Desk Instruction Strip', 'Grade 2 Room', 'Instructional Prose', '4 step-by-step commands ("Wash, Wipe, Stack, Check")']
];

const G2_MATHS: readonly InfantTopicRow[] = [
  ['Grade 2 Tens-and-Ones Straw-Bundle Place Value Pockets', 'Grade 2 Desk', 'Place Value (0–99)', '3 labelled paper pockets, rubber-banded bundles of 10 straws'],
  ['Grade 2 1–100 Interactive Bottle-Cap Number Grid Board', 'Grade 2 Wall', '100-Square Patterns', '10x10 cardboard grid + movable colour-coded ring markers'],
  ['Grade 2 Half-Past & O’Clock Dual-Dial Cardboard Clock', 'Grade 2 Front', 'Time Telling', 'layered carton clock showing hour & 30-minute sectors'],
  ['Grade 2 2s, 5s & 10s Bead-String Counting Bracelet Kit', 'Grade 2 Bench', 'Skip Counting', 'knotted twine string holding groups of 5 painted clay beads'],
  ['Grade 2 Quarter-and-Half Folding Fraction Shapes Kit', 'Grade 2 Table', 'Unit Fractions', 'cut squares, circles & rectangles creased in halves & quarters'],
  ['Grade 2 Metre-Stick vs 30cm Ruler Classroom Comparison Board', 'Grade 2 Room', 'Metric Length', '1-metre cardboard strip divided into 10 ten-cm colour bands'],
  ['Grade 2 Two-Digit Addition Carrying Sliding Abacus', 'Grade 2 Remedial Desk', 'Regrouping Tens', 'two-rod coat-hanger wire abacus with 10 beads per column'],
  ['Grade 2 Play Tuckshop Change-From-$1 / ZiG-20 Coin Mat', 'Grade 2 Shop Corner', 'Making Change', 'cardboard price tags, play coin tokens, subtraction checklist'],
  ['Grade 2 3D Everyday Packaging Shape Museum (Cube–Cylinder)', 'Grade 2 Shelf', '3D Solids', 'clean matchbox, tin can, party cone & tennis ball sorted with labels'],
  ['Grade 2 Equal-Sharing Seed & Bowl Division Mat (÷2, ÷5)', 'Grade 2 Table', 'Early Division', '5 yoghurt cups, 30 dry beans, shared-equally recording card'],
  ['Grade 2 Days-in-Months Knuckle & Paper Calendar Wheel', 'Grade 2 Morning Spot', 'Calendar Units', '12-month rotating cardboard dial noting 28/30/31 days'],
  ['Grade 2 Bar-Block Shoebox Class Birthday Graph', 'Grade 2 Wall', 'Block Graphs', '12 month strips stacked neatly with learner cutout blocks'],
  ['Grade 2 Balanced-Scale Equalities ("6+4 = 5+5") Tin Kit', 'Grade 2 Bench', 'Number Equivalence', 'simple coat-hanger seesaw hanging bottle-cap counters'],
  ['Grade 2 Even & Odd Two-by-Two Egg-Carton Checker', 'Grade 2 Desk', 'Number Pairs', 'cut carton strips pairing seeds cleanly to spot odd remainders'],
  ['Grade 2 Simple Compass 4-Point Courtyard Treasure Walk', 'Grade 2 Lawn', 'Turns & Quarters', '4 cardinal paper markers (N E S W) + quarter-turn walk cards']
];

const G2_INDIGENOUS: readonly InfantTopicRow[] = [
  ['Grade 2 Kuverenga Mazita Nemifananidzo (3-Syllable Word Flip)', 'Grade 2 Desk', 'Multisyllabic Reading', 'three-column spiralled flip cards forming words like *mu-ti-ri*'],
  ['Grade 2 Ngano Dzine Zvidzidzo (Moral Fables) Illustrated Deck', 'Grade 2 Reading Tree', 'Moral Values', '16 story cards sharing kindness morals from *ngano/inganekwane*'],
  ['Grade 2 Mazita eZvinhu Zvakawanda (Singular-Plural) Match Box', 'Grade 2 Table', 'Noun Prefixes', '24 matching pairs (*muti–miti, chigaro–zvigaro / umuthi–imithi*)'],
  ['Grade 2 Mwaka yeGore (Summer-Winter-Harvest) Picture Wheel', 'Grade 2 Wall', 'Seasons & Crops', '4-season dial naming *zhizha, chando, chirimo, matsutso*'],
  ['Grade 2 Tsika dzeKushanya (Polite Guest Welcoming Roleplay Pack)', 'Grade 2 Roleplay', 'Hospitality Unhu', 'wooden spoon mic, greeting dialogue prompts for home/school guests'],
  ['Grade 2 Zvipukanana neShiri (Insects & Birds) Flashcards', 'Grade 2 Nature Shelf', 'Environment Words', '20 cards naming *nyuchi, shaveshave, shiri, mukonikoni*'],
  ['Grade 2 Kuvaka Mitsara (Who-Doing-What) Three-Strip Builder', 'Grade 2 Bench', 'Sentence Syntax', '3 colour-coded strips sliding cleanly to form full sentences'],
  ['Grade 2 Chirahwe Chiri Mumba (Easy Home Riddles) Pocket Tin', 'Grade 2 Break Club', 'Quick Reasoning', '30 child-friendly riddles inside decorated recycled tin'],
  ['Grade 2 Zvimiso Zvokutanga (Full Stop & Question) Slips', 'Grade 2 Desk', 'Punctuation Basics', 'practice sentence strips with wipe-clean bottle-cap marks'],
  ['Grade 2 Kudada neBasa reVabereki (Parents’ Trades Album)', 'Grade 2 Culture Wall', 'Community Respect', 'sketched trades of village builders, farmers, tailors, teachers'],
  ['Grade 2 Miti yeMichero (Indigenous Wild Fruits: Mazhanje/Matamba)', 'Grade 2 Garden Link', 'Fruit Vocabulary', '12 illustrated indigenous fruit cards + nutrition notes'],
  ['Grade 2 Kuverenga 1–50 muChiShona / IsiNdebele Chart', 'Grade 2 Wall', 'Mother-Tongue Numbers', 'bold number-word anchor strip linking numerals to local words'],
  ['Grade 2 Zvokuchengeta Muviri (Body Cleanliness Checklist Card)', 'Grade 2 Health Desk', 'Health Vocabulary', 'laminated card tracking combing, teeth brushing, nail care'],
  ['Grade 2 Nziyo dzeKutamba (Traditional Clapping Rhymes Booklet)', 'Grade 2 Verandah', 'Oral Heritage', 'illustrated 6-rhyme booklet teaching rhythm and coordination'],
  ['Grade 2 Zvipfeko zveMwaka (Rainy vs Cold Season Clothes) Sort', 'Grade 2 Table', 'Seasonal Dress', 'cardboard doll cutouts matched with jersey, sunhat, raincoat']
];

const G2_SCITECH: readonly InfantTopicRow[] = [
  ['Grade 2 Five Food Groups Recycled Plate Collage', 'Grade 2 Nutrition Desk', 'Balanced Diet', 'divided cardboard plate gluing local maize, beans, greens, mango'],
  ['Grade 2 Plant Light-vs-Dark Box Growth Experiment', 'Grade 2 Sunny Sill', 'Plant Needs', '2 identical bean cups (one open sunlight, one shoebox shade)'],
  ['Grade 2 Water Evaporation Puddle & Wet-Cloth Sun Test', 'Grade 2 Verandah', 'Changes in Matter', 'two damp cloth strips (sunny breeze vs shaded cupboard) timed'],
  ['Grade 2 Safe vs Hazardous Household Liquids Picture Sort', 'Grade 2 Health Corner', 'Chemical Safety', 'green/red border cards sorting clean milk/water vs paraffin/bleach'],
  ['Grade 2 Seed Dispersal Wind vs Water Floating Test Tray', 'Grade 2 Science Bench', 'Seed Travel', 'water basin + dry dandelion/jacaranda & bean seeds compared'],
  ['Grade 2 Push-Pull-Twist Toy-Workshop Tool Board', 'Grade 2 Shelf', 'Everyday Forces', 'cardboard panel displaying door latch, spring peg, spinning lid'],
  ['Grade 2 Local Soil Layers (Topsoil, Subsoil, Gravel) Jar', 'Grade 2 Garden Table', 'Soil Profile', 'tall clear jar shaken with local soil and water showing settling layers'],
  ['Grade 2 Homemade Bubble-Wand & Soap Surface Tension Lab', 'Grade 2 Outdoor Lawn', 'Soap & Air', 'twisted smooth wire loops + soapy water cup measuring largest bubble'],
  ['Grade 2 Domestic Animal Shelter & Food Matching Board', 'Grade 2 Agric Corner', 'Animal Care', 'cardboard farmyard matching kraal, fowl run, hutch to cattle/hens'],
  ['Grade 2 Day-by-Day Bean Seedling Ruler Growth Chart', 'Grade 2 Window', 'Growth Measurement', 'cardboard strip recording Day 1–10 mm stem height of sprouted bean'],
  ['Grade 2 Plastic-Bottle Mini Birdbath & Garden Pollinator Cup', 'Grade 2 School Orchard', 'Pollinator Care', 'shallow saucer filled with clean water + landing pebbles for bees'],
  ['Grade 2 Parts of an Insect 3-Part Clay Model (Head–Thorax–Abdomen)', 'Grade 2 Desk', 'Insect Anatomy', 'dried clay body segments joined by twig legs & antennae'],
  ['Grade 2 Boiling-vs-Clean Covered Drinking Water Safety Chart', 'Grade 2 Tap Area', 'Waterborne Care', 'simple 3-step illustrated safety guide for family kitchens'],
  ['Grade 2 Sun-Shadow Stick Tracing Morning vs Noon Clock', 'Grade 2 Courtyard', 'Light & Shadows', 'upright pencil in clay on large carton tracing hourly shadow length'],
  ['Grade 2 Keyboard Home-Keys Giant Painted Floor/Desk Mat', 'Grade 2 ICT Corner', 'Early ICT Familiarity', 'cardboard QWERTY paper layout teaching letter & spacebar position']
];

const G2_SOCIAL: readonly InfantTopicRow[] = [
  ['Grade 2 Our Neighbourhood Rules & Safe Play Map', 'Grade 2 Wall', 'Community Safety', 'hand-drawn neighbourhood road, clinic, borehole, school landmarks'],
  ['Grade 2 Good Friends & Anti-Teasing Promise Paper Chain', 'Grade 2 Classroom', 'Conflict Prevention', 'linked coloured paper strips signed with kind promise words'],
  ['Grade 2 Respecting National Heroes & Flag Assembly Guide', 'Grade 2 Assembly Stand', 'National Values', '4 clear posture rules during national anthem & flag raising'],
  ['Grade 2 Caring for Sick or Elderly Neighbours Help Basket Plan', 'Grade 2 Unhu Corner', 'Ubuntu Service', 'illustrated card plan showing sweeping yard or fetching water politely'],
  ['Grade 2 Saving Money in a Decorated Tin Piggy Bank', 'Grade 2 Life Skills Desk', 'Early Saving', 'slotted washed milk tin labelled with goal tracker card'],
  ['Grade 2 Clean Classroom Daily Tidy-Captain Badges', 'Grade 2 Door', 'Shared Stewardship', '4 circular painted carton badges for Sweeper, Board, Shelf, Bin'],
  ['Grade 2 Road Signs & Pedestrian Walking Direction Kit', 'Grade 2 Gate', 'Traffic Literacy', '8 handheld signs teaching facing oncoming traffic on rural roads'],
  ['Grade 2 Cultural Dances & Dress of Zimbabwe Picture Album', 'Grade 2 Culture Shelf', 'Diversity Pride', 'drawn illustrations celebrating Shona, Ndebele, Tonga, Venda attire'],
  ['Grade 2 Honest Reporting ("Tell the Truth") Story Puppet Kit', 'Grade 2 Guidance Mat', 'Integrity', '3 short dialogue skits teaching honesty over hiding mistakes'],
  ['Grade 2 Clean Toilets & Handwash Reminder Door Signs', 'Grade 2 Toilet Block', 'Sanitation Duty', 'bright waterproof-taped reminder icons hung inside wash doors'],
  ['Grade 2 Local Workers & What Tools They Use Match Deck', 'Grade 2 Table', 'Vocational Respect', '20 matched cards (nurse–stethoscope, builder–trowel, farmer–hoe)'],
  ['Grade 2 Emergency Call & Home Landmark Memory Card', 'Grade 2 Book Bag', 'Personal Safety', 'pocket card practicing parent phone number & village/suburb name'],
  ['Grade 2 Sharing School Books Without Tearing Spine Rules', 'Grade 2 Book Box', 'Resource Care', 'illustrated bookmark showing two-hand hold & dry hands'],
  ['Grade 2 Traditional Weather & Harvest Festival Calendar', 'Grade 2 Heritage Wall', 'Community Heritage', 'seasonal wheel showing planting rains, weeding, harvest thanksgiving'],
  ['Grade 2 Stop-Littering School Tuckshop Wrapper Bin Decor', 'Grade 2 Tuckshop', 'Campus Pride', 'converted carton box painted bright cyan with wrapper target hoop']
];

const G2_PEA: readonly InfantTopicRow[] = [
  ['Grade 2 Braided Carrier-Bag Skipping Ropes With Wooden Handles', 'Grade 2 Sports Lawn', 'Rope Jumping', 'bright braided plastic strips, sanded stick handles, taped grips'],
  ['Grade 2 Traditional *Nhodo* Cloth Pouch & Smooth River Stones', 'Grade 2 Verandah', 'Hand-Eye Toss', 'hand-stitched scrap cloth bag holding 10 balanced smooth pebbles'],
  ['Grade 2 Bottle-Top Castanet Hand Clappers for Choir Beats', 'Grade 2 Music Tray', 'Percussion Craft', 'folded stiff carton strip glued inside with 2 metal bottle caps'],
  ['Grade 2 Rolled-Paper & Leaf Silhouette Nature Greeting Cards', 'Grade 2 Art Table', 'Print & Craft', 'folded scrap card decorated with spattered toothbrush-leaf silhouettes'],
  ['Grade 2 Four-Station Agility Balance Obstacle Course Markers', 'Grade 2 Grass Pitch', 'Motor Agility', 'painted carton arrows, beanbag toss ring, stepped plank walk'],
  ['Grade 2 Recycled Milk-Jug Scoop & Rag-Ball Catch Game', 'Grade 2 Playground', 'Partner Catch', '2 cut 2L handled milk jugs forming safe catchers + sock ball'],
  ['Grade 2 Coiled Clay Pinched Pot (*Hari*) With Stick-Dot Pattern', 'Grade 2 Craft Yard', 'Early Pottery', 'kneaded river clay vessel decorated cleanly with toothpick marks'],
  ['Grade 2 Paper-Bag Traditional Folk-Tale Hand Puppets', 'Grade 2 Drama Corner', 'Puppetry Arts', 'brown paper/newspaper folded hand-bags painted as animal actors'],
  ['Grade 2 Wooden Plank Balance Seesaw & Foot-Hold Trainer', 'Grade 2 Gym Grass', 'Static Balance', 'flat plank centred on half-log fulcrum for safe partner balancing'],
  ['Grade 2 Primary-to-Secondary Colour Butterfly Symmetry Paint', 'Grade 2 Art Desk', 'Symmetry Art', 'folded A4 sheets pressed cleanly over red/yellow/blue paint dots'],
  ['Grade 2 Cardboard Acoustic Mini-Guitar (Rubber-Band Strings)', 'Grade 2 Music Corner', 'String Pitch', 'cut tissue/shoebox spanned with 4 varied-thickness rubber bands'],
  ['Grade 2 House-Colour Ribbon Baton & Freeze-Dance Deck', 'Grade 2 Assembly Yard', 'Rhythmic Freeze', '6 painted posture cue cards for music-stop balance freezes'],
  ['Grade 2 Maize-Cob & Reed Stamp Textile Pattern Strip', 'Grade 2 Craft Desk', 'Textural Print', 'dry maize cob halves dipped in natural earth pigment onto scrap cloth'],
  ['Grade 2 Giant Cardboard Domino Train Balance Floor Track', 'Grade 2 Hallway', 'Spatial Control', '16 standing cereal cartons spaced evenly for gentle tap cascade'],
  ['Grade 2 Safe Wall-Target Beanbag Scoring Circle Mat', 'Grade 2 Verandah', 'Underarm Aim', 'large cardboard circle marked 10-20-30 points pinned low on wall']
];

export const PRIMARY_INFANT_PROJECTS: SbpCatalogBlueprint[] = [
  // ECD
  ...buildInfantGradeProjects(PRIMARY_ENGLISH_META, 'ECD', 'ecd', ECD_ENGLISH),
  ...buildInfantGradeProjects(PRIMARY_MATHS_META, 'ECD', 'ecd', ECD_MATHS),
  ...buildInfantGradeProjects(PRIMARY_INDIGENOUS_META, 'ECD', 'ecd', ECD_INDIGENOUS),
  ...buildInfantGradeProjects(PRIMARY_SCITECH_META, 'ECD', 'ecd', ECD_SCITECH),
  ...buildInfantGradeProjects(PRIMARY_SOCIAL_META, 'ECD', 'ecd', ECD_SOCIAL),
  ...buildInfantGradeProjects(PRIMARY_PEA_META, 'ECD', 'ecd', ECD_PEA),
  // Grade 1
  ...buildInfantGradeProjects(PRIMARY_ENGLISH_META, 'Grade 1', 'g1', G1_ENGLISH),
  ...buildInfantGradeProjects(PRIMARY_MATHS_META, 'Grade 1', 'g1', G1_MATHS),
  ...buildInfantGradeProjects(PRIMARY_INDIGENOUS_META, 'Grade 1', 'g1', G1_INDIGENOUS),
  ...buildInfantGradeProjects(PRIMARY_SCITECH_META, 'Grade 1', 'g1', G1_SCITECH),
  ...buildInfantGradeProjects(PRIMARY_SOCIAL_META, 'Grade 1', 'g1', G1_SOCIAL),
  ...buildInfantGradeProjects(PRIMARY_PEA_META, 'Grade 1', 'g1', G1_PEA),
  // Grade 2
  ...buildInfantGradeProjects(PRIMARY_ENGLISH_META, 'Grade 2', 'g2', G2_ENGLISH),
  ...buildInfantGradeProjects(PRIMARY_MATHS_META, 'Grade 2', 'g2', G2_MATHS),
  ...buildInfantGradeProjects(PRIMARY_INDIGENOUS_META, 'Grade 2', 'g2', G2_INDIGENOUS),
  ...buildInfantGradeProjects(PRIMARY_SCITECH_META, 'Grade 2', 'g2', G2_SCITECH),
  ...buildInfantGradeProjects(PRIMARY_SOCIAL_META, 'Grade 2', 'g2', G2_SOCIAL),
  ...buildInfantGradeProjects(PRIMARY_PEA_META, 'Grade 2', 'g2', G2_PEA)
];
