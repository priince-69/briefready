import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileDown,
  Layers,
  Presentation as PresentationIcon,
  SlidersHorizontal,
} from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/common/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { useProjects } from '@/context/ProjectContext'
import { reportService } from '@/services/report.service'
import type { BlueprintClassification, BlueprintMetadataOptions } from '@/types/presentation.types'

const EXTERNAL_PRESENTATION_URL = (import.meta.env.VITE_PRESENTATION_APP_URL as string | undefined)?.trim()

const SLIDE_TITLES = [
  '01. Project Cover',
  '02. Project Overview',
  '03. Client Requirements',
  '04. Objectives & Outcomes',
  '05. Target Users & Roles',
  '06. Core Features',
  '07. User Journey & Workflow',
  '08. Pages & Modules',
  '09. Technical Requirements',
  '10. UI/UX Expectations',
  '11. Data & Integrations',
  '12. Scope & Deliverables',
  '13. Priorities & Timeline',
  '14. Risks & Pending Decisions',
  '15. Final Summary & Approval',
]

function ClassificationPill({ classification }: { classification: BlueprintClassification }) {
  const variant =
    classification === 'CLIENT CONFIRMED'
      ? 'confirmed'
      : classification === 'AI-INTERPRETED'
        ? 'unclear'
        : classification === 'PENDING CLIENT CONFIRMATION'
          ? 'missing'
          : 'indigo'

  return <Badge variant={variant}>{classification}</Badge>
}

