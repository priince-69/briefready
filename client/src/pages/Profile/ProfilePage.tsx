import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { LogOut, Save, User as UserIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/context/AuthContext'
import { profileUpdateSchema, type ProfileUpdateFormValues } from '@/schemas/auth.schema'
import { extractApiErrorMessage } from '@/services/api'
import { formatDate } from '@/utils/formatters'

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileUpdateFormValues>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      company: user?.company || '',
      role: user?.role || '',
    },
  })

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        email: user.email,
        company: user.company || '',
        role: user.role || '',
      })
    }
  }, [user, reset])

  const onSubmit = async (values: ProfileUpdateFormValues) => {
    try {
      await updateProfile(values)
      toast.success('Profile updated successfully')
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Unable to update profile.'))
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
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">My Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account identity and workspace details.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1E1B4B] text-white">
            <UserIcon className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>{user?.name}</CardTitle>
            <CardDescription>
              {user?.email} {user?.createdAt ? `· Member since ${formatDate(user.createdAt)}` : ''}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="profile-name" className="block text-xs font-medium text-slate-700">
                  Full Name
                </label>
                <Input id="profile-name" {...register('name')} />
                {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-email" className="block text-xs font-medium text-slate-700">
                  Email Address
                </label>
                <Input id="profile-email" type="email" {...register('email')} />
                {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-company" className="block text-xs font-medium text-slate-700">
                  Studio / Company
                </label>
                <Input id="profile-company" placeholder="e.g. Vance Digital Studio" {...register('company')} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-role" className="block text-xs font-medium text-slate-700">
                  Role
                </label>
                <Input id="profile-role" placeholder="e.g. Product Architect" {...register('role')} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <Button type="button" variant="secondary" onClick={() => void handleLogout()}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
              <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
                <Save className="h-4 w-4" />
                Save Profile
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
