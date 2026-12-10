import PptxGenJS from 'pptxgenjs'
import type { BlueprintClassification, KickoffBlueprintDeck } from '@/types/presentation.types'

const NAVY = '1E1B4B'
const DARK_SLATE = '0F172A'
const BODY_SLATE = '334155'
const MUTED_SLATE = '64748B'
const LIGHT_BG = 'F8FAFC'
const BORDER = 'E2E8F0'
const WHITE = 'FFFFFF'

const STATUS_STYLE: Record<BlueprintClassification, { fill: string; color: string; short: string }> = {
  'CLIENT CONFIRMED': { fill: 'ECFDF5', color: '047857', short: 'CLIENT CONFIRMED' },
  'AI-INTERPRETED': { fill: 'FFFBEB', color: 'B45309', short: 'AI-INTERPRETED' },
  'BRIEFREADY RECOMMENDATION': { fill: 'EEF2FF', color: '1E1B4B', short: 'BRIEFREADY REC.' },
  'PENDING CLIENT CONFIRMATION': { fill: 'FEF2F2', color: 'B91C1C', short: 'PENDING CLIENT' },
}

function addSlideChrome(
  slide: PptxGenJS.Slide,
  slideNum: number,
  title: string,
  subtitle: string,
  projectName: string,
  version: string
) {
  slide.background = { color: WHITE }

  // Top accent bar
  slide.addShape('rect', { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: NAVY } })

  // Slide Eyebrow & Title
  slide.addText(`SLIDE ${String(slideNum).padStart(2, '0')}  •  ${projectName.toUpperCase()}`, {
    x: 0.6,
    y: 0.25,
    w: 9.5,
    h: 0.25,
    fontFace: 'Calibri',
    fontSize: 9.5,
    bold: true,
    color: NAVY,
  })
  slide.addText(title, {
    x: 0.6,
    y: 0.48,
    w: 11.5,
    h: 0.42,
    fontFace: 'Calibri',
    fontSize: 21,
    bold: true,
    color: DARK_SLATE,
  })
  slide.addText(subtitle, {
    x: 0.6,
    y: 0.9,
    w: 12.1,
    h: 0.28,
    fontFace: 'Calibri',
    fontSize: 10.5,
    color: MUTED_SLATE,
  })
  slide.addShape('line', {
    x: 0.6,
    y: 1.22,
    w: 12.13,
    h: 0,
    line: { color: BORDER, width: 1 },
  })

  // Footer
  slide.addShape('line', {
    x: 0.6,
    y: 7.05,
    w: 12.13,
    h: 0,
    line: { color: BORDER, width: 0.75 },
  })
  slide.addText(`BriefReady  |  Project Kickoff & Development Blueprint (${version})`, {
    x: 0.6,
    y: 7.12,
    w: 8.5,
    h: 0.25,
    fontFace: 'Calibri',
    fontSize: 8.5,
    color: MUTED_SLATE,
  })
  slide.addText(`Slide ${String(slideNum).padStart(2, '0')} / 15`, {
    x: 10.5,
    y: 7.12,
    w: 2.23,
    h: 0.25,
    align: 'right',
    fontFace: 'Calibri',
    fontSize: 8.5,
    bold: true,
    color: NAVY,
  })
}

