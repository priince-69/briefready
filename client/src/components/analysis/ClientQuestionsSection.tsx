import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/common/EmptyState'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import type { ClientQuestion } from '@/types/analysis.types'

interface ClientQuestionsSectionProps {
  questions: ClientQuestion[]
}

export function ClientQuestionsSection({ questions }: ClientQuestionsSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [copiedAll, setCopiedAll] = useState(false)

  const copySingle = async (item: ClientQuestion, index: number) => {
    try {
      await navigator.clipboard.writeText(`${index + 1}. ${item.question}`)
      setCopiedId(item.id)
      toast.success('Question copied to clipboard')
      setTimeout(() => setCopiedId(null), 1500)
    } catch {
      toast.error('Clipboard access unavailable')
    }
  }

  const copyAll = async () => {
    if (questions.length === 0) return
    const formatted = questions
      .map((q, idx) => `${idx + 1}. ${q.question}`)
      .join('\n')
    try {
      await navigator.clipboard.writeText(formatted)
      setCopiedAll(true)
      toast.success('All clarification questions copied')
      setTimeout(() => setCopiedAll(false), 1800)
    } catch {
      toast.error('Clipboard access unavailable')
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Client Clarification Questions</CardTitle>
          <CardDescription>
            Prioritized questions to resolve ambiguity before quoting or writing code.
          </CardDescription>
        </div>
        {questions.length > 0 && (
          <Button type="button" variant="secondary" size="sm" onClick={() => void copyAll()}>
            {copiedAll ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedAll ? 'Copied All' : 'Copy All Questions'}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {questions.length === 0 ? (
          <EmptyState
            icon={<Copy className="h-5 w-5" />}
            title="No pending questions"
            description="All essential requirement areas appear covered in the client request."
          />
        ) : (
          <ol className="space-y-3">
            {questions.map((q, index) => (
              <li
                key={q.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-[#FAFAFB] p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#1E1B4B]">#{index + 1}</span>
                    <Badge
                      variant={
                        q.priority === 'High'
                          ? 'missing'
                          : q.priority === 'Medium'
                            ? 'unclear'
                            : 'neutral'
                      }
                    >
                      {q.priority} Priority
                    </Badge>
                    <Badge variant="neutral">{q.category}</Badge>
                  </div>
                  <p className="text-sm font-medium text-[#0F172A]">{q.question}</p>
                  <p className="text-xs text-slate-500">Why ask: {q.rationale}</p>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="shrink-0"
                  onClick={() => void copySingle(q, index)}
                >
                  {copiedId === q.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedId === q.id ? 'Copied' : 'Copy'}
                </Button>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
