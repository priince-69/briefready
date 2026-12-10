import { INITIAL_MOCK_ANALYSES } from '@/constants/mockData'
import { runClientFallbackAnalysis } from '@/utils/analyzerEngine'
import { api, isBackendConfigured, isNetworkOrUnavailableError } from './api'
import type {
  CreateAnalysisPayload,
  ProjectAnalysis,
  UpdateAnalysisPayload,
} from '@/types/analysis.types'

const ANALYSES_STORAGE_KEY = 'briefready_analyses_v1'

function readLocalAnalyses(): ProjectAnalysis[] {
  const raw = localStorage.getItem(ANALYSES_STORAGE_KEY)
  if (!raw) {
    localStorage.setItem(ANALYSES_STORAGE_KEY, JSON.stringify(INITIAL_MOCK_ANALYSES))
    return INITIAL_MOCK_ANALYSES
  }
  try {
    const parsed = JSON.parse(raw) as ProjectAnalysis[]
    return Array.isArray(parsed) ? parsed : INITIAL_MOCK_ANALYSES
  } catch {
    return INITIAL_MOCK_ANALYSES
  }
}

function writeLocalAnalyses(list: ProjectAnalysis[]): void {
  localStorage.setItem(ANALYSES_STORAGE_KEY, JSON.stringify(list))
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
    if (isBackendConfigured()) {
      try {
        const { data } = await api.get<{ analyses?: ProjectAnalysis[]; data?: ProjectAnalysis[] } | ProjectAnalysis[]>(
          '/api/analysis'
        )
        const list = Array.isArray(data) ? data : data.analyses ?? data.data ?? []
        return list.map(normalizeAnalysis)
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) throw error
      }
    }
    return readLocalAnalyses().map(normalizeAnalysis)
  },

  async getById(id: string): Promise<ProjectAnalysis> {
    if (isBackendConfigured()) {
      try {
        const { data } = await api.get<{ analysis?: ProjectAnalysis; data?: ProjectAnalysis } | ProjectAnalysis>(
          `/api/analysis/${id}`
        )
        const item =
          'analysis' in data && data.analysis
            ? data.analysis
            : 'data' in data && data.data
              ? data.data
              : (data as ProjectAnalysis)
        return normalizeAnalysis(item)
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) throw error
      }
    }

    const found = readLocalAnalyses().find((a) => a._id === id)
    if (!found) {
      throw new Error('Project analysis not found.')
    }
    return normalizeAnalysis(found)
  },

  async create(payload: CreateAnalysisPayload): Promise<ProjectAnalysis> {
    if (isBackendConfigured()) {
      try {
        const { data } = await api.post<{ analysis?: ProjectAnalysis; data?: ProjectAnalysis } | ProjectAnalysis>(
          '/api/analysis',
          payload
        )
        const created =
          'analysis' in data && data.analysis
            ? data.analysis
            : 'data' in data && data.data
              ? data.data
              : (data as ProjectAnalysis)
        return normalizeAnalysis(created)
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) throw error
      }
    }

    const analyzed = runClientFallbackAnalysis(payload)
    const current = readLocalAnalyses()
    writeLocalAnalyses([analyzed, ...current])
    return analyzed
  },

  async update(id: string, payload: UpdateAnalysisPayload): Promise<ProjectAnalysis> {
    if (isBackendConfigured()) {
      try {
        const { data } = await api.put<{ analysis?: ProjectAnalysis; data?: ProjectAnalysis } | ProjectAnalysis>(
          `/api/analysis/${id}`,
          payload
        )
        const updated =
          'analysis' in data && data.analysis
            ? data.analysis
            : 'data' in data && data.data
              ? data.data
              : (data as ProjectAnalysis)
        return normalizeAnalysis(updated)
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) throw error
      }
    }

    const list = readLocalAnalyses()
    const index = list.findIndex((a) => a._id === id)
    if (index === -1) {
      throw new Error('Project analysis not found.')
    }
    const updatedItem: ProjectAnalysis = {
      ...list[index],
      ...payload,
      updatedAt: new Date().toISOString(),
    }
    list[index] = updatedItem
    writeLocalAnalyses(list)
    return normalizeAnalysis(updatedItem)
  },

  async reanalyze(id: string): Promise<ProjectAnalysis> {
    const existing = await this.getById(id)
    if (isBackendConfigured()) {
      try {
        const { data } = await api.post<{ analysis?: ProjectAnalysis } | ProjectAnalysis>(
          `/api/analysis/${id}/reanalyze`
        )
        const item = 'analysis' in data && data.analysis ? data.analysis : (data as ProjectAnalysis)
        return normalizeAnalysis(item)
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) throw error
      }
    }

    const fresh = runClientFallbackAnalysis({
      title: existing.title,
      originalRequest: existing.originalRequest,
      sourceChannel: existing.sourceChannel,
    })
    const merged: ProjectAnalysis = {
      ...fresh,
      _id: existing._id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    }
    const list = readLocalAnalyses()
    const idx = list.findIndex((a) => a._id === id)
    if (idx !== -1) {
      list[idx] = merged
      writeLocalAnalyses(list)
    }
    return merged
  },

  async remove(id: string): Promise<void> {
    if (isBackendConfigured()) {
      try {
        await api.delete(`/api/analysis/${id}`)
        return
      } catch (error) {
        if (!isNetworkOrUnavailableError(error)) throw error
      }
    }

    const list = readLocalAnalyses().filter((a) => a._id !== id)
    writeLocalAnalyses(list)
  },
}
