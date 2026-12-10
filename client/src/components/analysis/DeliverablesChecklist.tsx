import { useState } from 'react'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { cn } from '@/utils/cn'
import type { DeliverableItem } from '@/types/analysis.types'

interface DeliverablesChecklistProps {
  items: DeliverableItem[]
  onSaveChecklist: (updated: DeliverableItem[]) => Promise<void>
}

export function DeliverablesChecklist({ items, onSaveChecklist }: DeliverablesChecklistProps) {
  const [newTitle, setNewTitle] = useState('')
  const [newConfirmed, setNewConfirmed] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingValue, setEditingValue] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const commitUpdate = async (updated: DeliverableItem[], successMsg?: string) => {
    setIsSaving(true)
    try {
      await onSaveChecklist(updated)
      if (successMsg) toast.success(successMsg)
    } catch {
      toast.error('Could not save checklist changes.')
    } finally {
      setIsSaving(false)
    }
  }

  const toggleCompleted = (id: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    )
    void commitUpdate(updated)
  }

  const toggleConfirmed = (id: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, confirmed: !item.confirmed } : item
    )
    void commitUpdate(updated, 'Deliverable confirmation status updated')
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newTitle.trim()
    if (!trimmed) return
    const nextItem: DeliverableItem = {
      id: `del_${Date.now().toString(36)}`,
      title: trimmed,
      completed: false,
      confirmed: newConfirmed,
    }
    setNewTitle('')
    setNewConfirmed(false)
    await commitUpdate([...items, nextItem], 'Deliverable added')
  }

  const startEdit = (item: DeliverableItem) => {
    setEditingId(item.id)
    setEditingValue(item.title)
  }

  const saveEdit = async (id: string) => {
    const trimmed = editingValue.trim()
    if (!trimmed) return
    const updated = items.map((item) => (item.id === id ? { ...item, title: trimmed } : item))
    setEditingId(null)
    await commitUpdate(updated, 'Deliverable updated')
  }

  const handleDelete = async (id: string) => {
    const updated = items.filter((item) => item.id !== id)
    await commitUpdate(updated, 'Deliverable removed')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Deliverables Checklist</CardTitle>
            <CardDescription>
              Built from confirmed client scope. Unconfirmed items remain marked &ldquo;To Be Confirmed&rdquo;.
            </CardDescription>
          </div>
          {isSaving && <span className="text-xs text-slate-400">Saving...</span>}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-[#FAFAFB]">
          {items.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">No deliverables added yet.</p>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-1 items-start gap-3">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => toggleCompleted(item.id)}
                    aria-label={`Mark ${item.title} completed`}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1E1B4B] focus:ring-[#1E1B4B]"
                  />

                  {editingId === item.id ? (
                    <div className="flex flex-1 items-center gap-2">
                      <Input
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            void saveEdit(item.id)
                          }
                        }}
                        className="h-8 text-sm"
                        autoFocus
                      />
                      <Button type="button" size="icon" variant="primary" onClick={() => void saveEdit(item.id)} aria-label="Save edit">
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" size="icon" variant="ghost" onClick={() => setEditingId(null)} aria-label="Cancel edit">
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <span
                      className={cn(
                        'text-sm text-[#0F172A]',
                        item.completed && 'text-slate-400 line-through'
                      )}
                    >
                      {item.title}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 pl-7 sm:pl-0">
                  <button
                    type="button"
                    onClick={() => toggleConfirmed(item.id)}
                    title="Toggle Confirmed vs. To Be Confirmed"
                  >
                    <Badge variant={item.confirmed ? 'confirmed' : 'unclear'}>
                      {item.confirmed ? 'Confirmed' : 'To Be Confirmed'}
                    </Badge>
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/60 hover:text-[#0F172A]"
                    aria-label={`Edit ${item.title}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item.id)}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add new item */}
        <form onSubmit={handleAdd} className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a deliverable item..."
            className="flex-1"
          />
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 whitespace-nowrap">
            <input
              type="checkbox"
              checked={newConfirmed}
              onChange={(e) => setNewConfirmed(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#1E1B4B] focus:ring-[#1E1B4B]"
            />
            Client Confirmed
          </label>
          <Button type="submit" variant="secondary" size="md" disabled={!newTitle.trim() || isSaving}>
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
