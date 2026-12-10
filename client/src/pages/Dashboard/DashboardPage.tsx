import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, FilePlus2, FileText, Sparkles } from 'lucide-react'
import { DashboardCharts } from '@/components/charts/DashboardCharts'
import { EmptyState } from '@/components/common/EmptyState'
import { ProjectStatusBadge } from '@/components/common/StatusBadge'
import { MetricsCards } from '@/components/dashboard/MetricsCards'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { useAuth } from '@/context/AuthContext'
import { useProjects } from '@/context/ProjectContext'
import { formatDate } from '@/utils/formatters'

export function DashboardPage() {
  const { user } = useAuth()
  const { analyses, isLoading, fetchAnalyses } = useProjects()

  useEffect(() => {
    void fetchAnalyses()
  }, [fetchAnalyses])

  const metrics = useMemo(() => {
    const totalAnalyzed = analyses.length
    const averageScore =
      totalAnalyzed > 0
        ? Math.round(analyses.reduce((sum, a) => sum + a.completenessScore, 0) / totalAnalyzed)
        : 0
    const completeProjects = analyses.filter((a) => a.status === 'Complete').length
    const requiringClarification = analyses.filter((a) => a.status !== 'Complete').length

    return {
      totalAnalyzed,
      averageScore,
      completeProjects,
      requiringClarification,
    }
  }, [analyses])

  const recentProjects = analyses.slice(0, 5)

  return (
    <div className="space-y-8">
      {/* Top Welcome Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track requirement completeness across client requests and spot gaps before kickoff.
          </p>
        </div>
        <Link to="/analyze">
          <Button size="lg">
            <FilePlus2 className="h-4 w-4" />
            Analyze New Request
          </Button>
        </Link>
      </div>

      {/* Analytics Cards */}
      {isLoading && analyses.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : (
        <MetricsCards metrics={metrics} />
      )}

      {/* Charts Section */}
      {analyses.length > 0 && <DashboardCharts analyses={analyses} />}

      {/* Recent Projects + Quick Start */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Projects</CardTitle>
                <CardDescription>Latest analyzed client requests and their clarity scores.</CardDescription>
              </div>
              <Link to="/history" className="text-xs font-medium text-[#1E1B4B] hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading && analyses.length === 0 ? (
                <div className="space-y-3">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : recentProjects.length === 0 ? (
                <EmptyState
                  icon={<FileText className="h-5 w-5" />}
                  title="No project analyses yet"
                  description="Paste your first client message to generate a completeness score, missing info audit, and editable brief."
                  action={
                    <Link to="/analyze">
                      <Button size="sm">Analyze First Request</Button>
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentProjects.map((project) => (
                    <div
                      key={project._id}
                      className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#0F172A]">{project.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Analyzed {formatDate(project.createdAt)} · Score{' '}
                          <span className="font-semibold text-[#0F172A]">{project.completenessScore}/100</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <ProjectStatusBadge status={project.status} />
                        <Link to={`/projects/${project._id}`}>
                          <Button variant="secondary" size="sm">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Start Guide */}
        <div className="lg:col-span-4">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#1E1B4B]" />
                <CardTitle>Quick Start</CardTitle>
              </div>
              <CardDescription>How to turn a vague message into an actionable brief.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ol className="space-y-3 text-sm text-slate-600">
                <li className="flex gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-[#1E1B4B]">
                    1
                  </span>
                  <span>Copy the raw client request from WhatsApp, email, or Slack without rewriting it.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-[#1E1B4B]">
                    2
                  </span>
                  <span>Run BriefReady AI to extract confirmed facts, vague words, and missing details.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-[#1E1B4B]">
                    3
                  </span>
                  <span>Copy the client clarification questions and keep unverified items marked &ldquo;To Be Confirmed&rdquo;.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-[#1E1B4B]">
                    4
                  </span>
                  <span>Edit your brief, download the PDF report, or launch a 10-slide presentation handoff.</span>
                </li>
              </ol>

              <Link to="/analyze" className="block pt-2">
                <Button variant="primary" className="w-full">
                  Start New Analysis
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
