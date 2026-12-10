import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Mail, MapPin, MessageSquare } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/Input'
import { contactFormSchema, type ContactFormValues } from '@/schemas/analysis.schema'

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  })

  const onSubmit = async (values: ContactFormValues) => {
    await new Promise((resolve) => setTimeout(resolve, 450))
    setSubmitted(true)
    toast.success(`Message received from ${values.name}. We will reply shortly.`)
    reset()
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E1B4B]">Contact</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A]">Get in touch</h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Questions about team plans, API integrations, or custom brief templates? Send us a message
              and our product team will respond within one business day.
            </p>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-[#1E1B4B]" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Support Email</p>
                <p className="text-xs text-slate-500">support@briefready.io</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageSquare className="mt-0.5 h-4 w-4 text-[#1E1B4B]" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Sales & Agencies</p>
                <p className="text-xs text-slate-500">Custom onboarding for agencies & studios</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#1E1B4B]" />
              <div>
                <p className="text-xs font-semibold text-[#0F172A]">Operating Hours</p>
                <p className="text-xs text-slate-500">Mon – Fri, 9:00 AM – 6:00 PM UTC</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Send us a message</CardTitle>
              <CardDescription>Complete the form below and we will follow up by email.</CardDescription>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-700" />
                  <h2 className="mt-3 text-base font-semibold text-emerald-950">Message Sent</h2>
                  <p className="mt-1 text-sm text-emerald-800">
                    Thank you for reaching out to BriefReady. Our team will respond shortly.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-4"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700">
                        Name
                      </label>
                      <Input id="contact-name" placeholder="Your full name" {...register('name')} />
                      {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700">
                        Email
                      </label>
                      <Input id="contact-email" type="email" placeholder="you@company.com" {...register('email')} />
                      {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-700">
                      Subject
                    </label>
                    <Input id="contact-subject" placeholder="How can we help?" {...register('subject')} />
                    {errors.subject && <p className="text-xs text-red-600">{errors.subject.message}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-message" className="block text-xs font-medium text-slate-700">
                      Message
                    </label>
                    <Textarea
                      id="contact-message"
                      rows={5}
                      placeholder="Tell us about your team or question..."
                      {...register('message')}
                    />
                    {errors.message && <p className="text-xs text-red-600">{errors.message.message}</p>}
                  </div>

                  <Button type="submit" isLoading={isSubmitting}>
                    Submit Message
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
