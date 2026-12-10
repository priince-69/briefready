export interface ExampleRequestPreset {
  id: string
  label: string
  channel: 'WhatsApp' | 'Email' | 'Slack' | 'Direct'
  title: string
  request: string
}

export const EXAMPLE_CLIENT_REQUESTS: ExampleRequestPreset[] = [
  {
    id: 'whatsapp-clinic',
    label: 'WhatsApp — Clinic Booking Website',
    channel: 'WhatsApp',
    title: 'Dental Clinic Website & Booking',
    request: `Hi! We need a modern, clean, user-friendly website for our dental clinic "BrightSmile Dental". We want patients to view our services, meet our 3 doctors, and book appointments online. Needs to be fast on mobile and look professional. Also need a contact page with Google Maps and WhatsApp chat button. Let's launch ASAP, ideally within 2 weeks. Let me know cost!`,
  },
  {
    id: 'email-ecommerce',
    label: 'Email — B2B Wholesale Portal',
    channel: 'Email',
    title: 'B2B Wholesale Ordering Portal',
    request: `Hello Team,

We are looking to build a simple B2B ordering portal for our existing wholesale buyers. Customers should log in, see bulk pricing tiers, add items to a cart, and download PDF invoices. We currently manage inventory in spreadsheets and might want to sync with Stripe or Razorpay later. Design should be attractive and intuitive. Can we start next Monday?

Regards,
Marcus`,
  },
  {
    id: 'slack-saas',
    label: 'Slack — Internal Analytics MVP',
    channel: 'Slack',
    title: 'Internal Operations Dashboard MVP',
    request: `Hey, can we get an internal dashboard built quickly? The ops team needs to upload CSV reports, filter shipments by region and date, and export weekly summaries. Needs role-based access for admins and viewers. Tech stack is flexible, just make it secure and responsive.`,
  },
]
