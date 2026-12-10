import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileDown,
  FileText,
  Gauge,
  HelpCircle,
  MessageSquareWarning,
  Presentation,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { useAuth } from '@/context/AuthContext'

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Paste Request',
    description: 'Drop in raw messages from WhatsApp, email, Slack, or discovery notes exactly as the client wrote them.',
  },
  {
    step: '02',
    title: 'AI Analyzes',
    description: 'BriefReady separates explicit facts from vague wording and flags missing technical or scope details.',
  },
  {
    step: '03',
    title: 'Review Missing Information',
    description: 'Inspect gaps across pages, features, budget, timeline, content, and acceptance criteria with zero guesswork.',
  },
  {
    step: '04',
    title: 'Generate Project Brief',
    description: 'Edit your structured brief, export a client-ready PDF report, or hand off directly into presentation slides.',
  },
]

const FEATURES = [
  {
    icon: SearchCheck,
    title: 'AI Requirement Analysis',
    description: 'Categorizes client statements into Confirmed, Unclear, and Missing with exact quoted evidence.',
  },
  {
    icon: MessageSquareWarning,
    title: 'Missing Information Detection',
    description: 'Audits 9 critical project dimensions including pages, budget, deadline, integrations, and responsibilities.',
  },
  {
    icon: Gauge,
    title: 'Project Completeness Score',
    description: 'A transparent 0–100 score measuring specification clarity before you commit to an estimate.',
  },
  {
    icon: FileText,
    title: 'Editable Project Brief',
    description: 'Structured 12-section brief where unconfirmed details remain marked "To Be Confirmed" until approved.',
  },
  {
    icon: ClipboardCheck,
    title: 'Deliverables Checklist',
    description: 'Actionable checklist built strictly from confirmed scope—add, edit, or mark pending items.',
  },
  {
    icon: HelpCircle,
    title: 'Client Questions',
    description: 'Prioritized clarification questions ready to copy into an email or WhatsApp reply in one click.',
  },
  {
    icon: FileDown,
    title: 'PDF Report',
    description: 'Generate a polished, paginated BriefReady PDF reflecting your latest edited analysis and brief.',
  },
  {
    icon: Presentation,
    title: 'Presentation Generation',
    description: 'Convert structured brief data into a 10-slide client kickoff deck outline with zero fabricated scope.',
  },
]

const BENEFITS = [
  {
    title: 'Zero Scope Assumptions',
    description: 'Stop building features clients never confirmed or eating unpaid hours because "simple" meant complex.',
  },
  {
    title: 'Faster Client Alignment',
    description: 'Send clear, numbered questions within minutes of receiving a vague message instead of multi-day email threads.',
  },
  {
    title: 'Defensible Proposals & Estimates',
    description: 'Back every timeline and quote with an objective completeness score and documented open decisions.',
  },
]

