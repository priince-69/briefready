import { useMemo } from 'react'
import { Badge } from '@/components/ui/Badge'
import type { HighlightedPhrase } from '@/types/analysis.types'

interface HighlightedRequestPreviewProps {
  originalRequest: string
  highlightedPhrases?: HighlightedPhrase[]
  showHighlights?: boolean
}

interface TextSegment {
  text: string
  highlight?: HighlightedPhrase
}

function buildHighlightedSegments(text: string, phrases: HighlightedPhrase[]): TextSegment[] {
  if (!text || phrases.length === 0) {
    return [{ text }]
  }

  interface MatchRange {
    start: number
    end: number
    highlight: HighlightedPhrase
  }

  const ranges: MatchRange[] = []
  const lowerText = text.toLowerCase()

  for (const item of phrases) {
    const target = item.phrase.trim()
    if (!target) continue
    const idx = lowerText.indexOf(target.toLowerCase())
    if (idx !== -1) {
      const end = idx + target.length
      const overlaps = ranges.some((r) => Math.max(r.start, idx) < Math.min(r.end, end))
      if (!overlaps) {
        ranges.push({ start: idx, end, highlight: item })
      }
    }
  }

  if (ranges.length === 0) {
    return [{ text }]
  }

  ranges.sort((a, b) => a.start - b.start)

  const segments: TextSegment[] = []
  let cursor = 0
  for (const range of ranges) {
    if (range.start > cursor) {
      segments.push({ text: text.slice(cursor, range.start) })
    }
    segments.push({
      text: text.slice(range.start, range.end),
      highlight: range.highlight,
    })
    cursor = range.end
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) })
  }
  return segments
}

export function HighlightedRequestPreview({
  originalRequest,
  highlightedPhrases = [],
  showHighlights = true,
}: HighlightedRequestPreviewProps) {
  const segments = useMemo(
    () => (showHighlights ? buildHighlightedSegments(originalRequest, highlightedPhrases) : [{ text: originalRequest }]),
    [originalRequest, highlightedPhrases, showHighlights]
  )

  return (
    <div className="space-y-3">
      {showHighlights && highlightedPhrases.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3">
          <span className="text-xs font-medium text-slate-500">Detected highlights:</span>
          <Badge variant="confirmed">Confirmed</Badge>
          <Badge variant="unclear">Unclear</Badge>
          <Badge variant="missing">Vague / Subjective</Badge>
        </div>
      )}

      <div className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-[#0F172A]">
        {segments.map((segment, index) => {
          if (!segment.highlight) {
            return <span key={index}>{segment.text}</span>
          }

          const styleMap = {
            confirmed: 'bg-emerald-100/80 text-emerald-950 border-b border-emerald-400',
            unclear: 'bg-amber-100/80 text-amber-950 border-b border-amber-400',
            vague: 'bg-red-100/75 text-red-950 border-b border-red-400',
          }

          return (
            <mark
              key={index}
              title={segment.highlight.note}
              className={`rounded-xs px-1 py-0.5 font-medium ${styleMap[segment.highlight.type]}`}
            >
              {segment.text}
            </mark>
          )
        })}
      </div>
    </div>
  )
}
