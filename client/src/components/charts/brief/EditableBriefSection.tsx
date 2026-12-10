import { useEffect, useState } from 'react'
import { RotateCcw, Save } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Textarea } from '@/components/ui/Input'
import type { EditableProjectBrief } from '@/types/analysis.types'

interface EditableBriefSectionProps {
  brief: EditableProjectBrief
  onSaveBrief: (updated: EditableProjectBrief) => Promise<void>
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

export function EditableBriefSection({ brief, onSaveBrief }: EditableBriefSectionProps) {
  const [draft, setDraft] = useState<EditableProjectBrief>(brief)
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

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
      toast.success('Project brief saved. PDF and presentation exports will reflect your changes.')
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

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Editable Project Brief</CardTitle>
          <CardDescription>
            Every section is editable. Unverified scope remains marked &ldquo;To Be Confirmed&rdquo; until you update it.
          </CardDescription>
        </div>

        <div className="flex items-center gap-2">
          {isDirty && (
            <Button type="button" variant="ghost" size="sm" onClick={handleDiscard} disabled={isSaving}>
              <RotateCcw className="h-3.5 w-3.5" />
              Discard
            </Button>
          )}
          <Button type="button" size="sm" onClick={() => void handleSave()} isLoading={isSaving} disabled={!isDirty}>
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
  )
}
