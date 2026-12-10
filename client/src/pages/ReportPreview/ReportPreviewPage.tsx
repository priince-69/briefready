import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  FileCode2,
  FileDown,
  FileWarning,
  Info,
  ShieldAlert,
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
import type { ReportMetadataOptions } from '@/types/report.types'

export function ReportPreviewPage() {
  const { id } = useParams<{ id: string }>()
  const { activeAnalysis, fetchAnalysisById } = useProjects()
  const [loading, setLoading] = useState(true)
  const [clientName, setClientName] = useState('')
  const [preparedBy, setPreparedBy] = useState('BriefReady Project Intelligence')
  const [version, setVersion] = useState('v1.0 (Preliminary)')
  const [currency, setCurrency] = useState<NonNullable<ReportMetadataOptions['currency']>>('USD')
  const [hourlyRate, setHourlyRate] = useState(65)
  const [teamSize, setTeamSize] = useState(2)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    fetchAnalysisById(id)
      .catch(() => null)
      .finally(() => setLoading(false))
  }, [id, fetchAnalysisById])

  const options: ReportMetadataOptions = useMemo(
    () => ({
      clientName: clientName || undefined,
      preparedBy,
      version,
      currency,
      hourlyRate: Math.max(15, hourlyRate || 65),
      teamSize: Math.max(1, teamSize || 2),
    }),
    [clientName, preparedBy, version, currency, hourlyRate, teamSize]
  )

  const report = useMemo(() => {
    if (!activeAnalysis || activeAnalysis._id !== id) return null
    return reportService.generateReportData(activeAnalysis, options)
  }, [activeAnalysis, id, options])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!activeAnalysis || !report) {
    return (
      <EmptyState
        icon={<FileWarning className="h-6 w-6" />}
        title="Report source unavailable"
        description="Unable to load the requested project analysis for report generation."
        action={
          <Link to="/history">
            <Button variant="secondary">Back to Project History</Button>
          </Link>
        }
      />
    )
  }

  const sym = report.budgetEstimation.currencySymbol
  const money = (v: number) => `${sym}${v.toLocaleString('en-US')}`

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={`/projects/${activeAnalysis._id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Project Analysis
        </Link>
      </div>

      {/* Top Action Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <Badge variant="indigo">16-Section Consulting Proposal</Badge>
          <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
            {report.cover.projectName} — Feasibility & Execution Proposal
          </h1>
          <p className="text-xs text-slate-500">
            Configure client details and estimation assumptions below, then download as PDF or Editable Markdown.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              reportService.downloadEditableMarkdownReport(activeAnalysis, options)
              toast.success('Editable Markdown source (.md) downloaded')
            }}
          >
            <FileCode2 className="h-4 w-4" />
            Download Editable Source (.md)
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              reportService.downloadPdfReport(activeAnalysis, options)
              toast.success('Feasibility & Execution PDF report downloaded')
            }}
          >
            <FileDown className="h-4 w-4" />
            Download Corporate PDF
          </Button>
        </div>
      </div>

      {/* Estimation & Cover Parameters */}
      <Card>
        <CardHeader>
          <CardTitle>Report Parameters & Estimation Assumptions</CardTitle>
          <CardDescription>
            Adjust cover metadata, currency, hourly rate, and pod size before generating the PDF.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="space-y-1.5 lg:col-span-2">
            <label htmlFor="rpt-client" className="block text-xs font-medium text-slate-700">
              Client Name
            </label>
            <Input
              id="rpt-client"
              placeholder={report.cover.clientName}
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rpt-prepared" className="block text-xs font-medium text-slate-700">
              Prepared By
            </label>
            <Input
              id="rpt-prepared"
              value={preparedBy}
              onChange={(e) => setPreparedBy(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rpt-currency" className="block text-xs font-medium text-slate-700">
              Currency
            </label>
            <select
              id="rpt-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as NonNullable<ReportMetadataOptions['currency']>)}
              className="flex h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0F172A]"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="INR">INR (₹)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rpt-rate" className="block text-xs font-medium text-slate-700">
              Rate ({sym}/hr)
            </label>
            <Input
              id="rpt-rate"
              type="number"
              min={15}
              max={500}
              value={hourlyRate}
              onChange={(e) => setHourlyRate(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="rpt-version" className="block text-xs font-medium text-slate-700">
              Version / Team
            </label>
            <div className="flex gap-2">
              <Input
                id="rpt-version"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="flex-1"
              />
              <Input
                type="number"
                min={1}
                max={10}
                value={teamSize}
                onChange={(e) => setTeamSize(Number(e.target.value))}
                aria-label="Team size"
                className="w-16"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Live Preview Highlights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Section 02 — Executive Summary Preview</CardTitle>
            <CardDescription>{report.executiveSummary.overallFeasibility} · {report.executiveSummary.projectComplexity} Complexity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-700">
            <p><strong className="text-[#0F172A]">Objective:</strong> {report.executiveSummary.clientObjective}</p>
            <p><strong className="text-[#0F172A]">Situation:</strong> {report.executiveSummary.problemAddressed}</p>
            <p><strong className="text-[#0F172A]">Recommendation:</strong> {report.executiveSummary.executiveRecommendation}</p>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <Info className="mr-1.5 inline h-3.5 w-3.5" />
              {report.completenessAssessment.disclaimer}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Sections 09 & 10 — Budget & Timeline</CardTitle>
            <CardDescription>{report.budgetEstimation.rateAssumptions}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.budgetEstimation.scenarios.map((s) => (
              <div key={s.name} className="flex items-center justify-between rounded-lg border border-slate-200 bg-[#FAFAFB] px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">{s.name}</p>
                  <p className="text-[11px] text-slate-500">{s.totalHours}h · +{s.contingencyPercent}% contingency</p>
                </div>
                <span className="text-sm font-bold text-[#1E1B4B]">{money(s.totalEstimatedCost)}</span>
              </div>
            ))}
            <div className="border-t border-slate-100 pt-2 text-xs text-slate-600 space-y-1">
              {report.timelineEstimation.scenarios.map((t) => (
                <div key={t.name} className="flex justify-between">
                  <span>{t.name}:</span>
                  <strong className="text-[#0F172A]">{t.calendarWeeks} ({t.totalWorkingDays}d)</strong>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Readiness & Recommendations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Section 04 — 12-Category Readiness Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {report.completenessAssessment.categoryScores.map((cat) => (
              <div key={cat.category} className="flex items-center justify-between gap-3 text-xs">
                <span className="w-40 truncate font-medium text-[#0F172A]">{cat.category}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#1E1B4B]"
                    style={{ width: `${cat.score}%` }}
                  />
                </div>
                <span className="w-10 text-right font-semibold text-slate-700">{cat.score}%</span>
                <Badge
                  variant={
                    cat.status === 'CONFIRMED' ? 'confirmed' : cat.status === 'UNCLEAR' ? 'unclear' : 'missing'
                  }
                >
                  {cat.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Sections 08 & 12 — Feasibility & BriefReady Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {report.feasibilityAnalysis.slice(0, 3).map((dim) => (
              <div key={dim.dimension} className="rounded-lg border border-slate-200 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0F172A]">{dim.dimension}</span>
                  <Badge variant={dim.rating === 'Feasible' ? 'confirmed' : dim.rating === 'High Risk' ? 'missing' : 'unclear'}>
                    {dim.rating}
                  </Badge>
                </div>
                <p className="mt-1 text-slate-600">{dim.assessment}</p>
              </div>
            ))}
            <div className="border-t border-slate-100 pt-2">
              <p className="mb-2 text-xs font-semibold text-[#1E1B4B]">Top BriefReady Consulting Recommendations</p>
              {report.recommendations.slice(0, 3).map((rec) => (
                <div key={rec.id} className="mb-2 flex items-start gap-2 text-xs text-slate-700">
                  {rec.necessity === 'Essential' ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E1B4B]" />
                  ) : (
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  )}
                  <span>
                    <strong className="text-[#0F172A]">{rec.recommendation}</strong> (+{rec.additionalHours}h / +{money(rec.additionalCost)})
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