export function HomePage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  useEffect(() => {
    if (location.hash === '#features') {
      document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [location.hash])

  const primaryCtaTarget = isAuthenticated ? '/analyze' : '/register'

  return (
    <div className="bg-[#FAFAFB]">
      {/* Hero Section */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="indigo" className="mb-5">
              <Sparkles className="h-3 w-3" />
              Built for Freelancers, Agencies & Engineering Teams
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-5xl sm:leading-[1.12]">
              Stop Guessing. Start Building with Clarity.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
              BriefReady turns messy WhatsApp messages, emails, and raw client notes into structured,
              evidence-backed project briefs—separating confirmed scope from missing information without
              inventing a single assumption.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to={primaryCtaTarget} className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto">
                  Analyze Your First Request
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <button
                type="button"
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto"
              >
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  Explore Features
                </Button>
              </button>
            </div>
          </div>

          {/* Product Dashboard Preview */}
          <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-slate-200 bg-[#FAFAFB] p-2 shadow-sm sm:p-3">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="ml-2 text-xs font-medium text-slate-500">
                    BriefReady Analysis — BrightSmile Dental Website
                  </span>
                </div>
                <Badge variant="unclear">Needs Clarification</Badge>
              </div>

              <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                {/* Left preview: Input & Completeness */}
                <div className="space-y-5 p-5 lg:col-span-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Original Client Request
                    </p>
                    <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                      "Hi! We need a <mark className="rounded bg-amber-100 px-1 text-amber-900">modern</mark>,{' '}
                      <mark className="rounded bg-amber-100 px-1 text-amber-900">user-friendly</mark> website for{' '}
                      <mark className="rounded bg-emerald-100 px-1 text-emerald-900">BrightSmile Dental</mark>. Patients
                      should view services, meet our <mark className="rounded bg-emerald-100 px-1 text-emerald-900">3 doctors</mark>,
                      and <mark className="rounded bg-amber-100 px-1 text-amber-900">book appointments online</mark>. Launch{' '}
                      <mark className="rounded bg-amber-100 px-1 text-amber-900">ASAP</mark>!"
                    </p>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Completeness Score</p>
                      <p className="mt-1 text-2xl font-bold text-[#0F172A]">54 / 100</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">Measures requirement clarity only</p>
                    </div>
                    <div className="space-y-1.5 text-right text-xs">
                      <div className="flex items-center justify-end gap-1.5 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> 5 Confirmed
                      </div>
                      <div className="flex items-center justify-end gap-1.5 text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5" /> 2 Unclear
                      </div>
                      <div className="flex items-center justify-end gap-1.5 text-red-700">
                        <XCircle className="h-3.5 w-3.5" /> 6 Missing
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right preview: Structured output */}
                <div className="space-y-4 p-5 lg:col-span-7">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#0F172A]">Confirmed Deliverable</span>
                        <Badge variant="confirmed">Confirmed</Badge>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600">
                        Services showcase & profiles for 3 doctors
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#0F172A]">Booking Workflow</span>
                        <Badge variant="unclear">To Be Confirmed</Badge>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600">
                        Third-party embed vs. custom calendar unspecified
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                    <p className="text-xs font-semibold text-[#1E1B4B]">Top Client Clarification Questions</p>
                    <ol className="mt-2 space-y-1.5 text-xs text-slate-700">
                      <li>1. Do you already use booking software (e.g., Calendly/Practo) or need a custom system?</li>
                      <li>2. Are logo files, copy, and photos for all 3 doctors ready before kickoff?</li>
                      <li>3. What is your approved budget range and target milestone schedule?</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="border-b border-slate-200/80 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1E1B4B]">
                The Cost of Vague Requests
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                Incomplete requirements derail timelines before a single line of code is written.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Clients rarely speak in technical specifications. When teams jump straight into design or
                development from an ambiguous chat message, unstated expectations turn into endless revisions,
                missed deadlines, and margin loss.
              </p>
            </div>

            <div className="lg:col-span-6">
              <Card className="overflow-hidden">
                <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
                  <span className="text-xs font-medium text-slate-500">Typical Client Message</span>
                </div>
                <CardContent className="space-y-4 pt-5">
                  <blockquote className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm text-[#0F172A]">
                    "Build a modern website quickly."
                  </blockquote>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="text-xs font-semibold text-[#0F172A]">Missing Pages</p>
                        <p className="text-xs text-slate-500">1 landing page or a 12-page corporate site?</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="text-xs font-semibold text-[#0F172A]">Missing Features</p>
                        <p className="text-xs text-slate-500">Auth, CMS, forms, payments, or multi-language?</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <p className="text-xs font-semibold text-[#0F172A]">Missing Content</p>
                        <p className="text-xs text-slate-500">Who supplies copywriting, branding, and media?</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-3">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <div>
                        <p className="text-xs font-semibold text-[#0F172A]">Missing Deadlines</p>
                        <p className="text-xs text-slate-500">"Quickly" is not an actionable delivery date.</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-b border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E1B4B]">How It Works</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              From scattered messages to a signed-off brief in four steps.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <Card key={item.step} className="transition-colors hover:border-slate-300">
                <CardContent className="pt-6">
                  <span className="inline-flex h-7 items-center rounded-md bg-[#1E1B4B] px-2 text-xs font-semibold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-[#0F172A]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="border-b border-slate-200/80 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E1B4B]">Platform Capabilities</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Everything you need to audit requirements and protect project scope.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <Card key={feature.title} className="transition-colors hover:border-slate-300">
                  <CardContent className="pt-6">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#1E1B4B]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-[#0F172A]">{feature.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{feature.description}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="border-b border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1E1B4B]">Why BriefReady</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">
                Built on one strict rule: AI never invents confirmed facts.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Unlike generic AI assistants that silently guess missing details, BriefReady marks every unverified
                requirement as "To Be Confirmed" so your team stays protected.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-8">
              {BENEFITS.map((benefit) => (
                <div key={benefit.title} className="rounded-xl border border-slate-200 bg-[#FAFAFB] p-5">
                  <ShieldCheck className="h-5 w-5 text-[#1E1B4B]" />
                  <h3 className="mt-3 text-sm font-semibold text-[#0F172A]">{benefit.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#1E1B4B] px-6 py-12 text-center text-white sm:px-12">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to clarify your next client project?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-indigo-100 sm:text-base">
              Paste your first client message, spot every missing requirement in seconds, and export a clean
              project brief ready for client approval.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link to={primaryCtaTarget}>
                <Button
                  size="lg"
                  className="bg-white text-[#1E1B4B] hover:bg-indigo-50"
                >
                  {isAuthenticated ? 'Go to Request Analyzer' : 'Create Free Account'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/about">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-indigo-400/40 text-white hover:bg-white/10"
                >
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
