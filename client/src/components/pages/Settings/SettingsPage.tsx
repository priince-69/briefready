import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { KeyRound, LogOut, Save, SlidersHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/context/AuthContext'
import { changePasswordSchema, type ChangePasswordFormValues } from '@/schemas/auth.schema'
import { authService } from '@/services/auth.service'
import { extractApiErrorMessage } from '@/services/api'

export function SettingsPage() {
  const { user, updateProfile, logout } = useAuth()
  const navigate = useNavigate()

  const [emailNotifications, setEmailNotifications] = useState(
    user?.preferences?.emailNotifications ?? true
  )
  const [weeklyDigest, setWeeklyDigest] = useState(user?.preferences?.weeklyDigest ?? true)
  const [autoHighlightPhrases, setAutoHighlightPhrases] = useState(
    user?.preferences?.autoHighlightPhrases ?? true
  )
  const [savingPrefs, setSavingPrefs] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  })

  const onSavePreferences = async () => {
    if (!user) return
    setSavingPrefs(true)
    try {
      await updateProfile({
        name: user.name,
        email: user.email,
        preferences: {
          emailNotifications,
          weeklyDigest,
          autoHighlightPhrases,
        },
      })
      toast.success('Account preferences saved')
    } catch {
      toast.error('Unable to save preferences')
    } finally {
      setSavingPrefs(false)
    }
  }

  const onChangePassword = async (values: ChangePasswordFormValues) => {
    try {
      await authService.changePassword(values)
      toast.success('Password updated successfully')
      reset()
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Unable to update password.'))
    }
  }

  const handleLogout = async () => {
    await logout()
    toast.success('Signed out')
    navigate('/login')
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure workspace analysis preferences and account security.
        </p>
      </div>

      {/* Account Preferences */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#1E1B4B]" />
            <CardTitle>Account Preferences</CardTitle>
          </div>
          <CardDescription>Customize notifications and request analysis behavior.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-medium text-[#0F172A]">Analysis email notifications</p>
              <p className="text-xs text-slate-500">Receive email confirmation when large project briefs are generated.</p>
            </div>
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => setEmailNotifications(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1E1B4B] focus:ring-[#1E1B4B]"
            />
          </label>

          <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-medium text-[#0F172A]">Weekly requirement summary</p>
              <p className="text-xs text-slate-500">Digest of pending client clarifications across active projects.</p>
            </div>
            <input
              type="checkbox"
              checked={weeklyDigest}
              onChange={(e) => setWeeklyDigest(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1E1B4B] focus:ring-[#1E1B4B]"
            />
          </label>

          <label className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-medium text-[#0F172A]">Auto-highlight vague phrases</p>
              <p className="text-xs text-slate-500">Highlight confirmed, unclear, and subjective phrases in original requests.</p>
            </div>
            <input
              type="checkbox"
              checked={autoHighlightPhrases}
              onChange={(e) => setAutoHighlightPhrases(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1E1B4B] focus:ring-[#1E1B4B]"
            />
          </label>

          <div className="flex justify-end pt-1">
            <Button type="button" onClick={() => void onSavePreferences()} isLoading={savingPrefs}>
              <Save className="h-4 w-4" />
              Save Preferences
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#1E1B4B]" />
            <CardTitle>Change Password</CardTitle>
          </div>
          <CardDescription>Use at least 8 characters with one uppercase letter and one number.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onChangePassword)} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="current-pw" className="block text-xs font-medium text-slate-700">
                Current Password
              </label>
              <Input id="current-pw" type="password" {...register('currentPassword')} />
              {errors.currentPassword && (
                <p className="text-xs text-red-600">{errors.currentPassword.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="new-pw" className="block text-xs font-medium text-slate-700">
                  New Password
                </label>
                <Input id="new-pw" type="password" {...register('newPassword')} />
                {errors.newPassword && <p className="text-xs text-red-600">{errors.newPassword.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="confirm-new-pw" className="block text-xs font-medium text-slate-700">
                  Confirm New Password
                </label>
                <Input id="confirm-new-pw" type="password" {...register('confirmNewPassword')} />
                {errors.confirmNewPassword && (
                  <p className="text-xs text-red-600">{errors.confirmNewPassword.message}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <Button type="button" variant="secondary" onClick={() => void handleLogout()}>
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                Update Password
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
