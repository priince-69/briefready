import { MessageSquareWarning } from 'lucide-react'
import { EmptyState } from '@/components/common/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import type { VagueLanguageItem } from '@/types/analysis.types'

interface VagueLanguageSectionProps {
  items: VagueLanguageItem[]
}

export function VagueLanguageSection({ items }: VagueLanguageSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Vague Language Detection</CardTitle>
        <CardDescription>
          Subjective adjectives and urgency words that carry hidden assumptions until clarified.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState
            icon={<MessageSquareWarning className="h-5 w-5" />}
            title="No subjective buzzwords detected"
            description="The client request uses concrete terminology without ambiguous qualifiers."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {items.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0F172A]">&ldquo;{item.word}&rdquo;</span>
                  <Badge variant="unclear">Needs Definition</Badge>
                </div>
                <p className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-600">
                  {item.contextQuote}
                </p>
                <p className="text-xs leading-relaxed text-slate-600">
                  <strong className="font-medium text-[#0F172A]">Why clarify:</strong> {item.whyClarificationNeeded}
                </p>
                <p className="text-xs leading-relaxed text-[#1E1B4B]">
                  <strong className="font-medium">Suggested ask:</strong> {item.suggestedFollowUp}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
