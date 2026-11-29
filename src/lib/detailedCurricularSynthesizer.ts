import { getTierForContentLevel } from '../data/countryEducationLevels';

export interface CurricularSynthesisResult {
  text: string;
  sourceTag: string;
  suggestions: string[];
}

export interface QuestionDecomposition {
  asksDefinition: boolean;
  asksExplicitDefinition: boolean;
  asksPureWhatIs: boolean;
  asksProcess: boolean;
  asksTypes: boolean;
  asksCauses: boolean;
  asksEffects: boolean;
  asksSymptoms: boolean;
  asksPreventionOrManagement: boolean;
  asksFunctionsOrUses: boolean;
  asksDifference: boolean;
  asksExamples: boolean;
  asksEquation: boolean;
  asksOnlyDefinition: boolean;
  asksOnlyCauses: boolean;
  asksOnlyEffects: boolean;
  asksOnlyTypes: boolean;
  asksOnlyFunctions: boolean;
  asksOnlyPrevention: boolean;
  asksOnlyProcess: boolean;
  hasAnySpecific: boolean;
  rawQuestion: string;
}

/**
 * Strips true syllabus administrative clutter while keeping ALL substantive explanatory notes,
 * numbered subtopics, indented child bullets, tables, equations, and worked examples intact.
 */
function cleanAdministrativeClutter(rawContent: string): string {
  return rawContent
    .replace(/### Grade 7 [^\n]+/g, '')
    .replace(/\*\*Curriculum Context:\*\*.*?\n/gi, '')
    .replace(/#### Official ZIMSEC HBC Learning Objectives.*?\n/gi, '')
    .replace(/- \*\*Learner Competency:\*\*.*?\n/gi, '')
    .replace(/##### Subtopic:.*?\n/gi, '')
    .replace(/FORM OF ASSESSMENT[\s\S]*?(?=\n\n|$)/gi, '')
    .replace(/School Based Continuous Assessment[\s\S]*?(?=\n\n|$)/gi, '')
    .replace(/REVISION CHECKLIST[\s\S]*?(?=KEY SEARCH TERMS|APPLICATION QUESTIONS|EXAM MASTERY|RAPID REVISION|$)/gi, '')
    .replace(/APPLICATION QUESTIONS[\s\S]*?(?=RAPID REVISION|EXAM MASTERY|$)/gi, '')
    .replace(/KEY SEARCH TERMS[\s\S]*?(?=EXAM MASTERY|APPLICATION QUESTIONS|RAPID REVISION|$)/gi, '')
    .replace(/EXAM MASTERY[\s\S]*?(?=APPLICATION QUESTIONS|RAPID REVISION|$)/gi, '')
    .replace(/RAPID REVISION[\s\S]*$/gi, '')
    .replace(/DETAILED STUDY AND EXAMINATION NOTES[\s\S]*?(?=Core terminology|Understanding relationships|Core|1\.)/gi, '')
    .replace(/Revision checklist:[\s\S]*$/gi, '')
    .replace(/Common errors to avoid:[\s\S]*?(?=Revision checklist|$)/gi, '')
    .trim();
}

/**
 * Groups numbered items ("1. Sandy Soil:") together with ALL indented/following child bullets ("- Coarse...")
 * and paragraphs so child details are never detached from parent headings.
 */
function extractHierarchicalBlocks(clean: string): {
  blocks: string[];
  paragraphs: string[];
} {
  const rawLines = clean.split('\n');
  const blocks: string[] = [];
  const paragraphs: string[] = [];

  let currentBlock: string[] = [];
  const flushBlock = () => {
    if (currentBlock.length > 0) {
      const joined = currentBlock.join('\n').trim();
      // Drop hollow/empty stub headings that have no body text after the colon
      const isHollowHeading = /^\d+\.\s+[^:\n]+:\s*$/.test(joined);
      if (!isHollowHeading && joined.length > 10) {
        blocks.push(joined);
      }
      currentBlock = [];
    }
  };

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushBlock();
      continue;
    }
    if (trimmed.startsWith('##### ') || trimmed.startsWith('#### ') || trimmed.startsWith('### ')) {
      flushBlock();
      continue;
    }

    const isNumberedParent = /^\d+\.\s+/.test(trimmed);
    const isBullet = /^[-*•]\s+/.test(trimmed);

    if (isNumberedParent) {
      flushBlock();
      currentBlock.push(trimmed);
    } else if (isBullet) {
      if (currentBlock.length > 0) {
        currentBlock.push(`  ${trimmed}`);
      } else {
        currentBlock.push(trimmed);
      }
    } else {
      // Continuation paragraph or table row
      if (currentBlock.length > 0 && (/^\d+\.\s+[^:\n]+:\s*$/.test(currentBlock[0]) || currentBlock.length <= 4)) {
        currentBlock.push(trimmed);
      } else {
        flushBlock();
        if (trimmed.length > 18) {
          paragraphs.push(trimmed);
        }
      }
    }
  }
  flushBlock();

  return { blocks, paragraphs };
}

/**
 * Restructures matched syllabus JSON notes into clean, detailed, complete study material
 * without breaking parent headings from their child explanations or over-truncating definitions.
 */
export function restructureRichSyllabusChunk(
  question: string,
  level: string,
  matchedChunk: any,
  boardLabel: string,
  decomp: QuestionDecomposition
): CurricularSynthesisResult {
  const rawContent = String(matchedChunk?.content || '');
  const topicTitle = String(matchedChunk?.topic || 'Syllabus Topic');
  const subject = String(matchedChunk?.subject || level);

  const clean = cleanAdministrativeClutter(rawContent);
  const { blocks, paragraphs } = extractHierarchicalBlocks(clean);

  // Extract a complete, unmangled overview/definition sentence (up to 650 chars at sentence boundary)
  const allParagraphCandidates = clean
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 25 && !l.startsWith('#') && !/^\d+\.\s+[^:\n]+:\s*$/.test(l) && !/^\*\*[^*]+:\*\*$/.test(l));

  let overview = '';
  const defLine = allParagraphCandidates.find((l) => {
    const ll = l.toLowerCase();
    return (
      ll.includes('is defined as') ||
      ll.includes('refers to') ||
      ll.includes('states that') ||
      ll.includes('is the process') ||
      ll.includes('is a ') ||
      ll.includes('are ')
    );
  });
  overview = (defLine || paragraphs[0] || allParagraphCandidates[0] || '')
    .replace(/^[-*•\d.]+\s*/, '')
    .replace(/^\*\*Direct Answer:\*\*\s*/i, '')
    .trim();

  if (overview.length > 650) {
    const cut = overview.slice(0, 650);
    const lastDot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
    overview = lastDot > 240 ? cut.slice(0, lastDot + 1) : `${cut.replace(/[,;]\s*[^,;]*$/, '')}.`;
  }

  const qLower = question.toLowerCase();
  const asksForDetail =
    /\b(explain|describe|discuss|analyze|analyse|compare|contrast|outline|demonstrate|derive|detail|properties|applications|stages|mechanisms|steps)\b/i.test(
      qLower
    ) || qLower.includes(' and ');

  const parts: string[] = [`### ${topicTitle}`];

  if (overview && (!decomp.asksOnlyTypes || blocks.length === 0)) {
    parts.push(`#### 1. Core Concept & Overview\n${overview}`);
  }

  const selectedBlocks = blocks.slice(0, asksForDetail ? 12 : 8);
  const selectedParagraphs = paragraphs
    .filter((p) => p !== overview && !overview.includes(p))
    .slice(0, asksForDetail ? 6 : 4);

  if (decomp.asksOnlyDefinition && selectedBlocks.length === 0 && selectedParagraphs.length === 0) {
    // Pure single-sentence definition query with no sub-points
  } else {
    let sectionHeading = 'Key Principles, Structure & Explanation';
    if (decomp.asksOnlyProcess) sectionHeading = 'Step-by-Step Process & Mechanism';
    else if (decomp.asksOnlyTypes) sectionHeading = 'Main Types, Properties & Classification';
    else if (decomp.asksOnlyCauses) sectionHeading = 'Causes & Underlying Factors';
    else if (decomp.asksOnlyEffects) sectionHeading = 'Effects & Consequences';
    else if (decomp.asksOnlyFunctions) sectionHeading = 'Functions, Uses & Significance';
    else if (decomp.asksOnlyPrevention) sectionHeading = 'Prevention, Management & Solutions';
    else if (decomp.asksDifference) sectionHeading = 'Key Comparisons & Distinctions';

    const secNum = parts.length;
    if (selectedBlocks.length > 0) {
      parts.push(`#### ${secNum}. ${sectionHeading}\n${selectedBlocks.join('\n\n')}`);
    }
    if (selectedParagraphs.length > 0) {
      parts.push(`#### ${parts.length}. Detailed Syllabus Elaboration\n${selectedParagraphs.join('\n\n')}`);
    }
  }

  // Fallback safeguard if clean text was compact prose
  if (parts.length <= 1 && clean.length > 20) {
    parts.push(clean.slice(0, 1400));
  }

  return {
    text: parts.join('\n\n').trim(),
    sourceTag: `${topicTitle} • ${matchedChunk?.source || `${boardLabel} ${subject} Syllabus`}`,
    suggestions: [
      `What are common exam questions on ${topicTitle}?`,
      `Give worked examples or applications of ${topicTitle}`,
      `Summarize the key marking points for ${topicTitle}`
    ]
  };
}

/**
 * Comprehensive, country-respecting, textbook-grade topic synthesizer for STEM,
 * Commerce/Accounting/Economics, Geography/Agriculture, Computer Science, Law,
 * Education, Research, Humanities, Arts, and Technical/Vocational subjects.
 *
 * Strictly returns `null` for genuinely unmapped bespoke essays (e.g., West Africa
 * agrarian reform on an unloaded non-pack country) so live neural inference or
 * explicit unloaded guidance can apply cleanly.
 */
