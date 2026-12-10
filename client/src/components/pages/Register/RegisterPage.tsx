import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { BrandLogo } from '@/components/common/BrandLogo'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/context/AuthContext'
import { registerSchema, type RegisterFormValues } from '@/schemas/auth.schema'
import { extractApiErrorMessage } from '@/services/api'

export function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError('')
    try {
      await registerUser(values)
      toast.success('Account created! Welcome to BriefReady.')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Unable to create account.')
      setServerError(msg)
      toast.error(msg)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-10rem)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo to="/" />
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#0F172A]">Create your BriefReady account</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Start analyzing client requests and exporting structured briefs.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>Fill in your details below to set up your workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {serverError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {serverError}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="reg-name" className="block text-xs font-medium text-slate-700">
                  Full Name
                </label>
                <Input id="reg-name" placeholder="Elena Vance" autoComplete="name" {...register('name')} />
                {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-email" className="block text-xs font-medium text-slate-700">
                  Email Address
                </label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="name@company.com"
                  autoComplete="email"
                  {...register('email')}
                />
                {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-password" className="block text-xs font-medium text-slate-700">
                  Password
                </label>
                <Input
                  id="reg-password"
                  type="password"
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  autoComplete="new-password"
                  {...register('password')}
                />
                {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-confirm" className="block text-xs font-medium text-slate-700">
                  Confirm Password
                </label>
                <Input
                  id="reg-confirm"
                  type="password"
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  {...register('confirmPassword')}
                />
                {errors.confirmPassword && <p className="text-xs text-red-600">{errors.confirmPassword.message}</p>}
              </div>

              <Button type="submit" className="w-full" isLoading={isSubmitting}>
                Create Account
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#1E1B4B] hover:underline">
                Sign in
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
