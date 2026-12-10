import { AlertTriangle, CheckCircle2, FileSearch, Gauge } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import type { DashboardMetrics } from '@/types/project.types'

interface MetricsCardsProps {
  metrics: DashboardMetrics
}

export function MetricsCards({ metrics }: MetricsCardsProps) {
  const cards = [
    {
      label: 'Total Projects Analyzed',
      value: metrics.totalAnalyzed.toString(),
      hint: 'All client requests in workspace',
      icon: FileSearch,
    },
    {
      label: 'Average Project Score',
      value: `${metrics.averageScore}/100`,
      hint: 'Requirement clarity index',
      icon: Gauge,
    },
    {
      label: 'Complete Projects',
      value: metrics.completeProjects.toString(),
      hint: 'Score 80+ ready for build',
      icon: CheckCircle2,
    },
    {
      label: 'Requiring Clarification',
      value: metrics.requiringClarification.toString(),
      hint: 'Unresolved gaps detected',
      icon: AlertTriangle,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Card key={card.label}>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#1E1B4B]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-[#0F172A]">{card.value}</p>
              <p className="mt-1 text-xs text-slate-400">{card.hint}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
