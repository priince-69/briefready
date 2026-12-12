
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'

import { analysisService } from '@/services/analysis.service'

import type {
  CreateAnalysisPayload,
  ProjectAnalysis,
  UpdateAnalysisPayload,
} from '@/types/analysis.types'

interface ProjectContextValue {
  analyses: ProjectAnalysis[]
  activeAnalysis: ProjectAnalysis | null
  isLoading: boolean
  fetchAnalyses: () => Promise<ProjectAnalysis[]>
  fetchAnalysisById: (id: string) => Promise<ProjectAnalysis>
  createAnalysis: (payload: CreateAnalysisPayload) => Promise<ProjectAnalysis>
  updateAnalysis: (id: string, payload: UpdateAnalysisPayload) => Promise<ProjectAnalysis>
  reanalyzeProject: (id: string) => Promise<ProjectAnalysis>
  deleteAnalysis: (id: string) => Promise<void>
  setActiveAnalysis: (analysis: ProjectAnalysis | null) => void
}

const ProjectContext = createContext<ProjectContextValue | undefined>(undefined)

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [analyses, setAnalyses] = useState<ProjectAnalysis[]>([])
  const [activeAnalysis, setActiveAnalysis] = useState<ProjectAnalysis | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const fetchAnalyses = useCallback(async () => {
    setIsLoading(true)

    try {
      const list = await analysisService.list()
      setAnalyses(list)
      return list
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchAnalysisById = useCallback(async (id: string) => {
    setIsLoading(true)

    try {
      const item = await analysisService.getById(id)

      setActiveAnalysis(item)
      setAnalyses((prev) =>
        prev.map((analysis) =>
          analysis._id === id ? item : analysis
        )
      )

      return item
    } finally {
      setIsLoading(false)
    }
  }, [])

  const createAnalysis = useCallback(async (payload: CreateAnalysisPayload) => {
    setIsLoading(true)

    try {
      const created = await analysisService.create(payload)

      setAnalyses((prev) => [
        created,
        ...prev.filter((analysis) => analysis._id !== created._id),
      ])

      setActiveAnalysis(created)

      return created
    } finally {
      setIsLoading(false)
    }
  }, [])

  const updateAnalysis = useCallback(async (
    id: string,
    payload: UpdateAnalysisPayload
  ) => {
    const updated = await analysisService.update(id, payload)

    setAnalyses((prev) =>
      prev.map((analysis) =>
        analysis._id === id ? updated : analysis
      )
    )

    setActiveAnalysis((prev) =>
      prev?._id === id ? updated : prev
    )

    return updated
  }, [])

  const reanalyzeProject = useCallback(async (id: string) => {
    setIsLoading(true)

    try {
      const updated = await analysisService.reanalyze(id)

      setAnalyses((prev) =>
        prev.map((analysis) =>
          analysis._id === id ? updated : analysis
        )
      )

      setActiveAnalysis((prev) =>
        prev?._id === id ? updated : prev
      )

      return updated
    } finally {
      setIsLoading(false)
    }
  }, [])

  const deleteAnalysis = useCallback(async (id: string) => {
    await analysisService.remove(id)

    setAnalyses((prev) =>
      prev.filter((analysis) => analysis._id !== id)
    )

    setActiveAnalysis((prev) =>
      prev?._id === id ? null : prev
    )
  }, [])

  return (
    <ProjectContext.Provider
      value={{
        analyses,
        activeAnalysis,
        isLoading,
        fetchAnalyses,
        fetchAnalysisById,
        createAnalysis,
        updateAnalysis,
        reanalyzeProject,
        deleteAnalysis,
        setActiveAnalysis,
      }}
    >
      {children}
    </ProjectContext.Provider>
  )
}

export function useProjects(): ProjectContextValue {
  const ctx = useContext(ProjectContext)

  if (!ctx) {
    throw new Error('useProjects must be used within a ProjectProvider')
  }

  return ctx
}
