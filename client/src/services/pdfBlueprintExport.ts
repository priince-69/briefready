import { jsPDF } from 'jspdf'
import type { BlueprintClassification, KickoffBlueprintDeck } from '@/types/presentation.types'

type RGB = [number, number, number]

const NAVY: RGB = [30, 27, 75]
const DARK_SLATE: RGB = [15, 23, 42]
const BODY_SLATE: RGB = [51, 65, 85]
const MUTED_SLATE: RGB = [100, 116, 139]
const LIGHT_BG: RGB = [248, 250, 252]
const BORDER: RGB = [226, 232, 240]
const WHITE: RGB = [255, 255, 255]

const CLASS_TONES: Record<BlueprintClassification, { bg: RGB; text: RGB; short: string }> = {
  'CLIENT CONFIRMED': { bg: [236, 253, 245], text: [4, 120, 87], short: 'CLIENT CONFIRMED' },
  'AI-INTERPRETED': { bg: [255, 251, 235], text: [180, 83, 9], short: 'AI-INTERPRETED' },
  'BRIEFREADY RECOMMENDATION': { bg: [238, 242, 255], text: [30, 27, 75], short: 'BRIEFREADY REC.' },
  'PENDING CLIENT CONFIRMATION': { bg: [254, 242, 242], text: [185, 28, 28], short: 'PENDING CLIENT' },
}

