import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Quote, XCircle } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { RequirementTypeBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { cn } from '@/utils/cn'
import type {
  ConfirmedRequirement,
  MissingInformationItem,
  UnclearRequirement,
} from '@/types/analysis.types'

interface RequirementTabsProps {
  confirmed: ConfirmedRequirement[]
  unclear: UnclearRequirement[]
  missing: MissingInformationItem[]
}

type TabKey = 'confirmed' | 'unclear' | 'missing'

export function RequirementTabs({ confirmed, unclear, missing }: RequirementTabsProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('confirmed')

  const tabs: Array<{ key: TabKey; label: string; count: number }> = [
    { key: 'confirmed', label: 'Confirmed Requirements', count: confirmed.length },
    { key: 'unclear', label: 'Unclear Requirements', count: unclear.length },
    { key: 'missing', label: 'Missing Information', count: missing.length },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Requirement Analysis</CardTitle>
        <CardDescription>
          Explicitly verified requirements separated from ambiguous statements and missing specifications.
        </CardDescription>

        <div className="mt-3 flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors',
                  isActive
                    ? 'bg-[#1E1B4B] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px] font-semibold',
                    isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-700'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>
      </CardHeader>

      <CardContent>
        {activeTab === 'confirmed' && (
          <div className="space-y-3">
            {confirmed.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5" />}
                title="No confirmed requirements yet"
                description="The client message did not contain concrete, verifiable requirement statements."
              />
            ) : (
              confirmed.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-[#0F172A]">{item.title}</h4>
                      <Badge variant="neutral">{item.category}</Badge>
                    </div>
                    <RequirementTypeBadge type="confirmed" />
                  </div>
                  <p className="text-sm text-slate-600">{item.description}</p>
                  <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                    <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      <strong className="font-medium text-slate-700">Client quote:</strong> &ldquo;{item.quotedEvidence}&rdquo;
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'unclear' && (
          <div className="space-y-3">
            {unclear.length === 0 ? (
              <EmptyState
                icon={<AlertTriangle className="h-5 w-5" />}
                title="No unclear statements flagged"
                description="No contradictory or ambiguous scope instructions were detected in the request."
              />
            ) : (
              unclear.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-[#0F172A]">{item.statement}</h4>
                      <Badge variant="neutral">{item.category}</Badge>
                    </div>
                    <RequirementTypeBadge type="unclear" />
                  </div>
                  <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
                    <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      <strong className="font-medium text-slate-700">Quoted phrase:</strong> &ldquo;{item.quotedPhrase}&rdquo;
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    <strong className="font-medium text-[#0F172A]">Why clarification is needed:</strong>{' '}
                    {item.reasonForClarification}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'missing' && (
          <div className="space-y-3">
            {missing.length === 0 ? (
              <EmptyState
                icon={<XCircle className="h-5 w-5" />}
                title="No missing information categories"
                description="All audited areas (pages, features, budget, timeline, tech, responsibilities) were addressed."
              />
            ) : (
              missing.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="neutral">{item.category}</Badge>
                      <h4 className="text-sm font-semibold text-[#0F172A]">{item.item}</h4>
                    </div>
                    <RequirementTypeBadge type="missing" />
                  </div>
                  <p className="text-sm text-slate-600">
                    <strong className="font-medium text-[#0F172A]">Impact:</strong> {item.impact}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
