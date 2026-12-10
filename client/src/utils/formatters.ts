import type { ProjectStatus } from '@/types/analysis.types'

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return 'Invalid date'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return 'Invalid date'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return 'High Clarity'
  if (score >= 55) return 'Moderate Clarity'
  return 'Low Clarity'
}

export function deriveStatusFromScore(score: number): ProjectStatus {
  if (score >= 80) return 'Complete'
  if (score >= 50) return 'Needs Clarification'
  return 'Incomplete'
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength).trimEnd()}...`
}
