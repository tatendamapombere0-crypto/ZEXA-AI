import {
  SBP_OFFICIAL_MARKING_CRITERIA,
  type OfficialSbpProject,
  type SbpCatalogBlueprint,
  type SbpCoverPersonalization
} from './sbpCatalogTypes';

const ZIG_PER_USD = 27;

function cleanSbpText(text: string): string {
  return text.replace(/\*([A-Za-z][A-Za-z\s/'-]{1,45})\*/g, '$1');
}

function capitalizeSentence(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function assembleOfficialSbpProject(bp: SbpCatalogBlueprint): OfficialSbpProject {
  const totalCostUsd = Number(
    bp.materialsList.reduce((sum, row) => sum + row.usd, 0).toFixed(2)
  );
  const totalCostZig = Math.round(totalCostUsd * ZIG_PER_USD);
  const costLabel =
    totalCostUsd <= 0
      ? 'USD 0.00 (Zero-Cost Local / School Materials)'
      : `USD ${totalCostUsd.toFixed(2)} (approx. ZiG ${totalCostZig})`;

  const materialsLines = bp.materialsList
    .map(
      (m, idx) =>
        `${idx + 1}. ${m.item} — Qty: ${m.qty} — Est. Cost: ${
          m.usd === 0 ? 'Free (locally sourced / salvaged)' : `USD ${m.usd.toFixed(2)} (ZiG ${Math.round(m.usd * ZIG_PER_USD)})`
        }`
    )
    .join('\n');

  const safeBudgetCeiling =
    totalCostUsd <= 0 ? 'USD 0.50 / ZiG 15' : `USD ${(totalCostUsd + 0.5).toFixed(2)} / ZiG ${Math.round((totalCostUsd + 0.5) * ZIG_PER_USD)}`;

  return {
    id: `${bp.subjectId}_${String(bp.index).padStart(3, '0')}`,
    index: bp.index,
    level: bp.level,
    subjectId: bp.subjectId,
    ...(bp.subjectGroupId ? { subjectGroupId: bp.subjectGroupId } : {}),
    ...(bp.gradeLevel ? { gradeLevel: bp.gradeLevel } : {}),
    subject: bp.subject,
    syllabusCode: bp.syllabusCode,
    gradeBand: bp.gradeBand,
    title: cleanSbpText(bp.title),
    theme: bp.theme,
    totalCostUsd,
    totalCostZig,
    stages: [
      {
        stepNumber: '01',
        title: 'Problem Identification',
        maxMarks: 8,
        subsections: [
          {
            code: '1.1',
            heading: 'Statement of the Problem',
            body: cleanSbpText(`Setting: ${bp.setting}.\nObserved Challenge: ${bp.problemDetail}\nAffected Community / Beneficiaries: ${bp.beneficiaries}. Left unaddressed, this issue lowers learning quality, safety, or resource conservation within our Zimbabwean school and surrounding community.`)
          },
          {
            code: '1.2',
            heading: 'Statement of Intent',
            body: cleanSbpText(`${bp.intentSummary} This School-Based Project directly addresses ZIMSEC ${bp.subject} (${bp.syllabusCode}) Heritage-Based Curriculum competencies for ${bp.gradeBand} learners.`)
          },
          {
            code: '1.3',
            heading: 'Design and Project Specifications',
            body: cleanSbpText([
              `1. Financial Constraint: Total project expenditure must stay within ${safeBudgetCeiling} using locally available or recycled community inputs.`,
              `2. Accessibility & Target Users: Built specifically for comfortable, everyday use by ${bp.beneficiaries}.`,
              `3. Material & Safety Standard: Uses child-safe, non-toxic assembly techniques supervised by the ${bp.subject} teacher with zero sharp or hazardous edges.`,
              `4. Heritage & Sustainability: Incorporates local Zimbabwean practices (${bp.theme}) so the solution can be maintained and repaired at zero extra foreign cost.`
            ].join('\n'))
          }
        ]
      },
      {
        stepNumber: '02',
        title: 'Investigation of Related Ideas',
        maxMarks: 10,
        subsections: [
          {
            code: '2.1',
            heading: 'Analysis of Existing Solutions',
            body: cleanSbpText([
              `Existing Approach A: ${bp.existingApproachA}`,
              `Existing Approach B: ${bp.existingApproachB}`,
              `Synthesis: Neither existing option satisfies our school's affordability, durability, and curriculum alignment at the same time—justifying a tailored community intervention.`
            ].join('\n\n'))
          },
          {
            code: '2.2',
            heading: 'Indigenous Knowledge Systems (IKS) & Unhu/Ubuntu Link',
            body: cleanSbpText(`${bp.iksPractice} Respecting elder wisdom and Unhu/Ubuntu ("Munhu munhu nekuda kwevanhu") ensures our project strengthens community self-reliance rather than depending on imported shop goods.`)
          },
          {
            code: '2.3',
            heading: 'Primary Field Data, Observations & Interviews',
            body: cleanSbpText(`Field Evidence Collected: ${bp.surveyMetric} Consultation notes were signed off with the class teacher and participating peers/community members to validate the baseline need before design selection.`)
          }
        ]
      },
      {
        stepNumber: '03',
        title: 'Generation of Ideas',
        maxMarks: 8,
        subsections: [
          {
            code: '3.1',
            heading: 'Candidate Solution 1 (Minimal / Quick Improvisation)',
            body: cleanSbpText(bp.altIdea1)
          },
          {
            code: '3.2',
            heading: 'Candidate Solution 2 (High-Cost / External Dependency)',
            body: cleanSbpText(bp.altIdea2)
          },
          {
            code: '3.3',
            heading: 'Candidate Solution 3 (Recommended Balanced Zimbabwean HBC Solution)',
            body: cleanSbpText(`${capitalizeSentence(bp.chosenSolution)}.\nMerit: Delivers strong practical reliability within ${costLabel}, honours local IKS principles, and stays easy for ${bp.gradeBand} learners to reproduce.\nDemerit: Requires careful step-by-step preparation and teacher safety inspection during assembly.`)
          }
        ]
      },
      {
        stepNumber: '04',
        title: 'Development of Selected Idea',
        maxMarks: 10,
        subsections: [
          {
            code: '4.1',
            heading: 'Justification of Selected Solution',
            body: cleanSbpText(`Selected Candidate Solution 3 (${bp.chosenSolution}).\nRationale: ${bp.chosenReason} Compared against Options 1 and 2, Solution 3 satisfies all four Stage 1 design specifications, maximizes hands-on learning for ${bp.beneficiaries}, and keeps cost at ${costLabel}.`)
          },
          {
            code: '4.2',
            heading: 'Itemized Materials, Tools & Cost Estimate (USD / ZiG)',
            body: cleanSbpText(`${materialsLines}\n\nTotal Estimated Budget: ${costLabel}`)
          },
          {
            code: '4.3',
            heading: 'Step-by-Step Implementation & Formative Refinement',
            body: cleanSbpText([
              `Step 1: ${bp.executionSteps[0]}`,
              `Step 2: ${bp.executionSteps[1]}`,
              `Step 3: ${bp.executionSteps[2]}`,
              `Step 4: ${bp.executionSteps[3]}`,
              `\nFormative Testing & Refinement Fixed: ${bp.refinementNote}`
            ].join('\n'))
          }
        ]
      },
      {
        stepNumber: '05',
        title: 'Presentation of Results',
        maxMarks: 8,
        subsections: [
          {
            code: '5.1',
            heading: 'Finished Product / Deliverable Specification',
            body: cleanSbpText(`${bp.finalDeliverable} All components were neatly labelled with candidate details, safety guidance, and clear ${bp.subject} (${bp.syllabusCode}) explanations ready for school exhibition.`)
          },
          {
            code: '5.2',
            heading: 'Demonstration Evidence & User Feedback',
            body: cleanSbpText(`${bp.demonstrationResult} Peer reviewers and the subject teacher inspected functionality, neatness, and real problem reduction during class demonstration.`)
          }
        ]
      },
      {
        stepNumber: '06',
        title: 'Evaluation and Recommendations',
        maxMarks: 6,
        subsections: [
          {
            code: '6.1',
            heading: 'Achievement Evaluation Against Stage 1 Specifications',
            body: cleanSbpText([
              `• Cost Specification: Achieved at ${costLabel}, staying comfortably within the ${safeBudgetCeiling} ceiling.`,
              `• Usability & Safety: Tested safely by ${bp.beneficiaries} with zero hazards after Stage 4 refinements.`,
              `• Problem Resolution: Directly resolved the core issue documented in Stage 1.1 with measurable classroom/community benefits.`
            ].join('\n'))
          },
          {
            code: '6.2',
            heading: 'Challenges Encountered & Solutions Applied',
            body: cleanSbpText(bp.challengeNote)
          },
          {
            code: '6.3',
            heading: 'Recommendations for Scaling & Maintenance',
            body: cleanSbpText(bp.scalingRecommendation)
          }
        ]
      }
    ]
  };
}

export function formatOfficialSbpMarkdown(
  project: OfficialSbpProject,
  cover?: Partial<SbpCoverPersonalization>
): string {
  const candidate = (cover?.candidateName || '').trim() || '[Candidate Full Name]';
  const school = (cover?.schoolName || '').trim() || '[School / Centre Name]';
  const gradeForm = (cover?.gradeOrForm || '').trim() || project.gradeBand;
  const yearTerm = (cover?.yearTerm || '').trim() || '2026 · HBC Term Assessment';

  const lines: string[] = [
    `# MINISTRY OF PRIMARY AND SECONDARY EDUCATION (MoPSE) — ZIMBABWE`,
    `## HERITAGE-BASED CURRICULUM (HBC 2024–2030) SCHOOL-BASED PROJECT PORTFOLIO`,
    ``,
    `- **Candidate Name:** ${candidate}`,
    `- **School / Centre:** ${school}`,
    `- **Level & Grade / Form:** ${project.level} (${gradeForm})`,
    `- **Learning Area:** ${project.subject} (Syllabus ${project.syllabusCode})`,
    `- **Project #${String(project.index).padStart(3, '0')} Title:** ${project.title}`,
    `- **Theme / Heritage Pillar:** ${project.theme}`,
    `- **Assessment Term:** ${yearTerm} · Weighting: 50 Marks (20% SBP + 80% Exam)`,
    ``,
    `---`,
    ``
  ];

  for (const stage of project.stages) {
    lines.push(`## Stage ${stage.stepNumber}: ${stage.title} (${stage.maxMarks} Marks)`);
    lines.push('');
    for (const sub of stage.subsections) {
      lines.push(`### ${sub.code} ${sub.heading}`);
      lines.push(sub.body);
      lines.push('');
    }
  }

  lines.push(`---`);
  lines.push(`## Official MoPSE 50-Mark Assessment Rubric`);
  for (const row of SBP_OFFICIAL_MARKING_CRITERIA) {
    lines.push(`- [ ] **Stage ${row.stage}** — ${row.criterion} (**___ / ${row.marks} marks**)`);
  }
  lines.push(`- **TOTAL SBP SCORE:** ___ / 50 Marks (Converted to 20% Continuous Assessment)`);

  return lines.join('\n');
}
