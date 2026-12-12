
import { api } from './api'

import type {
  CreateAnalysisPayload,
  ProjectAnalysis,
  UpdateAnalysisPayload,
} from '@/types/analysis.types'

export interface ImprovedBrief {
  projectOverview: string
  projectObjectives: string
  confirmedScope: string
  requiredPages: string
  features: string
  technicalRequirements: string
  timeline: string
  clientResponsibilities: string
  developerResponsibilities: string
  deliverables: string
  acceptanceCriteria: string
  pendingClarifications: string
}

export interface ImprovementResult {
  analysisId: string
  version: number
  improvedBrief: ImprovedBrief
}

export interface ImprovementHistoryItem {
  version: number
  instructions: string
  improvedBrief: ImprovedBrief
  createdAt: string
}

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

interface AnalysisListResponse {
  success: boolean
  count: number
  data: ProjectAnalysis[]
}

function normalizeAnalysis(item: ProjectAnalysis): ProjectAnalysis {
  return {
    ...item,
    confirmedRequirements: item.confirmedRequirements ?? [],
    unclearRequirements: item.unclearRequirements ?? [],
    missingInformation: item.missingInformation ?? [],
    vagueLanguage: item.vagueLanguage ?? [],
    deliverablesChecklist: item.deliverablesChecklist ?? [],
    clientQuestions: item.clientQuestions ?? [],
    highlightedPhrases: item.highlightedPhrases ?? [],
  }
}

export const analysisService = {
  async list(): Promise<ProjectAnalysis[]> {
    const { data } = await api.get<AnalysisListResponse>(
      '/api/analysis'
    )

    return (data.data ?? []).map(normalizeAnalysis)
  },

  async getById(id: string): Promise<ProjectAnalysis> {
    const { data } = await api.get<ApiResponse<ProjectAnalysis>>(
      `/api/analysis/${id}`
    )

    if (!data.data) {
      throw new Error('Project analysis not found.')
    }

    return normalizeAnalysis(data.data)
  },

  async create(payload: CreateAnalysisPayload): Promise<ProjectAnalysis> {
    const { data } = await api.post<ApiResponse<ProjectAnalysis>>(
      '/api/analysis',
      payload
    )

    if (!data.data) {
      throw new Error('Invalid analysis response from server.')
    }

    return normalizeAnalysis(data.data)
  },

  async update(
    id: string,
    payload: UpdateAnalysisPayload
  ): Promise<ProjectAnalysis> {
    const { data } = await api.put<ApiResponse<ProjectAnalysis>>(
      `/api/analysis/${id}`,
      payload
    )

    if (!data.data) {
      throw new Error('Invalid analysis update response from server.')
    }

    return normalizeAnalysis(data.data)
  },

  async reanalyze(id: string): Promise<ProjectAnalysis> {
    const { data } = await api.post<ApiResponse<ProjectAnalysis>>(
      `/api/analysis/${id}/reanalyze`
    )

    if (!data.data) {
      throw new Error('Invalid reanalysis response from server.')
    }

    return normalizeAnalysis(data.data)
  },

  async improve(
    id: string,
    instructions: string
  ): Promise<ImprovementResult> {
    const { data } = await api.post<ApiResponse<ImprovementResult>>(
      `/api/analysis/${id}/improve`,
      { instructions }
    )

    if (!data.data) {
      throw new Error('Invalid improvement response from server.')
    }

    return data.data
  },

  async getImprovementHistory(
    id: string
  ): Promise<ImprovementHistoryItem[]> {
    const { data } = await api.get<ApiResponse<ImprovementHistoryItem[]>>(
      `/api/analysis/${id}/improvements`
    )

    return data.data ?? []
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/api/analysis/${id}`)
  },
}
