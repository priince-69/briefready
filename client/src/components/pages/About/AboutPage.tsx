import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Compass, ShieldAlert, Target } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { useAuth } from '@/context/AuthContext'

export function AboutPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <section className="max-w-3xl space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#1E1B4B]">About BriefReady</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          Built to eliminate requirement guesswork before engineering starts.
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          Freelancers, agencies, and product teams lose countless hours each month decoding vague client
          messages. BriefReady exists to make requirement discovery fast, objective, and verifiable—without
          ever turning AI assumptions into fake project commitments.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-[#1E1B4B]">
              <Compass className="h-4 w-4" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#0F172A]">Our Purpose</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Bridge the gap between informal client messages on WhatsApp or email and formal software
              specifications engineers can actually build from.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-[#1E1B4B]">
              <Target className="h-4 w-4" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#0F172A]">Our Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Empower independent builders and agencies to ask the right questions early, protect margins,
              and start every engagement with shared clarity.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-[#1E1B4B]">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#0F172A]">Evidence-First AI</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Every confirmed requirement cites exact client wording. Unresolved items stay clearly labeled
              &ldquo;To Be Confirmed&rdquo; until the client answers.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-[#0F172A]">Core Benefits for Your Workflow</h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            'Detect subjective words like "modern", "fast", or "ASAP" automatically.',
            'Preserve the exact unmodified client message alongside highlighted evidence.',
            'Generate editable deliverables checklists and 12-section project briefs.',
            'Export client-ready PDF reports and 10-slide presentation outlines.',
          ].map((item) => (
            <div key={item} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p className="text-sm text-slate-700">{item}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
          <Link to={isAuthenticated ? '/analyze' : '/register'}>
            <Button>
              Analyze a Client Request
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/contact">
            <Button variant="secondary">Contact Our Team</Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
