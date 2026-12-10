import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import type { ProjectStatus } from '@/types/analysis.types'

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  if (status === 'Complete') {
    return (
      <Badge variant="confirmed">
        <CheckCircle2 className="h-3 w-3" />
        Complete
      </Badge>
    )
  }

  if (status === 'Needs Clarification') {
    return (
      <Badge variant="unclear">
        <AlertTriangle className="h-3 w-3" />
        Needs Clarification
      </Badge>
    )
  }

  return (
    <Badge variant="missing">
      <XCircle className="h-3 w-3" />
      Incomplete
    </Badge>
  )
}

export function RequirementTypeBadge({ type }: { type: 'confirmed' | 'unclear' | 'missing' }) {
  if (type === 'confirmed') {
    return (
      <Badge variant="confirmed">
        <CheckCircle2 className="h-3 w-3" />
        Confirmed
      </Badge>
    )
  }
  if (type === 'unclear') {
    return (
      <Badge variant="unclear">
        <AlertTriangle className="h-3 w-3" />
        Unclear
      </Badge>
    )
  }
  return (
    <Badge variant="missing">
      <XCircle className="h-3 w-3" />
      Missing
    </Badge>
  )
}