export function buildKickoffPdfPresentation(deck: KickoffBlueprintDeck): jsPDF {
  // Exact 16:9 widescreen presentation format (960 x 540 pt)
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [960, 540] })
  const W = 960
  const H = 540
  const M = 42
  const CW = W - M * 2

  const setTxt = (c: RGB) => doc.setTextColor(c[0], c[1], c[2])
  const setBg = (c: RGB) => doc.setFillColor(c[0], c[1], c[2])
  const setBdr = (c: RGB) => doc.setDrawColor(c[0], c[1], c[2])

  const chrome = (num: number, title: string, subtitle: string) => {
    doc.addPage([960, 540], 'landscape')
    setBg(WHITE)
    doc.rect(0, 0, W, H, 'F')
    setBg(NAVY)
    doc.rect(0, 0, W, 6, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    setTxt(NAVY)
    doc.text(`SLIDE ${String(num).padStart(2, '0')}  •  ${deck.slide01Cover.projectName.toUpperCase()}`, M, 28)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    setTxt(DARK_SLATE)
    doc.text(title, M, 50)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    setTxt(MUTED_SLATE)
    doc.text(subtitle, M, 66)

    setBdr(BORDER)
    doc.setLineWidth(0.75)
    doc.line(M, 76, W - M, 76)

    // Footer
    doc.line(M, H - 32, W - M, H - 32)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    setTxt(MUTED_SLATE)
    doc.text(`BriefReady  |  Project Kickoff & Development Blueprint (${deck.slide01Cover.version})`, M, H - 17)
    doc.setFont('helvetica', 'bold')
    setTxt(NAVY)
    doc.text(`Slide ${String(num).padStart(2, '0')} / 15`, W - M, H - 17, { align: 'right' })
  }

  const drawSlideTable = (
    x: number,
    startY: number,
    cols: Array<{ header: string; width: number }>,
    rows: string[][],
    fontSize = 8,
    maxBottom = H - 42
  ) => {
    let y = startY
    const headerH = 22
    setBg(NAVY)
    doc.rect(x, y, cols.reduce((s, c) => s + c.width, 0), headerH, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    setTxt(WHITE)
    let cx = x
    cols.forEach((c) => {
      doc.text(c.header, cx + 6, y + 14)
      cx += c.width
    })
    y += headerH

    rows.forEach((row, rIdx) => {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(fontSize)
      const wrapped = row.map((cell, i) => doc.splitTextToSize(cell || '—', cols[i].width - 12) as string[])
      const maxL = Math.max(1, ...wrapped.map((w) => w.length))
      const rowH = maxL * (fontSize + 2.6) + 8
      if (y + rowH > maxBottom) return

      setBg(rIdx % 2 === 0 ? WHITE : LIGHT_BG)
      setBdr(BORDER)
      doc.setLineWidth(0.5)
      doc.rect(x, y, cols.reduce((s, c) => s + c.width, 0), rowH, 'FD')

      let rx = x
      wrapped.forEach((lines, cIdx) => {
        doc.setFont('helvetica', cIdx === 0 ? 'bold' : 'normal')
        setTxt(cIdx === 0 ? DARK_SLATE : BODY_SLATE)
        lines.forEach((l, li) => doc.text(l, rx + 6, y + 12 + li * (fontSize + 2.6)))
        rx += cols[cIdx].width
      })
      y += rowH
    })
  }

  // =========================================================================
  // SLIDE 01 – PROJECT COVER
  // =========================================================================
  setBg(NAVY)
  doc.rect(0, 0, W, 220, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10.5)
  doc.setTextColor(199, 210, 254)
  doc.text('BRIEFREADY  |  DEVELOPMENT BLUEPRINT', M, 54)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(28)
  setTxt(WHITE)
  doc.text(deck.slide01Cover.presentationTitle, M, 102)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(16)
  doc.setTextColor(224, 231, 255)
  doc.text(deck.slide01Cover.projectName, M, 138)

  const cCards: Array<[string, string]> = [
    ['CLIENT NAME', deck.slide01Cover.clientName],
    ['PREPARED BY', deck.slide01Cover.preparedBy],
    ['PROJECT VERSION', deck.slide01Cover.version],
    ['PRESENTATION DATE', deck.slide01Cover.presentationDate],
  ]
  const cardW = (CW - 36) / 4
  cCards.forEach(([lbl, val], idx) => {
    const cx = M + idx * (cardW + 12)
    setBg(LIGHT_BG)
    setBdr(BORDER)
    doc.roundedRect(cx, 252, cardW, 86, 5, 5, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    setTxt(MUTED_SLATE)
    doc.text(lbl, cx + 14, 274)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    setTxt(DARK_SLATE)
    const vLines = doc.splitTextToSize(val, cardW - 28) as string[]
    vLines.slice(0, 2).forEach((l, i) => doc.text(l, cx + 14, 298 + i * 15))
  })

  // Classification legend
  setBg(LIGHT_BG)
  setBdr(BORDER)
  doc.roundedRect(M, 366, CW, 88, 5, 5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  setTxt(NAVY)
  doc.text('REQUIREMENT CLASSIFICATION STANDARD', M + 16, 390)

  const classes: BlueprintClassification[] = [
    'CLIENT CONFIRMED',
    'AI-INTERPRETED',
    'BRIEFREADY RECOMMENDATION',
    'PENDING CLIENT CONFIRMATION',
  ]
  const pillW = (CW - 68) / 4
  classes.forEach((cls, idx) => {
    const t = CLASS_TONES[cls]
    const px = M + 16 + idx * (pillW + 12)
    setBg(t.bg)
    setBdr(t.text)
    doc.roundedRect(px, 408, pillW, 28, 4, 4, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    setTxt(t.text)
    doc.text(cls, px + pillW / 2, 425, { align: 'center' })
  })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  setTxt(MUTED_SLATE)
  doc.text(deck.slide01Cover.confidentialityStatus, M, H - 22)
  doc.setFont('helvetica', 'bold')
  setTxt(NAVY)
  doc.text('Slide 01 / 15', W - M, H - 22, { align: 'right' })

  // =========================================================================
  // SLIDE 02 – PROJECT OVERVIEW
  // =========================================================================
  chrome(2, 'Project Overview', '30-second shared understanding of what we are building and why it matters.')
  const ovItems: Array<[string, string]> = [
    ['WHAT WE ARE BUILDING', deck.slide02Overview.whatToBuild],
    ['WHY IT IS NEEDED', deck.slide02Overview.whyNeeded],
    ['PROBLEM BEING SOLVED', deck.slide02Overview.problemSolved],
    ['PROPOSED SOLUTION', deck.slide02Overview.proposedSolution],
    ['EXPECTED FINAL PRODUCT', deck.slide02Overview.expectedFinalProduct],
    ['PRIMARY OBJECTIVE', deck.slide02Overview.primaryObjective],
  ]
  const ovW = (CW - 18) / 2
  ovItems.forEach(([title, body], idx) => {
    const col = idx % 2
    const row = Math.floor(idx / 2)
    const cx = M + col * (ovW + 18)
    const cy = 94 + row * 132
    setBg(LIGHT_BG)
    setBdr(BORDER)
    doc.roundedRect(cx, cy, ovW, 118, 5, 5, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    setTxt(NAVY)
    doc.text(title, cx + 14, cy + 20)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    setTxt(BODY_SLATE)
    const lines = doc.splitTextToSize(body, ovW - 28) as string[]
    lines.slice(0, 5).forEach((l, li) => doc.text(l, cx + 14, cy + 40 + li * 14))
  })

  // =========================================================================
  // SLIDE 03 – CLIENT REQUIREMENTS
  // =========================================================================
  chrome(3, 'Client Requirements', 'Extracted requirements grouped by domain with supporting quotes and unresolved interpretations.')
  drawSlideTable(
    M,
    94,
    [
      { header: 'Group', width: 85 },
      { header: 'Requirement', width: 380 },
      { header: 'Supporting Quotation', width: 255 },
      { header: 'Classification', width: CW - 720 },
    ],
    deck.slide03Requirements.items.slice(0, 7).map((i) => [
      i.group,
      i.requirement,
      i.sourceQuote,
      CLASS_TONES[i.classification].short,
    ]),
    8.2
  )

  // =========================================================================
  // SLIDE 04 – PROJECT OBJECTIVES & SUCCESS OUTCOMES
  // =========================================================================
  chrome(4, 'Project Objectives & Success Outcomes', 'Business goals, user benefits, expected outcomes, and measurable acceptance criteria.')
  const b3W = (CW - 24) / 3
  const oCols: Array<[string, string[]]> = [
    ['PRIMARY BUSINESS OBJECTIVES', deck.slide04Objectives.businessObjectives],
    ['EXPECTED USER BENEFITS', deck.slide04Objectives.userBenefits],
    ['EXPECTED BUSINESS OUTCOMES', deck.slide04Objectives.businessOutcomes],
  ]
  oCols.forEach(([title, bullets], idx) => {
    const cx = M + idx * (b3W + 12)
    setBg(LIGHT_BG)
    setBdr(BORDER)
    doc.roundedRect(cx, 94, b3W, 224, 5, 5, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    setTxt(NAVY)
    doc.text(title, cx + 14, 114)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    setTxt(BODY_SLATE)
    let by = 138
    bullets.forEach((b) => {
      const lines = doc.splitTextToSize(`• ${b}`, b3W - 28) as string[]
      lines.forEach((l) => {
        doc.text(l, cx + 14, by)
        by += 14
      })
      by += 6
    })
  })
  setBg(WHITE)
  setBdr(NAVY)
  doc.roundedRect(M, 336, CW, 148, 5, 5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  setTxt(NAVY)
  doc.text('PROJECT SUCCESS & ACCEPTANCE CRITERIA', M + 16, 358)
  let sy = 382
  deck.slide04Objectives.successCriteria.forEach((sc) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    setTxt(DARK_SLATE)
    const lines = doc.splitTextToSize(`[${sc.classification}]  ${sc.criterion}`, CW - 32) as string[]
    lines.forEach((l) => {
      doc.text(l, M + 16, sy)
      sy += 14
    })
    sy += 8
  })

  // =========================================================================
  // SLIDE 05 – TARGET USERS & USER ROLES
  // =========================================================================
  chrome(5, 'Target Users & User Roles', 'User personas, access permissions, primary actions, and role expectations.')
  drawSlideTable(
    M,
    98,
    [
      { header: 'User Role', width: 150 },
      { header: 'Main Purpose', width: 185 },
      { header: 'Permissions', width: 185 },
      { header: 'Key Actions', width: 180 },
      { header: 'Expected UX & Origin', width: CW - 700 },
    ],
    deck.slide05UsersAndRoles.roles.map((r) => [
      r.role,
      r.purpose,
      r.permissions,
      r.keyActions,
      `${r.expectedUx}\n[${CLASS_TONES[r.classification].short}]`,
    ]),
    8.5
  )

  // =========================================================================
  // SLIDE 06 – CORE FEATURES & FUNCTIONAL REQUIREMENTS
  // =========================================================================
  chrome(6, 'Core Features & Functional Requirements', 'Developer-ready feature specifications separating confirmed, proposed, and pending items.')
  drawSlideTable(
    M,
    94,
    [
      { header: 'Module & Feature', width: 180 },
      { header: 'What It Does & How It Works', width: 315 },
      { header: 'Target User & Expected Result', width: 210 },
      { header: 'Priority', width: 65 },
      { header: 'Status', width: CW - 770 },
    ],
    deck.slide06CoreFeatures.features.slice(0, 7).map((f) => [
      `${f.featureName}\n(${f.moduleName})`,
      `${f.whatItDoes} ${f.howItWorks}`,
      `User: ${f.targetUser}\nResult: ${f.expectedResult}`,
      f.priority,
      `${f.status.toUpperCase()}\n(${CLASS_TONES[f.classification].short})`,
    ]),
    7.8
  )

  // =========================================================================
  // SLIDE 07 – USER JOURNEY & SYSTEM WORKFLOW
  // =========================================================================
  chrome(7, 'User Journey & System Workflow', 'Visual step-by-step interaction sequence and alternative workflows.')
  const wfNodes = deck.slide07Workflow.primaryFlow
  const nw = (CW - (wfNodes.length - 1) * 24) / wfNodes.length
  wfNodes.forEach((n, idx) => {
    const nx = M + idx * (nw + 24)
    setBg(LIGHT_BG)
    setBdr(NAVY)
    doc.setLineWidth(1)
    doc.roundedRect(nx, 102, nw, 224, 5, 5, 'FD')
    setBg(NAVY)
    doc.rect(nx, 102, nw, 28, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    setTxt(WHITE)
    doc.text(`STEP ${n.step}: ${n.title.toUpperCase()}`, nx + 10, 120)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    setTxt(BODY_SLATE)
    const bodyText = `Actor: ${n.actor}\n\nAction:\n${n.action}\n\nResponse:\n${n.systemResponse}\n\nOutcome:\n${n.outcome}`
    const bLines = doc.splitTextToSize(bodyText, nw - 20) as string[]
    bLines.slice(0, 13).forEach((l, li) => doc.text(l, nx + 10, 146 + li * 12.5))

    if (idx < wfNodes.length - 1) {
      setBdr(NAVY)
      doc.setLineWidth(1.5)
      const ax1 = nx + nw + 4
      const ax2 = nx + nw + 20
      const ay = 214
      doc.line(ax1, ay, ax2, ay)
      doc.line(ax2 - 4, ay - 4, ax2, ay)
      doc.line(ax2 - 4, ay + 4, ax2, ay)
    }
  })

  setBg(WHITE)
  setBdr(BORDER)
  doc.roundedRect(M, 346, CW, 136, 5, 5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  setTxt(NAVY)
  doc.text('ALTERNATIVE & FALLBACK WORKFLOWS', M + 16, 368)
  let ay = 390
  deck.slide07Workflow.alternativeWorkflows.forEach((w) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    setTxt(BODY_SLATE)
    const lines = doc.splitTextToSize(`• ${w}`, CW - 32) as string[]
    lines.forEach((l) => {
      doc.text(l, M + 16, ay)
      ay += 14
    })
    ay += 8
  })

  // =========================================================================
  // SLIDE 08 – PAGES & APPLICATION MODULES
  // =========================================================================
  chrome(8, 'Pages & Application Modules', 'Page-by-page breakdown of UI elements, user actions, and access permissions.')
  drawSlideTable(
    M,
    94,
    [
      { header: 'Page / Module', width: 165 },
      { header: 'Purpose', width: 190 },
      { header: 'UI Elements & User Actions', width: 300 },
      { header: 'Access', width: 95 },
      { header: 'Status', width: CW - 750 },
    ],
    deck.slide08PagesAndModules.pages.map((p) => [
      p.pageName,
      p.purpose,
      `UI: ${p.uiElements}\nActions: ${p.userActions}`,
      p.accessPermissions,
      CLASS_TONES[p.classification].short,
    ]),
    8
  )

  // =========================================================================
  // SLIDE 09 – TECHNICAL REQUIREMENTS
  // =========================================================================
  chrome(9, 'Technical Requirements & Architecture', 'Proposed stack distinguishing client-mandated technologies from developer recommendations.')
  drawSlideTable(
    M,
    94,
    [
      { header: 'Layer', width: 105 },
      { header: 'Technology', width: 170 },
      { header: 'Role in System', width: 235 },
      { header: 'Origin', width: 120 },
    ],
    deck.slide09TechnicalRequirements.items.map((t) => [
      t.category,
      t.technology,
      t.roleInOneSentence,
      `${t.originType}\n(${CLASS_TONES[t.classification].short})`,
    ]),
    7.5
  )

  // Architecture Diagram Box on Right
  const archX = M + 648
  const archW = CW - 648
  setBg(LIGHT_BG)
  setBdr(BORDER)
  doc.roundedRect(archX, 94, archW, 388, 5, 5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  setTxt(NAVY)
  doc.text('ARCHITECTURE LAYERS', archX + 14, 114)
  deck.slide09TechnicalRequirements.architectureLayers.forEach((al, idx) => {
    const lY = 132 + idx * 84
    setBg(WHITE)
    setBdr(NAVY)
    doc.roundedRect(archX + 14, lY, archW - 28, 62, 4, 4, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    setTxt(NAVY)
    doc.text(al.layer, archX + 24, lY + 22)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    setTxt(BODY_SLATE)
    doc.text(al.detail, archX + 24, lY + 40)
    if (idx < 3) {
      setBdr(NAVY)
      doc.line(archX + archW / 2, lY + 64, archX + archW / 2, lY + 80)
    }
  })

  // =========================================================================
  // SLIDE 10 – UI/UX & DESIGN EXPECTATIONS
  // =========================================================================
  chrome(10, 'UI/UX & Design Expectations', 'Visual direction, responsiveness, accessibility, and navigation patterns.')
  drawSlideTable(
    M,
    96,
    [
      { header: 'Design Dimension', width: 190 },
      { header: 'Direction & Expectations', width: 540 },
      { header: 'Status', width: CW - 730 },
    ],
    deck.slide10DesignExpectations.expectations.map((ex) => [
      ex.dimension,
      ex.direction,
      CLASS_TONES[ex.classification].short,
    ]),
    9
  )
  setBg(LIGHT_BG)
  setBdr(BORDER)
  doc.roundedRect(M, 396, CW, 86, 5, 5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  setTxt(NAVY)
  doc.text('CLIENT VISUAL REFERENCES', M + 16, 418)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9.5)
  setTxt(DARK_SLATE)
  doc.text(deck.slide10DesignExpectations.clientReferences, M + 16, 442)

  // =========================================================================
  // SLIDE 11 – DATA & INTEGRATION REQUIREMENTS
  // =========================================================================
  chrome(11, 'Data & Integration Requirements', 'User inputs, system outputs, persistence, external APIs, and data privacy.')
  const d3W = (CW - 24) / 3
  const dCols: Array<[string, string[]]> = [
    ['DATA COLLECTED FROM USERS', deck.slide11DataAndIntegrations.collectedFromUsers],
    ['GENERATED BY SYSTEM', deck.slide11DataAndIntegrations.generatedBySystem],
    ['STORED IN DATABASE', deck.slide11DataAndIntegrations.storedInDatabase],
  ]
  dCols.forEach(([title, bullets], idx) => {
    const cx = M + idx * (d3W + 12)
    setBg(LIGHT_BG)
    setBdr(BORDER)
    doc.roundedRect(cx, 94, d3W, 165, 5, 5, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    setTxt(NAVY)
    doc.text(title, cx + 12, 114)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    setTxt(BODY_SLATE)
    let dy = 134
    bullets.forEach((b) => {
      const lines = doc.splitTextToSize(`• ${b}`, d3W - 24) as string[]
      lines.forEach((l) => {
        doc.text(l, cx + 12, dy)
        dy += 12
      })
      dy += 4
    })
  })

  drawSlideTable(
    M,
    278,
    [
      { header: 'External API / Service', width: 175 },
      { header: 'Purpose', width: 255 },
      { header: 'Status', width: 120 },
    ],
    deck.slide11DataAndIntegrations.externalApis.map((a) => [
      a.name,
      a.purpose,
      CLASS_TONES[a.classification].short,
    ]),
    8.2
  )

  setBg(WHITE)
  setBdr(NAVY)
  doc.roundedRect(M + 570, 278, CW - 570, 204, 5, 5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  setTxt(NAVY)
  doc.text('UPLOADS, PAYMENTS & PRIVACY', M + 584, 298)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  setTxt(BODY_SLATE)
  const privLines = doc.splitTextToSize(
    `Uploads: ${deck.slide11DataAndIntegrations.fileUploads}\n\nNotifications: ${deck.slide11DataAndIntegrations.notifications}\n\nPayments: ${deck.slide11DataAndIntegrations.payments}\n\nPrivacy: ${deck.slide11DataAndIntegrations.privacyAndAccess}`,
    CW - 598
  ) as string[]
  privLines.forEach((l, li) => doc.text(l, M + 584, 318 + li * 12))

  // =========================================================================
  // SLIDE 12 – PROJECT SCOPE & DELIVERABLES
  // =========================================================================
  chrome(12, 'Project Scope & Deliverables', 'Explicit boundaries between confirmed scope, exclusions, pending items, and handover artifacts.')
  const s3Cols: Array<{ title: string; items: string[]; accent: RGB }> = [
    { title: 'IN SCOPE (CLIENT CONFIRMED)', items: deck.slide12ScopeAndDeliverables.inScope, accent: [4, 120, 87] },
    { title: 'PENDING CLIENT APPROVAL', items: deck.slide12ScopeAndDeliverables.pendingApproval, accent: [180, 83, 9] },
    { title: 'OUT OF SCOPE (EXCLUDED)', items: deck.slide12ScopeAndDeliverables.outOfScope, accent: [185, 28, 28] },
  ]
  s3Cols.forEach((col, idx) => {
    const cx = M + idx * (b3W + 12)
    setBg(LIGHT_BG)
    setBdr(col.accent)
    doc.roundedRect(cx, 94, b3W, 250, 5, 5, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    setTxt(col.accent)
    doc.text(col.title, cx + 12, 114)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    setTxt(BODY_SLATE)
    let sy2 = 136
    col.items.forEach((i) => {
      const lines = doc.splitTextToSize(`• ${i}`, b3W - 24) as string[]
      lines.forEach((l) => {
        doc.text(l, cx + 12, sy2)
        sy2 += 12
      })
      sy2 += 5
    })
  })
  setBg(WHITE)
  setBdr(NAVY)
  doc.roundedRect(M, 362, CW, 120, 5, 5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  setTxt(NAVY)
  doc.text('FINAL HANDOVER DELIVERABLES', M + 16, 384)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  setTxt(DARK_SLATE)
  const handLines = doc.splitTextToSize(
    deck.slide12ScopeAndDeliverables.handoverItems.map((h) => `• ${h}`).join('   '),
    CW - 32
  ) as string[]
  handLines.forEach((l, li) => doc.text(l, M + 16, 406 + li * 14))

  // =========================================================================
  // SLIDE 13 – DEVELOPMENT PRIORITIES & TIMELINE
  // =========================================================================
  chrome(13, 'Development Priorities & Timeline', '7-phase execution plan prioritizing confirmed MVP before optional enhancements.')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  setTxt(NAVY)
  const noteLines = doc.splitTextToSize(
    `${deck.slide13PrioritiesAndTimeline.mvpPriorityNote} ${deck.slide13PrioritiesAndTimeline.timelineNote}`,
    CW
  ) as string[]
  noteLines.slice(0, 2).forEach((l, i) => doc.text(l, M, 94 + i * 12))

  drawSlideTable(
    M,
    122,
    [
      { header: 'Phase', width: 155 },
      { header: 'Main Tasks', width: 230 },
      { header: 'Deliverables', width: 185 },
      { header: 'Dependencies', width: 170 },
      { header: 'Est. Duration', width: CW - 740 },
    ],
    deck.slide13PrioritiesAndTimeline.phases.map((p) => [
      `Phase ${p.phaseNumber}: ${p.phaseName}`,
      p.mainTasks,
      p.deliverables,
      p.dependencies,
      `${p.estimatedDuration}\n(${p.deadlineStatus})`,
    ]),
    7.8
  )

  // =========================================================================
  // SLIDE 14 – RISKS & PENDING CLIENT DECISIONS
  // =========================================================================
  chrome(14, 'Risks & Pending Client Decisions', 'Actionable blockers and unresolved items requiring confirmation before coding.')
  drawSlideTable(
    M,
    94,
    [
      { header: 'What Needs Confirmation', width: 325 },
      { header: 'Why It Matters', width: 315 },
      { header: 'Owner', width: 125 },
      { header: 'Blocks Dev?', width: CW - 765 },
    ],
    deck.slide14RisksAndDecisions.pendingDecisions.slice(0, 5).map((d) => [
      d.whatNeedsConfirmation,
      d.whyItMatters,
      d.ownerToConfirm,
      d.blocksDevelopment,
    ]),
    8
  )

  setBg(LIGHT_BG)
  setBdr(BORDER)
  doc.roundedRect(M, 368, CW, 114, 5, 5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  setTxt(NAVY)
  doc.text('KEY IMPLEMENTATION RISKS', M + 14, 388)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.2)
  setTxt(BODY_SLATE)
  let rY = 406
  deck.slide14RisksAndDecisions.risks.slice(0, 4).forEach((r) => {
    const line = `• ${r.risk}: ${r.impact} Mitigation: ${r.mitigation}`
    const rLines = doc.splitTextToSize(line, CW - 28) as string[]
    doc.text(rLines[0], M + 14, rY)
    rY += 16
  })

  // =========================================================================
  // SLIDE 15 – FINAL PROJECT SUMMARY & APPROVAL
  // =========================================================================
  chrome(15, 'Final Project Summary & Approval', 'Kickoff baseline summary, pre-development next steps, and formal authorization.')
  setBg(LIGHT_BG)
  setBdr(BORDER)
  doc.roundedRect(M, 94, 425, 326, 5, 5, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  setTxt(NAVY)
  doc.text('PROJECT BASELINE SUMMARY', M + 16, 116)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.8)
  setTxt(BODY_SLATE)
  const sumText = [
    `Project: ${deck.slide15SummaryAndApproval.projectName}`,
    `Agreed Objectives: ${deck.slide15SummaryAndApproval.agreedObjectives}`,
    `Confirmed Core Features: ${deck.slide15SummaryAndApproval.confirmedCoreFeatures.join(', ')}`,
    `Scope: ${deck.slide15SummaryAndApproval.scopeSummary}`,
    `Key Technologies: ${deck.slide15SummaryAndApproval.keyTechnologies}`,
    `Timeline Status: ${deck.slide15SummaryAndApproval.timelineStatus}`,
    `Next Steps: ${deck.slide15SummaryAndApproval.nextSteps.join(' ')}`,
  ].join('\n\n')
  const sumLines = doc.splitTextToSize(sumText, 393) as string[]
  sumLines.slice(0, 21).forEach((l, li) => doc.text(l, M + 16, 136 + li * 12.8))

  const af = deck.slide15SummaryAndApproval.approvalFields
  drawSlideTable(
    M + 445,
    94,
    [
      { header: 'Authorization Field', width: 165 },
      { header: 'Record / Sign-Off', width: CW - 445 - 165 },
    ],
    [
      ['Client Name', af.clientName],
      ['Client Representative', af.clientRepresentative],
      ['Client Contact Email', af.clientContactEmail],
      ['Client Contact Number', af.clientContactNumber],
      ['Development Team Lead', af.developmentTeamLead],
      ['Project Manager', af.projectManager],
      ['Approval Status', af.approvalStatus],
      ['Approval Date', af.approvalDate],
    ],
    8.5
  )

  setBg([255, 251, 235])
  setBdr([180, 83, 9])
  doc.roundedRect(M, 434, CW, 52, 4, 4, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  setTxt([146, 64, 14])
  const govLines = doc.splitTextToSize(deck.slide15SummaryAndApproval.baselineGovernanceNote, CW - 28) as string[]
  govLines.forEach((l, li) => doc.text(l, M + 14, 454 + li * 13))

  return doc
}
