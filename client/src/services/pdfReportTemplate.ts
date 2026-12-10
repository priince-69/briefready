import { jsPDF } from 'jspdf'
import type { FeasibilityReportData } from '@/types/report.types'

type RGB = [number, number, number]

const NAVY: RGB = [30, 27, 75]
const DARK_SLATE: RGB = [15, 23, 42]
const BODY_SLATE: RGB = [51, 65, 85]
const MUTED_SLATE: RGB = [100, 116, 139]
const LIGHT_BG: RGB = [248, 250, 252]
const BORDER_GRAY: RGB = [226, 232, 240]
const WHITE: RGB = [255, 255, 255]

const GREEN_TEXT: RGB = [4, 120, 87]
const GREEN_BG: RGB = [236, 253, 245]
const AMBER_TEXT: RGB = [180, 83, 9]
const AMBER_BG: RGB = [255, 251, 235]
const RED_TEXT: RGB = [185, 28, 28]
const RED_BG: RGB = [254, 242, 242]
const INDIGO_BG: RGB = [238, 242, 255]

interface TocEntry {
  num: string
  title: string
  page: number
}

interface TableColumn {
  header: string
  width: number
  align?: 'left' | 'right' | 'center'
}

export function buildFeasibilityPdfDocument(report: FeasibilityReportData): jsPDF {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 44
  const contentWidth = pageWidth - margin * 2
  const topY = 66
  const bottomLimit = pageHeight - 52

  let y = topY
  const tocEntries: TocEntry[] = []

  const money = (amount: number) => `${report.budgetEstimation.currencySymbol}${amount.toLocaleString('en-US')}`

  const setColor = (rgb: RGB) => doc.setTextColor(rgb[0], rgb[1], rgb[2])
  const setFill = (rgb: RGB) => doc.setFillColor(rgb[0], rgb[1], rgb[2])
  const setDraw = (rgb: RGB) => doc.setDrawColor(rgb[0], rgb[1], rgb[2])

  const startNewPage = () => {
    doc.addPage()
    y = topY
  }

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      startNewPage()
    }
  }

  const drawBadge = (label: string, x: number, baselineY: number, tone: 'green' | 'amber' | 'red' | 'indigo' | 'neutral'): number => {
    const palette: Record<typeof tone, { bg: RGB; text: RGB }> = {
      green: { bg: GREEN_BG, text: GREEN_TEXT },
      amber: { bg: AMBER_BG, text: AMBER_TEXT },
      red: { bg: RED_BG, text: RED_TEXT },
      indigo: { bg: INDIGO_BG, text: NAVY },
      neutral: { bg: LIGHT_BG, text: BODY_SLATE },
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    const textWidth = doc.getTextWidth(label)
    const boxWidth = textWidth + 12
    const boxHeight = 14
    setFill(palette[tone].bg)
    doc.roundedRect(x, baselineY - 10, boxWidth, boxHeight, 3, 3, 'F')
    setColor(palette[tone].text)
    doc.text(label, x + 6, baselineY)
    return boxWidth
  }

  const toneForStatus = (status: string): 'green' | 'amber' | 'red' | 'indigo' | 'neutral' => {
    const s = status.toUpperCase()
    if (s.includes('CONFIRMED') || s === 'FEASIBLE' || s === 'INCLUDED' || s === 'LOW') return 'green'
    if (s.includes('UNCLEAR') || s.includes('CONDITIONALLY') || s.includes('CLARIFICATION') || s === 'MEDIUM' || s === 'MODERATE' || s.includes('PENDING')) return 'amber'
    if (s.includes('MISSING') || s.includes('HIGH') || s.includes('CRITICAL') || s === 'EXCLUDED') return 'red'
    if (s.includes('RECOMMEND')) return 'indigo'
    return 'neutral'
  }

  const addSectionHeader = (num: string, title: string, subtitle?: string, forceNewPage = false) => {
    if (forceNewPage && y > topY + 20) {
      startNewPage()
    } else {
      ensureSpace(105)
      if (y > topY + 20) {
        y += 8
      }
    }

    const currentPage = doc.getNumberOfPages()
    tocEntries.push({ num, title, page: currentPage })

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    setColor(NAVY)
    doc.text(`SECTION ${num}`, margin, y)
    y += 16

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(15)
    setColor(DARK_SLATE)
    doc.text(title, margin, y)
    y += 8

    setDraw(NAVY)
    doc.setLineWidth(1.5)
    doc.line(margin, y, margin + 44, y)
    setDraw(BORDER_GRAY)
    doc.setLineWidth(0.6)
    doc.line(margin + 44, y, pageWidth - margin, y)
    y += 14

    if (subtitle) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      setColor(MUTED_SLATE)
      const subLines = doc.splitTextToSize(subtitle, contentWidth) as string[]
      subLines.forEach((line) => {
        ensureSpace(14)
        doc.text(line, margin, y)
        y += 13
      })
      y += 4
    }
  }

  const addSubheading = (title: string) => {
    ensureSpace(26)
    y += 6
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    setColor(NAVY)
    doc.text(title, margin, y)
    y += 15
  }

  const addParagraph = (text: string, fontSize = 9.5, color: RGB = BODY_SLATE, indent = 0) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(fontSize)
    setColor(color)
    const lines = doc.splitTextToSize(text || 'Further clarification required.', contentWidth - indent) as string[]
    for (const line of lines) {
      ensureSpace(14)
      doc.text(line, margin + indent, y)
      y += 13.5
    }
    y += 3
  }

  const addBullet = (text: string, fontSize = 9.5) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(fontSize)
    const lines = doc.splitTextToSize(text, contentWidth - 16) as string[]
    ensureSpace(lines.length * 13.5 + 4)
    setColor(NAVY)
    doc.text('•', margin + 4, y)
    setColor(BODY_SLATE)
    lines.forEach((line) => {
      doc.text(line, margin + 16, y)
      y += 13.5
    })
    y += 2
  }

  const addCalloutBox = (title: string, body: string, tone: 'indigo' | 'amber' | 'neutral' = 'neutral') => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    const lines = doc.splitTextToSize(body, contentWidth - 24) as string[]
    const boxHeight = 26 + lines.length * 12.5 + 10
    ensureSpace(boxHeight + 8)

    const bg = tone === 'indigo' ? INDIGO_BG : tone === 'amber' ? AMBER_BG : LIGHT_BG
    const accent = tone === 'amber' ? AMBER_TEXT : NAVY
    setFill(bg)
    setDraw(BORDER_GRAY)
    doc.roundedRect(margin, y, contentWidth, boxHeight, 4, 4, 'FD')
    setFill(accent)
    doc.rect(margin, y, 3.5, boxHeight, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    setColor(accent)
    doc.text(title, margin + 14, y + 16)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    setColor(DARK_SLATE)
    let cy = y + 30
    lines.forEach((line) => {
      doc.text(line, margin + 14, cy)
      cy += 12.5
    })
    y += boxHeight + 10
  }

  const drawTable = (columns: TableColumn[], rows: string[][], fontSize = 8.2) => {
    const drawHeader = () => {
      const headerHeight = 22
      ensureSpace(headerHeight + 22)
      setFill(NAVY)
      doc.rect(margin, y, contentWidth, headerHeight, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      setColor(WHITE)
      let x = margin
      columns.forEach((col) => {
        const textX = col.align === 'right' ? x + col.width - 6 : x + 6
        doc.text(col.header, textX, y + 14, { align: col.align === 'right' ? 'right' : 'left' })
        x += col.width
      })
      y += headerHeight
    }

    drawHeader()

    rows.forEach((row, rowIdx) => {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(fontSize)
      const cellLines = row.map((cell, idx) =>
        doc.splitTextToSize(cell || '—', columns[idx].width - 12) as string[]
      )
      const maxLines = Math.max(1, ...cellLines.map((l) => l.length))
      const rowHeight = maxLines * 10.8 + 8

      if (y + rowHeight > bottomLimit) {
        startNewPage()
        drawHeader()
      }

      setFill(rowIdx % 2 === 0 ? WHITE : LIGHT_BG)
      setDraw(BORDER_GRAY)
      doc.setLineWidth(0.5)
      doc.rect(margin, y, contentWidth, rowHeight, 'FD')

      let x = margin
      cellLines.forEach((lines, colIdx) => {
        const col = columns[colIdx]
        setColor(colIdx === 0 ? DARK_SLATE : BODY_SLATE)
        doc.setFont('helvetica', colIdx === 0 ? 'bold' : 'normal')
        doc.setFontSize(fontSize)
        lines.forEach((line, lIdx) => {
          const textX = col.align === 'right' ? x + col.width - 6 : x + 6
          doc.text(line, textX, y + 11.5 + lIdx * 10.8, {
            align: col.align === 'right' ? 'right' : 'left',
          })
        })
        x += col.width
      })
      y += rowHeight
    })
    y += 10
  }

  // =========================================================================
  // SECTION 01 – COVER PAGE (Page 1)
  // =========================================================================
  setFill(NAVY)
  doc.rect(0, 0, pageWidth, 230, 'F')

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(199, 210, 254)
  doc.text('BRIEFREADY  |  PROJECT INTELLIGENCE & ADVISORY', margin, 56)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(26)
  setColor(WHITE)
  const coverTitleLines = doc.splitTextToSize(report.cover.documentTitle, contentWidth) as string[]
  let coverY = 104
  coverTitleLines.forEach((line) => {
    doc.text(line, margin, coverY)
    coverY += 32
  })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(12)
  doc.setTextColor(224, 231, 255)
  const projLines = doc.splitTextToSize(`Prepared for: ${report.cover.projectName}`, contentWidth) as string[]
  projLines.forEach((line) => {
    doc.text(line, margin, coverY + 8)
    coverY += 16
  })

  // Cover Metadata Card
  const metaTop = 278
  setFill(LIGHT_BG)
  setDraw(BORDER_GRAY)
  doc.roundedRect(margin, metaTop, contentWidth, 198, 6, 6, 'FD')

  const metaRows: Array<[string, string]> = [
    ['Project Name', report.cover.projectName],
    ['Client Name', report.cover.clientName],
    ['Prepared By', report.cover.preparedBy],
    ['Report Generation Date', report.cover.generatedDate],
    ['Document Version', report.cover.version],
    ['Requirement Readiness Score', `${report.completenessAssessment.overallScore} / 100 (${report.completenessAssessment.isPreliminary ? 'Preliminary' : 'Verified'})`],
  ]

  let my = metaTop + 28
  metaRows.forEach(([k, v], idx) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    setColor(MUTED_SLATE)
    doc.text(k.toUpperCase(), margin + 20, my)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    setColor(DARK_SLATE)
    doc.text(v, margin + 210, my)
    if (idx < metaRows.length - 1) {
      setDraw(BORDER_GRAY)
      doc.setLineWidth(0.5)
      doc.line(margin + 20, my + 10, pageWidth - margin - 20, my + 10)
    }
    my += 29
  })

  // Origin Legend Box on Cover
  const legendTop = 510
  setFill(WHITE)
  setDraw(BORDER_GRAY)
  doc.roundedRect(margin, legendTop, contentWidth, 126, 6, 6, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  setColor(NAVY)
  doc.text('INFORMATION TRACEABILITY & DATA INTEGRITY STANDARD', margin + 18, legendTop + 24)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  setColor(BODY_SLATE)
  doc.text('Every finding in this report is attributed to one of three explicit information origins:', margin + 18, legendTop + 42)

  drawBadge('CLIENT CONFIRMED', margin + 18, legendTop + 66, 'green')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  setColor(BODY_SLATE)
  doc.text('Explicitly stated in the client’s original request with direct supporting quotation.', margin + 128, legendTop + 66)

  drawBadge('AI ANALYSIS', margin + 18, legendTop + 88, 'amber')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  setColor(BODY_SLATE)
  doc.text('Ambiguities, missing constraints, and technical risks identified objectively.', margin + 128, legendTop + 88)

  drawBadge('BRIEFREADY RECOMMENDATION', margin + 18, legendTop + 110, 'indigo')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  setColor(BODY_SLATE)
  doc.text('Consultancy improvements separated strictly from confirmed client scope.', margin + 158, legendTop + 110)

  // Confidentiality Notice on Cover Bottom
  setFill(LIGHT_BG)
  doc.roundedRect(margin, pageHeight - 110, contentWidth, 54, 4, 4, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  setColor(NAVY)
  doc.text('CONFIDENTIALITY & NON-BINDING NOTICE', margin + 14, pageHeight - 90)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  setColor(MUTED_SLATE)
  const confLines = doc.splitTextToSize(report.cover.confidentialityNotice, contentWidth - 28) as string[]
  confLines.forEach((line, idx) => {
    doc.text(line, margin + 14, pageHeight - 76 + idx * 11)
  })

  // =========================================================================
  // RESERVE PAGE 2 FOR TABLE OF CONTENTS (Populated at the end)
  // =========================================================================
  doc.addPage()

  // =========================================================================
  // SECTION 02 – EXECUTIVE SUMMARY (Starts Page 3)
  // =========================================================================
  startNewPage()
  addSectionHeader(
    '02',
    'Executive Summary',
    'A 60-second leadership briefing summarizing scope, feasibility, provisional budget, timeline, and open decisions.'
  )

  // 4-Metric Executive Grid
  const cardW = (contentWidth - 18) / 4
  const execCards: Array<{ label: string; value: string; sub: string }> = [
    { label: 'PROJECT COMPLEXITY', value: report.executiveSummary.projectComplexity, sub: 'Architecture tier' },
    { label: 'OVERALL FEASIBILITY', value: report.executiveSummary.overallFeasibility, sub: `Score ${report.completenessAssessment.overallScore}/100` },
    { label: 'ESTIMATED BUDGET', value: report.executiveSummary.estimatedBudgetRange.replace(' (Provisional)', ''), sub: 'Provisional range' },
    { label: 'ESTIMATED TIMELINE', value: report.timelineEstimation.scenarios[1].calendarWeeks, sub: `Max ${report.timelineEstimation.scenarios[2].calendarWeeks}` },
  ]
  ensureSpace(68)
  execCards.forEach((c, idx) => {
    const cx = margin + idx * (cardW + 6)
    setFill(LIGHT_BG)
    setDraw(BORDER_GRAY)
    doc.roundedRect(cx, y, cardW, 56, 4, 4, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    setColor(MUTED_SLATE)
    doc.text(c.label, cx + 8, y + 15)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    setColor(NAVY)
    const valLines = doc.splitTextToSize(c.value, cardW - 16) as string[]
    doc.text(valLines[0], cx + 8, y + 32)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    setColor(MUTED_SLATE)
    doc.text(c.sub, cx + 8, y + 46)
  })
  y += 70

  addSubheading('Client Objective & Problem Being Addressed')
  addParagraph(report.executiveSummary.clientObjective)
  addParagraph(report.executiveSummary.problemAddressed)

  addSubheading('Proposed Solution Overview')
  addParagraph(report.executiveSummary.proposedSolution)

  addSubheading('Key Deliverables Summary')
  report.executiveSummary.keyDeliverables.forEach((d) => addBullet(d))

  addSubheading('Major Unresolved Decisions')
  report.executiveSummary.majorUnresolvedDecisions.forEach((q) => addBullet(q))

  addCalloutBox('Executive Recommendation', report.executiveSummary.executiveRecommendation, 'indigo')

  // =========================================================================
  // SECTION 03 – ORIGINAL REQUEST & AI INTERPRETATION
  // =========================================================================
  addSectionHeader(
    '03',
    'Original Request & AI Interpretation',
    'Verbatim client request preserved untouched alongside categorized requirement extraction.',
    true
  )

  addCalloutBox(
    `Original Client Request (${report.analysisSource.sourceChannel || 'Direct'} — Unmodified)`,
    report.analysisSource.originalRequest,
    'neutral'
  )

  addSubheading(`A. Confirmed Requirements (${report.analysisSource.confirmedRequirements.length})`)
  if (report.analysisSource.confirmedRequirements.length === 0) {
    addParagraph('No explicitly confirmed requirements were stated.')
  } else {
    drawTable(
      [
        { header: 'Status', width: 72 },
        { header: 'Requirement & Category', width: 155 },
        { header: 'Supporting Client Quotation', width: contentWidth - 227 },
      ],
      report.analysisSource.confirmedRequirements.map((r) => [
        'CONFIRMED',
        `${r.title} [${r.category}]\n${r.description}`,
        `"${r.quotedEvidence}"`,
      ])
    )
  }

  addSubheading(`B. Unclear Requirements & Ambiguous Language (${report.analysisSource.unclearRequirements.length + report.analysisSource.vagueLanguage.length})`)
  const unclearRows: string[][] = [
    ...report.analysisSource.unclearRequirements.map((u) => [
      'UNCLEAR',
      `${u.statement} [${u.category}]\nQuote: "${u.quotedPhrase}"`,
      u.reasonForClarification,
    ]),
    ...report.analysisSource.vagueLanguage.map((v) => [
      'UNCLEAR',
      `Vague Term: "${v.word}"\nContext: "${v.contextQuote}"`,
      `${v.whyClarificationNeeded} Follow-up: ${v.suggestedFollowUp}`,
    ]),
  ]
  if (unclearRows.length === 0) {
    addParagraph('No ambiguous terminology detected.')
  } else {
    drawTable(
      [
        { header: 'Status', width: 72 },
        { header: 'Ambiguous Phrase / Term', width: 175 },
        { header: 'Why Clarification Is Needed', width: contentWidth - 247 },
      ],
      unclearRows
    )
  }

  addSubheading(`C. Missing Information (${report.analysisSource.missingInformation.length})`)
  if (report.analysisSource.missingInformation.length === 0) {
    addParagraph('No major specification gaps detected.')
  } else {
    drawTable(
      [
        { header: 'Status', width: 72 },
        { header: 'Category & Missing Decision', width: 185 },
        { header: 'Why It Matters & Input Needed', width: contentWidth - 257 },
      ],
      report.analysisSource.missingInformation.map((m) => [
        'MISSING',
        `[${m.category}] ${m.item}`,
        m.impact,
      ])
    )
  }

  // =========================================================================
  // SECTION 04 – PROJECT COMPLETENESS SCORE
  // =========================================================================
  addSectionHeader(
    '04',
    'Project Completeness Score',
    'Objective 12-dimension specification audit measuring requirement clarity prior to execution.',
    false
  )

  // Visual Gauge + Summary Card
  ensureSpace(115)
  setFill(LIGHT_BG)
  setDraw(BORDER_GRAY)
  doc.roundedRect(margin, y, contentWidth, 96, 5, 5, 'FD')

  // Circular / Arc Readiness Gauge
  const cx = margin + 54
  const cy = y + 48
  const r = 32
  doc.setLineWidth(7)
  setDraw([226, 232, 240])
  doc.circle(cx, cy, r, 'S')
  const scoreTone = report.completenessAssessment.overallScore >= 80 ? GREEN_TEXT : report.completenessAssessment.overallScore >= 50 ? AMBER_TEXT : RED_TEXT
  setDraw(scoreTone)
  // Draw proportional arc segments
  const totalSteps = Math.max(1, Math.round((report.completenessAssessment.overallScore / 100) * 60))
  for (let s = 0; s < totalSteps; s += 1) {
    const a1 = -Math.PI / 2 + (s / 60) * Math.PI * 2
    const a2 = -Math.PI / 2 + ((s + 1) / 60) * Math.PI * 2
    doc.line(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, cx + Math.cos(a2) * r, cy + Math.sin(a2) * r)
  }
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  setColor(DARK_SLATE)
  doc.text(`${report.completenessAssessment.overallScore}`, cx, cy + 3, { align: 'center' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7.5)
  setColor(MUTED_SLATE)
  doc.text('/ 100', cx, cy + 14, { align: 'center' })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  setColor(NAVY)
  doc.text(
    `Overall Readiness: ${report.completenessAssessment.overallScore}/100 ${report.completenessAssessment.isPreliminary ? '(Preliminary Score)' : ''}`,
    margin + 106,
    y + 26
  )
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  setColor(BODY_SLATE)
  const methLines = doc.splitTextToSize(report.completenessAssessment.methodologyExplanation, contentWidth - 122) as string[]
  methLines.forEach((line, i) => doc.text(line, margin + 106, y + 42 + i * 11.5))

  y += 108

  addCalloutBox('Scoring Scope Disclaimer', report.completenessAssessment.disclaimer, 'amber')

  // Category-Wise Horizontal Bar Chart
  addSubheading('Category-Wise Requirement Completeness Chart (0–100)')
  const barChartHeight = report.completenessAssessment.categoryScores.length * 20 + 22
  ensureSpace(barChartHeight)
  setFill(WHITE)
  setDraw(BORDER_GRAY)
  doc.roundedRect(margin, y, contentWidth, barChartHeight, 4, 4, 'FD')

  let by = y + 18
  const labelW = 135
  const statusW = 70
  const maxBarW = contentWidth - labelW - statusW - 44

  report.completenessAssessment.categoryScores.forEach((cat) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    setColor(DARK_SLATE)
    doc.text(cat.category, margin + 10, by)

    const barX = margin + labelW + 8
    setFill([241, 245, 249])
    doc.roundedRect(barX, by - 8, maxBarW, 9, 2, 2, 'F')

    const fillW = Math.max(4, (cat.score / 100) * maxBarW)
    const barColor = cat.status === 'CONFIRMED' ? GREEN_TEXT : cat.status === 'UNCLEAR' ? AMBER_TEXT : RED_TEXT
    setFill(barColor)
    doc.roundedRect(barX, by - 8, fillW, 9, 2, 2, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    setColor(MUTED_SLATE)
    doc.text(`${cat.score}%`, barX + maxBarW + 8, by)

    drawBadge(cat.status, pageWidth - margin - statusW, by, toneForStatus(cat.status))
    by += 20
  })
  y += barChartHeight + 12

  // =========================================================================
  // SECTION 05 – PROJECT SCOPE & FEATURE BREAKDOWN
  // =========================================================================
  addSectionHeader(
    '05',
    'Project Scope & Feature Breakdown',
    'Clear separation of client-confirmed scope from BriefReady consulting recommendations and exclusions.',
    false
  )

  drawTable(
    [
      { header: 'Origin & Group', width: 112 },
      { header: 'Feature & Description', width: 190 },
      { header: 'Business Value', width: 125 },
      { header: 'Priority / Status', width: contentWidth - 427 },
    ],
    report.scopeBreakdown.map((f) => [
      `${f.origin}\n(${f.group})`,
      `${f.name}\n${f.description}`,
      f.businessValue,
      `${f.priority}\n${f.status}`,
    ])
  )

  // Feature Priority Matrix Visual
  addSubheading('Feature Priority Matrix')
  const critHighConf = report.scopeBreakdown.filter((f) => (f.priority === 'Critical' || f.priority === 'High') && f.status === 'Client-confirmed').length
  const critHighOther = report.scopeBreakdown.filter((f) => (f.priority === 'Critical' || f.priority === 'High') && f.status !== 'Client-confirmed').length
  const medLowConf = report.scopeBreakdown.filter((f) => (f.priority === 'Medium' || f.priority === 'Low') && f.status === 'Client-confirmed').length
  const medLowOther = report.scopeBreakdown.filter((f) => (f.priority === 'Medium' || f.priority === 'Low') && f.status !== 'Client-confirmed').length

  drawTable(
    [
      { header: 'Priority Tier', width: 130 },
      { header: 'Client-Confirmed Features', width: (contentWidth - 130) / 2 },
      { header: 'Recommended / To Be Confirmed / Out-of-Scope', width: (contentWidth - 130) / 2 },
    ],
    [
      ['Critical / High Priority', `${critHighConf} item(s) — Mandatory for v1 core`, `${critHighOther} item(s) — Clarify or adopt for launch reliability`],
      ['Medium / Low Priority', `${medLowConf} item(s) — Confirmed secondary`, `${medLowOther} item(s) — Phase 2 roadmap or excluded from v1`],
    ]
  )

  // =========================================================================
  // SECTION 06 – PROPOSED SOLUTION
  // =========================================================================
  addSectionHeader(
    '06',
    'Proposed Solution & Architecture',
    'Client-friendly architecture tailored to the actual project scope without unnecessary complexity.',
    false
  )

  addParagraph(report.proposedSolution.overview)
  addCalloutBox('AI / Complexity Suitability Decision', report.proposedSolution.aiUsageDecision, 'indigo')

  // System Workflow Vector Diagram
  addSubheading('System Workflow Diagram')
  ensureSpace(92)
  setFill(LIGHT_BG)
  setDraw(BORDER_GRAY)
  doc.roundedRect(margin, y, contentWidth, 78, 5, 5, 'FD')

  const wfCount = report.proposedSolution.workflowSteps.length
  const stepBoxW = (contentWidth - 24 - (wfCount - 1) * 18) / wfCount
  report.proposedSolution.workflowSteps.forEach((ws, idx) => {
    const sx = margin + 12 + idx * (stepBoxW + 18)
    const sy = y + 12
    setFill(WHITE)
    setDraw(NAVY)
    doc.setLineWidth(0.9)
    doc.roundedRect(sx, sy, stepBoxW, 54, 4, 4, 'FD')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    setColor(NAVY)
    doc.text(ws.step, sx + 6, sy + 14)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    setColor(MUTED_SLATE)
    doc.text(ws.actor, sx + 6, sy + 25)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.2)
    setColor(BODY_SLATE)
    const dLines = doc.splitTextToSize(ws.detail, stepBoxW - 12) as string[]
    dLines.slice(0, 2).forEach((l, li) => doc.text(l, sx + 6, sy + 36 + li * 9))

    if (idx < wfCount - 1) {
      setDraw(NAVY)
      doc.setLineWidth(1.2)
      const ax1 = sx + stepBoxW + 3
      const ax2 = sx + stepBoxW + 14
      const ay = sy + 27
      doc.line(ax1, ay, ax2, ay)
      doc.line(ax2 - 3, ay - 3, ax2, ay)
      doc.line(ax2 - 3, ay + 3, ax2, ay)
    }
  })
  y += 90

  addSubheading('How the System Operates & Main User Journeys')
  report.proposedSolution.howItWorks.forEach((h) => addBullet(h))
  report.proposedSolution.userJourneys.forEach((j) => addBullet(j))

  addSubheading('User Roles & System Modules')
  drawTable(
    [
      { header: 'Module / Role', width: 155 },
      { header: 'Origin', width: 115 },
      { header: 'Responsibility & Permissions', width: contentWidth - 270 },
    ],
    [
      ...report.proposedSolution.userRoles.map((r) => [`Role: ${r.role}`, r.origin, r.permissions]),
      ...report.proposedSolution.modules.map((m) => [`Module (${m.layer}): ${m.moduleName}`, m.origin, m.responsibility]),
    ]
  )

  // =========================================================================
  // SECTION 07 – TECHNICAL REQUIREMENTS & TECHNOLOGY STACK
  // =========================================================================
  addSectionHeader(
    '07',
    'Technical Requirements & Technology Stack',
    'Full-stack architectural evaluation distinguishing mandatory components from optional recommendations.',
    false
  )

  drawTable(
    [
      { header: 'Layer & Class', width: 90 },
      { header: 'Proposed Technology', width: 120 },
      { header: 'Purpose & Selection Rationale', width: 195 },
      { header: 'Cost / Licensing', width: contentWidth - 405 },
    ],
    report.technicalAssessment.stackTable.map((row) => [
      `${row.layer}\n[${row.classification}]`,
      row.proposedTechnology,
      `${row.purpose} — ${row.reasonForSelection}`,
      row.costOrLicensing,
    ]),
    7.8
  )

  addSubheading('Operational, Security & Compatibility Specifications')
  addBullet(`Minimum Infrastructure: ${report.technicalAssessment.minimumInfrastructure}`)
  addBullet(`Browser & Device Compatibility: ${report.technicalAssessment.browserDeviceCompatibility}`)
  addBullet(`Performance Baseline: ${report.technicalAssessment.performanceConsiderations}`)
  addBullet(`Scalability Approach: ${report.technicalAssessment.scalabilityRequirements}`)
  addBullet(`Data Security & Privacy: ${report.technicalAssessment.dataSecurityPrivacy}`)
  addBullet(`Third-Party API Dependencies: ${report.technicalAssessment.thirdPartyDependencies}`)

  // =========================================================================
  // SECTION 08 – FEASIBILITY ANALYSIS
  // =========================================================================
  addSectionHeader(
    '08',
    'Feasibility Analysis',
    'Six-dimension assessment highlighting limitations and concrete mitigation strategies.',
    false
  )

  drawTable(
    [
      { header: 'Dimension & Rating', width: 118 },
      { header: 'Assessment & Supporting Reasoning', width: 190 },
      { header: 'Limitations & Mitigation Strategy', width: contentWidth - 308 },
    ],
    report.feasibilityAnalysis.map((dim) => [
      `${dim.dimension}\n[${dim.rating}]`,
      `${dim.assessment} ${dim.supportingReasoning}`,
      `Limitation: ${dim.potentialLimitations}\nMitigation: ${dim.mitigationStrategy}`,
    ])
  )

  // =========================================================================
  // SECTION 09 – PROFESSIONAL BUDGET ESTIMATION
  // =========================================================================
  addSectionHeader(
    '09',
    'Professional Budget Estimation',
    'Transparent provisional effort and cost breakdown across three scope scenarios. Not a binding quotation.',
    false
  )

  if (report.budgetEstimation.isProvisional) {
    addCalloutBox(
      'PROVISIONAL ESTIMATE NOTICE',
      `Key requirements or budget parameters remain unresolved. Figures below are provisional planning ranges based on ${report.budgetEstimation.rateAssumptions} BriefReady recommends a brief paid discovery phase prior to issuing a fixed-price contract.`,
      'amber'
    )
  }

  drawTable(
    [
      { header: 'Development Component', width: 175 },
      { header: 'Origin', width: 95 },
      { header: 'Effort', width: 65, align: 'right' },
      { header: 'Minimum MVP', width: 57, align: 'right' },
      { header: 'Recommended', width: 60, align: 'right' },
      { header: 'Extended', width: contentWidth - 452, align: 'right' },
    ],
    [
      ...report.budgetEstimation.components.map((c) => [
        c.component,
        c.origin,
        `${c.estimatedHours}h (${c.estimatedDays}d)`,
        money(c.minimumCost),
        money(c.recommendedCost),
        money(c.extendedCost),
      ]),
      [
        'Direct Labor Subtotal (Before Contingency)',
        'CALCULATION',
        `${report.budgetEstimation.scenarios[1].totalHours}h`,
        money(report.budgetEstimation.scenarios[0].laborCost),
        money(report.budgetEstimation.scenarios[1].laborCost),
        money(report.budgetEstimation.scenarios[2].laborCost),
      ],
    ],
    7.8
  )

  addSubheading('Three-Scenario Investment Summary (Including Contingency & Integration Allowance)')
  drawTable(
    [
      { header: 'Scenario', width: 150 },
      { header: 'Labor', width: 62, align: 'right' },
      { header: 'Contingency', width: 68, align: 'right' },
      { header: '3rd-Party Buffer', width: 72, align: 'right' },
      { header: 'Total Estimate', width: 75, align: 'right' },
      { header: 'Confidence', width: contentWidth - 427 },
    ],
    report.budgetEstimation.scenarios.map((s) => [
      `${s.name}\n(${s.totalHours} hrs)`,
      money(s.laborCost),
      `${money(s.contingencyAmount)} (${s.contingencyPercent}%)`,
      money(s.thirdPartyAllowance),
      money(s.totalEstimatedCost),
      s.confidence,
    ]),
    7.8
  )

  // Budget Breakdown Visual Bar Chart (Recommended Scenario)
  addSubheading('Recommended Budget Distribution by Workstream')
  const topCostRows = report.budgetEstimation.components.filter((c) => c.recommendedCost > 0)
  const maxCost = Math.max(1, ...topCostRows.map((c) => c.recommendedCost))
  const budgetChartH = topCostRows.length * 17 + 18
  ensureSpace(budgetChartH)
  setFill(WHITE)
  setDraw(BORDER_GRAY)
  doc.roundedRect(margin, y, contentWidth, budgetChartH, 4, 4, 'FD')
  let bgy = y + 15
  topCostRows.forEach((c) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    setColor(DARK_SLATE)
    doc.text(c.component.slice(0, 34), margin + 10, bgy)
    const bx = margin + 185
    const bwMax = contentWidth - 255
    setFill([241, 245, 249])
    doc.roundedRect(bx, bgy - 7, bwMax, 8, 2, 2, 'F')
    setFill(NAVY)
    doc.roundedRect(bx, bgy - 7, Math.max(4, (c.recommendedCost / maxCost) * bwMax), 8, 2, 2, 'F')
    doc.setFont('helvetica', 'bold')
    doc.text(money(c.recommendedCost), pageWidth - margin - 10, bgy, { align: 'right' })
    bgy += 17
  })
  y += budgetChartH + 10

  addParagraph(`Currency & Tax Note: ${report.budgetEstimation.currency} (${report.budgetEstimation.currencySymbol}). ${report.budgetEstimation.taxNote}`)
  addParagraph('Excluded Expenses (Billed Separately or Client-Owned):')
  report.budgetEstimation.excludedExpenses.forEach((ex) => addBullet(ex))

  // =========================================================================
  // SECTION 10 – DEVELOPMENT TIMELINE & MAXIMUM DELIVERY ESTIMATION
  // =========================================================================
  addSectionHeader(
    '10',
    'Development Timeline & Maximum Delivery Estimation',
    '9-phase execution schedule across Optimistic, Realistic, and Maximum Planning horizons.',
    false
  )

  addParagraph(`Team & Parallel Execution Model: ${report.timelineEstimation.teamAssumptions} ${report.timelineEstimation.parallelWorkNotes}`)

  drawTable(
    [
      { header: 'Phase', width: 120 },
      { header: 'Activities & Deliverables', width: 170 },
      { header: 'Opt / Real / Max', width: 82, align: 'center' },
      { header: 'Dependencies & Approval Gate', width: contentWidth - 372 },
    ],
    report.timelineEstimation.phases.map((p) => [
      `${p.phaseNumber}. ${p.phaseName}`,
      `${p.activities}\nDeliverable: ${p.deliverables}`,
      `${p.optimisticDays}d / ${p.realisticDays}d / ${p.maxPlanningDays}d`,
      `Dep: ${p.dependencies}\nGate: ${p.approvalRequired}`,
    ]),
    7.8
  )

  // Gantt-Style Visual Timeline Chart
  addSubheading('Gantt-Style Implementation Schedule (Realistic Parallel Path)')
  const totalRealDays = Math.max(1, report.timelineEstimation.scenarios[1].totalWorkingDays)
  const ganttH = report.timelineEstimation.phases.length * 18 + 28
  ensureSpace(ganttH)
  setFill(WHITE)
  setDraw(BORDER_GRAY)
  doc.roundedRect(margin, y, contentWidth, ganttH, 4, 4, 'FD')

  const gLabelW = 165
  const gTrackX = margin + gLabelW
  const gTrackW = contentWidth - gLabelW - 20
  let gy = y + 18

  report.timelineEstimation.phases.forEach((p) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    setColor(DARK_SLATE)
    doc.text(`${p.phaseNumber}. ${p.phaseName}`.slice(0, 30), margin + 10, gy)

    setFill([241, 245, 249])
    doc.roundedRect(gTrackX, gy - 7, gTrackW, 8, 2, 2, 'F')

    const barStart = gTrackX + ((p.startDayRealistic - 1) / totalRealDays) * gTrackW
    const barW = Math.max(6, (p.realisticDays / totalRealDays) * gTrackW)
    setFill(NAVY)
    doc.roundedRect(barStart, gy - 7, Math.min(barW, gTrackX + gTrackW - barStart), 8, 2, 2, 'F')
    gy += 18
  })
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7.5)
  setColor(MUTED_SLATE)
  doc.text(`Day 1`, gTrackX, y + ganttH - 6)
  doc.text(`Day ${totalRealDays} (${report.timelineEstimation.scenarios[1].calendarWeeks})`, gTrackX + gTrackW, y + ganttH - 6, { align: 'right' })
  y += ganttH + 10

  addSubheading('Timeline Scenario Comparison')
  drawTable(
    [
      { header: 'Scenario', width: 140 },
      { header: 'Working Days', width: 75, align: 'right' },
      { header: 'Calendar Duration', width: 85 },
      { header: 'Planning Assumptions', width: contentWidth - 300 },
    ],
    report.timelineEstimation.scenarios.map((s) => [
      s.name,
      `${s.totalWorkingDays} days`,
      s.calendarWeeks,
      s.assumptions,
    ])
  )

  // =========================================================================
  // SECTION 11 – RISK ASSESSMENT
  // =========================================================================
  addSectionHeader(
    '11',
    'Risk Assessment & Mitigation Matrix',
    'Prioritized project risks across requirement clarity, timeline, third-party dependencies, and security.',
    false
  )

  drawTable(
    [
      { header: 'Risk & Rating', width: 112 },
      { header: 'Risk Description', width: 145 },
      { header: 'Prevention Strategy', width: 125 },
      { header: 'Contingency Plan', width: contentWidth - 382 },
    ],
    report.riskAssessment.map((r) => [
      `${r.category}\n[${r.riskLevel}] (${r.likelihood} L / ${r.impact} I)`,
      r.description,
      r.preventionStrategy,
      r.contingencyPlan,
    ]),
    7.8
  )

  // =========================================================================
  // SECTION 12 – RECOMMENDATIONS BY BRIEFREADY
  // =========================================================================
  addSectionHeader(
    '12',
    'Recommendations by BriefReady',
    'Consulting improvements organized by tier. Kept strictly separate from Client-Confirmed scope.',
    false
  )

  drawTable(
    [
      { header: 'Tier & Necessity', width: 108 },
      { header: 'Recommendation & Value', width: 185 },
      { header: 'Expected Benefit', width: 125 },
      { header: 'Addl. Time / Cost', width: contentWidth - 418 },
    ],
    report.recommendations.map((rec) => [
      `${rec.tier}\n[${rec.necessity}] (${rec.complexity})`,
      `${rec.recommendation}\n${rec.whyValuable}`,
      rec.expectedBenefit,
      `+${rec.additionalHours}h / +${money(rec.additionalCost)}`,
    ]),
    7.8
  )

  // =========================================================================
  // SECTION 13 – DELIVERABLES & ACCEPTANCE CRITERIA
  // =========================================================================
  addSectionHeader(
    '13',
    'Deliverables & Acceptance Criteria',
    'Measurable verification benchmarks for all handover artifacts plus explicitly pending/excluded scope.',
    false
  )

  drawTable(
    [
      { header: 'Deliverable', width: 145 },
      { header: 'Scope Status', width: 92 },
      { header: 'Measurable Acceptance Criteria', width: 195 },
      { header: 'Owner', width: contentWidth - 432 },
    ],
    report.deliverablesAndAcceptance.items.map((d) => [
      d.deliverable,
      d.includedInScope,
      d.acceptanceCriteria,
      d.owner,
    ]),
    7.8
  )

  addSubheading('Excluded or Pending Confirmation Items')
  report.deliverablesAndAcceptance.excludedOrPending.forEach((item) => addBullet(item))

  // =========================================================================
  // SECTION 14 – RESPONSIBILITIES & PROJECT GOVERNANCE
  // =========================================================================
  addSectionHeader(
    '14',
    'Responsibilities & Project Governance',
    'Division of ownership, review cadence, milestone sign-off gates, and change-control rules.',
    false
  )

  addSubheading('Client Responsibilities')
  report.governance.clientResponsibilities.forEach((c) => addBullet(c))

  addSubheading('Development Team Responsibilities')
  report.governance.devTeamResponsibilities.forEach((d) => addBullet(d))

  addSubheading('Governance, Approvals & Change Control')
  addBullet(`Communication Process: ${report.governance.communicationProcess}`)
  addBullet(`Review Frequency: ${report.governance.reviewFrequency}`)
  report.governance.approvalCheckpoints.forEach((cp) => addBullet(cp))
  addCalloutBox('Change-Request Procedure', report.governance.changeRequestProcedure, 'neutral')

  // =========================================================================
  // SECTION 15 – MAINTENANCE & POST-LAUNCH SUPPORT
  // =========================================================================
  addSectionHeader(
    '15',
    'Maintenance & Post-Launch Support',
    'Clear separation of one-time development investment from recurring hosting, API, and care expenses.',
    false
  )

  addParagraph(`Post-Launch Stabilization Window: ${report.maintenanceAndSupport.bugFixPeriodNote}`)
  addSubheading('Post-Launch Maintenance Options')
  report.maintenanceAndSupport.maintenanceOptions.forEach((opt) => addBullet(opt))

  addSubheading('One-Time vs. Recurring Operational Cost Breakdown')
  drawTable(
    [
      { header: 'Expense Category', width: 138 },
      { header: 'Billing Type', width: 85 },
      { header: 'Estimated Range', width: 112 },
      { header: 'Responsibility & Notes', width: contentWidth - 335 },
    ],
    report.maintenanceAndSupport.expensesTable.map((e) => [
      e.category,
      e.type,
      e.estimatedRange,
      `${e.responsibility} — ${e.notes}`,
    ]),
    7.8
  )
  addParagraph(`Support Limitations: ${report.maintenanceAndSupport.supportLimitations}`, 8.8, MUTED_SLATE)

  // =========================================================================
  // SECTION 16 – FINAL RECOMMENDATION & CLIENT APPROVAL
  // =========================================================================
  addSectionHeader(
    '16',
    'Final Recommendation & Client Approval',
    'Decision summary, open pre-kickoff checklist, and formal authorization block.',
    true
  )

  addBullet(`Overall Feasibility Verdict: ${report.finalApproval.feasibilityVerdict}`)
  addBullet(`Recommended Approach: ${report.finalApproval.recommendedApproach}`)
  addBullet(`Recommended Scope: ${report.finalApproval.recommendedScopeSummary}`)
  addBullet(`Estimated Budget Range: ${report.finalApproval.estimatedBudgetRange}`)
  addBullet(`Maximum Planning Duration: ${report.finalApproval.maxPlanningDuration}`)

  addSubheading('Critical Unresolved Questions Before Kickoff')
  report.finalApproval.criticalUnresolvedQuestions.forEach((q) => addBullet(q))

  addSubheading('Immediate Next Steps')
  report.finalApproval.nextSteps.forEach((s) => addBullet(s))

  // Pre-Kickoff Approval Checklist
  addSubheading('Client Pre-Development Approval Checklist')
  ensureSpace(120)
  setFill(LIGHT_BG)
  setDraw(BORDER_GRAY)
  const checkBoxH = report.finalApproval.approvalChecklist.length * 18 + 18
  doc.roundedRect(margin, y, contentWidth, checkBoxH, 4, 4, 'FD')
  let cky = y + 18
  report.finalApproval.approvalChecklist.forEach((item) => {
    setDraw(NAVY)
    doc.setLineWidth(0.9)
    doc.rect(margin + 14, cky - 8, 9, 9)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9.5)
    setColor(DARK_SLATE)
    doc.text(item, margin + 32, cky)
    cky += 18
  })
  y += checkBoxH + 16

  // Sign-Off Block
  ensureSpace(135)
  setFill(WHITE)
  setDraw(NAVY)
  doc.setLineWidth(1)
  doc.roundedRect(margin, y, contentWidth, 118, 4, 4, 'FD')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  setColor(NAVY)
  doc.text('AUTHORIZATION & SIGN-OFF RECORD', margin + 14, y + 18)

  const signFields = [
    ['Client Name:', 'Date:'],
    ['Client Signature:', 'Approval Status:  [  ] Approved   [  ] Revisions Needed'],
    ['Development Team Representative:', 'Target Kickoff Date:'],
  ]
  let sy = y + 42
  signFields.forEach(([left, right]) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8.5)
    setColor(BODY_SLATE)
    doc.text(left, margin + 14, sy)
    setDraw(BORDER_GRAY)
    doc.line(margin + 150, sy + 2, margin + 275, sy + 2)

    doc.text(right, margin + 292, sy)
    if (!right.includes('[')) {
      doc.line(margin + 390, sy + 2, pageWidth - margin - 14, sy + 2)
    }
    sy += 26
  })
  y += 128

  addCalloutBox('Preliminary Planning Disclaimer', report.finalApproval.disclaimer, 'amber')

  // =========================================================================
  // POPULATE TABLE OF CONTENTS ON PAGE 2
  // =========================================================================
  doc.setPage(2)
  let ty = topY
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  setColor(NAVY)
  doc.text('DOCUMENT NAVIGATION', margin, ty)
  ty += 18

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(17)
  setColor(DARK_SLATE)
  doc.text('Table of Contents', margin, ty)
  ty += 12

  setDraw(NAVY)
  doc.setLineWidth(1.5)
  doc.line(margin, ty, margin + 52, ty)
  setDraw(BORDER_GRAY)
  doc.setLineWidth(0.6)
  doc.line(margin + 52, ty, pageWidth - margin, ty)
  ty += 24

  const fullToc: TocEntry[] = [
    { num: '01', title: 'Cover Page & Information Traceability Standard', page: 1 },
    ...tocEntries,
  ]

  fullToc.forEach((entry) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    setColor(NAVY)
    doc.text(`SECTION ${entry.num}`, margin, ty)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    setColor(DARK_SLATE)
    doc.text(entry.title, margin + 74, ty)

    const pageStr = `${entry.page}`
    doc.setFont('helvetica', 'bold')
    doc.text(pageStr, pageWidth - margin, ty, { align: 'right' })

    const titleEnd = margin + 74 + doc.getTextWidth(entry.title) + 8
    const numStart = pageWidth - margin - doc.getTextWidth(pageStr) - 8
    if (numStart > titleEnd) {
      setDraw(BORDER_GRAY)
      doc.setLineWidth(0.5)
      doc.line(titleEnd, ty - 3, numStart, ty - 3)
    }
    ty += 25
  })

  // =========================================================================
  // RUNNING HEADERS & FOOTERS ON ALL PAGES AFTER COVER (Pages 2..N)
  // =========================================================================
  const totalPages = doc.getNumberOfPages()
  for (let p = 2; p <= totalPages; p += 1) {
    doc.setPage(p)

    // Header bar
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    setColor(NAVY)
    doc.text('BriefReady', margin, 32)
    doc.setFont('helvetica', 'normal')
    setColor(MUTED_SLATE)
    doc.text(`|   Project Feasibility & Execution Proposal — ${report.cover.projectName}`, margin + 48, 32)
    doc.text(report.cover.version, pageWidth - margin, 32, { align: 'right' })
    setDraw(BORDER_GRAY)
    doc.setLineWidth(0.6)
    doc.line(margin, 42, pageWidth - margin, 42)

    // Footer bar
    setDraw(BORDER_GRAY)
    doc.line(margin, pageHeight - 36, pageWidth - margin, pageHeight - 36)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    setColor(MUTED_SLATE)
    doc.text('Confidential — Preliminary Planning Report (Non-Binding)', margin, pageHeight - 22)
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 22, { align: 'right' })
  }

  return doc
}
