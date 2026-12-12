
import { useEffect, useState } from 'react'
import { History, RotateCcw, Save, Sparkles, Check } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Textarea } from '@/components/ui/Input'
import { analysisService } from '@/services/analysis.service'

import type { EditableProjectBrief } from '@/types/analysis.types'
import type {
  ImprovedBrief,
  ImprovementHistoryItem,
} from '@/services/analysis.service'

interface EditableBriefSectionProps {
  brief: EditableProjectBrief
  onSaveBrief: (updated: EditableProjectBrief) => Promise<void>
  analysisId?: string
}

const BRIEF_FIELDS: Array<{
  key: keyof EditableProjectBrief
  label: string
  rows: number
}> = [
  { key: 'projectOverview', label: 'Project Overview', rows: 3 },
  { key: 'projectObjectives', label: 'Project Objectives', rows: 3 },
  { key: 'confirmedScope', label: 'Confirmed Scope', rows: 4 },
  { key: 'requiredPages', label: 'Required Pages', rows: 2 },
  { key: 'features', label: 'Features', rows: 3 },
  { key: 'technicalRequirements', label: 'Technical Requirements', rows: 2 },
  { key: 'timeline', label: 'Timeline', rows: 2 },
  { key: 'clientResponsibilities', label: 'Client Responsibilities', rows: 2 },
  { key: 'developerResponsibilities', label: 'Developer Responsibilities', rows: 2 },
  { key: 'deliverables', label: 'Deliverables', rows: 4 },
  { key: 'acceptanceCriteria', label: 'Acceptance Criteria', rows: 2 },
  { key: 'pendingClarifications', label: 'Pending Clarifications', rows: 3 },
]

export function EditableBriefSection({
  brief,
  onSaveBrief,
  analysisId,
}: EditableBriefSectionProps) {
  const [draft, setDraft] = useState<EditableProjectBrief>(brief)
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [instructions, setInstructions] = useState('')
  const [improvedBrief, setImprovedBrief] = useState<ImprovedBrief | null>(null)
  const [isImproving, setIsImproving] = useState(false)
  const [isApplying, setIsApplying] = useState(false)

  const [history, setHistory] = useState<ImprovementHistoryItem[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    setDraft(brief)
    setIsDirty(false)
  }, [brief])

  const handleFieldChange = (key: keyof EditableProjectBrief, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
    setIsDirty(true)
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSaveBrief(draft)
      setIsDirty(false)
      toast.success('Project brief saved.')
    } catch {
      toast.error('Failed to save project brief.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDiscard = () => {
    setDraft(brief)
    setIsDirty(false)
  }

  const handleImprove = async () => {
    if (!analysisId) {
      toast.error('Analysis ID is missing.')
      return
    }

    if (!instructions.trim()) {
      toast.error('Please enter instructions for improving the brief.')
      return
    }

    setIsImproving(true)

    try {
      const result = await analysisService.improve(
        analysisId,
        instructions.trim()
      )

      setImprovedBrief(result.improvedBrief)
      toast.success(`Improved brief generated. Version ${result.version}.`)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to improve the brief.'
      )
    } finally {
      setIsImproving(false)
    }
  }

  const handleApplyImprovement = async (selectedBrief: ImprovedBrief) => {
    setIsApplying(true)

    try {
      const updatedBrief: EditableProjectBrief = { ...selectedBrief }

      await onSaveBrief(updatedBrief)

      setDraft(updatedBrief)
      setIsDirty(false)
      setImprovedBrief(null)

      toast.success('Improved brief applied and saved.')
    } catch {
      toast.error('Failed to apply the improved brief.')
    } finally {
      setIsApplying(false)
    }
  }

  const handleLoadHistory = async () => {
    if (!analysisId) return

    if (showHistory) {
      setShowHistory(false)
      return
    }

    setIsLoadingHistory(true)

    try {
      const items = await analysisService.getImprovementHistory(analysisId)
      setHistory(items)
      setShowHistory(true)
    } catch {
      toast.error('Unable to load improvement history.')
    } finally {
      setIsLoadingHistory(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Editable Project Brief</CardTitle>
            <CardDescription>
              Every section is editable. Unverified scope remains marked
              &ldquo;To Be Confirmed&rdquo; until you update it.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            {isDirty && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleDiscard}
                disabled={isSaving}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Discard
              </Button>
            )}

            <Button
              type="button"
              size="sm"
              onClick={() => void handleSave()}
              isLoading={isSaving}
              disabled={!isDirty}
            >
              <Save className="h-3.5 w-3.5" />
              {isDirty ? 'Save Brief Changes' : 'Saved'}
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {BRIEF_FIELDS.map(({ key, label, rows }) => (
              <div key={key} className="space-y-1.5">
                <label
                  htmlFor={`brief-${key}`}
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  {label}
                </label>

                <Textarea
                  id={`brief-${key}`}
                  rows={rows}
                  value={draft[key]}
                  onChange={(e) => handleFieldChange(key, e.target.value)}
                  className="text-sm leading-relaxed"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {analysisId && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              AI Brief Improvement
            </CardTitle>
            <CardDescription>
              Give AI specific instructions to improve your project brief.
              Your original client request remains unchanged.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="improvement-instructions"
                className="text-sm font-medium text-slate-700"
              >
                Improvement Instructions
              </label>

              <Textarea
                id="improvement-instructions"
                rows={4}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Example: Make the project objectives more specific, clarify the deliverables, and improve the technical requirements without inventing missing information."
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => void handleImprove()}
                isLoading={isImproving}
                disabled={!instructions.trim() || isApplying}
              >
                <Sparkles className="h-4 w-4" />
                Improve Brief with AI
              </Button>

              <Button
                type="button"
                variant="secondary"
                onClick={() => void handleLoadHistory()}
                isLoading={isLoadingHistory}
              >
                <History className="h-4 w-4" />
                {showHistory ? 'Hide History' : 'Version History'}
              </Button>
            </div>

            {improvedBrief && (
              <div className="space-y-4 rounded-lg border border-slate-200 p-4">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    Improved Brief Preview
                  </h3>
                  <p className="text-sm text-slate-500">
                    Review the improved sections before applying them.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {BRIEF_FIELDS.map(({ key, label }) => (
                    <div key={key} className="space-y-1">
                      <p className="text-xs font-semibold uppercase text-slate-500">
                        {label}
                      </p>
                      <p className="whitespace-pre-wrap text-sm text-slate-700">
                        {improvedBrief[key]}
                      </p>
                    </div>
                  ))}
                </div>

                <Button
                  type="button"
                  onClick={() => void handleApplyImprovement(improvedBrief)}
                  isLoading={isApplying}
                  disabled={isImproving}
                >
                  <Check className="h-4 w-4" />
                  Apply Improved Brief
                </Button>
              </div>
            )}

            {showHistory && (
              <div className="space-y-3 border-t border-slate-200 pt-4">
                <h3 className="font-semibold text-slate-900">
                  Previous Improvements
                </h3>

                {history.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No previous improvements found.
                  </p>
                ) : (
                  history.map((item) => (
                    <div
                      key={item.version}
                      className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-medium text-slate-800">
                          Version {item.version}
                        </p>
                        <p className="text-sm text-slate-600">
                          {item.instructions}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {new Date(item.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setImprovedBrief(item.improvedBrief)
                          setShowHistory(false)
                        }}
                      >
                        Preview Version
                      </Button>
                    </div>
                  ))
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
