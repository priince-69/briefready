import type { ProjectAnalysis, ProjectStatus } from './analysis.types'

export interface DashboardMetrics {
  totalAnalyzed: number
  averageScore: number
  completeProjects: number
  requiringClarification: number
}

export interface ScoreDistributionBucket {
  range: string
  count: number
}

export interface MonthlyActivityPoint {
  month: string
  analyzed: number
  avgScore: number
}

export interface CompletenessSummaryPoint {
  name: string
  value: number
}

export interface ProjectFilterState {
  search: string
  scoreRange: 'all' | 'high' | 'medium' | 'low'
  dateRange: 'all' | '7d' | '30d' | '90d'
  status: 'all' | ProjectStatus
  sortBy: 'newest' | 'oldest'
}

export type ProjectSummary = Pick<
  ProjectAnalysis,
  '_id' | 'title' | 'createdAt' | 'completenessScore' | 'status' | 'confirmedRequirements' | 'missingInformation' | 'unclearRequirements'
>
