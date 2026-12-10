import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FileWarning } from 'lucide-react'
import { AnalysisWorkspace } from '@/components/analysis/AnalysisWorkspace'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { useProjects } from '@/context/ProjectContext'
import type { DeliverableItem, EditableProjectBrief } from '@/types/analysis.types'

export function AnalysisResultPage() {
  const { id } = useParams<{ id: string }>()
  const { activeAnalysis, fetchAnalysisById, updateAnalysis } = useProjects()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError('')
    fetchAnalysisById(id)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load analysis.')
      })
      .finally(() => setLoading(false))
  }, [id, fetchAnalysisById])

  const handleUpdateDeliverables = async (items: DeliverableItem[]) => {
    if (!id) return
    await updateAnalysis(id, { deliverablesChecklist: items })
  }

  const handleUpdateBrief = async (brief: EditableProjectBrief) => {
    if (!id) return
    await updateAnalysis(id, { projectBrief: brief })
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }

  if (error || !activeAnalysis || activeAnalysis._id !== id) {
    return (
      <EmptyState
        icon={<FileWarning className="h-6 w-6" />}
        title="Analysis not found"
        description={error || 'The requested project analysis could not be located.'}
        action={
          <Link to="/history">
            <Button variant="secondary">Back to Project History</Button>
          </Link>
        }
      />
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      <AnalysisWorkspace
        analysis={activeAnalysis}
        onUpdateDeliverables={handleUpdateDeliverables}
        onUpdateBrief={handleUpdateBrief}
      />
    </div>
  )
}