export function PresentationPage() {
  const { id } = useParams<{ id: string }>()
  const { activeAnalysis, fetchAnalysisById } = useProjects()

  const [selectedSlide, setSelectedSlide] = useState(1)
  const [loading, setLoading] = useState(true)
  const [isExportingPptx, setIsExportingPptx] = useState(false)
  const [showMetaEditor, setShowMetaEditor] = useState(false)

  const [meta, setMeta] = useState<BlueprintMetadataOptions>({
    clientName: '',
    clientRepresentative: '',
    clientEmail: '',
    clientPhone: '',
    devTeamLead: '',
    projectManager: '',
    version: 'v1.0 (Pre-Kickoff Baseline)',
  })

  useEffect(() => {
    if (!id) return
    setLoading(true)
    fetchAnalysisById(id)
      .catch(() => null)
      .finally(() => setLoading(false))
  }, [id, fetchAnalysisById])

  const deck = useMemo(() => {
    if (!activeAnalysis || activeAnalysis._id !== id) return null
    return reportService.generateKickoffBlueprint(activeAnalysis, meta)
  }, [activeAnalysis, id, meta])

  const handleDownloadPptx = async () => {
    if (!activeAnalysis) return
    setIsExportingPptx(true)
    try {
      await reportService.downloadKickoffPptx(activeAnalysis, meta)
      toast.success('Editable 15-slide PowerPoint (.pptx) downloaded')
    } catch {
      toast.error('Failed to export PowerPoint file')
    } finally {
      setIsExportingPptx(false)
    }
  }

  const handleDownloadPdf = () => {
    if (!activeAnalysis) return
    reportService.downloadKickoffPdf(activeAnalysis, meta)
    toast.success('16:9 Widescreen Kickoff Blueprint PDF downloaded')
  }

  const handleExternalHandoff = () => {
    if (!deck) return
    if (EXTERNAL_PRESENTATION_URL) {
      const targetUrl = new URL(EXTERNAL_PRESENTATION_URL)
      targetUrl.searchParams.set('projectId', deck.projectId)
      window.open(targetUrl.toString(), '_blank', 'noopener,noreferrer')
    } else {
      toast.info('Download the Editable PowerPoint (.pptx) or 16:9 PDF directly using the buttons above.')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-[520px] w-full" />
      </div>
    )
  }

  if (!activeAnalysis || !deck) {
    return (
      <EmptyState
        icon={<PresentationIcon className="h-6 w-6" />}
        title="Presentation blueprint unavailable"
        description="Unable to locate the analyzed project request for this presentation."
        action={
          <Link to="/history">
            <Button variant="secondary">Back to Project History</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to={`/projects/${activeAnalysis._id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Project Analysis
        </Link>
        <Button type="button" variant="ghost" size="sm" onClick={() => setShowMetaEditor((s) => !s)}>
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {showMetaEditor ? 'Hide Client & Sign-off Fields' : 'Edit Client & Sign-off Fields'}
        </Button>
      </div>

      {/* Top Action Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="indigo">
              <Layers className="h-3 w-3" />
              15-Slide Kickoff & Development Blueprint
            </Badge>
            <Badge variant="neutral">16:9 Widescreen</Badge>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">
            {deck.slide01Cover.projectName}
          </h1>
          <p className="text-xs text-slate-500">
            Client-facing approval & developer-ready specification deck. Unverified items remain marked Pending Client Confirmation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="secondary" onClick={handleDownloadPdf}>
            <FileDown className="h-4 w-4" />
            Export 16:9 PDF
          </Button>
          <Button type="button" variant="primary" isLoading={isExportingPptx} onClick={() => void handleDownloadPptx()}>
            <PresentationIcon className="h-4 w-4" />
            Download Editable PowerPoint (.pptx)
          </Button>
          {EXTERNAL_PRESENTATION_URL && (
            <Button type="button" variant="secondary" onClick={handleExternalHandoff}>
              <ExternalLink className="h-4 w-4" />
              Open External Deck Tool
            </Button>
          )}
        </div>
      </div>

      {/* Optional Metadata Editor */}
      {showMetaEditor && (
        <Card>
          <CardHeader>
            <CardTitle>Cover & Slide 15 Approval Metadata</CardTitle>
            <CardDescription>
              Blank contact fields automatically display &ldquo;To Be Confirmed by Client&rdquo; without inventing data.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              placeholder="Client Name (optional)"
              value={meta.clientName || ''}
              onChange={(e) => setMeta((m) => ({ ...m, clientName: e.target.value }))}
            />
            <Input
              placeholder="Client Representative"
              value={meta.clientRepresentative || ''}
              onChange={(e) => setMeta((m) => ({ ...m, clientRepresentative: e.target.value }))}
            />
            <Input
              placeholder="Client Contact Email"
              value={meta.clientEmail || ''}
              onChange={(e) => setMeta((m) => ({ ...m, clientEmail: e.target.value }))}
            />
            <Input
              placeholder="Client Contact Number"
              value={meta.clientPhone || ''}
              onChange={(e) => setMeta((m) => ({ ...m, clientPhone: e.target.value }))}
            />
            <Input
              placeholder="Development Team Lead"
              value={meta.devTeamLead || ''}
              onChange={(e) => setMeta((m) => ({ ...m, devTeamLead: e.target.value }))}
            />
            <Input
              placeholder="Project Manager"
              value={meta.projectManager || ''}
              onChange={(e) => setMeta((m) => ({ ...m, projectManager: e.target.value }))}
            />
            <Input
              placeholder="Version"
              value={meta.version || ''}
              onChange={(e) => setMeta((m) => ({ ...m, version: e.target.value }))}
            />
          </CardContent>
        </Card>
      )}

      {/* Main 15-Slide Studio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Slide Navigation Sidebar */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Blueprint Slides (15)</CardTitle>
          </CardHeader>
          <CardContent className="max-h-[580px] space-y-1 overflow-y-auto pr-2">
            {SLIDE_TITLES.map((label, idx) => {
              const num = idx + 1
              const active = selectedSlide === num
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setSelectedSlide(num)}
                  className={`flex w-full items-center rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                    active ? 'bg-[#1E1B4B] text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{label}</span>
                </button>
              )
            })}
          </CardContent>
        </Card>

        {/* 16:9 Widescreen Slide Stage */}
        <div className="space-y-4 lg:col-span-9">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            {/* Top Navy Strip */}
            <div className="h-1.5 w-full bg-[#1E1B4B]" />

            <div className="min-h-[480px] p-6 sm:p-8 flex flex-col justify-between">
              {/* Slide 01: Cover */}
              {selectedSlide === 1 && (
                <div className="space-y-6">
                  <div className="rounded-xl bg-[#1E1B4B] p-8 text-white">
                    <p className="text-xs font-semibold tracking-wider text-indigo-200 uppercase">
                      {deck.slide01Cover.brandName} | Development Blueprint
                    </p>
                    <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                      {deck.slide01Cover.presentationTitle}
                    </h2>
                    <p className="mt-2 text-lg text-indigo-100">{deck.slide01Cover.projectName}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {[
                      ['Client Name', deck.slide01Cover.clientName],
                      ['Prepared By', deck.slide01Cover.preparedBy],
                      ['Project Version', deck.slide01Cover.version],
                      ['Presentation Date', deck.slide01Cover.presentationDate],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                        <p className="text-[10px] font-semibold uppercase text-slate-400">{k}</p>
                        <p className="mt-1 text-xs font-semibold text-[#0F172A]">{v}</p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase text-[#1E1B4B]">
                      Mandatory Information Classification
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <ClassificationPill classification="CLIENT CONFIRMED" />
                      <ClassificationPill classification="AI-INTERPRETED" />
                      <ClassificationPill classification="BRIEFREADY RECOMMENDATION" />
                      <ClassificationPill classification="PENDING CLIENT CONFIRMATION" />
                    </div>
                  </div>
                </div>
              )}

              {/* Slide 02: Overview */}
              {selectedSlide === 2 && (
                <div className="space-y-5">
                  <SlideHeader num={2} title="Project Overview" subtitle="30-second shared understanding of what we are building and why it matters." />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                      ['What We Are Building', deck.slide02Overview.whatToBuild],
                      ['Why It Is Needed', deck.slide02Overview.whyNeeded],
                      ['Problem Being Solved', deck.slide02Overview.problemSolved],
                      ['Proposed Solution', deck.slide02Overview.proposedSolution],
                      ['Expected Final Product', deck.slide02Overview.expectedFinalProduct],
                      ['Primary Objective', deck.slide02Overview.primaryObjective],
                    ].map(([lbl, text]) => (
                      <div key={lbl} className="rounded-lg border border-slate-200 bg-[#FAFAFB] p-4">
                        <p className="text-[11px] font-semibold uppercase text-[#1E1B4B]">{lbl}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Slide 03: Client Requirements */}
              {selectedSlide === 3 && (
                <div className="space-y-4">
                  <SlideHeader num={3} title="Client Requirements" subtitle="Extracted requirements grouped by domain with verbatim client quotations." />
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#1E1B4B] text-white">
                        <tr>
                          <th className="px-3 py-2">Group</th>
                          <th className="px-3 py-2">Requirement</th>
                          <th className="px-3 py-2">Source Quote</th>
                          <th className="px-3 py-2">Origin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {deck.slide03Requirements.items.map((item, idx) => (
                          <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            <td className="px-3 py-2.5 font-semibold text-[#0F172A]">{item.group}</td>
                            <td className="px-3 py-2.5 text-slate-700">{item.requirement}</td>
                            <td className="px-3 py-2.5 italic text-slate-500">{item.sourceQuote}</td>
                            <td className="px-3 py-2.5"><ClassificationPill classification={item.classification} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Slide 04: Objectives & Success Outcomes */}
              {selectedSlide === 4 && (
                <div className="space-y-5">
                  <SlideHeader num={4} title="Project Objectives & Success Outcomes" subtitle="Business objectives, user benefits, outcomes, and measurable acceptance criteria." />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {[
                      ['Business Objectives', deck.slide04Objectives.businessObjectives],
                      ['User Benefits', deck.slide04Objectives.userBenefits],
                      ['Business Outcomes', deck.slide04Objectives.businessOutcomes],
                    ].map(([title, list]) => (
                      <div key={title as string} className="rounded-lg border border-slate-200 bg-[#FAFAFB] p-4">
                        <p className="text-xs font-semibold uppercase text-[#1E1B4B]">{title as string}</p>
                        <ul className="mt-2.5 space-y-2 text-xs text-slate-700">
                          {(list as string[]).map((b, i) => <li key={i}>• {b}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-lg border border-[#1E1B4B] bg-white p-4 space-y-2">
                    <p className="text-xs font-semibold uppercase text-[#1E1B4B]">Success & Acceptance Criteria</p>
                    {deck.slide04Objectives.successCriteria.map((sc, idx) => (
                      <div key={idx} className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
                        <span>{sc.criterion}</span>
                        <ClassificationPill classification={sc.classification} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Slide 05: Target Users & Roles */}
              {selectedSlide === 5 && (
                <div className="space-y-4">
                  <SlideHeader num={5} title="Target Users & User Roles" subtitle="Role matrix detailing permissions, actions, and expected user experience." />
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#1E1B4B] text-white">
                        <tr>
                          <th className="px-3 py-2">Role</th>
                          <th className="px-3 py-2">Purpose</th>
                          <th className="px-3 py-2">Permissions</th>
                          <th className="px-3 py-2">Key Actions</th>
                          <th className="px-3 py-2">Origin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {deck.slide05UsersAndRoles.roles.map((r, i) => (
                          <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            <td className="px-3 py-2.5 font-semibold text-[#0F172A]">{r.role}</td>
                            <td className="px-3 py-2.5 text-slate-700">{r.purpose}</td>
                            <td className="px-3 py-2.5 text-slate-700">{r.permissions}</td>
                            <td className="px-3 py-2.5 text-slate-700">{r.keyActions}</td>
                            <td className="px-3 py-2.5"><ClassificationPill classification={r.classification} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Slide 06: Core Features */}
              {selectedSlide === 6 && (
                <div className="space-y-4">
                  <SlideHeader num={6} title="Core Features & Functional Requirements" subtitle="Developer-ready functional specifications separated by confirmation status." />
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#1E1B4B] text-white">
                        <tr>
                          <th className="px-3 py-2">Module & Feature</th>
                          <th className="px-3 py-2">Behavior & Implementation</th>
                          <th className="px-3 py-2">User & Expected Result</th>
                          <th className="px-3 py-2">Priority</th>
                          <th className="px-3 py-2">Origin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {deck.slide06CoreFeatures.features.map((f, idx) => (
                          <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            <td className="px-3 py-2">
                              <p className="font-semibold text-[#0F172A]">{f.featureName}</p>
                              <p className="text-[11px] text-slate-500">{f.moduleName}</p>
                            </td>
                            <td className="px-3 py-2 text-slate-700">{f.whatItDoes} {f.howItWorks}</td>
                            <td className="px-3 py-2 text-slate-700">{f.targetUser} → {f.expectedResult}</td>
                            <td className="px-3 py-2 font-semibold">{f.priority}</td>
                            <td className="px-3 py-2"><ClassificationPill classification={f.classification} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Slide 07: Workflow */}
              {selectedSlide === 7 && (
                <div className="space-y-5">
                  <SlideHeader num={7} title="User Journey & System Workflow" subtitle="Step-by-step interaction sequence and fallback paths." />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    {deck.slide07Workflow.primaryFlow.map((step, idx) => (
                      <div key={step.step} className="relative flex flex-col rounded-lg border border-[#1E1B4B] bg-[#FAFAFB] p-3.5">
                        <span className="inline-block rounded bg-[#1E1B4B] px-2 py-0.5 text-[10px] font-semibold text-white w-fit">
                          STEP {step.step}: {step.title}
                        </span>
                        <p className="mt-2 text-xs text-slate-700"><strong>Actor:</strong> {step.actor}</p>
                        <p className="mt-1 text-xs text-slate-700"><strong>Action:</strong> {step.action}</p>
                        <p className="mt-1 text-xs text-slate-700"><strong>System:</strong> {step.systemResponse}</p>
                        <p className="mt-1 text-xs font-medium text-[#1E1B4B]"><strong>Outcome:</strong> {step.outcome}</p>
                        {idx < deck.slide07Workflow.primaryFlow.length - 1 && (
                          <ArrowRight className="mt-2 hidden h-4 w-4 text-[#1E1B4B] sm:block self-end" />
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-4">
                    <p className="text-xs font-semibold uppercase text-[#1E1B4B]">Alternative & Fallback Workflows</p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {deck.slide07Workflow.alternativeWorkflows.map((w, i) => <li key={i}>• {w}</li>)}
                    </ul>
                  </div>
                </div>
              )}

              {/* Slide 08: Pages & Modules */}
              {selectedSlide === 8 && (
                <div className="space-y-4">
                  <SlideHeader num={8} title="Pages & Application Modules" subtitle="Page-by-page UI elements, user actions, and access permissions." />
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#1E1B4B] text-white">
                        <tr>
                          <th className="px-3 py-2">Page / Module</th>
                          <th className="px-3 py-2">Purpose</th>
                          <th className="px-3 py-2">UI Elements & Actions</th>
                          <th className="px-3 py-2">Access</th>
                          <th className="px-3 py-2">Origin</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {deck.slide08PagesAndModules.pages.map((p, i) => (
                          <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            <td className="px-3 py-2 font-semibold text-[#0F172A]">{p.pageName}</td>
                            <td className="px-3 py-2 text-slate-700">{p.purpose}</td>
                            <td className="px-3 py-2 text-slate-700">{p.uiElements} · {p.userActions}</td>
                            <td className="px-3 py-2 text-slate-600">{p.accessPermissions}</td>
                            <td className="px-3 py-2"><ClassificationPill classification={p.classification} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Slide 09: Technical Requirements */}
              {selectedSlide === 9 && (
                <div className="space-y-4">
                  <SlideHeader num={9} title="Technical Requirements & Architecture" subtitle="One-sentence role per technology, distinguishing mandates from recommendations." />
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="overflow-x-auto rounded-lg border border-slate-200 lg:col-span-9">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#1E1B4B] text-white">
                          <tr>
                            <th className="px-2.5 py-2">Layer</th>
                            <th className="px-2.5 py-2">Technology</th>
                            <th className="px-2.5 py-2">Role</th>
                            <th className="px-2.5 py-2">Origin</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {deck.slide09TechnicalRequirements.items.map((t, i) => (
                            <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                              <td className="px-2.5 py-1.5 font-semibold text-[#0F172A]">{t.category}</td>
                              <td className="px-2.5 py-1.5 font-medium text-[#1E1B4B]">{t.technology}</td>
                              <td className="px-2.5 py-1.5 text-slate-700">{t.roleInOneSentence}</td>
                              <td className="px-2.5 py-1.5"><ClassificationPill classification={t.classification} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="space-y-2 rounded-lg border border-slate-200 bg-[#FAFAFB] p-3 lg:col-span-3">
                      <p className="text-[11px] font-semibold uppercase text-[#1E1B4B]">Architecture Layers</p>
                      {deck.slide09TechnicalRequirements.architectureLayers.map((al) => (
                        <div key={al.layer} className="rounded-md border border-[#1E1B4B]/40 bg-white p-2.5 text-xs">
                          <p className="font-semibold text-[#1E1B4B]">{al.layer}</p>
                          <p className="text-slate-600">{al.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Slide 10: UI/UX & Design Expectations */}
              {selectedSlide === 10 && (
                <div className="space-y-4">
                  <SlideHeader num={10} title="UI/UX & Design Expectations" subtitle="Brand identity, typography, layout, responsiveness, and accessibility." />
                  <div className="space-y-2.5">
                    {deck.slide10DesignExpectations.expectations.map((ex, i) => (
                      <div key={i} className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-[#FAFAFB] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-xs font-semibold text-[#0F172A]">{ex.dimension}</p>
                          <p className="mt-0.5 text-xs text-slate-600">{ex.direction}</p>
                        </div>
                        <ClassificationPill classification={ex.classification} />
                      </div>
                    ))}
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
                    <strong className="text-[#1E1B4B]">Client References:</strong> {deck.slide10DesignExpectations.clientReferences}
                  </div>
                </div>
              )}

              {/* Slide 11: Data & Integration Requirements */}
              {selectedSlide === 11 && (
                <div className="space-y-4">
                  <SlideHeader num={11} title="Data & Integration Requirements" subtitle="Data flow, persistence, file uploads, external APIs, and privacy considerations." />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      ['Collected From Users', deck.slide11DataAndIntegrations.collectedFromUsers],
                      ['Generated By System', deck.slide11DataAndIntegrations.generatedBySystem],
                      ['Stored In Database', deck.slide11DataAndIntegrations.storedInDatabase],
                    ].map(([title, list]) => (
                      <div key={title as string} className="rounded-lg border border-slate-200 bg-[#FAFAFB] p-3.5">
                        <p className="text-[11px] font-semibold uppercase text-[#1E1B4B]">{title as string}</p>
                        <ul className="mt-2 space-y-1 text-xs text-slate-700">
                          {(list as string[]).map((x, idx) => <li key={idx}>• {x}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2 rounded-lg border border-slate-200 p-3.5">
                      <p className="text-[11px] font-semibold uppercase text-[#1E1B4B]">External APIs & Services</p>
                      {deck.slide11DataAndIntegrations.externalApis.map((a, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                          <span><strong>{a.name}:</strong> {a.purpose}</span>
                          <ClassificationPill classification={a.classification} />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1.5 rounded-lg border border-slate-200 p-3.5 text-xs text-slate-700">
                      <p className="text-[11px] font-semibold uppercase text-[#1E1B4B]">Uploads, Payments & Privacy</p>
                      <p><strong>Uploads:</strong> {deck.slide11DataAndIntegrations.fileUploads}</p>
                      <p><strong>Notifications:</strong> {deck.slide11DataAndIntegrations.notifications}</p>
                      <p><strong>Payments:</strong> {deck.slide11DataAndIntegrations.payments}</p>
                      <p><strong>Privacy:</strong> {deck.slide11DataAndIntegrations.privacyAndAccess}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Slide 12: Scope & Deliverables */}
              {selectedSlide === 12 && (
                <div className="space-y-4">
                  <SlideHeader num={12} title="Project Scope & Deliverables" subtitle="Clear separation of In Scope, Pending Approval, Out of Scope, and final handover items." />
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-4">
                      <p className="text-xs font-semibold uppercase text-emerald-800">In Scope (Confirmed)</p>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {deck.slide12ScopeAndDeliverables.inScope.map((i, idx) => <li key={idx}>• {i}</li>)}
                      </ul>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-4">
                      <p className="text-xs font-semibold uppercase text-amber-800">Pending Approval</p>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {deck.slide12ScopeAndDeliverables.pendingApproval.map((i, idx) => <li key={idx}>• {i}</li>)}
                      </ul>
                    </div>
                    <div className="rounded-lg border border-red-200 bg-red-50/40 p-4">
                      <p className="text-xs font-semibold uppercase text-red-800">Out of Scope</p>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {deck.slide12ScopeAndDeliverables.outOfScope.map((i, idx) => <li key={idx}>• {i}</li>)}
                      </ul>
                    </div>
                  </div>
                  <div className="rounded-lg border border-[#1E1B4B] bg-white p-3.5 text-xs">
                    <p className="font-semibold uppercase text-[#1E1B4B]">Final Handover Items</p>
                    <p className="mt-1.5 text-slate-700">{deck.slide12ScopeAndDeliverables.handoverItems.join(' • ')}</p>
                  </div>
                </div>
              )}

              {/* Slide 13: Priorities & Timeline */}
              {selectedSlide === 13 && (
                <div className="space-y-4">
                  <SlideHeader num={13} title="Development Priorities & Timeline" subtitle="7-phase MVP-first schedule distinguishing estimates from approved deadlines." />
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 text-xs text-[#1E1B4B]">
                    {deck.slide13PrioritiesAndTimeline.mvpPriorityNote} {deck.slide13PrioritiesAndTimeline.timelineNote}
                  </div>
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#1E1B4B] text-white">
                        <tr>
                          <th className="px-3 py-2">Phase</th>
                          <th className="px-3 py-2">Main Tasks</th>
                          <th className="px-3 py-2">Deliverables</th>
                          <th className="px-3 py-2">Dependencies</th>
                          <th className="px-3 py-2">Est. Duration</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {deck.slide13PrioritiesAndTimeline.phases.map((p, i) => (
                          <tr key={p.phaseNumber} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            <td className="px-3 py-2 font-semibold text-[#0F172A]">Phase {p.phaseNumber}: {p.phaseName}</td>
                            <td className="px-3 py-2 text-slate-700">{p.mainTasks}</td>
                            <td className="px-3 py-2 text-slate-700">{p.deliverables}</td>
                            <td className="px-3 py-2 text-slate-500">{p.dependencies}</td>
                            <td className="px-3 py-2 font-semibold text-amber-700">{p.estimatedDuration}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Slide 14: Risks & Pending Client Decisions */}
              {selectedSlide === 14 && (
                <div className="space-y-4">
                  <SlideHeader num={14} title="Risks & Pending Client Decisions" subtitle="Actionable questions and blockers requiring resolution prior to coding." />
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#1E1B4B] text-white">
                        <tr>
                          <th className="px-3 py-2">What Needs Confirmation</th>
                          <th className="px-3 py-2">Why It Matters</th>
                          <th className="px-3 py-2">Owner</th>
                          <th className="px-3 py-2">Blocks Dev?</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {deck.slide14RisksAndDecisions.pendingDecisions.map((d, i) => (
                          <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                            <td className="px-3 py-2 font-semibold text-[#0F172A]">{d.whatNeedsConfirmation}</td>
                            <td className="px-3 py-2 text-slate-700">{d.whyItMatters}</td>
                            <td className="px-3 py-2 text-slate-600">{d.ownerToConfirm}</td>
                            <td className="px-3 py-2">
                              <Badge variant={d.blocksDevelopment.startsWith('Yes') ? 'missing' : 'unclear'}>
                                {d.blocksDevelopment}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-[#FAFAFB] p-3.5 text-xs space-y-1">
                    <p className="font-semibold uppercase text-[#1E1B4B]">Key Risks</p>
                    {deck.slide14RisksAndDecisions.risks.map((r, i) => (
                      <p key={i} className="text-slate-700">• <strong>{r.risk}:</strong> {r.impact} <em>Mitigation:</em> {r.mitigation}</p>
                    ))}
                  </div>
                </div>
              )}

              {/* Slide 15: Final Project Summary & Approval */}
              {selectedSlide === 15 && (
                <div className="space-y-4">
                  <SlideHeader num={15} title="Final Project Summary & Approval" subtitle="Baseline summary, pre-development next steps, and formal authorization." />
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="space-y-2 rounded-lg border border-slate-200 bg-[#FAFAFB] p-4 text-xs text-slate-700 lg:col-span-6">
                      <p className="font-semibold uppercase text-[#1E1B4B]">Baseline Summary</p>
                      <p><strong>Project:</strong> {deck.slide15SummaryAndApproval.projectName}</p>
                      <p><strong>Objective:</strong> {deck.slide15SummaryAndApproval.agreedObjectives}</p>
                      <p><strong>Confirmed Features:</strong> {deck.slide15SummaryAndApproval.confirmedCoreFeatures.join(', ')}</p>
                      <p><strong>Scope:</strong> {deck.slide15SummaryAndApproval.scopeSummary}</p>
                      <p><strong>Technologies:</strong> {deck.slide15SummaryAndApproval.keyTechnologies}</p>
                      <p><strong>Timeline Status:</strong> {deck.slide15SummaryAndApproval.timelineStatus}</p>
                      <p className="pt-1 font-semibold text-[#0F172A]">Next Steps:</p>
                      {deck.slide15SummaryAndApproval.nextSteps.map((s, i) => <p key={i}>{s}</p>)}
                    </div>
                    <div className="overflow-hidden rounded-lg border border-slate-200 lg:col-span-6">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#1E1B4B] text-white">
                          <tr>
                            <th className="px-3 py-2" colSpan={2}>Authorization & Sign-Off</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {[
                            ['Client Name', deck.slide15SummaryAndApproval.approvalFields.clientName],
                            ['Client Representative', deck.slide15SummaryAndApproval.approvalFields.clientRepresentative],
                            ['Client Contact Email', deck.slide15SummaryAndApproval.approvalFields.clientContactEmail],
                            ['Client Contact Number', deck.slide15SummaryAndApproval.approvalFields.clientContactNumber],
                            ['Development Team Lead', deck.slide15SummaryAndApproval.approvalFields.developmentTeamLead],
                            ['Project Manager', deck.slide15SummaryAndApproval.approvalFields.projectManager],
                            ['Approval Status', deck.slide15SummaryAndApproval.approvalFields.approvalStatus],
                            ['Approval Date', deck.slide15SummaryAndApproval.approvalFields.approvalDate],
                          ].map(([k, v], i) => (
                            <tr key={k} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                              <td className="px-3 py-2 font-semibold text-[#0F172A]">{k}</td>
                              <td className="px-3 py-2 text-slate-700">{v}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
                    {deck.slide15SummaryAndApproval.baselineGovernanceNote}
                  </div>
                </div>
              )}

              {/* Slide Footer inside 16:9 canvas */}
              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-3 text-[11px] text-slate-400">
                <span>BriefReady | Project Kickoff & Development Blueprint ({deck.slide01Cover.version})</span>
                <span className="font-semibold text-[#1E1B4B]">Slide {String(selectedSlide).padStart(2, '0')} / 15</span>
              </div>
            </div>
          </div>

          {/* Slide Stepper Controls */}
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={selectedSlide <= 1}
              onClick={() => setSelectedSlide((s) => Math.max(1, s - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous Slide
            </Button>
            <span className="text-xs font-medium text-slate-500">
              {SLIDE_TITLES[selectedSlide - 1]}
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={selectedSlide >= 15}
              onClick={() => setSelectedSlide((s) => Math.min(15, s + 1))}
            >
              Next Slide
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SlideHeader({ num, title, subtitle }: { num: number; title: string; subtitle: string }) {
  return (
    <div className="border-b border-slate-200 pb-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1E1B4B]">
        Slide {String(num).padStart(2, '0')}
      </p>
      <h2 className="mt-0.5 text-xl font-bold tracking-tight text-[#0F172A]">{title}</h2>
      <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}
