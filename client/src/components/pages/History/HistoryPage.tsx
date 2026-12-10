import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Eye,
  FilePlus2,
  FolderSearch,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/common/EmptyState'
import { ProjectStatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { useProjects } from '@/context/ProjectContext'
import { formatDate } from '@/utils/formatters'
import type { ProjectFilterState } from '@/types/project.types'

const INITIAL_FILTERS: ProjectFilterState = {
  search: '',
  scoreRange: 'all',
  dateRange: 'all',
  status: 'all',
  sortBy: 'newest',
}

export function HistoryPage() {
  const { analyses, isLoading, fetchAnalyses, deleteAnalysis } = useProjects()
  const [filters, setFilters] = useState<ProjectFilterState>(INITIAL_FILTERS)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    void fetchAnalyses()
  }, [fetchAnalyses])

  const filteredAnalyses = useMemo(() => {
    const now = Date.now()
    const searchLower = filters.search.trim().toLowerCase()

    const matches = analyses.filter((item) => {
      if (searchLower) {
        const inTitle = item.title.toLowerCase().includes(searchLower)
        const inBody = item.originalRequest.toLowerCase().includes(searchLower)
        if (!inTitle && !inBody) return false
      }

      if (filters.status !== 'all' && item.status !== filters.status) {
        return false
      }

      if (filters.scoreRange === 'high' && item.completenessScore < 80) return false
      if (filters.scoreRange === 'medium' && (item.completenessScore < 50 || item.completenessScore >= 80)) {
        return false
      }
      if (filters.scoreRange === 'low' && item.completenessScore >= 50) return false

      if (filters.dateRange !== 'all') {
        const createdMs = new Date(item.createdAt).getTime()
        const daysMap = { '7d': 7, '30d': 30, '90d': 90 }
        const limitMs = daysMap[filters.dateRange] * 24 * 60 * 60 * 1000
        if (now - createdMs > limitMs) return false
      }

      return true
    })

    return matches.sort((a, b) => {
      const aTime = new Date(a.createdAt).getTime()
      const bTime = new Date(b.createdAt).getTime()
      return filters.sortBy === 'newest' ? bTime - aTime : aTime - bTime
    })
  }, [analyses, filters])

  const handleDelete = async (id: string, title: string) => {
    const confirmed = window.confirm(`Delete "${title}" from your project history? This cannot be undone.`)
    if (!confirmed) return

    setDeletingId(id)
    try {
      await deleteAnalysis(id)
      toast.success('Project removed from history')
    } catch {
      toast.error('Failed to delete project')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Project History</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, and revisit previously analyzed client requests.
          </p>
        </div>
        <Link to="/analyze">
          <Button>
            <FilePlus2 className="h-4 w-4" />
            New Analysis
          </Button>
        </Link>
      </div>

      {/* Filters Toolbar */}
      <Card>
        <CardContent className="pt-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                placeholder="Search projects or request text..."
                className="pl-9"
              />
            </div>

            <select
              aria-label="Filter by score"
              value={filters.scoreRange}
              onChange={(e) =>
                setFilters((f) => ({ ...f, scoreRange: e.target.value as ProjectFilterState['scoreRange'] }))
              }
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0F172A] focus-visible:border-[#1E1B4B] focus-visible:outline-none"
            >
              <option value="all">All Scores</option>
              <option value="high">High (80–100)</option>
              <option value="medium">Medium (50–79)</option>
              <option value="low">Low (&lt;50)</option>
            </select>

            <select
              aria-label="Filter by date"
              value={filters.dateRange}
              onChange={(e) =>
                setFilters((f) => ({ ...f, dateRange: e.target.value as ProjectFilterState['dateRange'] }))
              }
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0F172A] focus-visible:border-[#1E1B4B] focus-visible:outline-none"
            >
              <option value="all">Any Date</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>

            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(e) =>
                setFilters((f) => ({ ...f, status: e.target.value as ProjectFilterState['status'] }))
              }
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0F172A] focus-visible:border-[#1E1B4B] focus-visible:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Complete">Complete</option>
              <option value="Needs Clarification">Needs Clarification</option>
              <option value="Incomplete">Incomplete</option>
            </select>

            <select
              aria-label="Sort projects"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((f) => ({ ...f, sortBy: e.target.value as ProjectFilterState['sortBy'] }))
              }
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0F172A] focus-visible:border-[#1E1B4B] focus-visible:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Project Cards */}
      {isLoading && analyses.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      ) : filteredAnalyses.length === 0 ? (
        <EmptyState
          icon={<FolderSearch className="h-6 w-6" />}
          title="No matching projects found"
          description="Try clearing your search filters or analyze a new client request."
          action={
            filters.search || filters.scoreRange !== 'all' || filters.status !== 'all' || filters.dateRange !== 'all' ? (
              <Button variant="secondary" onClick={() => setFilters(INITIAL_FILTERS)}>
                Reset Filters
              </Button>
            ) : (
              <Link to="/analyze">
                <Button>Analyze Request</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredAnalyses.map((project) => (
            <Card key={project._id} className="flex flex-col justify-between transition-colors hover:border-slate-300">
              <CardContent className="space-y-4 pt-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-[#0F172A]">{project.title}</h2>
                    <p className="mt-0.5 text-xs text-slate-500">{formatDate(project.createdAt)}</p>
                  </div>
                  <ProjectStatusBadge status={project.status} />
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-[#FAFAFB] p-3 text-center">
                  <div>
                    <p className="text-[11px] text-slate-500">Score</p>
                    <p className="mt-0.5 text-sm font-bold text-[#0F172A]">{project.completenessScore}/100</p>
                  </div>
                  <div>
                    <p className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Confirmed
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                      {project.confirmedRequirements.length}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                      <XCircle className="h-3 w-3 text-red-600" /> Missing
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#0F172A]">
                      {project.missingInformation.length}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <Link to={`/projects/${project._id}`} className="flex-1">
                    <Button variant="secondary" size="sm" className="w-full">
                      <Eye className="h-3.5 w-3.5" />
                      View Analysis
                    </Button>
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => void handleDelete(project._id, project.title)}
                    disabled={deletingId === project._id}
                    aria-label={`Delete ${project.title}`}
                    className="text-slate-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
