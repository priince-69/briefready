import { generateKickoffBlueprint } from '@/utils/blueprintGenerator'
import { generateFeasibilityReportData } from '@/utils/feasibilityGenerator'
import { api, isBackendConfigured, isNetworkOrUnavailableError } from './api'
import { buildEditableMarkdownReport } from './markdownReportExport'
import { buildKickoffPdfPresentation } from './pdfBlueprintExport'
import { buildFeasibilityPdfDocument } from './pdfReportTemplate'
import { buildKickoffPptx } from './pptxBlueprintExport'
import type { PresentationPayload, PresentationSlide, ProjectAnalysis } from '@/types/analysis.types'
import type { BlueprintMetadataOptions, KickoffBlueprintDeck } from '@/types/presentation.types'
import type { FeasibilityReportData, ReportMetadataOptions } from '@/types/report.types'

function slugifyFileName(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'project-brief'
  )
}

export const reportService = {
  async fetchReportData(id: string): Promise<ProjectAnalysis | null> {
    if (!isBackendConfigured()) return null
    try {
      const { data } = await api.get<{ report?: ProjectAnalysis; analysis?: ProjectAnalysis } | ProjectAnalysis>(
        `/api/analysis/${id}/report`
      )
      if ('report' in data && data.report) return data.report
      if ('analysis' in data && data.analysis) return data.analysis
      return data as ProjectAnalysis
    } catch (error) {
      if (!isNetworkOrUnavailableError(error)) throw error
      return null
    }
  },

  generateReportData(analysis: ProjectAnalysis, options: ReportMetadataOptions = {}): FeasibilityReportData {
    return generateFeasibilityReportData(analysis, options)
  },

  downloadPdfReport(analysis: ProjectAnalysis, options: ReportMetadataOptions = {}): void {
  const report = generateFeasibilityReportData(analysis, options)
  const doc = buildFeasibilityPdfDocument(report)

  const shortFileName = slugifyFileName(analysis.title)
    .split('-')
    .slice(0, 4)
    .join('-')

  doc.save(`${shortFileName}.pdf`)
},
  downloadEditableMarkdownReport(analysis: ProjectAnalysis, options: ReportMetadataOptions = {}): void {
    const report = generateFeasibilityReportData(analysis, options)
    const markdown = buildEditableMarkdownReport(report)
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${slugifyFileName(analysis.title)}-feasibility-proposal.md`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    URL.revokeObjectURL(url)
  },

  generateKickoffBlueprint(analysis: ProjectAnalysis, options: BlueprintMetadataOptions = {}): KickoffBlueprintDeck {
    return generateKickoffBlueprint(analysis, options)
  },

  async downloadKickoffPptx(analysis: ProjectAnalysis, options: BlueprintMetadataOptions = {}): Promise<void> {
    const deck = generateKickoffBlueprint(analysis, options)
    const pptx = buildKickoffPptx(deck)
    await pptx.writeFile({ fileName: `${slugifyFileName(analysis.title)}-kickoff-blueprint.pptx` })
  },

  downloadKickoffPdf(analysis: ProjectAnalysis, options: BlueprintMetadataOptions = {}): void {
    const deck = generateKickoffBlueprint(analysis, options)
    const doc = buildKickoffPdfPresentation(deck)
    doc.save(`${slugifyFileName(analysis.title)}-kickoff-blueprint.pdf`)
  },

  buildPresentationPayload(analysis: ProjectAnalysis): PresentationPayload {
    const slides: PresentationSlide[] = [
      {
        slideNumber: 1,
        title: 'Project Overview',
        subtitle: analysis.title,
        bullets: [
          analysis.projectBrief.projectOverview || 'To Be Confirmed',
          `Requirement Completeness Score: ${analysis.completenessScore}/100 (${analysis.status})`,
          `Source Channel: ${analysis.sourceChannel || 'Direct'}`,
        ],
        callout: 'Generated strictly from client-stated facts and flagged unknowns.',
      },
      {
        slideNumber: 2,
        title: 'Problem Statement',
        subtitle: 'Why Clarification Is Needed Before Kickoff',
        bullets: [
          `Original request contains ${analysis.confirmedRequirements.length} confirmed item(s), ${analysis.unclearRequirements.length} unclear statement(s), and ${analysis.missingInformation.length} missing requirement area(s).`,
          ...analysis.vagueLanguage.slice(0, 3).map((v) => `Subjective term "${v.word}": ${v.whyClarificationNeeded}`),
        ],
      },
      {
        slideNumber: 3,
        title: 'Project Objectives',
        subtitle: 'Core Business & User Goals',
        bullets: [analysis.projectBrief.projectObjectives || 'To Be Confirmed with client'],
      },
      {
        slideNumber: 4,
        title: 'Confirmed Requirements',
        subtitle: 'Explicitly Stated Client Needs',
        bullets:
          analysis.confirmedRequirements.length > 0
            ? analysis.confirmedRequirements.map((r) => `${r.title} (${r.category}) — "${r.quotedEvidence}"`)
            : ['To Be Confirmed — no explicit requirements verified yet.'],
      },
      {
        slideNumber: 5,
        title: 'Proposed Deliverables',
        subtitle: 'Confirmed vs. Pending Confirmation',
        bullets: analysis.deliverablesChecklist.map(
          (d) => `${d.title} [${d.confirmed ? 'Confirmed' : 'To Be Confirmed'}]`
        ),
      },
      {
        slideNumber: 6,
        title: 'Features and Scope',
        subtitle: 'Functional & Technical Boundaries',
        bullets: [
          `Required Pages: ${analysis.projectBrief.requiredPages}`,
          `Features: ${analysis.projectBrief.features}`,
          `Technical Requirements: ${analysis.projectBrief.technicalRequirements}`,
        ],
      },
      {
        slideNumber: 7,
        title: 'Missing Information',
        subtitle: 'Gaps Identified in Original Request',
        bullets:
          analysis.missingInformation.length > 0
            ? analysis.missingInformation.map((m) => `[${m.category}] ${m.item} — ${m.impact}`)
            : ['No major missing requirement categories identified.'],
      },
      {
        slideNumber: 8,
        title: 'Pending Client Decisions',
        subtitle: 'Priority Discovery Questions',
        bullets: analysis.clientQuestions.map((q) => `[${q.priority}] ${q.question}`),
      },
      {
        slideNumber: 9,
        title: 'Timeline and Responsibilities',
        subtitle: 'Delivery Schedule & Ownership',
        bullets: [
          `Timeline: ${analysis.projectBrief.timeline}`,
          `Client Responsibilities: ${analysis.projectBrief.clientResponsibilities}`,
          `Developer Responsibilities: ${analysis.projectBrief.developerResponsibilities}`,
        ],
      },
      {
        slideNumber: 10,
        title: 'Next Steps',
        subtitle: 'Path to Signed-Off Kickoff',
        bullets: [
          '1. Review and answer the prioritized client clarification questions.',
          '2. Lock all "To Be Confirmed" deliverables and acceptance criteria.',
          '3. Finalize timeline, budget, and kickoff milestone.',
        ],
      },
    ]

    return {
      projectId: analysis._id,
      projectTitle: analysis.title,
      completenessScore: analysis.completenessScore,
      status: analysis.status,
      generatedAt: new Date().toISOString(),
      slides,
      rawReport: analysis,
    }
  },
}