export function synthesizeDetailedCurriculumTopic(
  question: string,
  level: string,
  activeCountry: string,
  boardTag: string
): CurricularSynthesisResult | null {
  const q = question.toLowerCase().trim();
  const isZim = activeCountry.trim().toLowerCase() === 'zimbabwe';
  const isBw = activeCountry.trim().toLowerCase() === 'botswana';
  const isZa = activeCountry.trim().toLowerCase() === 'south africa';
  const tier = getTierForContentLevel(activeCountry, level).shortLabel;
  const tagPrefix = `${boardTag} (${tier})`;

  // Never hijack explicit Zimbabwe/Botswana/SA encyclopedia governance/history queries from outside countries
  if (
    !isZim &&
    /\b(zimbabwe|zimsec|pfumvudza|intwasa|cala|chimurenga|great dyke|zig currency|rudd concession|lobengula|mzilikazi|mutapa|rozvi|nehanda|kaguvi|chiredzi)\b/i.test(
      q
    )
  ) {
    return null;
  }

  // -------------------------------------------------------------------------
  // 1. PURE & APPLIED MATHEMATICS / STATISTICS / MATH LITERACY
  // -------------------------------------------------------------------------
  if (
    q.includes('integration by parts') ||
    (q.includes('integration by substitution') && q.includes('differential equation')) ||
    (q.includes('integral') && q.includes('e^x'))
  ) {
    return {
      text: `### Pure Mathematics: Integration by Substitution, Integration by Parts & Differential Equations

#### 1. Integration by Parts Formula
Derived from the Product Rule for differentiation: d/dx(u·v) = u(dv/dx) + v(du/dx):
- **Formula:** **∫ u dv = u·v − ∫ v du** (or ∫ u (dv/dx) dx = u·v − ∫ v (du/dx) dx)
- **LIATE / ILATE Priority Rule for choosing *u*:** **L**ogarithmic (ln x) → **I**nverse trig (arcsin x) → **A**lgebraic (x, x²) → **T**rigonometric (sin x, cos x) → **E**xponential (eˣ).

#### 2. Step-by-Step Worked Example: ∫ x·eˣ dx
1. **Choose *u* and *dv*:** Using LIATE, algebraic **u = x** and exponential **dv = eˣ dx**.
2. **Differentiate *u* and Integrate *dv*:**
   - **du/dx = 1** → **du = dx**
   - **v = ∫ eˣ dx = eˣ**
3. **Apply the Formula ∫ u dv = u·v − ∫ v du:**
   - ∫ x·eˣ dx = **x·eˣ − ∫ eˣ · 1 dx**
4. **Evaluate the Remaining Integral:**
   - ∫ x·eˣ dx = **x·eˣ − eˣ + C = eˣ(x − 1) + C** (where *C* is the constant of integration).
5. **Quick Verification (Differentiate back):** d/dx[eˣ(x − 1) + C] = eˣ(1) + (x − 1)eˣ = x·eˣ ✓.

#### 3. Integration by Substitution (u-Substitution)
- Used to reverse the Chain Rule for integrals of the form ∫ f(g(x)) · g'(x) dx.
- **Method:** Set **u = g(x)**, compute **du = g'(x) dx**, rewrite the integral purely in terms of *u*, integrate, and substitute *g(x)* back (or update definite limits to *u*-limits).
- *Example:* ∫ 2x·cos(x²) dx → let **u = x²**, **du = 2x dx** → ∫ cos(u) du = **sin(x²) + C**.

#### 4. First-Order Ordinary Differential Equations (ODEs)
- **Separable ODEs** (*dy/dx = f(x)·g(y)*): Separate variables onto opposite sides: **∫ (1/g(y)) dy = ∫ f(x) dx**, integrate both sides, add a single constant *+ C*, and apply initial conditions *(x₀, y₀)* to find the particular solution.
- *Growth/Decay Application:* dN/dt = kN → ln|N| = kt + C → **N(t) = N₀·eᵏᵗ**.`,
      sourceTag: `${tagPrefix} • Pure Mathematics: Integral Calculus & ODEs`,
      suggestions: [
        'Solve ∫ x·sin(2x) dx step by step using integration by parts',
        'Solve the differential equation dy/dx = 2xy given y(0) = 3',
        'Explain standard integrals for trig and logarithmic functions'
      ]
    };
  }

  if (
    q.includes('eigenvalue') ||
    q.includes('linear transformation') ||
    q.includes('multivariable calculus')
  ) {
    return {
      text: `### University & Advanced Mathematics: Eigenvalues, Linear Transformations & Multivariable Calculus

#### 1. Linear Transformations (T: ℝⁿ → ℝᵐ)
- A mapping *T* is linear if for all vectors **u, v** and scalars *c*:
  1. **Additivity:** *T(**u** + **v**) = T(**u**) + T(**v**)*
  2. **Homogeneity:** *T(c**u**) = c·T(**u**)*
- Every finite-dimensional linear transformation is uniquely represented by a matrix **A** such that *T(**x**) = A**x***, where the columns of *A* are the images of the standard basis vectors (*T(**e₁**), ..., T(**eₙ**)*).
- **Rank-Nullity Theorem:** **dim(Ker(T)) + dim(Im(T)) = dim(Domain)** (nullity + rank = number of columns).

#### 2. Eigenvalues (λ) and Eigenvectors (**v**)
- A non-zero vector **v** is an **eigenvector** of square matrix **A** if applying **A** only stretches or reverses **v** without rotating it:
  - **A**v** = λ**v**** (where scalar *λ* is the **eigenvalue**)
- **Step-by-Step Calculation:**
  1. Form the **characteristic equation:** **det(A − λI) = 0** (produces a polynomial in *λ*).
  2. Solve for all eigenvalues *λ₁, λ₂, ...*
  3. For each *λ*, solve the homogeneous system **(A − λI)**v** = **0**** to find the eigenspace basis vectors.
- **Diagonalisation:** If *A* has *n* linearly independent eigenvectors, **A = P D P⁻¹**, allowing rapid computation of powers *Aᵏ = P Dᵏ P⁻¹*, stability analysis of dynamical systems, and Principal Component Analysis (PCA).

#### 3. Multivariable Calculus (Functions of Several Variables f(x, y, z))
- **Partial Derivatives (∂f/∂x):** Differentiate with respect to one variable while holding all other variables constant.
- **Gradient Vector (∇f):** **∇f = (∂f/∂x, ∂f/∂y, ∂f/∂z)** — points in the direction of **steepest ascent**, with magnitude giving the maximum directional rate of change (*D_u f = ∇f · u*).
- **Jacobian Matrix & Multiple Integrals:** Used for changing coordinates in double/triple integrals (*dx dy = r dr dθ* in polar coordinates) and finding constrained extrema via **Lagrange Multipliers** (*∇f = λ∇g*).`,
      sourceTag: `${tagPrefix} • Linear Algebra & Multivariable Calculus`,
      suggestions: [
        'Find the eigenvalues and eigenvectors of a 2x2 matrix step by step',
        'Explain how Lagrange multipliers find constrained maxima',
        'Explain the Rank-Nullity Theorem with an example'
      ]
    };
  }

  if (
    q.includes('binomial') &&
    (q.includes('poisson') || q.includes('normal'))
  ) {
    return {
      text: `### Statistics & Probability: Binomial, Poisson & Normal Distributions

#### 1. Comparison Matrix of Core Probability Distributions
| Distribution | Variable Type | Notation & Parameters | Mean E(X) | Variance Var(X) |
| :--- | :--- | :--- | :--- | :--- |
| **Binomial** | Discrete (fixed trials) | *X ~ B(n, p)* | *n·p* | *n·p·(1 − p)* |
| **Poisson** | Discrete (rare events in interval) | *X ~ Po(λ)* | *λ* | *λ* |
| **Normal** | Continuous (bell-shaped) | *X ~ N(μ, σ²)* | *μ* | *σ²* |

#### 2. Binomial Distribution: *X ~ B(n, p)*
- **Formula:** *P(X = r) = ⁿCᵣ · pʳ · (1 − p)ⁿ⁻ʳ*
- **Four Required Conditions:** (1) Fixed number of trials *n*; (2) Independent trials; (3) Exactly two outcomes (Success/Failure); (4) Constant probability of success *p*.
- *Application:* Quality control defect counts in a batch of 20 manufactured items.

#### 3. Poisson Distribution: *X ~ Po(λ)*
- **Formula:** *P(X = r) = (e⁻λ · λʳ) ÷ r!*
- **Conditions:** Events occur singly, randomly, independently, and at a constant average rate *λ* per unit time, area, or volume.
- **Approximation:** When *n* is large (*n ≥ 50*) and *p* is small (*p ≤ 0.05*), **B(n, p) ≈ Po(λ = np)**.

#### 4. Normal Distribution: *X ~ N(μ, σ²)*
- Symmetrical continuous bell curve where Mean = Median = Mode = *μ*, and total area under the curve equals 1.
- **Standardisation (Z-Score):** **Z = (X − μ) ÷ σ**, transforming *X* into *Z ~ N(0, 1)*.
- **Empirical Rule:** ~68% lies within *μ ± 1σ*, ~95% within *μ ± 2σ*, and ~99.7% within *μ ± 3σ*.
- **Normal Approximation to Binomial/Poisson:** Requires **continuity correction (±0.5)** when *np > 5* and *n(1 − p) > 5*, or *λ > 15*.`,
      sourceTag: `${tagPrefix} • Statistics & Probability Distributions`,
      suggestions: [
        'When do you apply a continuity correction in Normal approximation?',
        'Work through a Z-score probability problem step by step',
        'Contrast hypothesis testing using Type I and Type II errors'
      ]
    };
  }

  if (
    q.includes('vat') ||
    q.includes('paye') ||
    (q.includes('tariff') && q.includes('bmi'))
  ) {
    return {
      text: `### Mathematical Literacy: 15% VAT, PAYE Tax Tables, Tariffs, BMI & Map Scales

#### 1. Value Added Tax (15% VAT in South Africa)
- **Adding 15% VAT (VAT-Exclusive → VAT-Inclusive):**
  - Multiply by **1.15** (*Price_incl = Price_excl × 1.15*).
  - *Example:* An item priced at R400 before VAT costs **R400 × 1.15 = R460.00**.
- **Extracting VAT (VAT-Inclusive → VAT-Exclusive):**
  - Divide by **1.15** (NEVER subtract 15% of the inclusive price!).
  - *Example:* If an invoice totals R690 (VAT incl.), price excl. VAT = **R690 ÷ 1.15 = R600.00**, so VAT = **R90.00**.

#### 2. PAYE Income Tax Calculation (SARS Tax Brackets)
1. **Determine Taxable Income:** Gross Annual Salary minus allowable pension/retirement deductions.
2. **Locate Tax Bracket:** Compute base bracket amount + marginal percentage × (Taxable Income − bracket threshold).
3. **Subtract Rebates:** Primary (under 65), Secondary (65–74), and Tertiary (75+) rebates, plus Medical Scheme Fees Tax Credits.
4. **Monthly PAYE:** Divide Net Annual Tax by **12**.

#### 3. Sliding-Scale Tariffs (Electricity / Water / Telephone)
- Usage is billed **step-by-step across consumption blocks** (e.g. Block 1: 0–50 kWh @ R1.20; Block 2: 51–350 kWh @ R1.80). Always calculate each block's ceiling quantity separately and sum the Rand totals.

#### 4. Body Mass Index (BMI) & Scale Plans
- **BMI Formula:** **BMI = Mass (kg) ÷ (Height in m)²**. Underweight < 18.5; Healthy 18.5–24.9; Overweight 25–29.9; Obese ≥ 30.
- **Bar & Ratio Scales (e.g. 1 : 50,000):** Actual Distance = Map Distance × Scale Factor (divide cm by 100 for metres, or by 100,000 for kilometres).`,
      sourceTag: `${tagPrefix} • Mathematical Literacy: Finance, Tax & Measurement`,
      suggestions: [
        'Calculate PAYE tax on a monthly salary of R25,000 with rebates',
        'Calculate electricity cost using a 3-tier municipal tariff table',
        'Convert a 4.5 cm map measurement at 1:50,000 into kilometres'
      ]
    };
  }

  if (
    q.includes('circle theorem') ||
    (q.includes('mensuration') && q.includes('bearing')) ||
    (q.includes('trigonometry') && q.includes('bearing'))
  ) {
    return {
      text: `### Geometry & Trigonometry: SOHCAHTOA, Circle Theorems, Mensuration & Bearings

#### 1. Trigonometry (Right-Angled & Non-Right Triangles)
- **SOHCAHTOA:** *sin θ = Opposite ÷ Hypotenuse*, *cos θ = Adjacent ÷ Hypotenuse*, *tan θ = Opposite ÷ Adjacent*.
- **Sine Rule:** *a / sin A = b / sin B = c / sin C* (used when given two angles & a side, or two sides & a non-included angle).
- **Cosine Rule:** *a² = b² + c² − 2bc cos A* (used when given SAS or SSS).
- **Area of Any Triangle:** *Area = ½ ab sin C*.

#### 2. Essential Circle Theorems
1. **Angle at the Centre:** Angle subtended at the centre is **twice** the angle at the circumference on the same arc (*∠AOB = 2∠ACB*).
2. **Angle in a Semicircle:** Angle subtended by a diameter at the circumference is always **90°**.
3. **Angles in the Same Segment:** Angles subtended by the same chord/arc in the same segment are **equal**.
4. **Cyclic Quadrilateral:** Opposite angles sum to **180°** (supplementary).
5. **Tangent–Radius & Alternate Segment:** Tangent meets radius at **90°**; tangents from an external point are equal; angle between tangent and chord equals angle in the **alternate segment**.

#### 3. Mensuration & Three-Figure Bearings
- **Cylinder:** *Volume = πr²h*; *Curved Surface Area = 2πrh*. **Cone:** *V = ⅓πr²h*; *CSA = πrl*. **Sphere:** *V = 4/3 πr³*; *SA = 4πr²*.
- **Three-Figure Bearings:** Always measured (1) **from North (000°)**, (2) **clockwise**, and (3) written using **3 digits** (e.g. **045°**, **210°**). **Back-bearing:** Add 180° if bearing < 180°, or subtract 180° if bearing ≥ 180°.`,
      sourceTag: `${tagPrefix} • Mathematics: Trigonometry, Circle Theorems & Bearings`,
      suggestions: [
        'Solve a bearing word problem using the Cosine Rule',
        'Explain all proofs of the Cyclic Quadrilateral theorem',
        'Calculate the volume and surface area of a frustum'
      ]
    };
  }

  if (
    q.includes('bodmas') &&
    (q.includes('fraction') || q.includes('percentage') || q.includes('decimal') || q.includes('place value'))
  ) {
    return {
      text: `### Mathematics: BODMAS, Place Value, Fractions, Decimals & Percentages

#### 1. Order of Operations (BODMAS / PEMDAS)
Always evaluate expressions in strict priority order:
1. **B**rackets *(innermost brackets first)*
2. **O**rders *(powers/exponents like 3² and roots like √16)*
3. **D**ivision & **M**ultiplication *(evaluate left-to-right)*
4. **A**ddition & **S**ubtraction *(evaluate left-to-right)*
- **Worked Example:** Evaluate *4 + 3 × (8 − 2)² ÷ 6*
  - Brackets: *(8 − 2) = 6* → *4 + 3 × 6² ÷ 6*
  - Orders: *6² = 36* → *4 + 3 × 36 ÷ 6*
  - Multiply/Divide (left to right): *3 × 36 = 108*, then *108 ÷ 6 = 18*
  - Add: *4 + 18 = **22***.

#### 2. Place Value & Decimals
- Each place to the left multiplies by 10 (Thousands, Hundreds, Tens, Units); each place to the right divides by 10 (Tenths 0.1, Hundredths 0.01, Thousandths 0.001).
- When multiplying/dividing by 10, 100, or 1000, shift digits 1, 2, or 3 places left/right relative to the decimal point.

#### 3. Fractions & Percentages (With Conversions)
- **Fraction → Percentage:** Multiply by 100% (*e.g. 3/4 × 100% = **75%***).
- **Adding/Subtracting Fractions:** Find the Lowest Common Multiple (LCM) denominator first (*1/3 + 1/4 = 4/12 + 3/12 = **7/12***).
- **Dividing Fractions (Keep–Change–Flip):** *2/5 ÷ 3/4 = 2/5 × 4/3 = **8/15***.
- **Percentage Increase/Decrease:** *% Change = (Change ÷ Original Value) × 100%*.
  - *Worked Example:* A textbook rises from $20 to $25 → Change = $5 → *(5 ÷ 20) × 100% = **25% increase***.`,
      sourceTag: `${tagPrefix} • Mathematics: Number Operations, Fractions & Percentages`,
      suggestions: [
        'Solve 3 more BODMAS problems with brackets and powers',
        'How do you find percentage profit and percentage discount?',
        'Convert recurring decimals and mixed fractions into percentages'
      ]
    };
  }

  // -------------------------------------------------------------------------
  // 2. PHYSICS: OPTICS, DOPPLER EFFECT, CIRCULAR MOTION/SHM/GRAVITY, CIRCUITS
  // -------------------------------------------------------------------------
  if (
    q.includes('snell') ||
    q.includes('total internal reflection') ||
    (q.includes('reflection') && q.includes('refraction'))
  ) {
    return {
      text: `### Physics: Reflection, Refraction, Snell's Law & Total Internal Reflection

#### 1. Reflection of Light
- Light bounces off a smooth surface (plane mirror) without leaving the medium.
- **Two Laws of Reflection:**
  1. The incident ray, reflected ray, and the normal at the point of incidence all lie in the same plane.
  2. **Angle of incidence (*i*) = Angle of reflection (*r*)**, measured from the **normal** (perpendicular to the surface).

#### 2. Refraction & Snell's Law
- **Refraction** is the bending of light when it crosses the boundary between two transparent media of different optical densities due to a change in **wave speed** (frequency *f* stays constant, so wavelength *λ* changes).
  - Entering a denser medium (air → glass): light **slows down** and bends **toward** the normal (*r < i*).
  - Entering a less dense medium (glass → air): light **speeds up** and bends **away** from the normal (*r > i*).
- **Snell's Law:** **n₁ sin θ₁ = n₂ sin θ₂**, and refractive index **n = c ÷ v = sin i ÷ sin r**.
- *Worked Example:* Light enters glass (*n = 1.50*) from air (*n₁ ≈ 1.00*) at *i = 30°*. Then *1.00 × sin 30° = 1.50 × sin r* → *sin r = 0.5 ÷ 1.5 = 0.333* → **r = 19.5°**.

#### 3. Critical Angle & Total Internal Reflection (TIR)
- **Two Required Conditions for TIR:**
  1. Light must travel from an **optically denser** medium toward an **optically less dense** medium (*n₁ > n₂*, e.g. glass/water → air).
  2. The angle of incidence must **exceed the critical angle (*i > c*)**.
- **Critical Angle Formula:** **sin c = 1 ÷ n** (for glass-air, *sin c = 1/1.5 → c ≈ 41.8°*).
- **Applications:** Optical fibres (high-speed internet & medical endoscopes), 45°–45°–90° reflecting prisms in binoculars/periscopes, and diamond brilliance.`,
      sourceTag: `${tagPrefix} • Physics: Optics & Wave Behaviour`,
      suggestions: [
        'Calculate the critical angle for water with refractive index n = 1.33',
        'Explain how optical fibres transmit light signals over long distances',
        'Contrast real and virtual images in converging lenses'
      ]
    };
  }

  if (q.includes('doppler effect') || q.includes('doppler')) {
    return {
      text: `### Physics: The Doppler Effect — Formula, Principles & Applications

#### 1. Definition & Physical Mechanism
- The **Doppler Effect** is the apparent change in **frequency** (and pitch for sound, or wavelength/colour for light) detected by a listener/observer when there is **relative motion** between the wave source and the observer.
- **Approaching Motion:** Wavefronts are compressed in front of the moving source → shorter observed wavelength (*λ' < λ*) → **higher observed frequency (*f_L > f_S*)** (higher pitch).
- **Receding Motion:** Wavefronts are stretched behind the moving source → longer observed wavelength (*λ' > λ*) → **lower observed frequency (*f_L < f_S*)** (lower pitch).

#### 2. The Doppler Effect Formula (CAPS / Physics Standard Form)
- **f_L = ((v ± v_L) ÷ (v ∓ v_S)) × f_S**
  - **f_L:** Observed frequency detected by the listener (**Hz**)
  - **f_S:** True frequency emitted by the source (**Hz**)
  - **v:** Speed of sound in air (**≈ 340 m/s**)
  - **v_L:** Speed of the listener (**+v_L** if moving *toward* source; **−v_L** if moving *away*)
  - **v_S:** Speed of the source (**−v_S** in denominator if moving *toward* listener; **+v_S** if moving *away*)
- *Worked Example:* An ambulance siren emits *f_S = 700 Hz* while approaching a stationary listener at *v_S = 30 m/s* (*v = 340 m/s*):
  - *f_L = (340 ÷ (340 − 30)) × 700 = (340 ÷ 310) × 700 = **767.7 Hz***.

#### 3. Key Applications
1. **Medicine (Doppler Ultrasound Flow Meter):** Measures blood flow velocity in arteries and detects foetal heartbeat by reflecting ultrasonic waves off moving red blood cells.
2. **Astronomy (Redshift & Cosmology):** Light from distant galaxies is shifted toward the red (longer wavelength) end of the visible spectrum, proving galaxies are receding and supporting the expanding Universe (**Big Bang Theory**).
3. **Speed Enforcement / Weather Radar:** Police speed traps and meteorological storm-tracking radar measure frequency shifts of reflected radio microwaves.`,
      sourceTag: `${tagPrefix} • Physical Sciences: Waves, Sound & Doppler Effect`,
      suggestions: [
        'Solve a two-part CAPS Grade 12 Doppler Effect exam problem',
        'How does redshift support Edwin Hubble’s expanding universe model?',
        'Contrast stationary source vs moving observer calculations'
      ]
    };
  }

  if (
    q.includes('circular motion') ||
    q.includes('simple harmonic motion') ||
    (q.includes('gravity') && q.includes('derive')) ||
    (q.includes('gravitational field') && q.includes('harmonic'))
  ) {
    return {
      text: `### A-Level Physics: Circular Motion, Simple Harmonic Motion (SHM) & Gravitation

#### 1. Uniform Circular Motion
- Even at constant speed *v*, velocity direction changes continuously, creating **centripetal acceleration** directed toward the centre of the circle.
- **Angular Velocity (ω):** Rate of change of angular displacement: **ω = Δθ ÷ Δt = 2π ÷ T = 2πf** (rad/s).
- **Linear Speed Relation:** Arc length *s = rθ* → differentiating gives **v = rω**.
- **Derivation of Centripetal Acceleration (*a = v²/r*):** Over tiny angle *Δθ*, velocity vector triangle yields *Δv ≈ v·Δθ*. Dividing by *Δt*: *a = Δv/Δt = v(Δθ/Δt) = vω*. Substituting *ω = v/r* gives **a = v² ÷ r = rω²**.
- **Centripetal Force:** By Newton's 2nd Law (*F = ma*), **F = mv² ÷ r = mrω²** (resultant force toward centre, provided by tension, friction, or gravity).

#### 2. Simple Harmonic Motion (SHM)
- **Defining Equation:** Motion where acceleration is directly proportional to displacement *x* from equilibrium and always directed toward equilibrium: **a = −ω²x** (where *ω = 2πf*).
- **Kinematics Solutions:** *x = x₀ sin(ωt)* (or *x₀ cos(ωt)*), maximum speed **v_max = ωx₀**, and velocity-displacement relation **v = ±ω√(x₀² − x²)**.
- **Energy in SHM:** Total energy *E = ½ mω²x₀²* remains constant (kinetic + potential energy interchange continuously).
- **Simple Pendulum & Mass-Spring Periods:** *T = 2π√(L ÷ g)* and *T = 2π√(m ÷ k)*.

#### 3. Gravitational Fields (Newton's Law of Gravitation)
- **Force Law:** **F = G M m ÷ r²** (*G = 6.67 × 10⁻¹¹ N·m²/kg²*).
- **Gravitational Field Strength:** *g = F ÷ m = **GM ÷ r²*** (measured in N/kg or m/s²).
- **Kepler's Third Law from Circular Orbits:** Equating gravitational force to centripetal force (*GMm/r² = mrω² = mr(4π²/T²)*) yields **T² = (4π² ÷ GM) r³** (orbital period squared is proportional to radius cubed).
- **Gravitational Potential (φ):** Work done per unit mass bringing a small mass from infinity to a point: **φ = −GM ÷ r** (always negative because gravity is attractive).`,
      sourceTag: `${tagPrefix} • Physics: Mechanics, SHM & Gravitation`,
      suggestions: [
        'Show why a geostationary satellite orbits at ~42,200 km radius',
        'Sketch energy vs displacement graphs for an oscillating spring in SHM',
        'Calculate escape velocity from Earth using gravitational potential'
      ]
    };
  }

  if (/\b(ohm'?s law|series vs parallel|series and parallel)\b/i.test(q)) {
    return {
      text: `### Physics: Ohm's Law & Series vs Parallel Electric Circuits

#### 1. Ohm's Law & Electrical Formulae
- **Statement:** Provided temperature and physical conditions remain constant, the current (*I*) flowing through a metallic ohmic conductor is directly proportional to the potential difference (*V*) across its ends (**I ∝ V**).
- **Core Equation:** **V = I × R** (*V* in Volts **V**, *I* in Amperes **A**, *R* in Ohms **Ω**).
- **Electrical Power & Energy:** **P = V × I = I²R = V² ÷ R** (Watts) and Energy **E = V × I × t** (Joules).
- **Ohmic vs Non-Ohmic Conductors:** An ohmic resistor yields a straight line through the origin on an *I–V* graph; a filament lamp curves as temperature rises (resistance increases), and a diode conducts significantly only in forward bias.

#### 2. Series vs Parallel Circuits Comparison
| Property | Series Circuit (Single Loop) | Parallel Circuit (Branched Loops) |
| :--- | :--- | :--- |
| **Current (*I*)** | **Same everywhere:** *I_total = I₁ = I₂* | **Splits at junctions:** *I_total = I₁ + I₂* |
| **Voltage (*V*)** | **Shared across components:** *V_total = V₁ + V₂* | **Equal across all branches:** *V_total = V₁ = V₂* |
| **Total Resistance** | **R_total = R₁ + R₂ + ...** (increases) | **1/R_total = 1/R₁ + 1/R₂** (always less than smallest branch) |
| **Fault / Switch Effect** | One break stops the whole circuit | Other branches remain working independently |

#### 3. Worked Circuit Example
Two resistors (**4 Ω** and **12 Ω**) are connected in **parallel** across a **12 V** battery:
- Combined resistance: *1/R_total = 1/4 + 1/12 = 4/12* → **R_total = 3 Ω**.
- Total circuit current: *I_total = V ÷ R_total = 12 ÷ 3 = **4 A***.
- Branch currents: *I₁ = 12 ÷ 4 = 3 A*, *I₂ = 12 ÷ 12 = 1 A* (Check: *3 A + 1 A = 4 A* ✓).`,
      sourceTag: `${tagPrefix} • Physics: Electricity & Circuits`,
      suggestions: [
        'Calculate total resistance of mixed series-parallel resistor networks',
        'Explain internal resistance (EMF = I(R + r)) with an example',
        'Compare AC and DC electricity and domestic ring-main wiring'
      ]
    };
  }

  // -------------------------------------------------------------------------
  // 3. CHEMISTRY: ENERGETICS/BORN-HABER/EQUILIBRIA, THERMODYNAMICS/KINETICS/BUFFERS, BONDING
  // -------------------------------------------------------------------------
  if (
    q.includes('born-haber') ||
    q.includes('born haber') ||
    (q.includes('chemical equilibria') || (q.includes('kc') && q.includes('kp'))) ||
    (q.includes('thermodynamics') && q.includes('buffer')) ||
    (q.includes('chemical kinetics') && q.includes('equilibri'))
  ) {
    return {
      text: `### Advanced Chemistry: Energetics, Born-Haber Cycles, Kinetics & Chemical Equilibria

#### 1. Enthalpy Changes & Born-Haber Cycles (Hess's Law for Ionic Solids)
- **Hess's Law:** Total enthalpy change (*ΔH*) for a reaction is independent of the route taken, provided initial and final conditions are identical.
- **Standard Born-Haber Terms (e.g. NaCl formation):**
  1. **Enthalpy of Atomisation (*ΔH_at*):** Forming 1 mole of gaseous atoms from the element (*Na(s) → Na(g)*; *½Cl₂(g) → Cl(g)* — endothermic).
  2. **First Ionisation Energy (*ΔH_IE1*):** Removing 1 mole of electrons from gaseous atoms (*Na(g) → Na⁺(g) + e⁻* — endothermic).
  3. **First Electron Affinity (*ΔH_EA1*):** Adding 1 mole of electrons to gaseous atoms (*Cl(g) + e⁻ → Cl⁻(g)* — exothermic).
  4. **Lattice Enthalpy (*ΔH_lat*):** Energy released when 1 mole of solid ionic crystal forms from separated gaseous ions (*Na⁺(g) + Cl⁻(g) → NaCl(s)* — strongly exothermic).
- **Cycle Identity:** *ΔH_f°(NaCl) = ΔH_at(Na) + ΔH_at(Cl) + IE₁(Na) + EA₁(Cl) + ΔH_lat(NaCl)*.

#### 2. Thermodynamics (ΔG = ΔH − TΔS) & Chemical Kinetics
- **Gibbs Free Energy:** A process is thermodynamically spontaneous/feasible when **ΔG < 0**. Negative *ΔH* (exothermic) and positive *ΔS* (increased disorder) favour feasibility at all temperatures.
- **Kinetics (Collision Theory):** Reaction rate depends on collision frequency, orientation, and **Activation Energy (*E_a*)**. Catalysts increase rate equally in forward and reverse directions by providing an alternative pathway with lower *E_a*.

#### 3. Dynamic Chemical Equilibria (*K_c*, *K_p*) & Buffer Solutions
- For a reversible reaction *aA + bB ⇌ cC + dD* in a closed system (forward rate = reverse rate):
  - **Concentration Constant:** **K_c = ([C]ᶜ[D]ᵈ) ÷ ([A]ᵃ[B]ᵇ)** (only solids/pure liquids excluded).
  - **Pressure Constant (Gases):** **K_p = (P_Cᶜ · P_Dᵈ) ÷ (P_Aᵃ · P_Bᵇ)** where partial pressure *P_i = mole fraction × P_total*.
  - **Le Chatelier's Principle:** Raising pressure shifts toward fewer gas moles; raising temperature shifts in the endothermic direction (Note: **only temperature changes *K_c* and *K_p***).
- **Acid-Base Buffers (Henderson–Hasselbalch):** Weak acid *HA* + conjugate base *A⁻* resists pH change when small amounts of *H⁺* or *OH⁻* are added: **pH = pKₐ + log₁₀([A⁻] ÷ [HA])**.`,
      sourceTag: `${tagPrefix} • Chemistry: Physical Energetics, Kinetics & Equilibria`,
      suggestions: [
        'Construct a Born-Haber cycle for Magnesium Oxide (MgO)',
        'Calculate Kp for the Haber Process at equilibrium',
        'Explain how blood carbonic acid–bicarbonate buffer maintains pH 7.4'
      ]
    };
  }

  if (
    (q.includes('atomic structure') && q.includes('periodic trends')) ||
    (q.includes('ionic') && q.includes('covalent') && (q.includes('bonding') || q.includes('metallic'))) ||
    (q.includes('double science') && q.includes('mole concept') && q.includes('homeostasis'))
  ) {
    return {
      text: `### Chemistry & Physical Science: Atomic Structure, Periodic Trends & Chemical Bonding

#### 1. Atomic Structure & Electronic Configuration
- Atoms consist of a dense nucleus containing **protons** (charge +1, mass 1) and **neutrons** (charge 0, mass 1), surrounded by **electrons** (charge −1, negligible mass 1/1836) arranged in quantized energy shells (2, 8, 8, 18...).
- **Atomic Number (*Z*):** Number of protons (defines the element). **Mass Number (*A*):** Protons + Neutrons. **Isotopes** have identical proton numbers but different neutron numbers (same chemical properties, different physical densities).

#### 2. Periodic Table Trends
- **Across a Period (Left → Right):** Nuclear charge increases while shielding stays nearly constant → atomic radius **decreases**, first ionisation energy **increases**, and elements transition from metallic to non-metallic.
- **Down a Group:** Extra electron shells increase shielding and atomic radius; Group I metals become **more reactive** down the group (outer electron lost more easily), whereas Group VII halogens become **less reactive** down the group.

#### 3. Comparison of Chemical Bonding Models
| Bonding Type | Particles & Mechanism | Structure & Melting Point | Electrical Conductivity |
| :--- | :--- | :--- | :--- |
| **Ionic Bonding** | Metal loses e⁻ → cation (+); Non-metal gains e⁻ → anion (−); strong electrostatic attraction (e.g. NaCl) | Giant ionic lattice; **high** melting/boiling point | Conducts **only when molten or aqueous** (free mobile ions) |
| **Covalent Bonding** | **Sharing** of electron pairs between non-metal atoms (e.g. H₂O, CO₂, Diamond SiO₂) | Simple molecular (**low** m.p.) OR Giant covalent (**very high** m.p.) | **Insulators** (except **graphite**, which has delocalised e⁻) |
| **Metallic Bonding** | Lattice of positive metal cations in a "sea" of **delocalised electrons** (e.g. Cu, Fe) | Giant metallic lattice; malleable, ductile, high m.p. | **Good conductors** in both solid and molten states |`,
      sourceTag: `${tagPrefix} • Chemistry: Atomic Structure, Periodicity & Bonding`,
      suggestions: [
        'Draw dot-and-cross diagrams for MgCl₂, CO₂, and NH₃',
        'Explain why graphite conducts electricity while diamond does not',
        'Connect the mole concept and electrical electrolysis calculations'
      ]
    };
  }

  // -------------------------------------------------------------------------
  // 4. BIOLOGY & HEALTH SCIENCES: PHOTOSYNTHESIS / CALVIN CYCLE, CELL ULTRASTRUCTURE, DIGESTION, RESPIRATION, HEALTH CARE
  // -------------------------------------------------------------------------
  if (
    q.includes('photosynthesis') ||
    q.includes('calvin cycle') ||
    (q.includes('light-dependent') && q.includes('stage'))
  ) {
    return {
      text: `### Biology: Photosynthesis — Light-Dependent Stage & Calvin Cycle

#### 1. Definition & Balanced Equations
**Photosynthesis** is the biochemical process in green plants, algae, and cyanobacteria that converts light energy (trapped by **chlorophyll** inside **chloroplasts**) into chemical energy stored in **glucose**, releasing oxygen as a by-product:
- **Word Equation:** Carbon dioxide + Water —(*Light & Chlorophyll*)→ Glucose + Oxygen
- **Symbol Equation:** **6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂**

#### 2. Stage 1: Light-Dependent Reactions (Thylakoid Membranes)
1. **Photoionisation of Chlorophyll:** Light energy strikes Photosystems II & I, exciting electrons to a higher energy level.
2. **Photolysis of Water:** Water splits under light energy (**2H₂O → 4H⁺ + 4e⁻ + O₂**), replacing lost electrons in PSII, supplying protons for the thylakoid gradient, and releasing **oxygen gas**.
3. **Photophosphorylation & NADP Reduction:** Excited electrons pass down an **electron transport chain**, pumping protons into the thylakoid lumen; protons diffuse through **ATP synthase** to synthesise **ATP**, while NADP⁺ accepts electrons and H⁺ to form **reduced NADP (NADPH)**.

#### 3. Stage 2: Light-Independent Stage / Calvin Cycle (Chloroplast Stroma)
Uses **ATP** and **NADPH** from Stage 1 (does not directly require light, though stops rapidly in darkness when ATP/NADPH run out):
1. **Carbon Fixation:** Atmospheric CO₂ combines with a 5-carbon acceptor (**RuBP** — ribulose bisphosphate) catalysed by **RuBisCO**, producing two 3-carbon **GP** (glycerate-3-phosphate) molecules.
2. **Reduction Phase:** **ATP** provides energy and **NADPH** supplies reducing power to convert **GP** into **TP** (triose phosphate).
3. **Regeneration & Carbohydrate Synthesis:** Roughly **5 out of 6 TP** molecules regenerate RuBP (using ATP) to keep the cycle turning; **1 out of 6 TP** exits to build **glucose**, sucrose, starch, cellulose, amino acids, and lipids.

#### 4. Limiting Factors & Leaf Adaptations
- **Limiting Factors:** Light intensity, carbon dioxide concentration, and temperature (enzyme RuBisCO denatures above ~40°C).
- **Leaf Adaptations:** Broad lamina (large surface area), thin cross-section (short CO₂ diffusion distance), waxy transparent cuticle, tightly packed **palisade mesophyll** full of chloroplasts, **spongy mesophyll** air spaces, and **stomata** controlled by guard cells.`,
      sourceTag: `${tagPrefix} • Biology: Plant Energetics & Photosynthesis`,
      suggestions: [
        'Explain how limiting factor graphs show light, CO₂, and temperature interactions',
        'How is a chloroplast adapted for light absorption and the Calvin cycle?',
        'Compare photosynthesis and cellular respiration'
      ]
    };
  }

  if (
    q.includes('cell ultra-structure') ||
    q.includes('cell ultrastructure') ||
    q.includes('cell organelles') ||
    (q.includes('cell structure') && q.includes('osmosis')) ||
    (q.includes('organelles') && q.includes('diffusion') && q.includes('osmosis'))
  ) {
    return {
      text: `### Biology: Cell Ultra-Structure, Organelles & Membrane Transport Mechanisms

#### 1. Eukaryotic Cell Organelles & Their Functions
- **Nucleus:** Bounded by a double nuclear envelope with pores; contains **DNA chromatin** controlling protein synthesis/cell division and a **nucleolus** producing ribosomal RNA.
- **Mitochondria:** Double-membrane organelle with folded inner **cristae**; site of aerobic respiration (Krebs cycle & oxidative phosphorylation) generating **ATP**.
- **Ribosomes (80S in eukaryotes / 70S in prokaryotes):** Non-membrane RNA–protein complexes that translate mRNA into polypeptide chains.
- **Rough & Smooth Endoplasmic Reticulum (RER / SER):** RER is studded with ribosomes for secretory protein synthesis/transport; SER synthesises lipids and steroids.
- **Golgi Apparatus:** Modifies, folds, and packages proteins/lipids into **secretory vesicles** (also forms lysosomes).
- **Plant-Specific Structures:** **Cellulose cell wall** (structural turgor support), **large permanent vacuole** (tonoplast maintaining osmotic turgidity), and **chloroplasts** (site of photosynthesis).

#### 2. Membrane Transport Mechanisms (Fluid Mosaic Model)
| Mechanism | Direction & Gradient | Energy (ATP)? | Key Biological Example |
| :--- | :--- | :--- | :--- |
| **Simple Diffusion** | **Down** concentration gradient (High → Low) | **Passive (No ATP)** | O₂ diffusing from alveoli into capillary blood |
| **Facilitated Diffusion** | **Down** gradient via channel/carrier proteins | **Passive (No ATP)** | Glucose & mineral ions crossing lipid bilayer |
| **Osmosis** | **Water** moves from **high water potential (Ψ)** to **low Ψ** across a partially permeable membrane | **Passive (No ATP)** | Water entering plant root hair cells from soil; turgidity vs plasmolysis |
| **Active Transport** | **Against** gradient (Low → High) via carrier pumps | **Active (Requires ATP)** | Root hair cells absorbing NO₃⁻ nitrates; gut glucose co-transport |`,
      sourceTag: `${tagPrefix} • Biology: Cell Biology & Transport`,
      suggestions: [
        'Compare animal and plant cell ultrastructure under electron microscopy',
        'Explain turgidity, flaccidity, and plasmolysis in plant tissues',
        'Contrast prokaryotic and eukaryotic cells'
      ]
    };
  }

  if (q.includes('digestive system') || q.includes('human digestion')) {
    return {
      text: `### Biology: The Human Digestive System — Organs, Enzymes & Absorption

#### 1. Purpose of Digestion
Digestion breaks large, insoluble food polymers (starch, proteins, lipids) into small, soluble monomers (glucose, amino acids, fatty acids & glycerol) that can be absorbed through the gut wall into the bloodstream.

#### 2. Alimentary Canal Region-by-Region Breakdown
1. **Mouth (Ingestion & Mechanical/Chemical Digestion):**
   - Teeth chew food to increase surface area; salivary glands secrete **saliva** containing mucus and **salivary amylase** (pH ~7), hydrolysing **starch → maltose**.
2. **Oesophagus (Swallowing):**
   - Rhythmic contractions of circular and longitudinal smooth muscle (**peristalsis**) push the food bolus down into the stomach.
3. **Stomach (Acid Churning & Protein Digestion):**
   - Gastric pits secrete **Hydrochloric Acid (HCl, pH ~1.5–2)**: kills ingested bacteria and provides optimal acidic pH for **pepsin**, a protease breaking **proteins → polypeptides**.
4. **Duodenum (First Section of Small Intestine):**
   - **Bile** (made in liver, stored in gall bladder) neutralises acidic chyme and **emulsifies fats** into tiny droplets to maximise lipase surface area.
   - **Pancreatic Juice** supplies **pancreatic amylase** (starch → maltose), **trypsin** (proteins → peptides), and **lipase** (fats → fatty acids + glycerol) in alkaline pH ~8.
5. **Ileum (Final Digestion & Nutrient Absorption):**
   - Epithelial enzymes (maltase, peptidases) complete digestion; millions of finger-like **villi** and **microvilli** create massive surface area, thin 1-cell epithelium, dense blood capillaries (for glucose & amino acids), and **lacteals** (for fats).
6. **Colon (Large Intestine) & Rectum:** Reabsorbs remaining water and mineral salts; forms and stores faeces until **egestion** via the anus.`,
      sourceTag: `${tagPrefix} • Biology: Human Nutrition & Digestion`,
      suggestions: [
        'How is a small intestine villus adapted for rapid absorption?',
        'Compare mechanical digestion and chemical enzymatic hydrolysis',
        'Explain how bile emulsification speeds up lipid digestion'
      ]
    };
  }

  if (
    q.includes('primary health care') ||
    q.includes('epidemiology') ||
    (q.includes('pathophysiology') && q.includes('health')) ||
    (q.includes('homeostasis') && q.includes('epidemiology'))
  ) {
    return {
      text: `### Health Sciences & Medicine: Primary Health Care, Epidemiology, Pathophysiology & Homeostasis

#### 1. Primary Health Care (Alma-Ata Principles)
Primary Health Care (PHC) is essential, community-based healthcare made universally accessible through acceptable, scientifically sound, affordable methods:
- **Five Core Pillars:** (1) Equitable access regardless of income/geography; (2) Community participation; (3) Intersectoral collaboration (clean water, sanitation, nutrition, housing); (4) Appropriate technology; (5) Focus on **health promotion and disease prevention** (immunisation, maternal/child care, ORT, malaria control).

#### 2. Epidemiology (Population Disease Dynamics)
- **Incidence:** Number of **new** cases arising in a population at risk over a defined time period (*measures risk/spread velocity*).
- **Prevalence:** Total number of **existing** cases (new + old) at a specific point/period in time (*measures total healthcare burden*).
- **Study Designs & Metrics:** Cross-sectional surveys, Case-Control (**Odds Ratio**), Cohort (**Relative Risk**), and Randomised Controlled Trials (RCTs). **R₀ (Basic Reproduction Number):** Average secondary infections from one case in a susceptible population; herd immunity threshold = *1 − 1/R₀*.

#### 3. Pathophysiology & Cellular Homeostasis
- **Homeostasis:** Dynamic maintenance of internal stability (body temperature ~37°C, blood glucose ~4–7 mmol/L, arterial pH 7.35–7.45, osmotic balance) via **negative feedback loops** (Receptor → Control Centre/Hypothalamus → Effector).
- **Cellular Adaptation & Injury (Pathophysiology):** Cells respond to stress via hypertrophy, hyperplasia, atrophy, or metaplasia; persistent hypoxia, toxins, or pathogens trigger ATP depletion, membrane failure, reversible swelling, or irreversible **necrosis/apoptosis**, driving systemic clinical inflammation and organ dysfunction.`,
      sourceTag: `${tagPrefix} • Medicine & Health Sciences: PHC, Epidemiology & Homeostasis`,
      suggestions: [
        'Calculate Incidence Rate and Odds Ratio from a 2x2 epidemiological table',
        'Explain negative feedback control of blood glucose via insulin and glucagon',
        'Contrast reversible cellular injury vs apoptosis and necrosis'
      ]
    };
  }

  if (
    (q.includes('mitosis') && q.includes('meiosis')) ||
    q.includes('dna replication')
  ) {
    return {
      text: `### Biology: Mitosis, Meiosis, DNA Replication & Cellular Energetics

#### 1. Semi-Conservative DNA Replication (Interphase — S Phase)
1. **DNA Helicase** unwinds the double helix by breaking hydrogen bonds between complementary bases (**A=T**, **C≡G**).
2. Each original strand acts as a **template**; free DNA nucleotides align by complementary base pairing.
3. **DNA Polymerase** joins adjacent nucleotides via phosphodiester bonds (5'→3' direction), yielding two identical DNA molecules each containing one parental strand and one newly synthesised strand.

#### 2. Mitosis vs Meiosis Comparison
| Feature | Mitosis (Somatic Growth & Repair) | Meiosis (Gamete Production & Variation) |
| :--- | :--- | :--- |
| **Divisions & Products** | 1 nuclear division → **2 identical diploid (2n)** cells | 2 divisions (Meiosis I & II) → **4 genetically unique haploid (n)** gametes |
| **Stages** | **Prophase → Metaphase → Anaphase → Telophase** | **PMAT I** (homologous pairs separate) + **PMAT II** (sister chromatids separate) |
| **Genetic Variation** | None (clones unless mutation occurs) | **Crossing over (chiasmata)** in Prophase I + **Independent assortment** in Metaphase I |

#### 3. Link to Cellular Respiration (ATP Supply for Division)
Active chromosome movement along spindle fibres requires **ATP** generated by **glycolysis** (cytoplasm, net 2 ATP), the **Krebs cycle** (mitochondrial matrix), and **oxidative phosphorylation** (cristae electron transport chain, yielding ~32–34 ATP).`,
      sourceTag: `${tagPrefix} • Biology: Cell Division, Genetics & Respiration`,
      suggestions: [
        'Explain how crossing over and independent assortment create variation',
        'Outline the 4 stages of aerobic respiration and ATP yield',
        'Contrast leading vs lagging strand synthesis in DNA replication'
      ]
    };
  }

  // -------------------------------------------------------------------------
  // 5. COMPUTER SCIENCE, SOFTWARE ENGINEERING & DESIGN TECHNOLOGY
  // -------------------------------------------------------------------------
  if (
    q.includes('solid') ||
    q.includes('quantization') ||
    q.includes('object-oriented') ||
    q.includes('big-o')
  ) {
    return {
      text: `### Computer Science & Software Engineering: SOLID OOP Principles, Big-O Complexity & 4-Bit Quantization

#### 1. The Five SOLID Object-Oriented Design Principles
1. **S — Single Responsibility Principle (SRP):** A class or module should have **one and only one reason to change** (e.g. separating *InvoiceCalculator* from *InvoicePdfPrinter*).
2. **O — Open/Closed Principle (OCP):** Software entities should be **open for extension, closed for modification** — add new payment gateways via an *IPaymentProcessor* interface without rewriting checkout logic.
3. **L — Liskov Substitution Principle (LSP):** Subtypes must be cleanly substitutable for their base types without breaking expected invariants (e.g. avoid making *Square* inherit from mutable *Rectangle* if independent width/height setters break).
4. **I — Interface Segregation Principle (ISP):** Prefer small, focused interfaces (*Printable*, *Scannable*) over bloated "god" interfaces so clients aren't forced to implement unused methods.
5. **D — Dependency Inversion Principle (DIP):** High-level business policy should depend on **abstractions (interfaces)**, not concrete low-level database/HTTP drivers.

#### 2. Algorithm Time Complexity (Big-O Notation)
Describes asymptotic worst-case runtime growth as input size *n → ∞*:
- **O(1)** Constant (hash-table lookup) < **O(log n)** Logarithmic (binary search) < **O(n)** Linear (array scan) < **O(n log n)** Linearithmic (Merge Sort / Quick Sort average) < **O(n²)** Quadratic (Bubble/Insertion Sort) < **O(2ⁿ)** Exponential.

#### 3. Neural Network 4-Bit Quantization (Edge & Offline AI Deployment)
- **Concept:** Compresses neural network weights from **32-bit / 16-bit floating point (FP32/FP16)** down to **4-bit integers (INT4 — 16 discrete levels)**, cutting model memory footprint by **~75% vs FP16** and speeding up memory-bandwidth-bound token generation.
- **Affine Mapping Formula:** *w_quant = clamp(round(w ÷ s) + z, 0, 15)* with dequantisation *ŵ = s · (w_quant − z)* using **group-wise scale factors (*s*)** (e.g. per block of 32 or 64 weights) and techniques like **Q4_K_M / AWQ / GPTQ** to preserve critical salient weights and minimise accuracy loss.`,
      sourceTag: `${tagPrefix} • Computer Science: OOP Architecture, Algorithms & AI Quantization`,
      suggestions: [
        'Give a TypeScript or Python code example demonstrating Dependency Inversion',
        'Compare Merge Sort vs Quick Sort in time and space complexity',
        'Compare Symmetric vs Asymmetric quantization in INT4/INT8'
      ]
    };
  }

  if (
    q.includes('logic gate') ||
    q.includes('binary conversion') ||
    q.includes('computational thinking') ||
    q.includes('computer architecture') ||
    q.includes('data security') ||
    q.includes('programming paradigms')
  ) {
    return {
      text: `### Computer Science: Logic Gates, Binary Representation, Architecture & Data Security

#### 1. Fundamental Logic Gates & Truth Tables (Inputs A, B → Output Y)
- **AND Gate (Y = A · B):** Output is **1 ONLY when both A = 1 and B = 1** (*0·0=0, 0·1=0, 1·0=0, 1·1=1*).
- **OR Gate (Y = A + B):** Output is **1 when A = 1 OR B = 1 (or both)** (*0+0=0, 0+1=1, 1+0=1, 1+1=1*).
- **NOT Gate / Inverter (Y = Ā):** Inverts a single input (*0 → 1, 1 → 0*).
- **NAND & NOR (Universal Gates):** Inverted AND (*Ā·B̄* whole bar) and inverted OR; any Boolean circuit can be built exclusively from NAND gates.

#### 2. Binary Number System & Conversion
- Each bit position represents a power of 2: **128 | 64 | 32 | 16 | 8 | 4 | 2 | 1**.
- *Worked Example (Denary → 8-bit Binary):* Convert **45** to binary → *32 + 8 + 4 + 1 = **00101101₂***.
- **Two's Complement:** Represents negative integers by inverting all bits and adding 1 (used in CPU arithmetic).

#### 3. Von Neumann Computer Architecture & Programming Paradigms
- **CPU Components:** **Control Unit (CU)** decodes instructions, **ALU** executes arithmetic/logic operations, and **Registers (PC, MAR, MDR, CIR, ACC)** hold active addresses/data during the **Fetch–Decode–Execute cycle**.
- **Programming Paradigms:** Procedural (sequential routines), Object-Oriented (encapsulation, inheritance, polymorphism), and Functional (pure immutable functions).

#### 4. Cybersecurity & Data Security
- **CIA Triad:** **Confidentiality** (AES/TLS encryption, access control), **Integrity** (SHA-256 hashing, input validation, backups), **Availability** (redundancy, DDoS mitigation, UPS).`,
      sourceTag: `${tagPrefix} • Computer Science: Systems, Logic & Security`,
      suggestions: [
        'Construct a truth table for (A AND B) OR (NOT C)',
        'Explain the Fetch-Decode-Execute cycle step by step',
        'Compare symmetric AES encryption with asymmetric RSA encryption'
      ]
    };
  }

  if (
    q.includes('design process') ||
    q.includes('orthographic projection') ||
    q.includes('idmec') ||
    q.includes('sustainable construction') ||
    q.includes('engineering design tolerances')
  ) {
    return {
      text: `### Design & Technology / Engineering: Design Process, Technical Drawing & Mechanical Systems

#### 1. Stages of the Structured Design Process (IDMEC Framework)
1. **Problem Identification & Design Brief:** Define user needs, constraints (cost, materials, safety), and clear performance criteria (**Investigate**).
2. **Research & Analysis:** Study existing solutions, ergonomics, anthropometrics, and material properties.
3. **Specification & Ideation (Design):** Sketch multiple annotated freehand concepts; evaluate against the design specification to pick the optimal design.
4. **Working Drawings (Orthographic Projection):** Produce scale **First-Angle or Third-Angle Orthographic views** (Front Elevation, Plan/Top View, End Elevation) with hidden detail lines, centre lines, and accurate tolerances (**±mm limits and fits**).
5. **Prototyping & Manufacture (Make):** Measure, mark out, cut, join, and finish using strict **workshop PPE and machine safety protocols**.
6. **Testing & Evaluation (Evaluate & Communicate):** Test prototype against every original specification criterion and propose evidence-based improvements.

#### 2. Mechanical Systems, Sustainable Materials & Tolerances
- **Levers (Classes 1, 2, 3), Gears & Hydraulics:** *Mechanical Advantage = Load ÷ Effort*; *Velocity Ratio = Distance moved by Effort ÷ Distance moved by Load*; Hydraulics multiply force via Pascal's Principle (*F₁/A₁ = F₂/A₂*).
- **Sustainable Construction & Tolerances:** Low-embodied-carbon materials (FSC timber, recycled steel, fly-ash blended cement, compressed earth blocks) paired with ISO **engineering tolerances** (clearance, transition, and interference fits) ensuring interchangeable part assembly.`,
      sourceTag: `${tagPrefix} • Design, Engineering & Technical Technology`,
      suggestions: [
        'Compare First-Angle vs Third-Angle Orthographic Projection symbols',
        'Calculate Velocity Ratio and Mechanical Advantage of a compound gear train',
        'Explain clearance vs interference fits in engineering machining'
      ]
    };
  }

  // -------------------------------------------------------------------------
  // 6. ECONOMICS, ACCOUNTING & BUSINESS ADMINISTRATION
  // -------------------------------------------------------------------------
  if (
    q.includes('ias 7') ||
    q.includes('cash flow statement') ||
    q.includes('balance sheet') ||
    q.includes('profitability ratio') ||
    q.includes('financial statement analysis') ||
    q.includes('company financial reporting') ||
    q.includes('double-entry') ||
    q.includes('double entry') ||
    q.includes('trial balance') ||
    q.includes('accounting equation')
  ) {
    return {
      text: `### Accounting & Financial Reporting: Balance Sheet, Double-Entry & IAS 7 Cash Flow Statements

#### 1. Accounting Equation & Double-Entry Bookkeeping
- **Accounting Equation:** **Assets = Owner's Equity (Capital) + Liabilities** (*A = O + L*).
- **Double-Entry Principle:** Every transaction has equal **Debit (Dr)** and **Credit (Cr)** effects:
  - **DEAD CLIC Rule:** **D**ebit to increase **E**xpenses, **A**ssets, **D**rawings | **C**redit to increase **L**iabilities, **I**ncome, **C**apital.
- **Trial Balance:** Lists all ledger debit and credit balances at period end; Total Debits must equal Total Credits to check arithmetical posting accuracy before preparing financial statements.

#### 2. The Balance Sheet (Statement of Financial Position)
Reports what a business owns and owes **at a specific reporting date**:
1. **Non-Current Assets:** Property, Plant & Equipment (Cost minus Accumulated Depreciation = Carrying Amount).
2. **Current Assets:** Inventories, Trade Receivables, Prepayments, Cash & Cash Equivalents.
3. **Equity:** Share Capital / Capital + Retained Earnings.
4. **Non-Current & Current Liabilities:** Long-term loans, Trade Payables, Accruals, Bank Overdraft.
*(Total Assets = Total Equity + Total Liabilities).*

#### 3. IAS 7 Statement of Cash Flows (Three Mandatory Sections)
Explains how cash and cash equivalents changed during the accounting period:
1. **Cash Flows from Operating Activities (Indirect Method):** Start with Profit Before Tax → add back non-cash **Depreciation** & loss on disposal → adjust for working capital (**↑ Inventory / Receivables = cash outflow (−)**; **↑ Payables = cash inflow (+)**) → subtract interest & income taxes paid.
2. **Cash Flows from Investing Activities:** Cash spent purchasing non-current assets (−) or received from selling fixed assets (+), plus interest/dividends received.
3. **Cash Flows from Financing Activities:** Cash inflows from issuing shares or new long-term loans (+); outflows from loan repayments or dividends paid (−).

#### 4. Key Financial Analysis Ratios
- **Gross Profit Margin** = *(Gross Profit ÷ Revenue) × 100%*
- **ROCE (Return on Capital Employed)** = *(Operating Profit ÷ (Equity + Non-Current Liabilities)) × 100%*
- **Current Ratio** = *Current Assets ÷ Current Liabilities* (benchmark ~1.5–2.0 : 1); **Acid Test** = *(Current Assets − Inventory) ÷ Current Liabilities*.`,
      sourceTag: `${tagPrefix} • Accounting & Financial Reporting (IAS 7 & Financial Statements)`,
      suggestions: [
        'Walk through an Indirect Method Operating Cash Flow reconciliation step by step',
        'Explain 6 errors not revealed by a Trial Balance',
        'Interpret Current Ratio vs Acid-Test Ratio for liquidity analysis'
      ]
    };
  }

  if (
    q.includes('perfect competition') ||
    q.includes('oligopoly') ||
    q.includes('monopoly') ||
    q.includes('market structure') ||
    q.includes('supply and demand') ||
    q.includes('price determination') ||
    q.includes('consumer surplus')
  ) {
    return {
      text: `### Economics: Supply, Demand, Price Determination & Market Structures

#### 1. Supply, Demand & Market Equilibrium
- **Law of Demand:** Inverse relationship between price and quantity demanded (*ceteris paribus*), producing a downward-sloping demand curve. Non-price factors (income, tastes, substitute prices, population) **shift** the entire demand curve.
- **Law of Supply:** Direct relationship between price and quantity supplied (higher prices raise profitability), producing an upward-sloping supply curve. Non-price factors (input costs, technology, subsidies/taxes) **shift** the supply curve.
- **Equilibrium:** Occurs where *Q_d = Q_s*. Above equilibrium creates **excess supply (surplus)** pushing prices down; below equilibrium creates **excess demand (shortage)** bidding prices up.

#### 2. Comparison of Market Structures
| Dimension | Perfect Competition | Monopoly | Oligopoly |
| :--- | :--- | :--- | :--- |
| **Number of Firms** | Very many small firms | Single dominant seller | A few large interdependent firms |
| **Product Type** | Homogeneous (identical) | Unique (no close substitutes) | Homogeneous (oil) OR differentiated (telecoms, cars) |
| **Barriers to Entry** | **None** (free entry & exit) | **Very High** (patents, legal licences, natural economies of scale) | **High** (huge capital, brand loyalty, scale) |
| **Pricing Power** | **Price Taker** (horizontal D = AR = MR) | **Price Maker** (downward-sloping AR > MR) | **Price Rigidity / Interdependence** (kinked demand curve or collusion/cartels) |
| **Long-Run Profit** | Normal profit only (*P = min ATC*) | Supernormal profit persists | Supernormal profit possible |
| **Efficiency** | Allocatively (*P = MC*) & productively efficient | Deadweight welfare loss (*P > MC*) | Economies of scale & R&D innovation, risk of cartel abuse |

#### 3. Profit Maximisation & Welfare
- All profit-maximising firms produce at output where **Marginal Cost equals Marginal Revenue (MC = MR)** (provided price covers average variable cost in the short run).
- **Consumer Surplus** is the area below the demand curve above equilibrium price; **Producer Surplus** is the area above the supply curve below equilibrium price.`,
      sourceTag: `${tagPrefix} • Economics: Microeconomics & Market Structures`,
      suggestions: [
        'Draw and explain the kinked demand curve model in oligopoly',
        'Contrast productive efficiency vs allocative efficiency',
        'Explain natural monopoly regulation using marginal vs average cost pricing'
      ]
    };
  }

  if (
    q.includes('swot') ||
    q.includes('pestle') ||
    q.includes('five forces') ||
    q.includes('ansoff') ||
    q.includes('strategic management')
  ) {
    return {
      text: `### Business & Strategic Management: SWOT, PESTLE, Porter's Five Forces & Ansoff Matrix

#### 1. Internal & Macro-Environmental Audit (SWOT + PESTLE)
- **SWOT Analysis:**
  - *Internal Controls:* **S**trengths (proprietary IP, strong balance sheet, brand equity) vs **W**eaknesses (high debt, skill gaps, supply bottlenecks).
  - *External Environment:* **O**pportunities (emerging digital markets, trade agreements) vs **T**hreats (new entrants, inflation, regulatory shifts).
- **PESTLE Framework (External Macro Scanning):** **P**olitical (taxation, stability), **E**conomic (exchange/interest rates, GDP), **S**ocial (demographics, consumer habits), **T**echnological (AI automation, R&D), **L**egal (employment, IP & competition law), **E**nvironmental (carbon targets, sustainability).

#### 2. Industry Structure Analysis: Porter's Five Forces
Determines long-run industry profitability and competitive intensity:
1. **Threat of New Entrants:** Driven by capital requirements, economies of scale, and regulatory licences.
2. **Bargaining Power of Buyers:** High when buyers are concentrated, switching costs are low, and products are undifferentiated.
3. **Bargaining Power of Suppliers:** High when inputs are scarce or controlled by monopoly suppliers.
4. **Threat of Substitutes:** Caps prices when alternative products satisfy the same customer need cleanly.
5. **Competitive Rivalry Among Existing Firms:** Intensifies with slow market growth, high fixed costs, and low product differentiation.

#### 3. Corporate Growth Strategy: Ansoff Growth Matrix
| Growth Strategy | Product | Market | Relative Risk Profile |
| :--- | :--- | :--- | :--- |
| **Market Penetration** | Existing | Existing | Lowest risk (discounts, loyalty campaigns, higher market share) |
| **Market Development** | Existing | New | Moderate risk (exporting, new geographic/demographic segments) |
| **Product Development** | New | Existing | Moderate risk (product upgrades, R&D launches to current buyers) |
| **Diversification** | New | New | Highest risk (entering unfamiliar industries/technologies) |`,
      sourceTag: `${tagPrefix} • Business Studies & Strategic Management`,
      suggestions: [
        'Apply Porter’s Five Forces to the mobile telecommunications industry',
        'Contrast Porter’s Cost Leadership vs Differentiation generic strategies',
        'Explain Related vs Unrelated Diversification in the Ansoff Matrix'
      ]
    };
  }

  if (q.includes('gnp') && q.includes('hdi')) {
    return {
      text: `### Development Studies & Economics: GNP vs HDI & Economic Diversification

#### 1. Gross National Product (GNP) / GNI vs Human Development Index (HDI)
- **GNP (Gross National Product):** Measures total monetary income earned by a country's citizens and nationally owned enterprises domestically and abroad in one year (*GDP + Net Property Income from Abroad*). **Limitation:** It is purely an economic/monetary average that ignores income inequality, unpaid care, environmental degradation, health, and education.
- **HDI (Human Development Index — UN composite score from 0 to 1):** Combines **three equally weighted dimensions**:
  1. **Long & Healthy Life:** Life expectancy at birth.
  2. **Knowledge / Education:** Mean years of schooling (adults) and expected years of schooling (children).
  3. **Decent Standard of Living:** GNI per capita adjusted for Purchasing Power Parity (PPP $).
- *Key Distinction:* A country with high mineral export GNP can still have a moderate HDI if wealth is unevenly distributed or public healthcare/schooling lags.

#### 2. Economic Diversification${isBw ? ' & Vision 2036 in Botswana' : ''}
- Over-reliance on a single primary commodity exposes an economy to global price shocks and eventual resource depletion.
- **Diversification Pillars:** Expanding manufacturing/mineral beneficiation (cutting/polishing rather than raw exports), climate-smart commercial agriculture & agro-processing, financial/ICT services, eco-tourism, and renewable solar energy — creating skilled jobs and resilient non-resource tax revenues${isBw ? ' in alignment with **Botswana’s Vision 2036** pillar of *Sustainable Economic Development*' : ''}.`,
      sourceTag: `${tagPrefix} • Development Studies & Macroeconomics`,
      suggestions: [
        'Why can two countries with identical GDP per capita have very different HDI scores?',
        'How does mineral beneficiation add domestic value to exports?',
        'Explain Rostow’s Stages of Growth vs Dependency Theory'
      ]
    };
  }

  if (q.includes('pula fund') || (q.includes('dutch disease') && q.includes('sacu'))) {
    return {
      text: `### Economics (Botswana & Southern Africa): The Pula Fund, SACU & Avoiding Dutch Disease

#### 1. What is "Dutch Disease"?
- When a massive natural-resource boom (e.g. diamonds or oil) causes huge foreign-exchange inflows, the domestic currency **appreciates** in real terms, making non-mining exports (manufacturing, beef, horticulture) artificially expensive on world markets and crowding out other productive sectors.

#### 2. How the Pula Fund Protects Botswana's Economy
1. **Sovereign Wealth & Sterilisation Buffer:** Established in 1994 and managed by the **Bank of Botswana**, the Pula Fund invests surplus diamond export revenues offshore in long-term foreign-currency equities and bonds.
2. **Preventing Exchange-Rate Overvaluation:** Keeping windfall forex invested abroad stops excess domestic Pula liquidity from overheating inflation or excessively appreciating the exchange rate.
3. **Intergenerational Equity & Budget Smoothing:** Preserves wealth from finite diamond reserves for future generations and funds counter-cyclical public infrastructure when commodity prices dip.

#### 3. Role of SACU (Southern African Customs Union)
- Comprises **Botswana, South Africa, Namibia, Eswatini, and Lesotho** with a Common External Tariff and duty-free internal movement of goods.
- **Fiscal Stabilisation:** SACU customs/excise revenue-sharing receipts form a major **non-mineral government revenue stream**, reducing fiscal over-dependence on diamond royalties while supporting regional value-chain trade.`,
      sourceTag: `${tagPrefix} • Economics: Sovereign Wealth, SACU & Resource Management`,
      suggestions: [
        'Compare the Pula Fund with other sovereign wealth funds globally',
        'Explain Botswana’s crawling-band exchange rate regime',
        'How does Vision 2036 diversify Botswana beyond diamonds?'
      ]
    };
  }

  if (q.includes('history of money') && (q.includes('needs') || q.includes('ems') || q.includes('entrepreneurs'))) {
    return {
      text: `### Economic & Management Sciences (EMS): History of Money, Needs vs Wants, Entrepreneurs & Budgets

#### 1. Evolution & Functions of Money
- **Bartering Limitations:** Before money, people swapped goods directly, requiring a *"double coincidence of wants"* alongside divisibility and storage problems.
- **Historical Stages:** Commodity money (cattle, salt, cowrie shells, gold/silver coins) → Paper banknotes backed by bullion → Modern **fiat currency** & **electronic money** (EFT, debit/credit cards, mobile wallets).
- **Four Core Functions:** Medium of exchange, unit of account (measure of value), store of value, and standard of deferred payment.

#### 2. Needs vs Wants & Economic Scarcity
- **Needs:** Essential items required for human survival and basic dignity (nutritious food, clean water, basic shelter, clothing, primary healthcare).
- **Wants:** Desires beyond survival shaped by lifestyle and preferences (luxury smartphones, designer clothing, holidays). Because resources are **scarce** while wants are unlimited, households face **opportunity cost** whenever making choices.

#### 3. Entrepreneurship & Household/Personal Budgets
- **Entrepreneur:** An innovator who identifies market gaps, combines the factors of production (Land, Labour, Capital), bears calculated financial risk, and creates jobs for profit.
- **Personal Budget Formula:** **Income − Expenses = Surplus / (Deficit)**. Prioritise fixed essential needs first, maintain an emergency savings allocation (**"Pay yourself first"**), and avoid high-interest debt on non-essential wants.`,
      sourceTag: `${tagPrefix} • Economic & Management Sciences (EMS)`,
      suggestions: [
        'Give 5 characteristics of a successful entrepreneur',
        'Create a sample monthly household budget showing surplus vs deficit',
        'Explain opportunity cost with an everyday student example'
      ]
    };
  }

  // -------------------------------------------------------------------------
  // 7. GEOGRAPHY, AGRICULTURE & ENVIRONMENTAL SCIENCE
  // -------------------------------------------------------------------------
  if (q.includes('storm hydrograph') || q.includes('drainage basin') || q.includes('flood management')) {
    return {
      text: `### Geography: Drainage Basin Hydrology, Storm Hydrographs & Flood Management

#### 1. The Drainage Basin as an Open Hydrological System
- **Inputs:** Precipitation (rain, sleet, snow).
- **Stores:** Interception (vegetation), surface storage, soil moisture, and **groundwater (aquifers)**.
- **Transfers / Flows:** Stemflow, **infiltration**, percolation, **overland flow (surface runoff)**, throughflow, and baseflow.
- **Outputs:** River channel discharge, **evaporation**, and **transpiration** (evapotranspiration).

#### 2. Interpreting a Storm Hydrograph
Graphs river **discharge (m³/s)** and rainfall (mm) over time after a storm event:
- **Peak Rainfall to Peak Discharge = Lag Time:** Faster lag times occur in steep, impermeable, deforested, or urbanised basins (**"flashy" hydrograph** with steep rising limb and high flood risk). Gentle slopes, permeable rock (chalk/sandstone), and dense forests increase interception/infiltration, yielding a **flat/subdued hydrograph** with longer lag time.
- **Baseflow vs Stormflow:** Baseflow is slow groundwater contribution; stormflow is rapid overland flow + throughflow.

#### 3. River & Sustainable Flood Management
- **Hard Engineering:** Dams/reservoirs (regulate discharge downstream), artificial **levees/embankments**, channelisation (straightening/dredging), and flood relief channels — effective locally but expensive and can accelerate flooding downstream.
- **Soft / Sustainable Engineering:** **Afforestation** in upper catchments (increases interception & lag time), **floodplain zoning** (restricting building near high-risk zones), wetland restoration, and early flood warning systems.`,
      sourceTag: `${tagPrefix} • Geography: Hydrology & Fluvial Management`,
      suggestions: [
        'Compare a flashy urban hydrograph with a forested rural hydrograph',
        'Evaluate hard engineering vs soft engineering flood defences',
        'Explain river erosion processes: hydraulic action, abrasion, attrition, solution'
      ]
    };
  }

  if (
    q.includes('river erosion') ||
    (q.includes('waterfalls') && q.includes('gorges')) ||
    q.includes('river profile landforms') ||
    q.includes('topographic mapwork')
  ) {
    return {
      text: `### Geography: Drainage Basins, River Erosion Landforms & Topographic Map Skills

#### 1. Four Processes of River Erosion
1. **Hydraulic Action:** Force of fast-moving water compressing air inside riverbank cracks, loosening rock.
2. **Abrasion (Corrasion):** Suspended pebbles and sand scraping and grinding away the bed and banks.
3. **Attrition:** Carried rocks colliding with each other, breaking into smaller, smoother, rounded pebbles.
4. **Solution (Corrosion):** Mildly acidic river water chemically dissolving soluble rocks like limestone.

#### 2. Upper-Course Erosion Landforms (Waterfalls, Plunge Pools & Gorges)
1. A river flows over a band of **hard resistant rock** overlying **softer less-resistant rock**.
2. Differential erosion wears away the softer underlying rock faster via hydraulic action and abrasion, creating a vertical step and **undercutting** a deep **plunge pool** at the base.
3. The unsupported **hard cap rock** eventually collapses into the plunge pool; repeated collapse causes the waterfall to **retreat upstream**, carving a steep-sided narrow valley called a **gorge**.

#### 3. Middle & Lower Course Landforms (Meanders, Oxbow Lakes & Deltas)
- **Meanders & Oxbow Lakes:** Fastest flow (**thalweg**) hits the outside bend causing erosion (forming a **river cliff**); slower flow on the inside bend causes deposition (forming a **slip-off slope**). Over time, neck erosion breaks through during a flood, sealing the abandoned loop into an **oxbow lake**.
- **Topographic Mapwork (1:50,000):** Use **4-figure grid references** for 1 km² squares and **6-figure grid references** (Eastings first, then Northings) for 100 m precision; measure true straight-line distance in cm × 0.5 km, and read **contour intervals** (close contours = steep slope; V-shaped contours pointing upstream = valley).`,
      sourceTag: `${tagPrefix} • Geography: Fluvial Landforms & Mapwork`,
      suggestions: [
        'Draw the 5 sequential steps forming an oxbow lake',
        'How do you calculate gradient between two spot heights on a 1:50,000 map?',
        'Contrast interlocking spurs with floodplains and natural levees'
      ]
    };
  }

  if (q.includes('climate change') || q.includes('greenhouse')) {
    return {
      text: `### Geography & Environmental Science: Climate Change — Causes, Greenhouse Effect & Impacts

#### 1. Natural vs Enhanced Greenhouse Effect
- **Mechanism:** Short-wave incoming solar radiation passes through the atmosphere and warms Earth's surface; Earth emits long-wave **infrared radiation** back toward space. Greenhouse gases (**Carbon Dioxide CO₂**, **Methane CH₄**, **Nitrous Oxide N₂O**, and water vapour) absorb and re-radiate part of this infrared heat downward, keeping Earth habitable (~15°C average).
- **Enhanced Greenhouse Effect (Global Warming):** Human activities elevate greenhouse gas concentrations far above pre-industrial levels, trapping excess thermal energy and destabilising global climate systems.

#### 2. Major Causes of Climate Change
1. **Burning Fossil Fuels (Coal, Oil, Natural Gas):** Largest source of anthropogenic **CO₂** from electricity generation, industry, and transport.
2. **Deforestation & Land-Use Change:** Clearing forests eliminates vital **carbon sinks** while burning/decay releases stored carbon.
3. **Intensive Agriculture & Livestock:** Cattle enteric fermentation and flooded rice paddies release potent **methane (CH₄)**; nitrogenous fertilisers emit **N₂O**.

#### 3. Observed Effects & Mitigation/Adaptation Strategies
- **Impacts:** Rising global surface temperatures, melting polar ice caps/glaciers and thermal ocean expansion driving **sea-level rise**, more frequent severe droughts (threatening food security), intense tropical cyclones, and coral bleaching.
- **Mitigation (Reducing Emissions):** Transitioning to solar, wind, and hydro renewables, mass afforestation, energy efficiency, and international climate agreements (Paris Agreement).
- **Adaptation:** Drought-tolerant crops (sorghum/millet), conservation agriculture, flood barriers, and efficient drip irrigation.`,
      sourceTag: `${tagPrefix} • Geography & Science: Climate Change`,
      suggestions: [
        'Contrast mitigation vs adaptation responses to climate change',
        'Compare the global warming potential of methane vs carbon dioxide',
        'How do ice cores and tree rings provide evidence of past climates?'
      ]
    };
  }

  if (
    q.includes('5 natural farming regions') ||
    (q.includes('natural farming regions') && q.includes('nitrogen cycle'))
  ) {
    return {
      text: `### ${isZim ? 'ZIMSEC ' : ''}Agriculture: Zimbabwe's 5 Natural Farming Regions & The Agricultural Nitrogen Cycle

#### 1. Zimbabwe's 5 Natural Farming Regions (Agro-Ecological Zones)
- **Region I (Specialised & Diversified Farming):** High rainfall (>1,000 mm/year), cool Eastern Highlands (Nyanga, Chimanimani, Chipinge). Ideal for **tea, coffee, forestry, deciduous fruit, and intensive dairy**.
- **Region II (Intensive Farming):** Reliable summer rainfall (750–1,000 mm/year), Harare, Marondera, Bindura, Chinhoyi. Prime belt for **maize, tobacco, soya beans, wheat, and intensive beef/dairy**.
- **Region III (Semi-Intensive Farming):** Moderate rainfall (650–800 mm/year) with mid-season dry spells (Gweru, Kwekwe, Kadoma). Suited to **drought-tolerant maize hybrids, cotton, groundnuts, and semi-intensive livestock**.
- **Region IV (Semi-Extensive Farming):** Low rainfall (450–650 mm/year), frequent seasonal droughts (Bulawayo, Masvingo, Gwanda). Suited to **sorghum, pearl millet, cowpeas, and semi-extensive cattle ranching**.
- **Region V (Extensive Farming):** Very low, erratic rainfall (<450 mm/year), hot Lowveld & Zambezi valleys (Beitbridge, Chiredzi, Hwange). Suited to **extensive cattle/goat ranching, wildlife management**, and **irrigated sugarcane/citrus** (Triangle & Hippo Valley).

#### 2. The Agricultural Nitrogen Cycle
Plants cannot absorb atmospheric nitrogen gas (**N₂**, 78% of air) directly and depend on microbial transformations into **nitrates (NO₃⁻)** and ammonium (**NH₄⁺**):
1. **Nitrogen Fixation:** *Rhizobium* bacteria in legume root nodules (groundnuts, beans, cowpeas) and lightning convert atmospheric *N₂ → NH₃/NO₃⁻*.
2. **Nitrification:** Aerobic soil bacteria convert ammonium into nitrites (*Nitrosomonas*: *NH₄⁺ → NO₂⁻*) and then usable nitrates (*Nitrobacter*: *NO₂⁻ → NO₃⁻*).
3. **Assimilation:** Crop roots absorb nitrates via active transport to synthesise amino acids and plant proteins.
4. **Ammonification (Decay):** Saprophytic decomposers break down dead plant matter and animal manure/urea back into ammonium compounds.
5. **Denitrification:** In poorly aerated, **waterlogged** soils, anaerobic *Pseudomonas* bacteria convert useful nitrates back into useless **N₂ gas** (prevented by good soil drainage).`,
      sourceTag: `ZIMSEC ${level} Agriculture • Agro-Ecology & Nitrogen Cycle`,
      suggestions: [
        'Which farming region has Chiredzi and why is irrigation essential there?',
        'How does crop rotation with legumes naturally improve soil nitrates?',
        'How do farmers prevent denitrification in clay soils?'
      ]
    };
  }

  if (
    q.includes('soil types') ||
    (q.includes('sand') && q.includes('clay') && q.includes('loam'))
  ) {
    return {
      text: `### Agriculture & Soil Science: Sand, Clay & Loam Soil Properties

#### 1. Comparison of the Three Main Soil Types
| Property | Sandy Soil | Clay Soil | Loam Soil (Ideal Agriculture) |
| :--- | :--- | :--- | :--- |
| **Particle Size** | Large coarse particles (0.02–2.0 mm) | Microscopic plate-like particles (<0.002 mm) | Balanced mix (~40% sand, 40% silt, 20% clay + humus) |
| **Air Spaces & Aeration** | Large pore spaces; excellent aeration | Tiny pore spaces; poor aeration when wet | Optimal macro- & micro-pores; ideal root oxygen |
| **Water Drainage & Retention** | Rapid drainage; dries out quickly (low retention) | Very slow drainage; high retention, easily **waterlogged** | Retains adequate moisture while draining excess |
| **Nutrient Holding (Leaching)** | Low fertility; nutrients wash away quickly (**high leaching**) | High mineral reserve (negatively charged clay holds cations) | High fertility sustained by humus & mineral balance |
| **Workability (Tilth)** | Light, easy to plough anytime | Heavy: sticky when wet, hard cracked clods when dry | Crumb structure; easy to till across seasons |

#### 2. Crop Suitability & Soil Management
- **Sandy Soil:** Best for root/tuber crops (groundnuts, sweet potatoes, cassava) — improve with **compost, kraal manure, and mulching** to boost water/nutrient retention.
- **Clay Soil:** Suited to shallow-rooted crops and paddy rice when drained — improve with **agricultural lime** (flocculates clay crumbs), **ridge-and-furrow drainage**, and organic matter.
- **Loam Soil:** Premier farming soil supporting almost all crops (maize, vegetables, legumes, wheat).`,
      sourceTag: `${tagPrefix} • Agriculture: Soil Texture, Fertility & Management`,
      suggestions: [
        'Explain how organic humus improves both sandy and clay soils',
        'What are the differences between soil texture and soil structure?',
        'Explain how soil pH affects nutrient availability and crop growth'
      ]
    };
  }

  if (
    q.includes('soil ph') ||
    (q.includes('liming') && (q.includes('crop rotation') || q.includes('erosion')))
  ) {
    return {
      text: `### Agriculture: Soil pH Correction (Liming), Crop Rotation & Soil Erosion Control

#### 1. Soil pH Scale & Correction by Liming
- **Meaning & Optimal Range:** **Soil pH** measures the acidity or alkalinity of soil solution on a **0–14 scale** (pH **7.0** is neutral; below 7 is acidic; above 7 is alkaline). Most arable crops (maize, groundnuts, soya, vegetables) grow best at **pH 5.5–7.0**, where essential nutrients and beneficial soil microbes (*Rhizobium*, nitrifying bacteria) remain active.
- **Why Soils Become Acidic:** Heavy rainfall leaches basic calcium and magnesium ions (**Ca²⁺, Mg²⁺**), continuous use of ammonium fertilisers releases H⁺ ions, and organic decay produces weak acids.
- **Liming Neutralisation:** Farmers apply **agricultural lime** — **calcium carbonate / ground limestone (CaCO₃)**, **dolomitic lime (CaMg(CO₃)₂)**, or **quicklime / slaked lime (CaO / Ca(OH)₂)** — before planting. Lime neutralises excess hydrogen ions (*H⁺*), raises soil pH, unlocks locked phosphorus, and flocculates clay particles into stable soil crumbs. *(Excessively alkaline soils can be lowered with elemental sulphur or acidic organic compost).*

#### 2. Principles & Benefits of Crop Rotation
- **How Rotation Works:** Growing different crop families sequentially on the same plot over **3–4 seasons** rather than monoculture (e.g., **Year 1:** Legumes like groundnuts/beans → **Year 2:** Heavy-feeding cereals like maize → **Year 3:** Root/tuber crops like cassava/sweet potato → **Year 4:** Leafy vegetables or fallow grass).
- **Key Advantages:** (1) Legumes fix atmospheric nitrogen via *Rhizobium* root nodules, reducing fertiliser cost; (2) Deep- and shallow-rooted crops draw nutrients from different soil horizons; (3) Breaks pest, weed, and fungal disease cycles specific to one crop family.

#### 3. Soil Erosion Types & Conservation Controls
- **Four Water Erosion Stages:** **Splash erosion** (raindrop impact) → **Sheet erosion** (uniform topsoil wash) → **Rill erosion** (small finger channels) → **Gully erosion** (deep ravines).
- **Control Measures:** Construct graded **contour ridges** and storm drains across slopes; maintain **mulching** and zero/minimum tillage; plant **vetiver grass strips** and practice **terracing** on steep gradients; reforest bare ridges (**afforestation**); and practice **rotational grazing** to prevent bare overgrazed soil.`,
      sourceTag: `${tagPrefix} • Agriculture: Soil Fertility & Conservation`,
      suggestions: [
        'Compare agricultural lime (CaCO₃) and gypsum (CaSO₄) in soil management',
        'Design a 4-year crop rotation plan including legumes, cereals, and roots',
        'Contrast sheet erosion, rill erosion, and gully erosion'
      ]
    };
  }

  if (
    q.includes('rangeland') ||
    q.includes('carrying capacity') ||
    q.includes('cattle breeding') ||
    (q.includes('dryland farming') && q.includes('sorghum')) ||
    (q.includes('sorghum') && q.includes('cowpeas'))
  ) {
    return {
      text: `### Agriculture: Dryland Farming, Rangeland Carrying Capacity & Livestock Management

#### 1. Rangeland Carrying Capacity & Grazing Systems
- **Carrying Capacity:** The maximum livestock stocking rate (expressed in **Livestock Units per hectare, LSU/ha**) that a rangeland can support sustainably over time without degrading grass cover, causing soil erosion, or encroaching thorny bush.
- **Overstocking Consequences:** Selective overgrazing eliminates nutritious perennial grasses, exposes bare soil to wind/water erosion, compacts topsoil, and triggers irreversible **bush encroachment**.
- **Rotational Grazing & Conservation:** Subdividing pasture into fenced **paddocks** allows grazed camps sufficient rest periods for grass recovery and seed production, preserving carrying capacity even during dry seasons.

#### 2. Cattle Breeding & Farm Economics
- **Crossbreeding (*Hybrid Vigour / Heterosis*):** Crossing hardy indigenous cattle breeds (adapted to heat, ticks, and drought, e.g. Tswana/Brahman/Mashona) with high-growth exotic beef/dairy breeds combines **disease/heat resilience** with **superior carcass weight and milk yield**.
- **Farm Financial Records & Partial Budgets:** Separating fixed overheads from variable enterprise costs allows farmers to compute **Gross Margin = Gross Income − Total Variable Costs** and maintain optimal stocking rates.

#### 3. Dryland Adaptation of Sorghum & Cowpeas
- **Sorghum (*Mabele*):** Possesses a dense deep fibrous root system, thick **waxy leaf cuticle** reducing transpiration, and ability to enter **dormancy** during mid-season dry spells before resuming growth when rain returns.
- **Cowpeas (*Dinawa*):** Tolerate heat and sandy soils, provide rapid ground cover conserving soil moisture, and **fix atmospheric nitrogen** via *Rhizobium* root nodules to fertilise following cereal crops.`,
      sourceTag: `${tagPrefix} • Agriculture: Rangeland, Livestock & Dryland Agronomy`,
      suggestions: [
        'Compare selective breeding vs crossbreeding in beef production',
        'Calculate Gross Margin and Break-Even Yield for a crop enterprise',
        'Explain three physical adaptations that make sorghum drought-tolerant'
      ]
    };
  }

  // -------------------------------------------------------------------------
  // 8. HUMANITIES, HISTORY, LAW, SOCIOLOGY, LITERATURE, DIVINITY, EDUCATION, RESEARCH, ARTS
  // -------------------------------------------------------------------------
  if (q.includes('french revolution')) {
    return {
      text: `### History: The French Revolution (1789–1799) — Causes, Course & Results

#### 1. Long-Term & Immediate Causes
1. **Rigid Three Estates Social Inequality (Ancien Régime):**
   - *1st Estate (Clergy)* and *2nd Estate (Nobility)* (~2% of population) owned ~35% of land, monopolised senior state/army offices, and enjoyed exemptions from key taxes (*Taille*).
   - *3rd Estate* (~98%: peasants, urban *sans-culottes* workers, and educated *bourgeoisie*) bore almost the entire tax burden (*Taille*, *Gabelle* salt tax, church *Tithe*, feudal dues).
2. **Royal Financial Bankruptcy (1787–1788):** Expensive wars (especially funding the American War of Independence) and lavish court spending at Versailles emptied the treasury, forcing King **Louis XVI** to summon the **Estates-General** in May 1789 after 175 years.
3. **Enlightenment Ideas & 1788 Subsistence Crisis:** Thinkers (**Rousseau, Voltaire, Montesquieu**) challenged absolute divine-right monarchy, while severe hailstorms and drought doubled bread prices in 1788–1789.

#### 2. Key Phases & Turning Points
- **1789:** 3rd Estate formed the **National Assembly** (**Tennis Court Oath**), Parisians stormed the **Bastille (14 July 1789)**, feudalism was abolished, and the *Declaration of the Rights of Man and of the Citizen* was proclaimed.
- **1792–1794 (Radical Phase & Reign of Terror):** Monarchy abolished; Louis XVI executed (Jan 1793); **Maximilien Robespierre** and the Committee of Public Safety used the guillotine against suspected counter-revolutionaries until Robespierre's fall in July 1794 (**Thermidorian Reaction**).
- **1795–1799:** Weak *Directory* overthrown by **Napoleon Bonaparte** (Coup of 18 Brumaire, 1799).

#### 3. Historical Results & Global Legacy
- Ended feudalism and hereditary noble privileges in France; established legal equality before the law, secular civil administration (later codified in the **Napoleonic Code**), and inspired democratic/nationalist movements across Europe and the wider world.`,
      sourceTag: `${tagPrefix} • History: Modern European & World History`,
      suggestions: [
        'Evaluate how far financial bankruptcy vs social inequality caused the 1789 Revolution',
        'Assess the successes and failures of Maximilien Robespierre and the Jacobins',
        'What were the long-term impacts of the Napoleonic Code across Europe?'
      ]
    };
  }

  if (
    (q.includes('industrial revolution') && q.includes('world war')) ||
    q.includes('industrial revolution')
  ) {
    return {
      text: `### History: The Industrial Revolution & Causes/Consequences of World War I

#### 1. The Industrial Revolution (c. 1760–1850)
- **Causes:** Agricultural enclosure creating urban labour pools; abundant coal and iron ore; **James Watt's steam engine** & mechanised textile inventions (Spinning Jenny, Power Loom); capital from banking/overseas trade; expanding canal/railway networks.
- **Consequences:** Rapid **urbanisation** and factory mass production lowering consumer prices; severe working-class hardships (long hours, child labour, slum sanitation) triggering trade unions and Factory Acts; **imperial expansion** as industrial nations sought raw materials and overseas markets.

#### 2. World War I (1914–1918): Causes & Global Consequences
- **M.A.I.N. Long-Term Causes:**
  1. **Militarism:** Anglo-German dreadnought naval race and massive conscription war plans (Schlieffen Plan).
  2. **Alliances:** *Triple Alliance* (Germany, Austria-Hungary, Italy) vs *Triple Entente* (Britain, France, Russia).
  3. **Imperialism:** Colonial friction in Africa (Moroccan Crises 1905, 1911).
  4. **Nationalism:** Pan-Slavic tension in the Balkans & French desire to recover Alsace-Lorraine.
- **Immediate Spark (28 June 1914):** Assassination of **Archduke Franz Ferdinand** in Sarajevo triggered Austria-Hungary's ultimatum to Serbia and chain-reaction mobilisations.
- **Major Consequences:** Collapse of German, Austro-Hungarian, Russian, and Ottoman empires; over 16 million deaths; creation of the **League of Nations**; and the punitive **Treaty of Versailles (1919)** (war guilt, £6.6B reparations, territorial losses), which destabilised interwar Europe.`,
      sourceTag: `${tagPrefix} • History: Industrialisation & World War I`,
      suggestions: [
        'Evaluate whether Germany alone was responsible for World War I',
        'Compare the terms of the Treaty of Versailles with Wilson’s Fourteen Points',
        'Assess social and economic impacts of the Industrial Revolution on cities'
      ]
    };
  }

  if (
    (q.includes('separation of powers') && q.includes('contract')) ||
    q.includes('elements of a binding contract') ||
    q.includes('elements of a contract') ||
    q.includes('roman-dutch') ||
    q.includes('customary law') ||
    q.includes('transformative constitutionalism') ||
    q.includes('section 36')
  ) {
    if (isBw && (q.includes('roman-dutch') || q.includes('customary'))) {
      return {
        text: `### Botswana Jurisprudence: Roman-Dutch Common Law vs Customary Law (*Makgotla*)

#### 1. Dual Legal System in Botswana
Botswana operates a **plural legal system** inherited from colonial administration alongside indigenous governance: **Roman-Dutch Law** (received via the Cape Colony in 1891, supplemented by English commercial/procedural law and statutory Acts) coexists with indigenous **Tswana Customary Law**.

#### 2. Key Structural Comparison
| Dimension | Roman-Dutch Common Law (Magistrates' & High Courts) | Customary Law (*Makgotla* / Customary Courts) |
| :--- | :--- | :--- |
| **Source & Form** | Written Roman-Dutch juristic treatises, judicial precedents (*stare decisis*), and Parliament statutes | Unwritten, living community traditions and **Botho** norms handed down orally across generations |
| **Presiding Officers** | Legally trained Magistrates, High Court Judges, and Court of Appeal Justices | Recognised **Dikgosi** (Chiefs) and Customary Court Presidents (supervised by Customary Court of Appeal) |
| **Legal Representation** | Attorneys and Advocates represent litigants | **No lawyers permitted** in Customary Courts; parties speak directly in Setswana/local language |
| **Goal & Remedies** | Adversarial adjudication: imprisonment, fines, strict damages, specific performance | **Restorative justice & reconciliation:** cattle compensation (*dikgomo*), restitution, community harmony |
| **Scope & Jurisdiction** | Serious felonies (murder, treason), corporate/tax law, statutory crimes | Land allocation (via Land Boards coordination), *bogadi* (bridewealth), family disputes, minor offences |

#### 3. Constitutional Supremacy
Under the Constitution of Botswana, Customary Law applies provided it is **not repugnant to natural justice, morality, or written statutory law**, with progressive integration ensuring gender and constitutional rights protection (e.g. *Unity Dow* citizenship precedent & *Mmusi* inheritance ruling).`,
        sourceTag: `Botswana Legal Studies & Jurisprudence • Dual Legal System`,
        suggestions: [
          'Explain the Unity Dow and Mmusi court cases on gender equality in Botswana',
          'Contrast adversarial vs restorative justice in Kgotla proceedings',
          'How do appeals move from Customary Courts to the Court of Appeal?'
        ]
      };
    }

    if (isZa && (q.includes('transformative constitutionalism') || q.includes('section 36'))) {
      return {
        text: `### South African Constitutional Law: Transformative Constitutionalism, Ubuntu & Section 36 Limitations

#### 1. Transformative Constitutionalism (1996 Constitution)
- Coined by Karl Klare and affirmed by the Constitutional Court (*S v Makwanyane*; *Soobramoney*): Unlike conservative constitutions aimed solely at preserving existing order, South Africa's **1996 Constitution** is a deliberate bridge from an authoritarian apartheid past to a democratic, egalitarian society founded on **human dignity, equality, and freedom**.
- Imposes both **negative duties** (state must not violate rights) and **positive socio-economic duties** (progressive realisation of housing s.26, healthcare/water/social security s.27, and education s.29).

#### 2. Role of *Ubuntu* in Constitutional Jurisprudence
- Expresses interconnected human dignity (*"Umuntu ngumuntu ngabantu"*): emphasises reconciliation over vengeance, restorative justice, good faith in contract (*Barkhuizen*), and communal care (famously applied in *S v Makwanyane* abolishing the death penalty).

#### 3. Section 36 Limitation Clause (No Right is Absolute)
Rights in the Bill of Rights may ONLY be limited under **Section 36(1)** by a **law of general application** to the extent that the limitation is **reasonable and justifiable in an open and democratic society**, weighing five proportionality factors:
1. The **nature** of the right;
2. The **importance of the purpose** of the limitation;
3. The **nature and extent** of the limitation;
4. The **relation between the limitation and its purpose** (rational nexus);
5. **Less restrictive means** to achieve the same purpose.`,
        sourceTag: `South Africa Law & Jurisprudence • 1996 Constitution & Section 36`,
        suggestions: [
          'Explain the two-stage Bill of Rights inquiry under Section 36',
          'Discuss S v Makwanyane and how Ubuntu shaped constitutional dignity',
          'Explain the Grootboom reasonableness test for socio-economic rights'
        ]
      };
    }

    return {
      text: `### Law & Governance: Constitutionalism, Separation of Powers & Essential Elements of a Contract

#### 1. Constitutionalism & Separation of Powers
- **Constitutionalism:** Government authority is strictly derived from and limited by a supreme written or codified Constitution (**Rule of Law** — no leader or agency stands above the law).
- **Montesquieu's Tripartite Separation of Powers:**
  1. **Legislature (Parliament):** Debating and enacting statutes, approving budgets, exercising oversight.
  2. **Executive (President/Cabinet):** Implementing laws, administering ministries, conducting foreign policy.
  3. **Judiciary (Independent Courts):** Interpreting statutes, resolving disputes, and striking down unconstitutional executive or legislative acts (**Judicial Review**).

#### 2. Six Essential Elements of a Legally Binding Contract
For an agreement to be enforceable in court, all six requirements must be satisfied:
1. **Valid Offer & Unqualified Acceptance (*Consensus ad idem*):** Clear, definite offer accepted unconditionally (a counter-offer extinguishes the original offer).
2. **Intention to Create Legal Relations:** Commercial agreements carry a presumption of legal intent; purely domestic/social arrangements normally do not.
3. **Consideration / *Justa Causa*:** In Common Law, something of legal value exchanged by both parties (price, promise, forbearance); in Roman-Dutch jurisdictions, a serious lawful economic or moral cause (*justa causa*).
4. **Contractual Capacity:** Parties must have full legal capacity (adults of sound mind; minors, intoxicated persons, and insolvents face protective restrictions).
5. **Legality & Possibility of Performance:** The subject matter must be physically possible and must not contravene statutory law or public policy (*contra bonos mores*).
6. **Formalities & Genuine Consent:** Must meet statutory writing requirements where specified (e.g. sale of land) and be free of misrepresentation, duress, or undue influence.`,
      sourceTag: `${tagPrefix} • Law & Governance: Constitutional & Contract Law`,
      suggestions: [
        'Distinguish between an Invitation to Treat and a Binding Offer',
        'Compare Void vs Voidable contracts with examples of misrepresentation',
        'Give examples of judicial checks and balances over executive power'
      ]
    };
  }

  if (
    q.includes('bloom') && q.includes('constructivist') ||
    (q.includes('constructivist') && q.includes('curriculum'))
  ) {
    return {
      text: `### Education & Pedagogy: Constructivist Learning Theory & Bloom's Taxonomy

#### 1. Constructivist Learning Theory
Learners actively **construct** new understanding by linking new experiences to prior mental schemas rather than passively memorising dictated facts:
- **Piaget (Cognitive Constructivism):** Knowledge develops through **assimilation** (fitting new info into existing schemas) and **accommodation** (restructuring schemas when encountering cognitive disequilibrium) across developmental stages.
- **Vygotsky (Social Constructivism):** Learning happens first socially via language and mentorship inside the **Zone of Proximal Development (ZPD)** — the gap between what a student can do independently and what they achieve with teacher **scaffolding** (modelling, prompts, peer collaboration).

#### 2. Bloom's Revised Taxonomy (Six Cognitive Levels)
Structures learning objectives and exam questions from lower-order recall to higher-order critical production:
1. **Remember:** Recall facts/terms (*Define, List, State*).
2. **Understand:** Grasp meaning (*Explain, Summarise, Classify*).
3. **Apply:** Use knowledge in new problems (*Calculate, Solve, Demonstrate*).
4. **Analyse:** Break concepts into parts and spot patterns (*Compare, Contrast, Examine*).
5. **Evaluate:** Make evidence-based judgements (*Critique, Justify, Assess*).
6. **Create:** Synthesise original work or solutions (*Design, Formulate, Propose*).

#### 3. Integrating Both in Curriculum Design
Combine Constructivist inquiry (lab experiments, case studies, group problem-solving) with Bloom-aligned assessments — moving students deliberately from lower-order recall in early lessons toward Analysis, Evaluation, and Design projects.`,
      sourceTag: `${tagPrefix} • Education & Pedagogy: Learning Theory & Assessment`,
      suggestions: [
        'Write 6 exam questions on one science topic covering all levels of Bloom’s Taxonomy',
        'How does a teacher apply Vygotsky’s scaffolding in a mixed-ability classroom?',
        'Contrast Constructivism with Behaviourism in classroom management'
      ]
    };
  }

  if (q.includes('qualitative') && q.includes('quantitative')) {
    return {
      text: `### Research Methodology: Qualitative vs Quantitative Designs & Sampling Methods

#### 1. Core Methodological Comparison
| Dimension | Quantitative Research | Qualitative Research |
| :--- | :--- | :--- |
| **Objective** | Test hypotheses, measure variables numerically, establish cause–effect & generalisable patterns | Explore lived experiences, meanings, social context, and *why/how* phenomena occur |
| **Data Type** | Numerical data (test scores, surveys, lab metrics) | Non-numerical text/audio (interviews, focus groups, participant observation) |
| **Study Designs** | Experimental (RCTs), Quasi-experimental, Correlational, Structured Surveys | Phenomenology, Ethnography, Case Study, Grounded Theory |
| **Analysis & Rigour** | Statistical tests (*t*-tests, ANOVA, regression); judged by **Validity & Reliability** | Thematic/discourse coding; judged by **Credibility, Transferability & Dependability** |

#### 2. Sampling Techniques
- **Probability Sampling (Quantitative — every member has known non-zero selection chance):** Simple Random, Systematic (every *k*th unit), Stratified (proportional subgroups), and Cluster Sampling.
- **Non-Probability Sampling (Qualitative / Exploratory):** Purposive (information-rich experts), Snowball (hard-to-reach populations), Convenience, and Quota Sampling.

#### 3. Mixed-Methods Triangulation
Combining both paradigms (e.g. administering a quantitative survey followed by qualitative interviews to explain surprising statistical findings) strengthens validity by offsetting each method's blind spots.`,
      sourceTag: `${tagPrefix} • Research Methodology`,
      suggestions: [
        'Distinguish between internal validity and external validity in experiments',
        'When should a researcher choose Stratified Sampling over Cluster Sampling?',
        'Explain ethical requirements: informed consent, anonymity, and beneficence'
      ]
    };
  }

  if (
    q.includes('functionalist') ||
    q.includes('sociological paradigms') ||
    (q.includes('marxist') && q.includes('feminist'))
  ) {
    return {
      text: `### Sociology: Functionalist, Marxist & Feminist Perspectives (Family & Society)

#### 1. Functionalist Perspective (Consensus & Social Order)
- **Key Thinkers:** Émile Durkheim, Talcott Parsons, George Murdock.
- **Core View:** Society resembles a living organism where institutions perform vital functions to maintain stability and value consensus.
- **On the Family (Murdock & Parsons):** Fulfils four essential functions (sexual regulation, reproduction, economic provision, **primary socialisation**) and provides a **"Warm Bath" stabilising adult personalities** while socialising children into shared cultural norms.
- **Critique:** Over-idealises harmony and ignores domestic conflict, abuse, and unpaid women's labour.

#### 2. Marxist Perspective (Class Conflict & Capitalism)
- **Key Thinkers:** Karl Marx, Friedrich Engels, Eli Zaretsky.
- **Core View:** Society is structured by economic conflict between the ruling **bourgeoisie** (owners of production) and the **proletariat** (workers).
- **On the Family:** Argues the nuclear family reproduces capitalist inequality: (1) passes private wealth through inheritance; (2) provides an ideological **"cushion"** absorbing worker alienation so workers don't rebel; (3) serves as a primary **unit of consumption** buying capitalist goods; and socialises children to obey authority.

#### 3. Feminist Perspective (Gender Inequality & Patriarchy)
- **Liberal, Marxist & Radical Feminism:** Argue the traditional family is a primary site of **patriarchal oppression**, enforcing a gendered division of labour (**"dual/triple shift"** where employed women still carry unpaid housework and emotional care), reinforcing male economic power.

#### 4. Contemporary Paradigms & Research Links
Modern sociologists integrate **Symbolic Interactionism** (micro-level meanings of kinship) and Postmodernism (diverse blended, single-parent, and extended family structures) using mixed qualitative/quantitative methods.`,
      sourceTag: `${tagPrefix} • Sociology: Theoretical Perspectives`,
      suggestions: [
        'Compare Parsons’ Warm Bath theory with Zaretsky’s Marxist critique',
        'Contrast Liberal, Marxist, and Radical Feminist views on domestic labour',
        'Compare Positivism vs Interpretivism in sociological research'
      ]
    };
  }

  if (q.includes('shakespearean') || q.includes('literary criticism') || q.includes('dramatic conventions')) {
    return {
      text: `### Literature in English: Shakespearean Tragic Conventions & Literary Criticism

#### 1. Classical & Shakespearean Tragic Structure (Aristotle & Bradley)
1. **Tragic Hero:** A protagonist of noble stature/moral weight (*Macbeth, Othello, King Lear, Hamlet*) whose downfall evokes pity and fear.
2. **Hamartia (Tragic Flaw / Error of Judgement):** Fatal weakness or misjudgement driving the catastrophe (e.g. Macbeth's vaulting ambition, Othello's trusting jealousy).
3. **Hubris & Peripeteia:** Excessive pride (*hubris*) leading to a sudden **reversal of fortune (*peripeteia*)** followed by painful **recognition (*anagnorisis*)** too late to avert doom.
4. **Dramatic Devices:** **Soliloquies** (revealing unfiltered inner conflict directly to the audience), **asides**, **dramatic irony**, **foil characters**, and restoration of moral/political order after **catharsis**.

#### 2. Core Literary Criticism Approaches
- **Close Reading (Formalist / Practical Criticism):** Analyses **diction, syntax, metre (iambic pentameter vs prose), imagery motifs** (light/dark, blood, disease), tone, and structural pacing grounded strictly in textual evidence.
- **Socio-Historical & Marxist Criticism:** Examines class hierarchy, power, and material conditions shaping characters' choices.
- **Feminist & Postcolonial Criticism:** Interrogates gender representation, patriarchal silencing, and colonial "Othering" (e.g. Caliban in *The Tempest*, Emilia in *Othello*).`,
      sourceTag: `${tagPrefix} • Literature in English: Tragedy & Criticism`,
      suggestions: [
        'Write a PEEL paragraph analysing a Shakespearean soliloquy',
        'Contrast iambic pentameter blank verse with prose usage in Shakespeare',
        'Explain how dramatic irony heightens tragic tension'
      ]
    };
  }

  if (q.includes('amos') && q.includes('isaiah')) {
    return {
      text: `### Divinity / Religious Studies: 8th Century BCE Prophets Amos & Isaiah

#### 1. Historical Context (c. 760–700 BCE)
Both prophets ministered during a period of outward military/economic prosperity alongside severe **social corruption, idolatry, and impending Assyrian imperial threat**: Amos prophesied in the Northern Kingdom (**Israel** under Jeroboam II), while Isaiah prophesied in the Southern Kingdom (**Judah** in Jerusalem).

#### 2. Message of Prophet Amos (Prophet of Social Justice)
- **Condemnation of Oppression:** Denounced the wealthy elite for *"selling the righteous for silver and the needy for a pair of sandals"* (Amos 2:6), rigged market weights, bribery in law courts, and extravagant luxury (*"Cows of Bashan"*).
- **Rejection of Hypocritical Worship:** God despised empty sacrifices and festivals at Bethel/Gilgal divorced from ethics: *"Let justice roll on like a river, righteousness like a never-failing stream"* (Amos 5:24).
- **The Day of the Lord & Universal Sovereignty:** Warned that Israel's election meant stricter accountability (*3:2*) and the "Day of the Lord" would be **darkness, not light** unless genuine repentance occurred.

#### 3. Message of Prophet Isaiah (Isaiah of Jerusalem, Ch. 1–39)
- **Holiness of God (*"Holy, Holy, Holy"* — Ch. 6):** Contrasted Yahweh's transcendent majesty with Judah's moral rebellion.
- **Trust in God vs Political Alliances:** Warned Kings Ahaz and Hezekiah against military alliances with Assyria or Egypt, demanding quiet faith.
- **Remnant & Messianic Hope:** Taught that judgement would leave a faithful **Remnant** (*Shear-Jashub*) and promised an ideal righteous Davidic ruler (**Immanuel / Prince of Peace**, Ch. 7, 9, 11).`,
      sourceTag: `${tagPrefix} • Divinity: 8th Century BCE Prophecy`,
      suggestions: [
        'Compare Amos’s view of the Day of the Lord with popular Israelite expectations',
        'Explain Isaiah’s call vision in Chapter 6 and its prophetic themes',
        'Contrast religious ritualism vs social justice in Amos and Isaiah'
      ]
    };
  }

  if (
    q.includes('natural vs synthetic') ||
    (q.includes('textile') && q.includes('care labelling'))
  ) {
    return {
      text: `### Textile Technology & Design: Natural vs Synthetic Fibres & Care Labelling Symbols

#### 1. Comparison of Natural vs Synthetic Textile Fibres
| Feature | Natural Fibres (Cotton, Linen, Wool, Silk) | Synthetic Fibres (Polyester, Nylon, Acrylic) |
| :--- | :--- | :--- |
| **Origin** | Plant cellulose (cotton, flax) or animal protein (wool, silk) | Petrochemical polymers extruded through spinnerets |
| **Comfort & Absorbency** | High moisture absorbency, breathable, soft hand feel | Low absorbency (hydrophobic), traps heat unless engineered |
| **Strength & Creasing** | Moderate strength; cotton/linen crease easily; wool shrinks in hot wash | Very high tensile strength, crease-resistant, quick-drying, mothproof |
| **Thermoplastic Behaviour** | Char or burn when exposed to flame/overheating | Melt at high temperatures; can be **heat-set** into permanent pleats |

*(Blended fabrics like **65% Polyester / 35% Cotton** combine cotton's breathability with polyester's durability and crease recovery).*

#### 2. Five Standard ISO Textile Care Labelling Symbols
1. **Washtub Symbol:** Maximum wash temperature (e.g. 40°C); bar beneath = gentle/synthetic cycle; hand icon = hand-wash only; cross = do not wash.
2. **Triangle Symbol:** Bleaching instructions (empty = any bleach; diagonal stripes = non-chlorine/oxygen bleach; crossed out = do not bleach).
3. **Iron Symbol (Dots):** **1 dot (110°C)** = acrylic/nylon/polyester; **2 dots (150°C)** = wool/silk; **3 dots (200°C)** = cotton/linen.
4. **Square Symbol:** Drying (circle inside = tumble dry; horizontal bar = dry flat to prevent wool stretching; vertical lines = drip/line dry).
5. **Circle Symbol:** Professional dry cleaning (*P* or *F* solvent codes; crossed circle = do not dry clean).`,
      sourceTag: `${tagPrefix} • Textile Technology & Design`,
      suggestions: [
        'Contrast wet burning test results for cotton vs wool vs polyester',
        'Explain why 65/35 polycotton is popular for school uniforms',
        'List precautions when pressing thermoplastic synthetic fabrics'
      ]
    };
  }

  if (
    q.includes('formal letter') ||
    q.includes('formal letters') ||
    q.includes('context clues') ||
    (q.includes('parts of speech') && q.includes('tense')) ||
    (q.includes('comprehension') && (q.includes('punctuation') || q.includes('summary')))
  ) {
    return {
      text: `### English Language: Comprehension Skills, Grammar, Formal Letters & Summary Writing

#### 1. Comprehension Context Clues & Main Idea Identification
- **Four Context Clue Types:** (1) **Definition/Restatement** (clues like *"which means"*, dashes, commas); (2) **Synonym** (similar nearby words); (3) **Antonym/Contrast** (*"however, unlike, despite"*); (4) **Inference** (combining textual evidence with logic).
- **Main Idea:** Locate the **topic sentence** (often first or final sentence of a paragraph) and distinguish the central claim from supporting examples.

#### 2. Eight Parts of Speech & Tense Consistency
- **Noun** (names: *freedom, school*), **Pronoun** (*she, they*), **Verb** (action/state: *run, is*), **Adjective** (modifies noun: *bright*), **Adverb** (modifies verb/adjective: *quickly, very*), **Preposition** (shows relation: *under, between*), **Conjunction** (joins clauses: *although, because*), **Interjection**.
- Maintain strict **subject–verb agreement (concord)** and consistent **Simple / Continuous / Perfect tenses**.

#### 3. Formal Letters, Reports & Summary Writing
- **Formal Letter Format:** Sender's address & date → Recipient's title/address → Formal salutation (*Dear Sir/Madam* or *Dear Ms Banda*) → Clear Underlined Subject Line (*RE: ...*) → Concise Objective Paragraphs → Sign-off (*Yours faithfully* when unnamed; *Yours sincerely* when named).
- **Reports:** Title, Terms of Reference, Method/Findings (factual, impersonal third-person), Conclusions & Recommendations.
- **Summary Writing Steps:** Underline **strictly the requested focus points** in the passage → count points carefully → paraphrase concisely in **continuous prose** within the exact **word limit** (zero examples, quotes, or personal opinions).`,
      sourceTag: `${tagPrefix} • English Language: Reading, Grammar & Directed Writing`,
      suggestions: [
        'Write a sample formal application letter following full exam layout',
        'Explain 6 punctuation rules for colons, semicolons, and apostrophes',
        'Demonstrate how to condense a 200-word passage into a 60-word summary'
      ]
    };
  }

  if (
    (q.includes('continents') && q.includes('oceans') && q.includes('climate zone')) ||
    (q.includes('physical fitness') && (q.includes('creative arts') || q.includes('performing arts')))
  ) {
    if (q.includes('continents')) {
      return {
        text: `### Social Studies: World Continents, Oceans, Climate Zones & Civic Responsibilities

#### 1. The Seven Continents & Five Major Oceans
- **Seven Continents (Largest → Smallest):** **Asia**, **Africa**, **North America**, **South America**, **Antarctica**, **Europe**, **Oceania / Australia**.
- **Five Major Oceans:** **Pacific Ocean** (largest and deepest), **Atlantic Ocean**, **Indian Ocean**, **Southern (Antarctic) Ocean**, and **Arctic Ocean**.

#### 2. Major Global Climate Zones (Driven by Latitude & Sun Angle)
1. **Tropical / Equatorial Zone (0°–23.5° N/S):** Hot year-round with heavy rainfall near the Equator (rainforests) and distinct wet/dry seasons in **Savanna** regions.
2. **Arid / Desert Zones (approx. 15°–30° N/S):** High atmospheric pressure, very low rainfall (<250 mm/year), large daily temperature swings (e.g. Sahara, Kalahari, Namib).
3. **Temperate Zone (23.5°–66.5° N/S):** Four distinct seasons (Spring, Summer, Autumn, Winter) with moderate rainfall.
4. **Polar Zones (66.5°–90° N/S):** Freezing year-round with permafrost, glaciers, and extreme seasonal daylight variations.

#### 3. Civic Responsibilities of Citizens
- Obeying national laws and respecting constitutional rights; caring for public property and the natural environment; participating peacefully in community service and democratic elections; and treating neighbours with dignity and fairness.`,
        sourceTag: `${tagPrefix} • Social Studies: World Geography & Civics`,
        suggestions: [
          'Why do regions near the Equator receive more direct sunlight than the Poles?',
          'Explain the difference between weather and climate',
          'Name 5 rights and 5 corresponding duties of responsible citizens'
        ]
      };
    }

    const heritageSection = isZa
      ? `#### 2. South African Heritage Performing Arts & Rhythm
- **Traditional & Contemporary Movement:** Expressive South African dances—such as **Indlamu** (precision foot-stamping and rhythmic endurance), **Isicathulo (Gumboot Dance)** (percussive call-and-response footwork born in mining communities), **Pantsula**, and **Setswana / Sepedi folk dances**—develop balance, spatial awareness, timing, and teamwork.
- **Music, Choral Harmony & Cultural Identity:** **Isicathamiya**, *marimba* ensembles, *uhadi* bow rhythms, and drama storytelling preserve **Ubuntu** heritage while building vocal projection, beat accuracy, and creative confidence.`
      : `#### 2. Value of Creative & Performing Arts
- **Visual & Performing Arts** (drawing, clay pottery, basketry, music, drama, rhythm, and traditional dance) develop fine motor coordination, creative problem-solving, teamwork, emotional expression, and preservation of community cultural heritage.`;

    return {
      text: `### ${isZa ? 'CAPS Life Skills & Creative Arts' : 'Creative & Physical Arts'}: Physical Fitness, Rhythm & Heritage Performing Arts

#### 1. Physical Fitness & Nutrition for Growing Learners
- **Five Health-Related Fitness Components:** (1) Cardiovascular endurance (running, swimming, skipping); (2) Muscular strength; (3) Muscular endurance; (4) Flexibility (warm-up stretching); (5) Healthy body composition.
- **Warm-Up & Cool-Down:** Warm-ups raise heart rate and muscle elasticity to **prevent sprains and strains**; cool-downs lower heart rate gradually and reduce muscle stiffness.
- **Balanced Sports Nutrition:** Carbohydrates provide quick training energy; proteins repair growing muscle fibres; vitamins, minerals, fibre, and hydration maintain stamina and concentration.

${heritageSection}`,
      sourceTag: `${tagPrefix} • Physical Education & Creative Arts`,
      suggestions: [
        'Compare health-related fitness vs skill-related fitness components',
        'Explain safe posture and warm-up routines before athletics',
        'How do rhythm and melody work together in performing arts?'
      ]
    };
  }

  return null;
}