export function buildKickoffPptx(deck: KickoffBlueprintDeck): PptxGenJS {
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_WIDE' // 13.333 x 7.5 in (16:9)
  pptx.author = deck.slide01Cover.preparedBy
  pptx.title = `${deck.slide01Cover.projectName} — ${deck.slide01Cover.presentationTitle}`
  pptx.subject = 'Client Project Kickoff & Development Blueprint'

  const projName = deck.slide01Cover.projectName
  const ver = deck.slide01Cover.version

  // =========================================================================
  // SLIDE 01 – PROJECT COVER
  // =========================================================================
  const s1 = pptx.addSlide()
  s1.background = { color: WHITE }
  s1.addShape('rect', { x: 0, y: 0, w: 13.333, h: 3.1, fill: { color: NAVY } })
  s1.addText('BRIEFREADY  |  DEVELOPMENT BLUEPRINT', {
    x: 0.75,
    y: 0.65,
    w: 10,
    h: 0.3,
    fontFace: 'Calibri',
    fontSize: 11,
    bold: true,
    color: 'C7D2FE',
  })
  s1.addText(deck.slide01Cover.presentationTitle, {
    x: 0.75,
    y: 1.05,
    w: 11.8,
    h: 0.75,
    fontFace: 'Calibri',
    fontSize: 32,
    bold: true,
    color: WHITE,
  })
  s1.addText(deck.slide01Cover.projectName, {
    x: 0.75,
    y: 1.9,
    w: 11.8,
    h: 0.45,
    fontFace: 'Calibri',
    fontSize: 18,
    color: 'E0E7FF',
  })

  // Metadata cards
  const coverCards: Array<[string, string]> = [
    ['CLIENT NAME', deck.slide01Cover.clientName],
    ['PREPARED BY', deck.slide01Cover.preparedBy],
    ['PROJECT VERSION', deck.slide01Cover.version],
    ['PRESENTATION DATE', deck.slide01Cover.presentationDate],
  ]
  coverCards.forEach(([label, val], idx) => {
    const cx = 0.75 + idx * 3.0
    s1.addShape('roundRect', {
      x: cx,
      y: 3.65,
      w: 2.8,
      h: 1.25,
      fill: { color: LIGHT_BG },
      line: { color: BORDER, width: 1 },
      rectRadius: 0.08,
    })
    s1.addText(label, { x: cx + 0.18, y: 3.82, w: 2.44, h: 0.25, fontFace: 'Calibri', fontSize: 9, bold: true, color: MUTED_SLATE })
    s1.addText(val, { x: cx + 0.18, y: 4.15, w: 2.44, h: 0.55, fontFace: 'Calibri', fontSize: 12, bold: true, color: DARK_SLATE })
  })

  // Classification Legend
  s1.addShape('roundRect', {
    x: 0.75,
    y: 5.25,
    w: 11.83,
    h: 1.1,
    fill: { color: LIGHT_BG },
    line: { color: BORDER, width: 1 },
    rectRadius: 0.08,
  })
  s1.addText('REQUIREMENT CLASSIFICATION STANDARD', {
    x: 0.95,
    y: 5.38,
    w: 6,
    h: 0.25,
    fontFace: 'Calibri',
    fontSize: 9.5,
    bold: true,
    color: NAVY,
  })
  const clsOrder: BlueprintClassification[] = [
    'CLIENT CONFIRMED',
    'AI-INTERPRETED',
    'BRIEFREADY RECOMMENDATION',
    'PENDING CLIENT CONFIRMATION',
  ]
  clsOrder.forEach((c, idx) => {
    const st = STATUS_STYLE[c]
    const bx = 0.95 + idx * 2.9
    s1.addShape('roundRect', { x: bx, y: 5.75, w: 2.65, h: 0.4, fill: { color: st.fill }, line: { color: st.color, width: 0.75 }, rectRadius: 0.06 })
    s1.addText(c, { x: bx + 0.08, y: 5.82, w: 2.5, h: 0.26, fontFace: 'Calibri', fontSize: 8.5, bold: true, color: st.color, align: 'center' })
  })

  s1.addText(deck.slide01Cover.confidentialityStatus, {
    x: 0.75,
    y: 6.72,
    w: 9.5,
    h: 0.3,
    fontFace: 'Calibri',
    fontSize: 9,
    color: MUTED_SLATE,
  })
  s1.addText('Slide 01 / 15', {
    x: 10.5,
    y: 6.72,
    w: 2.08,
    h: 0.3,
    align: 'right',
    fontFace: 'Calibri',
    fontSize: 9,
    bold: true,
    color: NAVY,
  })

  // =========================================================================
  // SLIDE 02 – PROJECT OVERVIEW
  // =========================================================================
  const s2 = pptx.addSlide()
  addSlideChrome(s2, 2, 'Project Overview', '30-second shared understanding of what we are building and why it matters.', projName, ver)
  const overviewCards: Array<[string, string]> = [
    ['WHAT WE ARE BUILDING', deck.slide02Overview.whatToBuild],
    ['WHY IT IS NEEDED', deck.slide02Overview.whyNeeded],
    ['PROBLEM BEING SOLVED', deck.slide02Overview.problemSolved],
    ['PROPOSED SOLUTION', deck.slide02Overview.proposedSolution],
    ['EXPECTED FINAL PRODUCT', deck.slide02Overview.expectedFinalProduct],
    ['PRIMARY OBJECTIVE', deck.slide02Overview.primaryObjective],
  ]
  overviewCards.forEach(([title, body], idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const cx = 0.6 + col * 6.18
    const cy = 1.45 + row * 1.8
    s2.addShape('roundRect', { x: cx, y: cy, w: 5.95, h: 1.62, fill: { color: LIGHT_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08 })
    s2.addText(title, { x: cx + 0.2, y: cy + 0.16, w: 5.55, h: 0.25, fontFace: 'Calibri', fontSize: 9.5, bold: true, color: NAVY })
    s2.addText(body, { x: cx + 0.2, y: cy + 0.46, w: 5.55, h: 1.04, fontFace: 'Calibri', fontSize: 10.5, color: BODY_SLATE, valign: 'top' })
  })

  // =========================================================================
  // SLIDE 03 – CLIENT REQUIREMENTS
  // =========================================================================
  const s3 = pptx.addSlide()
  addSlideChrome(s3, 3, 'Client Requirements', 'Extracted requirements grouped by domain with direct client quotes and open interpretations.', projName, ver)
  const reqRows: PptxGenJS.TableRow[] = [
    [
      { text: 'Group', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Requirement', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Client Quote Evidence', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Classification', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
    ],
    ...deck.slide03Requirements.items.slice(0, 7).map((item) => [
      { text: item.group, options: { bold: true, color: DARK_SLATE } },
      { text: item.requirement, options: { color: BODY_SLATE } },
      { text: item.sourceQuote, options: { italic: true, color: MUTED_SLATE } },
      {
        text: STATUS_STYLE[item.classification].short,
        options: {
          bold: true,
          color: STATUS_STYLE[item.classification].color,
          fill: { color: STATUS_STYLE[item.classification].fill },
        },
      },
    ]),
  ]
  s3.addTable(reqRows, {
    x: 0.6,
    y: 1.4,
    w: 12.13,
    colW: [1.3, 5.1, 3.6, 2.13],
    fontFace: 'Calibri',
    fontSize: 9.5,
    border: { type: 'solid', color: BORDER, pt: 0.75 },
    margin: [5, 6, 5, 6],
  })

  // =========================================================================
  // SLIDE 04 – PROJECT OBJECTIVES & SUCCESS OUTCOMES
  // =========================================================================
  const s4 = pptx.addSlide()
  addSlideChrome(s4, 4, 'Project Objectives & Success Outcomes', 'Business goals, user benefits, expected outcomes, and measurable acceptance criteria.', projName, ver)
  const objBlocks: Array<[string, string[]]> = [
    ['PRIMARY BUSINESS OBJECTIVES', deck.slide04Objectives.businessObjectives],
    ['EXPECTED USER BENEFITS', deck.slide04Objectives.userBenefits],
    ['EXPECTED BUSINESS OUTCOMES', deck.slide04Objectives.businessOutcomes],
  ]
  objBlocks.forEach(([title, bullets], idx) => {
    const cx = 0.6 + idx * 4.1
    s4.addShape('roundRect', { x: cx, y: 1.45, w: 3.9, h: 3.05, fill: { color: LIGHT_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08 })
    s4.addText(title, { x: cx + 0.18, y: 1.62, w: 3.54, h: 0.28, fontFace: 'Calibri', fontSize: 9.5, bold: true, color: NAVY })
    s4.addText(
      bullets.map((b) => `• ${b}`).join('\n\n'),
      { x: cx + 0.18, y: 1.98, w: 3.54, h: 2.35, fontFace: 'Calibri', fontSize: 10.5, color: BODY_SLATE, valign: 'top' }
    )
  })
  s4.addShape('roundRect', { x: 0.6, y: 4.72, w: 12.13, h: 2.05, fill: { color: WHITE }, line: { color: NAVY, width: 1 }, rectRadius: 0.08 })
  s4.addText('PROJECT SUCCESS & ACCEPTANCE CRITERIA', { x: 0.8, y: 4.88, w: 11.7, h: 0.28, fontFace: 'Calibri', fontSize: 10, bold: true, color: NAVY })
  s4.addText(
    deck.slide04Objectives.successCriteria.map((sc) => `[${sc.classification}]  ${sc.criterion}`).join('\n\n'),
    { x: 0.8, y: 5.22, w: 11.7, h: 1.4, fontFace: 'Calibri', fontSize: 10.5, color: DARK_SLATE, valign: 'top' }
  )

  // =========================================================================
  // SLIDE 05 – TARGET USERS & USER ROLES
  // =========================================================================
  const s5 = pptx.addSlide()
  addSlideChrome(s5, 5, 'Target Users & User Roles', 'User personas, access permissions, primary actions, and role expectations.', projName, ver)
  const roleRows: PptxGenJS.TableRow[] = [
    [
      { text: 'User Role', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Main Purpose', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Permissions', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Key Actions', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Expected UX & Origin', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
    ],
    ...deck.slide05UsersAndRoles.roles.map((r) => [
      { text: r.role, options: { bold: true, color: DARK_SLATE } },
      { text: r.purpose, options: { color: BODY_SLATE } },
      { text: r.permissions, options: { color: BODY_SLATE } },
      { text: r.keyActions, options: { color: BODY_SLATE } },
      { text: `${r.expectedUx}\n[${STATUS_STYLE[r.classification].short}]`, options: { color: STATUS_STYLE[r.classification].color } },
    ]),
  ]
  s5.addTable(roleRows, {
    x: 0.6,
    y: 1.5,
    w: 12.13,
    colW: [2.1, 2.5, 2.5, 2.5, 2.53],
    fontFace: 'Calibri',
    fontSize: 9.8,
    border: { type: 'solid', color: BORDER, pt: 0.75 },
    margin: [6, 7, 6, 7],
  })

  // =========================================================================
  // SLIDE 06 – CORE FEATURES & FUNCTIONAL REQUIREMENTS
  // =========================================================================
  const s6 = pptx.addSlide()
  addSlideChrome(s6, 6, 'Core Features & Functional Requirements', 'Developer-ready feature breakdown separating confirmed, proposed, and pending items.', projName, ver)
  const featRows: PptxGenJS.TableRow[] = [
    [
      { text: 'Module & Feature', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'What It Does & How It Works', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Target User & Expected Result', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Priority', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Status', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
    ],
    ...deck.slide06CoreFeatures.features.slice(0, 7).map((f) => [
      { text: `${f.featureName}\n(${f.moduleName})`, options: { bold: true, color: DARK_SLATE } },
      { text: `${f.whatItDoes} ${f.howItWorks}`, options: { color: BODY_SLATE } },
      { text: `User: ${f.targetUser}\nResult: ${f.expectedResult}`, options: { color: BODY_SLATE } },
      { text: f.priority, options: { bold: true, color: DARK_SLATE } },
      {
        text: `${f.status.toUpperCase()}\n(${STATUS_STYLE[f.classification].short})`,
        options: {
          bold: true,
          color: STATUS_STYLE[f.classification].color,
          fill: { color: STATUS_STYLE[f.classification].fill },
        },
      },
    ]),
  ]
  s6.addTable(featRows, {
    x: 0.6,
    y: 1.38,
    w: 12.13,
    colW: [2.45, 4.15, 2.9, 0.9, 1.73],
    fontFace: 'Calibri',
    fontSize: 8.8,
    border: { type: 'solid', color: BORDER, pt: 0.75 },
    margin: [4, 5, 4, 5],
  })

  // =========================================================================
  // SLIDE 07 – USER JOURNEY & SYSTEM WORKFLOW
  // =========================================================================
  const s7 = pptx.addSlide()
  addSlideChrome(s7, 7, 'User Journey & System Workflow', 'End-to-end step-by-step interaction sequence and alternative paths.', projName, ver)
  const nodes = deck.slide07Workflow.primaryFlow
  const nw = 2.75
  nodes.forEach((n, idx) => {
    const nx = 0.6 + idx * 3.12
    s7.addShape('roundRect', { x: nx, y: 1.6, w: nw, h: 3.1, fill: { color: LIGHT_BG }, line: { color: NAVY, width: 1.2 }, rectRadius: 0.08 })
    s7.addShape('rect', { x: nx, y: 1.6, w: nw, h: 0.45, fill: { color: NAVY } })
    s7.addText(`STEP ${n.step}: ${n.title.toUpperCase()}`, { x: nx + 0.12, y: 1.7, w: nw - 0.24, h: 0.26, fontFace: 'Calibri', fontSize: 10, bold: true, color: WHITE })
    s7.addText(
      `Actor: ${n.actor}\n\nAction:\n${n.action}\n\nSystem Response:\n${n.systemResponse}\n\nOutcome:\n${n.outcome}`,
      { x: nx + 0.15, y: 2.15, w: nw - 0.3, h: 2.4, fontFace: 'Calibri', fontSize: 9.2, color: BODY_SLATE, valign: 'top' }
    )
    if (idx < nodes.length - 1) {
      s7.addShape('rightArrow', { x: nx + nw + 0.06, y: 2.95, w: 0.25, h: 0.22, fill: { color: NAVY } })
    }
  })

  s7.addShape('roundRect', { x: 0.6, y: 4.98, w: 12.13, h: 1.8, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, rectRadius: 0.08 })
  s7.addText('ALTERNATIVE & FALLBACK WORKFLOWS', { x: 0.8, y: 5.14, w: 11.7, h: 0.25, fontFace: 'Calibri', fontSize: 10, bold: true, color: NAVY })
  s7.addText(
    deck.slide07Workflow.alternativeWorkflows.map((w) => `• ${w}`).join('\n\n'),
    { x: 0.8, y: 5.48, w: 11.7, h: 1.15, fontFace: 'Calibri', fontSize: 10.5, color: BODY_SLATE, valign: 'top' }
  )

  // =========================================================================
  // SLIDE 08 – PAGES & APPLICATION MODULES
  // =========================================================================
  const s8 = pptx.addSlide()
  addSlideChrome(s8, 8, 'Pages & Application Modules', 'Page-by-page breakdown of UI elements, user actions, and access permissions.', projName, ver)
  const pageRows: PptxGenJS.TableRow[] = [
    [
      { text: 'Page / Module', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Purpose', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Key UI Elements & User Actions', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Access', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Status', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
    ],
    ...deck.slide08PagesAndModules.pages.map((p) => [
      { text: p.pageName, options: { bold: true, color: DARK_SLATE } },
      { text: p.purpose, options: { color: BODY_SLATE } },
      { text: `UI: ${p.uiElements}\nActions: ${p.userActions}`, options: { color: BODY_SLATE } },
      { text: p.accessPermissions, options: { color: BODY_SLATE } },
      {
        text: STATUS_STYLE[p.classification].short,
        options: {
          bold: true,
          color: STATUS_STYLE[p.classification].color,
          fill: { color: STATUS_STYLE[p.classification].fill },
        },
      },
    ]),
  ]
  s8.addTable(pageRows, {
    x: 0.6,
    y: 1.4,
    w: 12.13,
    colW: [2.25, 2.65, 4.15, 1.35, 1.73],
    fontFace: 'Calibri',
    fontSize: 9,
    border: { type: 'solid', color: BORDER, pt: 0.75 },
    margin: [5, 6, 5, 6],
  })

  // =========================================================================
  // SLIDE 09 – TECHNICAL REQUIREMENTS
  // =========================================================================
  const s9 = pptx.addSlide()
  addSlideChrome(s9, 9, 'Technical Requirements & Architecture', 'Proposed stack distinguishing client-mandated technologies from developer recommendations.', projName, ver)
  const techRows: PptxGenJS.TableRow[] = [
    [
      { text: 'Layer', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Technology', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Role in System', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Decision Basis', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
    ],
    ...deck.slide09TechnicalRequirements.items.map((t) => [
      { text: t.category, options: { bold: true, color: DARK_SLATE } },
      { text: t.technology, options: { color: DARK_SLATE } },
      { text: t.roleInOneSentence, options: { color: BODY_SLATE } },
      {
        text: `${t.originType}\n(${STATUS_STYLE[t.classification].short})`,
        options: {
          bold: true,
          color: STATUS_STYLE[t.classification].color,
          fill: { color: STATUS_STYLE[t.classification].fill },
        },
      },
    ]),
  ]
  s9.addTable(techRows, {
    x: 0.6,
    y: 1.38,
    w: 8.65,
    colW: [1.5, 2.35, 3.05, 1.75],
    fontFace: 'Calibri',
    fontSize: 8.3,
    border: { type: 'solid', color: BORDER, pt: 0.75 },
    margin: [3.5, 5, 3.5, 5],
  })

  // Architecture Stack Diagram on Right
  s9.addShape('roundRect', { x: 9.45, y: 1.38, w: 3.28, h: 5.4, fill: { color: LIGHT_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08 })
  s9.addText('ARCHITECTURE LAYERS', { x: 9.65, y: 1.54, w: 2.88, h: 0.25, fontFace: 'Calibri', fontSize: 9.5, bold: true, color: NAVY })
  deck.slide09TechnicalRequirements.architectureLayers.forEach((al, idx) => {
    const ay = 1.92 + idx * 1.18
    s9.addShape('roundRect', { x: 9.65, y: ay, w: 2.88, h: 0.9, fill: { color: WHITE }, line: { color: NAVY, width: 1 }, rectRadius: 0.06 })
    s9.addText(al.layer, { x: 9.78, y: ay + 0.12, w: 2.62, h: 0.24, fontFace: 'Calibri', fontSize: 9.5, bold: true, color: NAVY })
    s9.addText(al.detail, { x: 9.78, y: ay + 0.4, w: 2.62, h: 0.36, fontFace: 'Calibri', fontSize: 9, color: BODY_SLATE })
    if (idx < 3) {
      s9.addShape('downArrow', { x: 11.0, y: ay + 0.94, w: 0.18, h: 0.2, fill: { color: NAVY } })
    }
  })

  // =========================================================================
  // SLIDE 10 – UI/UX & DESIGN EXPECTATIONS
  // =========================================================================
  const s10 = pptx.addSlide()
  addSlideChrome(s10, 10, 'UI/UX & Design Expectations', 'Visual direction, responsiveness, accessibility, and navigation patterns.', projName, ver)
  const uiRows: PptxGenJS.TableRow[] = [
    [
      { text: 'Design Dimension', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Direction & Expectations', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Status', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
    ],
    ...deck.slide10DesignExpectations.expectations.map((ex) => [
      { text: ex.dimension, options: { bold: true, color: DARK_SLATE } },
      { text: ex.direction, options: { color: BODY_SLATE } },
      {
        text: STATUS_STYLE[ex.classification].short,
        options: {
          bold: true,
          color: STATUS_STYLE[ex.classification].color,
          fill: { color: STATUS_STYLE[ex.classification].fill },
        },
      },
    ]),
  ]
  s10.addTable(uiRows, {
    x: 0.6,
    y: 1.45,
    w: 12.13,
    colW: [2.7, 7.4, 2.03],
    fontFace: 'Calibri',
    fontSize: 10,
    border: { type: 'solid', color: BORDER, pt: 0.75 },
    margin: [6, 8, 6, 8],
  })
  s10.addShape('roundRect', { x: 0.6, y: 5.55, w: 12.13, h: 1.15, fill: { color: LIGHT_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08 })
  s10.addText('CLIENT VISUAL REFERENCES', { x: 0.8, y: 5.7, w: 5, h: 0.25, fontFace: 'Calibri', fontSize: 9.5, bold: true, color: NAVY })
  s10.addText(deck.slide10DesignExpectations.clientReferences, { x: 0.8, y: 6.0, w: 11.7, h: 0.55, fontFace: 'Calibri', fontSize: 10.5, color: DARK_SLATE })

  // =========================================================================
  // SLIDE 11 – DATA & INTEGRATION REQUIREMENTS
  // =========================================================================
  const s11 = pptx.addSlide()
  addSlideChrome(s11, 11, 'Data & Integration Requirements', 'User inputs, system outputs, persistence, external APIs, and data privacy.', projName, ver)
  const dataCols: Array<[string, string[]]> = [
    ['DATA COLLECTED FROM USERS', deck.slide11DataAndIntegrations.collectedFromUsers],
    ['GENERATED BY SYSTEM', deck.slide11DataAndIntegrations.generatedBySystem],
    ['STORED IN DATABASE', deck.slide11DataAndIntegrations.storedInDatabase],
  ]
  dataCols.forEach(([title, bullets], idx) => {
    const cx = 0.6 + idx * 4.1
    s11.addShape('roundRect', { x: cx, y: 1.42, w: 3.9, h: 2.35, fill: { color: LIGHT_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08 })
    s11.addText(title, { x: cx + 0.16, y: 1.56, w: 3.58, h: 0.24, fontFace: 'Calibri', fontSize: 9, bold: true, color: NAVY })
    s11.addText(bullets.map((b) => `• ${b}`).join('\n'), { x: cx + 0.16, y: 1.88, w: 3.58, h: 1.75, fontFace: 'Calibri', fontSize: 9.5, color: BODY_SLATE, valign: 'top' })
  })

  const apiRows: PptxGenJS.TableRow[] = [
    [
      { text: 'External API / Service', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Purpose in Application', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Confirmation Status', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
    ],
    ...deck.slide11DataAndIntegrations.externalApis.map((api) => [
      { text: api.name, options: { bold: true, color: DARK_SLATE } },
      { text: api.purpose, options: { color: BODY_SLATE } },
      {
        text: STATUS_STYLE[api.classification].short,
        options: {
          bold: true,
          color: STATUS_STYLE[api.classification].color,
          fill: { color: STATUS_STYLE[api.classification].fill },
        },
      },
    ]),
  ]
  s11.addTable(apiRows, {
    x: 0.6,
    y: 3.95,
    w: 7.9,
    colW: [2.4, 3.7, 1.8],
    fontFace: 'Calibri',
    fontSize: 9,
    border: { type: 'solid', color: BORDER, pt: 0.75 },
    margin: [4, 6, 4, 6],
  })

  s11.addShape('roundRect', { x: 8.7, y: 3.95, w: 4.03, h: 2.85, fill: { color: WHITE }, line: { color: NAVY, width: 1 }, rectRadius: 0.08 })
  s11.addText('UPLOADS, PAYMENTS & PRIVACY', { x: 8.88, y: 4.1, w: 3.68, h: 0.25, fontFace: 'Calibri', fontSize: 9, bold: true, color: NAVY })
  s11.addText(
    `Uploads: ${deck.slide11DataAndIntegrations.fileUploads}\n\nNotifications: ${deck.slide11DataAndIntegrations.notifications}\n\nPayments: ${deck.slide11DataAndIntegrations.payments}\n\nPrivacy: ${deck.slide11DataAndIntegrations.privacyAndAccess}`,
    { x: 8.88, y: 4.42, w: 3.68, h: 2.25, fontFace: 'Calibri', fontSize: 8.8, color: BODY_SLATE, valign: 'top' }
  )

  // =========================================================================
  // SLIDE 12 – PROJECT SCOPE & DELIVERABLES
  // =========================================================================
  const s12 = pptx.addSlide()
  addSlideChrome(s12, 12, 'Project Scope & Deliverables', 'Explicit boundaries between confirmed scope, exclusions, pending items, and handover artifacts.', projName, ver)
  const scopeCols: Array<{ title: string; items: string[]; accent: string }> = [
    { title: 'IN SCOPE (CLIENT CONFIRMED)', items: deck.slide12ScopeAndDeliverables.inScope, accent: '047857' },
    { title: 'PENDING CLIENT APPROVAL', items: deck.slide12ScopeAndDeliverables.pendingApproval, accent: 'B45309' },
    { title: 'OUT OF SCOPE (EXCLUDED)', items: deck.slide12ScopeAndDeliverables.outOfScope, accent: 'B91C1C' },
  ]
  scopeCols.forEach((col, idx) => {
    const cx = 0.6 + idx * 4.1
    s12.addShape('roundRect', { x: cx, y: 1.42, w: 3.9, h: 3.45, fill: { color: LIGHT_BG }, line: { color: col.accent, width: 1 }, rectRadius: 0.08 })
    s12.addText(col.title, { x: cx + 0.16, y: 1.56, w: 3.58, h: 0.26, fontFace: 'Calibri', fontSize: 9.2, bold: true, color: col.accent })
    s12.addText(col.items.map((i) => `• ${i}`).join('\n\n'), { x: cx + 0.16, y: 1.9, w: 3.58, h: 2.8, fontFace: 'Calibri', fontSize: 9.5, color: BODY_SLATE, valign: 'top' })
  })

  s12.addShape('roundRect', { x: 0.6, y: 5.05, w: 12.13, h: 1.75, fill: { color: WHITE }, line: { color: NAVY, width: 1 }, rectRadius: 0.08 })
  s12.addText('FINAL HANDOVER DELIVERABLES', { x: 0.8, y: 5.2, w: 11.7, h: 0.25, fontFace: 'Calibri', fontSize: 9.5, bold: true, color: NAVY })
  s12.addText(deck.slide12ScopeAndDeliverables.handoverItems.map((h) => `✓  ${h}`).join('   |   '), {
    x: 0.8,
    y: 5.52,
    w: 11.7,
    h: 1.1,
    fontFace: 'Calibri',
    fontSize: 10,
    color: DARK_SLATE,
    valign: 'top',
  })

  // =========================================================================
  // SLIDE 13 – DEVELOPMENT PRIORITIES & TIMELINE
  // =========================================================================
  const s13 = pptx.addSlide()
  addSlideChrome(s13, 13, 'Development Priorities & Timeline', '7-phase execution plan prioritizing confirmed MVP before optional enhancements.', projName, ver)
  s13.addText(`${deck.slide13PrioritiesAndTimeline.mvpPriorityNote}  ${deck.slide13PrioritiesAndTimeline.timelineNote}`, {
    x: 0.6,
    y: 1.32,
    w: 12.13,
    h: 0.42,
    fontFace: 'Calibri',
    fontSize: 9.5,
    bold: true,
    color: NAVY,
  })
  const phaseRows: PptxGenJS.TableRow[] = [
    [
      { text: 'Phase', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Main Tasks', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Deliverables', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Dependencies', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Est. Duration', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
    ],
    ...deck.slide13PrioritiesAndTimeline.phases.map((p) => [
      { text: `Phase ${p.phaseNumber}: ${p.phaseName}`, options: { bold: true, color: DARK_SLATE } },
      { text: p.mainTasks, options: { color: BODY_SLATE } },
      { text: p.deliverables, options: { color: BODY_SLATE } },
      { text: p.dependencies, options: { color: MUTED_SLATE } },
      { text: `${p.estimatedDuration}\n(${p.deadlineStatus})`, options: { bold: true, color: AMBER_TEXT_HEX } },
    ]),
  ]
  s13.addTable(phaseRows, {
    x: 0.6,
    y: 1.8,
    w: 12.13,
    colW: [2.25, 3.2, 2.45, 2.35, 1.88],
    fontFace: 'Calibri',
    fontSize: 8.6,
    border: { type: 'solid', color: BORDER, pt: 0.75 },
    margin: [4, 5, 4, 5],
  })

  // =========================================================================
  // SLIDE 14 – RISKS & PENDING CLIENT DECISIONS
  // =========================================================================
  const s14 = pptx.addSlide()
  addSlideChrome(s14, 14, 'Risks & Pending Client Decisions', 'Actionable blockers and unresolved items requiring confirmation before coding.', projName, ver)
  const decRows: PptxGenJS.TableRow[] = [
    [
      { text: 'What Needs Confirmation', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Why It Matters', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Owner', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
      { text: 'Blocks Dev?', options: { bold: true, color: WHITE, fill: { color: NAVY } } },
    ],
    ...deck.slide14RisksAndDecisions.pendingDecisions.slice(0, 5).map((d) => [
      { text: d.whatNeedsConfirmation, options: { bold: true, color: DARK_SLATE } },
      { text: d.whyItMatters, options: { color: BODY_SLATE } },
      { text: d.ownerToConfirm, options: { color: BODY_SLATE } },
      {
        text: d.blocksDevelopment,
        options: {
          bold: true,
          color: d.blocksDevelopment.startsWith('Yes') ? 'B91C1C' : 'B45309',
          fill: { color: d.blocksDevelopment.startsWith('Yes') ? 'FEF2F2' : 'FFFBEB' },
        },
      },
    ]),
  ]
  s14.addTable(decRows, {
    x: 0.6,
    y: 1.4,
    w: 12.13,
    colW: [4.5, 4.3, 1.7, 1.63],
    fontFace: 'Calibri',
    fontSize: 8.8,
    border: { type: 'solid', color: BORDER, pt: 0.75 },
    margin: [4, 6, 4, 6],
  })

  s14.addShape('roundRect', { x: 0.6, y: 5.15, w: 12.13, h: 1.65, fill: { color: LIGHT_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08 })
  s14.addText('KEY IMPLEMENTATION RISKS', { x: 0.8, y: 5.3, w: 11.7, h: 0.24, fontFace: 'Calibri', fontSize: 9.5, bold: true, color: NAVY })
  s14.addText(
    deck.slide14RisksAndDecisions.risks.map((r) => `• ${r.risk}: ${r.impact} Mitigation: ${r.mitigation}`).join('\n'),
    { x: 0.8, y: 5.58, w: 11.7, h: 1.1, fontFace: 'Calibri', fontSize: 8.8, color: BODY_SLATE, valign: 'top' }
  )

  // =========================================================================
  // SLIDE 15 – FINAL PROJECT SUMMARY & APPROVAL
  // =========================================================================
  const s15 = pptx.addSlide()
  addSlideChrome(s15, 15, 'Final Project Summary & Approval', 'Kickoff baseline summary, pre-development next steps, and formal authorization.', projName, ver)
  s15.addShape('roundRect', { x: 0.6, y: 1.4, w: 6.0, h: 4.5, fill: { color: LIGHT_BG }, line: { color: BORDER, width: 1 }, rectRadius: 0.08 })
  s15.addText('PROJECT BASELINE SUMMARY', { x: 0.8, y: 1.56, w: 5.6, h: 0.25, fontFace: 'Calibri', fontSize: 10, bold: true, color: NAVY })
  s15.addText(
    `Project: ${deck.slide15SummaryAndApproval.projectName}\n\nObjective: ${deck.slide15SummaryAndApproval.agreedObjectives}\n\nConfirmed Features: ${deck.slide15SummaryAndApproval.confirmedCoreFeatures.join(', ')}\n\nScope Status: ${deck.slide15SummaryAndApproval.scopeSummary}\n\nKey Tech: ${deck.slide15SummaryAndApproval.keyTechnologies}\n\nTimeline: ${deck.slide15SummaryAndApproval.timelineStatus}`,
    { x: 0.8, y: 1.88, w: 5.6, h: 3.85, fontFace: 'Calibri', fontSize: 9.5, color: BODY_SLATE, valign: 'top' }
  )

  const af = deck.slide15SummaryAndApproval.approvalFields
  const signRows: PptxGenJS.TableRow[] = [
    [{ text: 'AUTHORIZATION & SIGN-OFF', options: { bold: true, color: WHITE, fill: { color: NAVY }, colspan: 2 } }],
    [{ text: 'Client Name', options: { bold: true } }, { text: af.clientName }],
    [{ text: 'Client Representative', options: { bold: true } }, { text: af.clientRepresentative }],
    [{ text: 'Client Contact Email', options: { bold: true } }, { text: af.clientContactEmail }],
    [{ text: 'Client Contact Number', options: { bold: true } }, { text: af.clientContactNumber }],
    [{ text: 'Development Team Lead', options: { bold: true } }, { text: af.developmentTeamLead }],
    [{ text: 'Project Manager', options: { bold: true } }, { text: af.projectManager }],
    [{ text: 'Approval Status', options: { bold: true } }, { text: af.approvalStatus }],
    [{ text: 'Approval Date', options: { bold: true } }, { text: af.approvalDate }],
  ]
  s15.addTable(signRows, {
    x: 6.82,
    y: 1.4,
    w: 5.91,
    colW: [2.2, 3.71],
    fontFace: 'Calibri',
    fontSize: 9.2,
    border: { type: 'solid', color: BORDER, pt: 0.75 },
    margin: [4.5, 6, 4.5, 6],
  })

  s15.addShape('roundRect', { x: 0.6, y: 6.08, w: 12.13, h: 0.82, fill: { color: 'FFFBEB' }, line: { color: 'B45309', width: 0.75 }, rectRadius: 0.06 })
  s15.addText(deck.slide15SummaryAndApproval.baselineGovernanceNote, {
    x: 0.8,
    y: 6.2,
    w: 11.73,
    h: 0.58,
    fontFace: 'Calibri',
    fontSize: 9,
    bold: true,
    color: '92400E',
  })

  return pptx
}

const AMBER_TEXT_HEX = 'B45309'
