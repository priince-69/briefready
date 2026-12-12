import { z } from 'zod'

export const analyzeRequestSchema = z.object({
  title: z
    .string()
    .trim()
    .max(120, 'Project title must be under 120 characters')
    .optional(),

  originalRequest: z
    .string()
    .trim()
    .min(30, 'Please paste at least 30 characters from your client request.')
    .max(15000, 'Request cannot exceed 15,000 characters.'),

  sourceChannel: z.enum(['WhatsApp', 'Email', 'Slack', 'Direct']).optional(),
})
 

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  subject: z.string().trim().min(4, 'Subject must be at least 4 characters').max(120),
  message: z.string().trim().min(15, 'Please provide at least 15 characters').max(2000),
})

export type AnalyzeRequestFormValues = z.infer<typeof analyzeRequestSchema>
export type ContactFormValues = z.infer<typeof contactFormSchema>
