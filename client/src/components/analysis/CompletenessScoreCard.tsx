import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { getScoreLabel } from '@/utils/formatters'

interface CompletenessScoreCardProps {
  score: number
  confirmedCount: number
  unclearCount: number
  missingCount: number
}

export function CompletenessScoreCard({
  score,
  confirmedCount,
  unclearCount,
  missingCount,
}: CompletenessScoreCardProps) {
  const clampedScore = Math.max(0, Math.min(100, score))
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference

  const strokeColor =
    clampedScore >= 80 ? '#059669' : clampedScore >= 55 ? '#D97706' : '#DC2626'

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            {/* Large Circular Progress Indicator */}
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128" aria-label={`Project completeness score ${clampedScore} out of 100`}>
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="10"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold tracking-tight text-[#0F172A]">
                  {clampedScore}
                  <span className="text-sm font-medium text-slate-400">/100</span>
                </span>
                <span className="text-[11px] font-medium text-slate-500">Project Score</span>
              </div>
            </div>

            <div className="space-y-2 text-center sm:text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Overall Completeness
              </p>
              <h2 className="text-xl font-bold text-[#0F172A]">
                Project Score: {clampedScore}/100 — {getScoreLabel(clampedScore)}
              </h2>
              <p className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-500 max-w-md">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E1B4B]" />
                <span>
                  This score measures requirement completeness in the client&apos;s request—not project quality,
                  technical feasibility, or delivery success.
                </span>
              </p>
            </div>
          </div>

          {/* Counts Breakdown */}
          <div className="grid grid-cols-3 gap-3 sm:min-w-[320px]">
            <div className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-3.5 text-center">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <p className="mt-2 text-xl font-bold text-[#0F172A]">{confirmedCount}</p>
              <p className="text-xs text-slate-500">Confirmed</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-3.5 text-center">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <p className="mt-2 text-xl font-bold text-[#0F172A]">{unclearCount}</p>
              <p className="text-xs text-slate-500">Unclear</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-3.5 text-center">
              <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-red-50 text-red-700">
                <XCircle className="h-4 w-4" />
              </div>
              <p className="mt-2 text-xl font-bold text-[#0F172A]">{missingCount}</p>
              <p className="text-xs text-slate-500">Missing</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
