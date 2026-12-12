import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { ArrowRight, Eraser, Eye, FileText, Loader2, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { HighlightedRequestPreview } from '@/components/analysis/HighlightedRequestPreview'
import { ProjectStatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/Input'
import { EXAMPLE_CLIENT_REQUESTS } from '@/constants/examples'
import { useProjects } from '@/context/ProjectContext'
import { analyzeRequestSchema, type AnalyzeRequestFormValues } from '@/schemas/analysis.schema'
import { extractApiErrorMessage } from '@/services/api'
import type { ProjectAnalysis } from '@/types/analysis.types'

const MAX_CHARS = 15000

export function AnalyzePage() {
  const { createAnalysis } = useProjects()
  const [completedAnalysis, setCompletedAnalysis] = useState<ProjectAnalysis | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [exampleIndex, setExampleIndex] = useState(0)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AnalyzeRequestFormValues>({
    resolver: zodResolver(analyzeRequestSchema),
    defaultValues: {
      title: '',
      originalRequest: '',
      sourceChannel: 'WhatsApp',
    },
  })

  const watchedRequest = watch('originalRequest') || ''
  const watchedChannel = watch('sourceChannel') || 'WhatsApp'

  const handleLoadExample = () => {
    const preset = EXAMPLE_CLIENT_REQUESTS[exampleIndex % EXAMPLE_CLIENT_REQUESTS.length]
    setValue('title', preset.title, { shouldValidate: true })
    setValue('originalRequest', preset.request, { shouldValidate: true })
    setValue('sourceChannel', preset.channel, { shouldValidate: true })
    setCompletedAnalysis(null)
    setExampleIndex((prev) => prev + 1)
    toast.info(`Loaded example: ${preset.label}`)
  }

  const handleClear = () => {
    reset({ title: '', originalRequest: '', sourceChannel: 'WhatsApp' })
    setCompletedAnalysis(null)
  }

  const onSubmit = async (values: AnalyzeRequestFormValues) => {
    setIsAnalyzing(true)
    setCompletedAnalysis(null)
    try {
      // Smooth perceptible progress state while AI processes
 const [result] = await Promise.all([
  createAnalysis({
    briefText: values.originalRequest.trim(),
  }),
  new Promise((resolve) => setTimeout(resolve, 900)),
])
      setCompletedAnalysis(result)
      toast.success('Analysis complete! Review highlighted phrases or open the full report.')
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to analyze project request.'))
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Analyze Project Request</h1>
          <p className="mt-1 text-sm text-slate-500">
            Paste your client&apos;s raw message on the left. BriefReady preserves the original text and highlights gaps without inventing requirements.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={handleLoadExample}>
          <Sparkles className="h-3.5 w-3.5" />
          Load Example Request
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT PANEL – Request Input */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Client Request Input</CardTitle>
            <CardDescription>
              Copy directly from WhatsApp, email, or Slack.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <label htmlFor="project-title" className="block text-xs font-medium text-slate-700">
                    Project Title (Optional)
                  </label>
                  <Input
                    id="project-title"
                    placeholder="e.g. BrightSmile Dental Website"
                    {...register('title')}
                  />
                  {errors.title && <p className="text-xs text-red-600">{errors.title.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="source-channel" className="block text-xs font-medium text-slate-700">
                    Channel
                  </label>
                  <select
                    id="source-channel"
                    className="flex h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0F172A] focus-visible:border-[#1E1B4B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1B4B]/15"
                    {...register('sourceChannel')}
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Email">Email</option>
                    <option value="Slack">Slack</option>
                    <option value="Direct">Direct</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="raw-request" className="block text-xs font-medium text-slate-700">
                    Client Message
                  </label>
                  <span className="text-xs text-slate-400">
                    {watchedRequest.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} chars
                  </span>
                </div>
                <Textarea
                  id="raw-request"
                  rows={12}
                  maxLength={MAX_CHARS}
                  placeholder="Paste your client's project request here..."
                  className="min-h-[260px] resize-y leading-relaxed"
                  {...register('originalRequest')}
                />
                {errors.originalRequest && (
                  <p className="text-xs text-red-600">{errors.originalRequest.message}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <Button type="button" variant="secondary" size="md" onClick={handleClear} disabled={isAnalyzing}>
                    <Eraser className="h-4 w-4" />
                    Clear
                  </Button>
                  <Button type="button" variant="ghost" size="md" onClick={handleLoadExample} disabled={isAnalyzing}>
                    Example Request
                  </Button>
                </div>
                <Button type="submit" size="md" isLoading={isAnalyzing}>
                  {isAnalyzing ? 'Analyzing Request...' : 'Analyze Request'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* RIGHT PANEL – Request Preview */}
        <Card className="flex flex-col lg:col-span-6">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#1E1B4B]" />
                <CardTitle>Original Request Preview</CardTitle>
              </div>
              <CardDescription className="mt-1">
                Preserved verbatim as provided by your client.
              </CardDescription>
            </div>
            <Badge variant="neutral">{watchedChannel}</Badge>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-5">
            {isAnalyzing ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 px-6 py-14 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#1E1B4B]" />
                <p className="mt-4 text-sm font-semibold text-[#0F172A]">
                  Auditing client requirements...
                </p>
                <p className="mt-1 max-w-xs text-xs text-slate-500">
                  Separating confirmed facts from vague phrasing, detecting missing scope, and preparing clarification questions.
                </p>
              </div>
            ) : watchedRequest.trim().length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/40 px-6 py-14 text-center">
                <FileText className="h-7 w-7 text-slate-400" />
                <p className="mt-3 text-sm font-medium text-slate-700">Waiting for client request</p>
                <p className="mt-1 max-w-xs text-xs text-slate-500">
                  Start typing or click &ldquo;Example Request&rdquo; to preview the original text and inspect highlighted insights.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <HighlightedRequestPreview
                  originalRequest={watchedRequest}
                  highlightedPhrases={
                    completedAnalysis && completedAnalysis.originalRequest === watchedRequest.trim()
                      ? completedAnalysis.highlightedPhrases
                      : []
                  }
                  showHighlights={Boolean(
                    completedAnalysis && completedAnalysis.originalRequest === watchedRequest.trim()
                  )}
                />
              </div>
            )}

            {completedAnalysis && !isAnalyzing && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#0F172A]">
                        Score: {completedAnalysis.completenessScore}/100
                      </span>
                      <ProjectStatusBadge status={completedAnalysis.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {completedAnalysis.confirmedRequirements.length} confirmed ·{' '}
                      {completedAnalysis.unclearRequirements.length} unclear ·{' '}
                      {completedAnalysis.missingInformation.length} missing items
                    </p>
                  </div>
                  <Link to={`/analysis/${completedAnalysis._id}`}>
                    <Button size="md">
                      View Full Analysis
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
