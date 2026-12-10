import { formatDate } from './formatters'
import type { ProjectAnalysis } from '@/types/analysis.types'
import type {
  BriefReadyRecommendation,
  BudgetComponentRow,
  BudgetScenarioSummary,
  CategoryReadinessScore,
  DeliverableAcceptanceRow,
  FeasibilityDimension,
  FeasibilityRating,
  FeasibilityReportData,
  MaintenanceExpenseItem,
  ProposedSolutionModule,
  ReportMetadataOptions,
  RiskItem,
  ScopeFeatureRow,
  TechStackRow,
  TimelinePhaseRow,
  TimelineScenario,
} from '@/types/report.types'

type ProjectArchetype = 'clinic-booking' | 'b2b-commerce' | 'analytics-saas' | 'custom-web'

const CURRENCY_SYMBOLS: Record<NonNullable<ReportMetadataOptions['currency']>, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
}

function detectArchetype(analysis: ProjectAnalysis): ProjectArchetype {
  const text = `${analysis.title} ${analysis.originalRequest}`.toLowerCase()
  if (/\b(clinic|dental|doctor|patient|appointment|hospital|medical)\b/.test(text)) {
    return 'clinic-booking'
  }
  if (/\b(b2b|wholesale|cart|invoice|pricing tier|checkout|store|ecommerce|buyer)\b/.test(text)) {
    return 'b2b-commerce'
  }
  if (/\b(dashboard|analytics|telemetry|csv|shipment|ops|admin|rbac|report)\b/.test(text)) {
    return 'analytics-saas'
  }
  return 'custom-web'
}

function extractClientName(analysis: ProjectAnalysis, override?: string): string {
  if (override?.trim()) return override.trim()
  const quotedMatch = analysis.originalRequest.match(/"([^"]{2,40})"/)
  if (quotedMatch) return quotedMatch[1]
  const regMatch = analysis.originalRequest.match(/Regards,\s*\n+([A-Z][a-zA-Z ]{1,30})/i)
  if (regMatch) return regMatch[1].trim()
  return 'Prospective Client (Name To Be Confirmed)'
}

function detectNeedsAuth(text: string): boolean {
  return /\b(login|log in|auth|sso|rbac|role-based|account|buyer|admin)\b/i.test(text)
}

function detectNeedsDatabase(text: string, archetype: ProjectArchetype): boolean {
  if (archetype === 'b2b-commerce' || archetype === 'analytics-saas') return true
  return /\b(book|booking|appointment|login|auth|database|postgres|mongo|inventory|cms|admin|portal|csv)\b/i.test(text)
}

function detectNeedsAI(text: string): boolean {
  return /\b(ai|llm|chatbot|machine learning|recommend|predict|gpt|gemini|openai|nlp)\b/i.test(text)
}

function buildCategoryScores(analysis: ProjectAnalysis): CategoryReadinessScore[] {
  const text = analysis.originalRequest.toLowerCase()
  const hasMissing = (cat: string) =>
    analysis.missingInformation.some((m) => m.category.toLowerCase() === cat.toLowerCase())
  const hasUnclear = (cat: string) =>
    analysis.unclearRequirements.some((u) => u.category.toLowerCase() === cat.toLowerCase())
  const countConfirmed = (cat: string) =>
    analysis.confirmedRequirements.filter((c) => c.category.toLowerCase() === cat.toLowerCase()).length

  const evalCat = (
    category: string,
    confirmedScore: number,
    unclearScore: number,
    missingScore: number,
    notesIfOk: string,
    notesIfGap: string
  ): CategoryReadinessScore => {
    const missing = hasMissing(category)
    const unclear = hasUnclear(category)
    const confirmed = countConfirmed(category) > 0
    if (missing) {
      return { category, score: missingScore, maxScore: 100, status: 'MISSING', notes: notesIfGap }
    }
    if (unclear || !confirmed) {
      return { category, score: unclearScore, maxScore: 100, status: 'UNCLEAR', notes: notesIfGap }
    }
    return { category, score: confirmedScore, maxScore: 100, status: 'CONFIRMED', notes: notesIfOk }
  }

  const hasBudgetMention = /(\$|usd|eur|inr|budget|cost|fixed price)/i.test(text) && !hasMissing('Budget')
  const hasTimelineMention = /\b(march|january|february|weeks?|days?|months?|deadline)\b/i.test(text) && !hasMissing('Deadline')
  const hasUserRoles = /\b(patient|doctor|admin|viewer|buyer|manager|role|user)\b/i.test(text)
  const hasUiUx = /\b(figma|wireframe|brand|modern|clean|responsive|mobile)\b/i.test(text)
  const hasSecurity = /\b(auth|sso|rbac|secure|hipaa|gdpr|privacy|role)\b/i.test(text)

  return [
    {
      category: 'Project Objectives',
      score: analysis.confirmedRequirements.length > 0 ? 80 : 40,
      maxScore: 100,
      status: analysis.confirmedRequirements.length > 0 ? 'CONFIRMED' : 'UNCLEAR',
      notes: analysis.confirmedRequirements.length > 0
        ? 'Primary business intent is stated in the request.'
        : 'Core business outcomes need explicit clarification.',
    },
    evalCat(
      'Features',
      85,
      55,
      20,
      'Core functional capabilities are referenced with supporting quotes.',
      'Feature workflows require technical boundaries and v1 prioritization.'
    ),
    {
      category: 'Deliverables',
      score: analysis.deliverablesChecklist.some((d) => d.confirmed) ? 70 : 30,
      maxScore: 100,
      status: analysis.deliverablesChecklist.every((d) => d.confirmed) ? 'CONFIRMED' : 'UNCLEAR',
      notes: `${analysis.deliverablesChecklist.filter((d) => d.confirmed).length} of ${analysis.deliverablesChecklist.length} listed deliverables are client-confirmed.`,
    },
    {
      category: 'User Roles',
      score: hasUserRoles ? 75 : 25,
      maxScore: 100,
      status: hasUserRoles ? 'CONFIRMED' : 'MISSING',
      notes: hasUserRoles ? 'Target user personas are partially referenced.' : 'Distinct user roles and permissions are unspecified.',
    },
    {
      category: 'UI/UX Requirements',
      score: /\b(figma|wireframe|brand guidelines)\b/i.test(text) ? 85 : hasUiUx ? 45 : 20,
      maxScore: 100,
      status: /\b(figma|wireframe)\b/i.test(text) ? 'CONFIRMED' : hasUiUx ? 'UNCLEAR' : 'MISSING',
      notes: /\b(figma|wireframe)\b/i.test(text)
        ? 'Design wireframes and brand guidelines confirmed.'
        : 'Relies on subjective adjectives (e.g., "modern", "clean") without visual references.',
    },
    evalCat(
      'Technical Requirements',
      80,
      45,
      20,
      'Platform or stack constraints explicitly stated.',
      'Hosting, CMS, and architecture preferences are To Be Confirmed.'
    ),
    {
      category: 'Budget',
      score: hasBudgetMention ? 90 : 10,
      maxScore: 100,
      status: hasBudgetMention ? 'CONFIRMED' : 'MISSING',
      notes: hasBudgetMention ? 'Budget figure or range provided.' : 'No approved budget range provided.',
    },
    {
      category: 'Timeline',
      score: hasTimelineMention && !hasUnclear('Deadline') ? 85 : hasTimelineMention ? 45 : 15,
      maxScore: 100,
      status: hasTimelineMention && !hasUnclear('Deadline') ? 'CONFIRMED' : hasTimelineMention ? 'UNCLEAR' : 'MISSING',
      notes: hasMissing('Deadline')
        ? 'No delivery date or milestone schedule stated.'
        : 'Timeline targets require dependency and review buffer validation.',
    },
    evalCat(
      'Integrations',
      75,
      50,
      25,
      'External services explicitly named.',
      'Third-party API credentials, billing, or sync rules need confirmation.'
    ),
    {
      category: 'Security',
      score: hasSecurity && !hasMissing('Acceptance Criteria') ? 65 : 30,
      maxScore: 100,
      status: hasSecurity ? 'UNCLEAR' : 'MISSING',
      notes: 'Authentication, privacy compliance, and data protection standards need explicit sign-off.',
    },
    evalCat(
      'Content & Assets',
      85,
      45,
      15,
      'Client confirmed design/content asset readiness.',
      'Ownership of copywriting, photography, and brand assets is unconfirmed.'
    ),
    evalCat(
      'Acceptance Criteria',
      75,
      40,
      15,
      'Verification targets partially outlined.',
      'No measurable QA, performance, or sign-off criteria defined.'
    ),
  ]
}

function buildScopeBreakdown(analysis: ProjectAnalysis, archetype: ProjectArchetype): ScopeFeatureRow[] {
  const rows: ScopeFeatureRow[] = []

  // 1. Core features strictly from Confirmed Requirements
  analysis.confirmedRequirements.forEach((req, idx) => {
    rows.push({
      id: `scope-core-${idx + 1}`,
      group: 'Core Features',
      name: req.title,
      description: `${req.description} (Evidence: "${req.quotedEvidence}")`,
      businessValue: 'Directly fulfills explicit client requirement in initial request.',
      priority: idx < 2 ? 'Critical' : 'High',
      status: 'Client-confirmed',
      origin: 'CLIENT CONFIRMED',
    })
  })

  // Unclear items that belong to core discussion as "To be confirmed"
  analysis.unclearRequirements.forEach((u, idx) => {
    rows.push({
      id: `scope-tbc-${idx + 1}`,
      group: 'Core Features',
      name: u.statement,
      description: `${u.reasonForClarification} (Quoted: "${u.quotedPhrase}")`,
      businessValue: 'Required to close ambiguity before architecture lock.',
      priority: 'High',
      status: 'To be confirmed',
      origin: 'AI ANALYSIS',
    })
  })

  // 2. Additional Recommended Features (BriefReady consulting additions)
  if (archetype === 'clinic-booking') {
    rows.push(
      {
        id: 'rec-f1',
        group: 'Additional Recommended Features',
        name: 'Automated Appointment Email / SMS Confirmation',
        description: 'Send instant booking confirmation and calendar reminders to reduce patient no-shows.',
        businessValue: 'Improves clinic operational reliability and patient experience.',
        priority: 'High',
        status: 'Recommended',
        origin: 'BRIEFREADY RECOMMENDATION',
      },
      {
        id: 'rec-f2',
        group: 'Additional Recommended Features',
        name: 'Lightweight Headless CMS for Services & Doctors',
        description: 'Allow non-technical clinic staff to update doctor hours, pricing, or services without developer intervention.',
        businessValue: 'Reduces ongoing maintenance dependency after launch.',
        priority: 'Medium',
        status: 'Recommended',
        origin: 'BRIEFREADY RECOMMENDATION',
      }
    )
  } else if (archetype === 'b2b-commerce') {
    rows.push(
      {
        id: 'rec-f1',
        group: 'Additional Recommended Features',
        name: 'Internal Operations & Order Admin Console',
        description: 'Manage wholesale buyer approvals, SKU tier updates, and order fulfillment statuses.',
        businessValue: 'Eliminates manual database edits for daily wholesale operations.',
        priority: 'High',
        status: 'Recommended',
        origin: 'BRIEFREADY RECOMMENDATION',
      },
      {
        id: 'rec-f2',
        group: 'Additional Recommended Features',
        name: 'CSV Inventory Validation & Error Preview',
        description: 'Validate SKU codes and pricing tiers prior to committing spreadsheet uploads.',
        businessValue: 'Prevents broken bulk pricing during spreadsheet imports.',
        priority: 'Medium',
        status: 'Recommended',
        origin: 'BRIEFREADY RECOMMENDATION',
      }
    )
  } else {
    rows.push(
      {
        id: 'rec-f1',
        group: 'Additional Recommended Features',
        name: 'Input Validation, Error Handling & Audit Logging',
        description: 'Standardized validation feedback, graceful empty states, and traceable activity logs.',
        businessValue: 'Protects data integrity and lowers post-launch support tickets.',
        priority: 'High',
        status: 'Recommended',
        origin: 'BRIEFREADY RECOMMENDATION',
      },
      {
        id: 'rec-f2',
        group: 'Additional Recommended Features',
        name: 'SEO, Accessibility (WCAG AA) & Performance Baseline',
        description: 'Semantic markup, responsive viewport polish, and Lighthouse 90+ optimization.',
        businessValue: 'Ensures usability across mobile devices and search visibility.',
        priority: 'Medium',
        status: 'Recommended',
        origin: 'BRIEFREADY RECOMMENDATION',
      }
    )
  }

  // 3. Optional Future Enhancements
  rows.push(
    {
      id: 'opt-f1',
      group: 'Optional Future Enhancements',
      name: 'Analytics Dashboard & Conversion Tracking',
      description: 'Track visitor journeys, conversion events, or operational KPIs in Phase 2.',
      businessValue: 'Enables data-driven marketing and product iteration after v1.',
      priority: 'Low',
      status: 'Recommended',
      origin: 'BRIEFREADY RECOMMENDATION',
    },
    {
      id: 'opt-f2',
      group: 'Optional Future Enhancements',
      name: 'Multi-Language Localization & Automated Workflows',
      description: 'Expand audience reach or add automated CRM/ERP webhooks once v1 stabilizes.',
      businessValue: 'Supports regional growth without bloating v1 launch timelines.',
      priority: 'Low',
      status: 'To be confirmed',
      origin: 'BRIEFREADY RECOMMENDATION',
    }
  )

  // 4. Out-of-Scope Features
  rows.push(
    {
      id: 'oos-1',
      group: 'Out-of-Scope Features',
      name: 'Native iOS / Android Mobile Applications',
      description: 'Dedicated App Store / Play Store binaries are excluded unless contracted separately; responsive web covers mobile access.',
      businessValue: 'Prevents doubling engineering budget and review cycles.',
      priority: 'Low',
      status: 'To be confirmed',
      origin: 'AI ANALYSIS',
    },
    {
      id: 'oos-2',
      group: 'Out-of-Scope Features',
      name: 'Unconfirmed Third-Party ERP / Custom AI Pipelines',
      description: 'Any integration or AI capability not explicitly requested and contracted in v1.',
      businessValue: 'Protects timeline predictability and prevents scope creep.',
      priority: 'Low',
      status: 'To be confirmed',
      origin: 'AI ANALYSIS',
    }
  )

  return rows
}

function buildTechStack(analysis: ProjectAnalysis, archetype: ProjectArchetype): TechStackRow[] {
  const text = analysis.originalRequest
  const needsAuth = detectNeedsAuth(text)
  const needsDb = detectNeedsDatabase(text, archetype)
  const needsAi = detectNeedsAI(text)

  const backendTech =
    archetype === 'clinic-booking' && !needsDb
      ? 'Serverless Form / Booking Webhook (Node.js)'
      : 'Node.js + Express (TypeScript REST API)'

  const dbTech = needsDb
    ? /\bpostgres/i.test(text)
      ? 'PostgreSQL (Managed Relational DB)'
      : 'PostgreSQL or MongoDB Atlas'
    : 'Not Required for Static v1 (Optional Headless CMS)'

  return [
    {
      layer: 'Frontend',
      proposedTechnology: /\breact/i.test(text) ? 'React + TypeScript + Tailwind CSS' : 'Next.js / React + TypeScript + Tailwind CSS',
      purpose: 'Deliver responsive, fast-loading client-facing UI across mobile and desktop.',
      reasonForSelection: 'Industry-standard component maintainability, strong SEO/SSR options, and mobile responsiveness.',
      costOrLicensing: 'Open source ($0 licensing)',
      classification: 'Mandatory',
    },
    {
      layer: 'Backend',
      proposedTechnology: backendTech,
      purpose: 'Handle business rules, form/booking processing, validation, and integration webhooks.',
      reasonForSelection: 'Lightweight, TypeScript-unified with frontend, easy to host and maintain.',
      costOrLicensing: 'Open source ($0 licensing)',
      classification: needsDb || needsAuth ? 'Mandatory' : 'Recommended',
    },
    {
      layer: 'Database',
      proposedTechnology: dbTech,
      purpose: 'Store structured application records (users, orders, bookings, or telemetry).',
      reasonForSelection: needsDb
        ? 'Reliable ACID/document persistence with automated backups.'
        : 'Avoid unnecessary database overhead if booking uses an embedded third-party tool.',
      costOrLicensing: needsDb ? 'Free tier to ~$15–$25/mo managed' : '$0 unless CMS/custom booking selected',
      classification: needsDb ? 'Mandatory' : 'Optional',
    },
    {
      layer: 'AI/ML',
      proposedTechnology: needsAi ? 'Managed LLM API (Gemini / OpenAI)' : 'Not Recommended / Not Required for Core Scope',
      purpose: needsAi ? 'Execute requested intelligent processing.' : 'Client request does not require AI inference; deterministic workflows are simpler and more reliable.',
      reasonForSelection: 'Follows architectural principle: never add AI complexity or token billing unless directly needed.',
      costOrLicensing: needsAi ? 'Usage-based API billing' : '$0 (Avoided unnecessary cost)',
      classification: needsAi ? 'Mandatory' : 'Optional',
    },
    {
      layer: 'Authentication',
      proposedTechnology: needsAuth ? 'JWT / HttpOnly Cookies or Auth0 / Clerk' : 'Not Required (Public Site); Admin Auth Only if CMS Added',
      purpose: 'Protect authenticated accounts, role permissions, and admin workflows.',
      reasonForSelection: needsAuth ? 'Supports stated login/RBAC requirements securely.' : 'Reduces friction for public visitors.',
      costOrLicensing: needsAuth ? '$0 (self-hosted JWT) or $0–$25/mo managed' : '$0',
      classification: needsAuth ? 'Mandatory' : 'Optional',
    },
    {
      layer: 'APIs',
      proposedTechnology:
        archetype === 'clinic-booking'
          ? 'Google Maps Embed/Places + WhatsApp Deep Link + Booking API (TBC)'
          : archetype === 'b2b-commerce'
            ? 'PDF Invoice Generator + CSV Parser + Payment Gateway (Phase 2 TBC)'
            : 'REST JSON APIs + Export Engine (CSV/PDF)',
      purpose: 'Connect confirmed third-party utilities and export workflows.',
      reasonForSelection: 'Directly maps to integrations referenced in the client request.',
      costOrLicensing: 'Google Maps $200/mo free credit; third-party SaaS fees vary by plan',
      classification: 'Mandatory',
    },
    {
      layer: 'Cloud Hosting',
      proposedTechnology: 'Vercel / Cloudflare Pages (Frontend) + Render / Railway / AWS (API)',
      purpose: 'Serve application globally with TLS, CDN caching, and zero-downtime deploys.',
      reasonForSelection: 'Low operational overhead for small teams with predictable scaling.',
      costOrLicensing: '$0–$20/mo starter; scales with traffic',
      classification: 'Mandatory',
    },
    {
      layer: 'Storage',
      proposedTechnology: 'Cloudflare R2 / AWS S3 (Media & Document Storage)',
      purpose: 'Store uploaded assets, generated PDFs, or product/doctor imagery.',
      reasonForSelection: 'Durable object storage decoupled from compute servers.',
      costOrLicensing: '~$0–$5/mo for typical SMB volume',
      classification: archetype === 'clinic-booking' ? 'Recommended' : 'Mandatory',
    },
    {
      layer: 'Security',
      proposedTechnology: 'HTTPS/TLS, Zod Schema Validation, Rate Limiting, CORS, Helmet Headers',
      purpose: 'Protect forms, APIs, and user data from common web vulnerabilities (OWASP Top 10).',
      reasonForSelection: 'Essential baseline hygiene for any production web deployment.',
      costOrLicensing: 'Included ($0)',
      classification: 'Mandatory',
    },
    {
      layer: 'Monitoring',
      proposedTechnology: 'Sentry (Error Tracking) + UptimeRobot / BetterStack',
      purpose: 'Detect runtime crashes, broken endpoints, and downtime immediately.',
      reasonForSelection: 'Proactive alerting prevents silent client-facing failures.',
      costOrLicensing: 'Free tier available; ~$0–$26/mo',
      classification: 'Recommended',
    },
    {
      layer: 'Deployment',
      proposedTechnology: 'GitHub Actions CI/CD + Staging & Production Environments',
      purpose: 'Automate type-checking, build verification, and safe preview deployments.',
      reasonForSelection: 'Enables client sign-off on staging URLs prior to production release.',
      costOrLicensing: 'Included with GitHub Free/Pro',
      classification: 'Mandatory',
    },
    {
      layer: 'Backup & Recovery',
      proposedTechnology: 'Git Version Control + Automated Daily Database Snapshots',
      purpose: 'Enable rapid rollback of code and point-in-time data recovery.',
      reasonForSelection: 'Protects against accidental deletion or migration errors.',
      costOrLicensing: 'Included in managed DB plans (~$0–$10/mo)',
      classification: 'Mandatory',
    },
  ]
}

function buildFeasibilityAnalysis(analysis: ProjectAnalysis, archetype: ProjectArchetype): FeasibilityDimension[] {
  const missingBudget = analysis.missingInformation.some((m) => m.category === 'Budget')
  const missingDeadline = analysis.missingInformation.some((m) => m.category === 'Deadline')
  const missingContent = analysis.missingInformation.some((m) => m.category === 'Content')
  const hasAggressiveDeadline = /\b(asap|2 weeks|quickly|next monday)\b/i.test(analysis.originalRequest)

  return [
    {
      dimension: 'Technical Feasibility',
      rating: analysis.unclearRequirements.length > 1 ? 'Conditionally Feasible' : 'Feasible',
      assessment:
        'Core requested capabilities are well within proven, low-risk web engineering patterns.',
      supportingReasoning:
        archetype === 'clinic-booking'
          ? 'Displaying services, doctor profiles, Maps, WhatsApp links, and appointment booking are mature patterns with standard APIs.'
          : 'Authentication, data grids, tiered pricing, and PDF/CSV exports are standard full-stack capabilities.',
      potentialLimitations:
        analysis.unclearRequirements[0]?.reasonForClarification ||
        'Exact third-party integration mechanisms remain To Be Confirmed.',
      mitigationStrategy:
        'Lock integration approach (e.g., third-party embed vs. custom backend) during Phase 1 discovery before writing backend code.',
    },
    {
      dimension: 'Economic Feasibility',
      rating: missingBudget ? 'Requires Clarification' : 'Conditionally Feasible',
      assessment: missingBudget
        ? 'Client has not stated an approved budget; economic alignment cannot be confirmed yet.'
        : 'Stated budget must be validated against finalized integration and admin scope.',
      supportingReasoning:
        'Custom backends, bespoke booking calendars, and live ERP/spreadsheet syncs significantly expand effort compared to MVP embeds or CSV workflows.',
      potentialLimitations:
        'Expectation mismatch if the client assumes enterprise functionality at a brochure-site price point.',
      mitigationStrategy:
        'Present tiered Minimum (MVP), Recommended, and Extended scenarios so the client can align scope to their actual budget.',
    },
    {
      dimension: 'Operational Feasibility',
      rating: missingContent ? 'Conditionally Feasible' : 'Feasible',
      assessment:
        'Intended users can operate the system smoothly provided administrative workflows match staff skill levels.',
      supportingReasoning:
        'Standard web interfaces require zero client software installation and work across mobile and desktop browsers.',
      potentialLimitations:
        missingContent
          ? 'Client readiness to supply copy, photography, branding, and manage ongoing updates is unconfirmed.'
          : 'Ongoing content/inventory updates require defined internal ownership.',
      mitigationStrategy:
        'Confirm content ownership pre-kickoff and provide a clean admin/CMS workflow plus concise handover documentation.',
    },
    {
      dimension: 'Schedule Feasibility',
      rating: hasAggressiveDeadline || missingDeadline ? 'High Risk' : 'Conditionally Feasible',
      assessment: hasAggressiveDeadline
        ? 'Requested urgent timeline ("ASAP" / short window) is high risk unless content and third-party decisions are finalized immediately.'
        : missingDeadline
          ? 'No target launch date specified; timeline depends on scope freeze and client review speed.'
          : 'Target delivery window is achievable with timely milestone sign-offs.',
      supportingReasoning:
        'Even well-scoped projects require discovery, UI approval, QA, and client content delivery.',
      potentialLimitations:
        'Client feedback delays, unready content assets, or late scope additions directly extend delivery.',
      mitigationStrategy:
        'Enforce a staged milestone gate: freeze v1 MVP scope first, defer non-essential items to Phase 2, and track maximum planning buffer.',
    },
    {
      dimension: 'Security & Compliance Feasibility',
      rating: 'Conditionally Feasible',
      assessment:
        archetype === 'clinic-booking'
          ? 'Requires verification of healthcare/patient data privacy obligations (e.g., avoiding storing sensitive medical histories directly in website forms).'
          : 'Standard TLS, RBAC, and input validation address baseline risks; compliance rules remain To Be Confirmed.',
      supportingReasoning:
        'Delegating sensitive payment processing (PCI) or clinical records to specialized compliant providers reduces liability.',
      potentialLimitations:
        'Client has not specified regional privacy laws (GDPR, HIPAA, DPDP) or retention policies.',
      mitigationStrategy:
        'Confirm applicable regulatory requirements in discovery and minimize PII storage in v1.',
    },
    {
      dimension: 'Maintenance Feasibility',
      rating: 'Feasible',
      assessment:
        'Modular TypeScript architecture and managed cloud hosting ensure straightforward long-term maintenance.',
      supportingReasoning:
        'Clean separation between UI, API, and database layers allows incremental feature upgrades without rewrites.',
      potentialLimitations:
        'Client has not confirmed whether post-launch support will be handled internally or via a retainer.',
      mitigationStrategy:
        'Deliver full source code, environment documentation, and optional monthly maintenance tiers separated from build cost.',
    },
  ]
}

function buildBudgetEstimation(
  analysis: ProjectAnalysis,
  archetype: ProjectArchetype,
  currency: NonNullable<ReportMetadataOptions['currency']>,
  hourlyRate: number,
  teamSize: number
): FeasibilityReportData['budgetEstimation'] {
  const symbol = CURRENCY_SYMBOLS[currency]
  const missingBudget = analysis.missingInformation.some((m) => m.category === 'Budget')
  const needsAuth = detectNeedsAuth(analysis.originalRequest)
  const needsDb = detectNeedsDatabase(analysis.originalRequest, archetype)
  const needsAi = detectNeedsAI(analysis.originalRequest)

  const scale = archetype === 'clinic-booking' ? 0.75 : archetype === 'b2b-commerce' ? 1.25 : archetype === 'analytics-saas' ? 1.15 : 1.0

  const roundHours = (h: number) => Math.max(2, Math.round(h * scale))

  const baseComponents: Array<{
    component: string
    recHours: number
    minFactor: number
    extFactor: number
    origin: BudgetComponentRow['origin']
    notes: string
  }> = [
    {
      component: '1. Requirement Analysis & Planning',
      recHours: roundHours(8),
      minFactor: 0.75,
      extFactor: 1.25,
      origin: 'AI ANALYSIS',
      notes: 'Discovery workshops, gap closure, architecture spec, and milestone sign-off.',
    },
    {
      component: '2. UI/UX Design & Prototyping',
      recHours: roundHours(18),
      minFactor: 0.65,
      extFactor: 1.4,
      origin: 'CLIENT CONFIRMED',
      notes: 'Wireframes, responsive layouts, design system, and stakeholder revisions.',
    },
    {
      component: '3. Frontend Development',
      recHours: roundHours(34),
      minFactor: 0.7,
      extFactor: 1.45,
      origin: 'CLIENT CONFIRMED',
      notes: 'Responsive pages, interactive states, form validation, and cross-browser polish.',
    },
    {
      component: '4. Backend Development',
      recHours: needsDb || needsAuth ? roundHours(28) : roundHours(12),
      minFactor: 0.6,
      extFactor: 1.5,
      origin: needsDb || needsAuth ? 'CLIENT CONFIRMED' : 'BRIEFREADY RECOMMENDATION',
      notes: needsDb || needsAuth ? 'REST APIs, business logic, RBAC, and server validation.' : 'Lightweight form/webhook endpoints.',
    },
    {
      component: '5. Database Design & Configuration',
      recHours: needsDb ? roundHours(12) : 4,
      minFactor: 0.5,
      extFactor: 1.5,
      origin: needsDb ? 'AI ANALYSIS' : 'BRIEFREADY RECOMMENDATION',
      notes: needsDb ? 'Schema modeling, indexing, migrations, and backup setup.' : 'Optional lightweight storage setup if CMS added.',
    },
    {
      component: '6. AI / API Integration',
      recHours: needsAi ? roundHours(16) : 0,
      minFactor: 0,
      extFactor: needsAi ? 1.4 : 0,
      origin: 'AI ANALYSIS',
      notes: needsAi ? 'Prompt engineering, guardrails, and fallback handling.' : 'Not required for core client scope ($0).',
    },
    {
      component: '7. Third-Party Integrations',
      recHours: roundHours(12),
      minFactor: 0.65,
      extFactor: 1.6,
      origin: 'CLIENT CONFIRMED',
      notes:
        archetype === 'clinic-booking'
          ? 'Google Maps, WhatsApp click-to-chat, and booking embed/API.'
          : 'External embeds, payment/SSO hooks, or export utilities.',
    },
    {
      component: '8. Testing & Quality Assurance',
      recHours: roundHours(14),
      minFactor: 0.65,
      extFactor: 1.4,
      origin: 'BRIEFREADY RECOMMENDATION',
      notes: 'Functional QA, mobile device testing, security checks, and regression fixes.',
    },
    {
      component: '9. Deployment & Configuration',
      recHours: roundHours(8),
      minFactor: 0.75,
      extFactor: 1.35,
      origin: 'BRIEFREADY RECOMMENDATION',
      notes: 'Domain/SSL, CI/CD pipeline, staging preview, and production launch.',
    },
    {
      component: '10. Documentation & Handover',
      recHours: roundHours(6),
      minFactor: 0.7,
      extFactor: 1.3,
      origin: 'BRIEFREADY RECOMMENDATION',
      notes: 'Admin guide, technical README, environment variables, and walkthrough session.',
    },
    {
      component: '11. Launch Support & Stabilization',
      recHours: roundHours(8),
      minFactor: 0.5,
      extFactor: 1.5,
      origin: 'BRIEFREADY RECOMMENDATION',
      notes: 'Post-launch monitoring and agreed defect resolution window (non-recurring launch buffer).',
    },
  ]

  const components: BudgetComponentRow[] = baseComponents.map((item) => {
    const minHours = item.recHours === 0 ? 0 : Math.max(2, Math.round(item.recHours * item.minFactor))
    const extHours = item.recHours === 0 ? 0 : Math.round(item.recHours * item.extFactor)
    return {
      component: item.component,
      estimatedHours: item.recHours,
      estimatedDays: Number((item.recHours / 8).toFixed(1)),
      minimumCost: minHours * hourlyRate,
      recommendedCost: item.recHours * hourlyRate,
      extendedCost: extHours * hourlyRate,
      origin: item.origin,
      notes: item.notes,
    }
  })

  const minHoursTotal = baseComponents.reduce(
    (sum, c) => sum + (c.recHours === 0 ? 0 : Math.max(2, Math.round(c.recHours * c.minFactor))),
    0
  )
  const recHoursTotal = components.reduce((sum, c) => sum + c.estimatedHours, 0)
  const extHoursTotal = baseComponents.reduce(
    (sum, c) => sum + (c.recHours === 0 ? 0 : Math.round(c.recHours * c.extFactor)),
    0
  )

  const minLabor = components.reduce((sum, c) => sum + c.minimumCost, 0)
  const recLabor = components.reduce((sum, c) => sum + c.recommendedCost, 0)
  const extLabor = components.reduce((sum, c) => sum + c.extendedCost, 0)

  const makeScenario = (
    name: BudgetScenarioSummary['name'],
    totalHours: number,
    laborCost: number,
    contingencyPercent: number,
    thirdPartyAllowance: number,
    scopeSummary: string
  ): BudgetScenarioSummary => {
    const contingencyAmount = Math.round((laborCost * contingencyPercent) / 100)
    return {
      name,
      totalHours,
      laborCost,
      contingencyPercent,
      contingencyAmount,
      thirdPartyAllowance,
      totalEstimatedCost: laborCost + contingencyAmount + thirdPartyAllowance,
      confidence: missingBudget || analysis.completenessScore < 65 ? 'Low (Provisional)' : 'Moderate (Pending Clarifications)',
      scopeSummary,
    }
  }

  const scenarios: BudgetScenarioSummary[] = [
    makeScenario(
      'Minimum Budget (Essential MVP)',
      minHoursTotal,
      minLabor,
      10,
      Math.round(hourlyRate * 2),
      'Covers only explicitly confirmed v1 essentials using off-the-shelf embeds and minimal custom backend.'
    ),
    makeScenario(
      'Recommended Budget (Complete Proposed Scope)',
      recHoursTotal,
      recLabor,
      15,
      Math.round(hourlyRate * 4),
      'Includes confirmed scope plus must-have reliability, CMS/admin basics, QA, and deployment safeguards.'
    ),
    makeScenario(
      'Extended Budget (Scalability & Enhancements)',
      extHoursTotal,
      extLabor,
      20,
      Math.round(hourlyRate * 7),
      'Adds BriefReady high-value enhancements, custom integrations, advanced analytics, and scalability hardening.'
    ),
  ]

  return {
    currency,
    currencySymbol: symbol,
    hourlyRate,
    teamSize,
    isProvisional: missingBudget || analysis.completenessScore < 75,
    taxNote: 'All figures exclude applicable regional taxes (e.g., VAT, GST, or sales tax).',
    rateAssumptions: `Blended engineering/design rate of ${symbol}${hourlyRate}/hr across a ${teamSize}-person delivery pod (UI/UX, Full-Stack Dev, QA).`,
    excludedExpenses: [
      'Domain registration, SSL renewals, and ongoing cloud hosting bills',
      'Paid third-party SaaS subscriptions (booking tools, Auth0, SMS/email gateways, payment processing fees)',
      'Professional copywriting, stock photography, or brand identity creation (if not supplied by client)',
      'Native mobile app development or out-of-scope Phase 2 features',
    ],
    components,
    scenarios,
  }
}

function buildTimelineEstimation(
  archetype: ProjectArchetype,
  teamSize: number
): FeasibilityReportData['timelineEstimation'] {
  const factor = archetype === 'clinic-booking' ? 0.8 : archetype === 'b2b-commerce' ? 1.2 : 1.0
  const d = (days: number) => Math.max(1, Math.round(days * factor))

  const p1Real = d(3)
  const p2Real = d(6)
  const p3Real = d(3)
  const p4Real = d(9)
  const p5Real = d(7)
  const p6Real = d(4)
  const p7Real = d(5)
  const p8Real = d(2)
  const p9Real = d(2)

  // Parallel critical path scheduling (Phases 2 & 3 parallel; Phases 4 & 5 overlap)
  const p2Start = 1 + p1Real
  const p3Start = 1 + p1Real
  const designAndArchEnd = Math.max(p2Start + p2Real, p3Start + p3Real)
  const p4Start = p2Start + Math.max(2, Math.floor(p2Real * 0.6))
  const p5Start = p3Start + p3Real
  const buildEnd = Math.max(p4Start + p4Real, p5Start + p5Real)
  const p6Start = Math.max(designAndArchEnd, buildEnd - Math.max(1, Math.floor(p6Real * 0.5)))
  const p7Start = Math.max(buildEnd, p6Start + p6Real)
  const p8Start = p7Start + p7Real
  const p9Start = p8Start + p8Real

  const rawPhases: Array<{
    phaseNumber: number
    phaseName: string
    activities: string
    deliverables: string
    opt: number
    real: number
    max: number
    startReal: number
    dependencies: string
    approvalRequired: string
  }> = [
    {
      phaseNumber: 1,
      phaseName: 'Requirement Discovery & Planning',
      activities: 'Resolve pending client questions, confirm sitemap, and lock v1 scope.',
      deliverables: 'Signed-off Project Brief & Final Sitemap',
      opt: d(2),
      real: p1Real,
      max: d(5),
      startReal: 1,
      dependencies: 'Client availability for clarification call',
      approvalRequired: 'Scope & Milestone Sign-off',
    },
    {
      phaseNumber: 2,
      phaseName: 'UI/UX Design & Approval',
      activities: 'Wireframes, visual direction, mobile layouts, and design feedback loop.',
      deliverables: 'Interactive Figma Prototype / Visual Mockups',
      opt: d(3),
      real: p2Real,
      max: d(9),
      startReal: p2Start,
      dependencies: 'Phase 1 sign-off + client logo/brand assets',
      approvalRequired: 'Design Sign-off before Build',
    },
    {
      phaseNumber: 3,
      phaseName: 'Architecture & Database Design',
      activities: 'Define API contracts, data models, auth rules, and repository setup.',
      deliverables: 'System Architecture Spec & DB Schema',
      opt: d(2),
      real: p3Real,
      max: d(4),
      startReal: p3Start,
      dependencies: 'Phase 1 confirmation of integrations & tech stack',
      approvalRequired: 'Internal Tech Lead Review',
    },
    {
      phaseNumber: 4,
      phaseName: 'Frontend Development',
      activities: 'Build responsive views, forms, state handling, and accessibility compliance.',
      deliverables: 'Interactive Frontend Application on Staging',
      opt: d(5),
      real: p4Real,
      max: d(14),
      startReal: p4Start,
      dependencies: 'UI approval + finalized client copy/images',
      approvalRequired: 'Staging UI Walkthrough',
    },
    {
      phaseNumber: 5,
      phaseName: 'Backend & API Development',
      activities: 'Implement endpoints, validation, role permissions, and persistence.',
      deliverables: 'Documented API Services & Admin Controls',
      opt: d(4),
      real: p5Real,
      max: d(11),
      startReal: p5Start,
      dependencies: 'Phase 3 architecture completion',
      approvalRequired: 'API Contract Verification',
    },
    {
      phaseNumber: 6,
      phaseName: 'AI & Third-Party Integrations',
      activities: 'Connect external services (Maps, WhatsApp, Booking, Payments, or AI if scoped).',
      deliverables: 'Verified End-to-End Integration Flows',
      opt: d(2),
      real: p6Real,
      max: d(7),
      startReal: p6Start,
      dependencies: 'Client API keys, sandbox accounts, and billing setup',
      approvalRequired: 'Integration Sandbox Check',
    },
    {
      phaseNumber: 7,
      phaseName: 'Testing & Bug Fixing',
      activities: 'Cross-browser QA, mobile responsiveness, security checks, and defect resolution.',
      deliverables: 'QA Test Report & Stabilized Release Candidate',
      opt: d(2),
      real: p7Real,
      max: d(8),
      startReal: p7Start,
      dependencies: 'Feature freeze across Frontend, Backend & Integrations',
      approvalRequired: 'UAT Sign-off by Client',
    },
    {
      phaseNumber: 8,
      phaseName: 'Deployment',
      activities: 'Configure DNS, SSL, production environment, backups, and monitoring alerts.',
      deliverables: 'Live Production Application',
      opt: 1,
      real: p8Real,
      max: d(3),
      startReal: p8Start,
      dependencies: 'UAT approval + client domain/hosting access',
      approvalRequired: 'Go-Live Authorization',
    },
    {
      phaseNumber: 9,
      phaseName: 'Final Review & Handover',
      activities: 'Walkthrough training, documentation delivery, and credential transfer.',
      deliverables: 'Source Code, Technical & User Guides, Sign-off',
      opt: 1,
      real: p9Real,
      max: d(3),
      startReal: p9Start,
      dependencies: 'Successful production launch',
      approvalRequired: 'Final Project Acceptance',
    },
  ]

  const phases: TimelinePhaseRow[] = rawPhases.map((p) => ({
    phaseNumber: p.phaseNumber,
    phaseName: p.phaseName,
    activities: p.activities,
    deliverables: p.deliverables,
    optimisticDays: p.opt,
    realisticDays: p.real,
    maxPlanningDays: p.max,
    startDayRealistic: p.startReal,
    dependencies: p.dependencies,
    approvalRequired: p.approvalRequired,
  }))

  // Sequential sum vs realistic parallel critical path
  const optParallel = Math.round(phases.reduce((s, p) => s + p.optimisticDays, 0) * 0.78)
  const realParallel = phases[phases.length - 1].startDayRealistic + phases[phases.length - 1].realisticDays - 1
  const maxTotal = Math.round(phases.reduce((s, p) => s + p.maxPlanningDays, 0) * 0.88)

  const toWeeks = (days: number) => `${(days / 5).toFixed(1)} weeks`

  const scenarios: TimelineScenario[] = [
    {
      name: 'Optimistic Timeline',
      totalWorkingDays: optParallel,
      calendarWeeks: toWeeks(optParallel),
      assumptions: 'All missing answers, content assets, and API keys provided Day 1; same-day client approvals; zero scope changes.',
    },
    {
      name: 'Realistic Timeline',
      totalWorkingDays: realParallel,
      calendarWeeks: toWeeks(realParallel),
      assumptions: `Assumes ${teamSize}-person pod running Frontend (Phase 4) and Backend (Phase 5) in parallel, with 48-hour client review turnarounds.`,
    },
    {
      name: 'Maximum Planning Timeline',
      totalWorkingDays: maxTotal,
      calendarWeeks: toWeeks(maxTotal),
      assumptions: 'Accounts for client feedback delays, late content delivery, third-party API verification hurdles, and two revision rounds.',
    },
  ]

  return {
    teamAssumptions: `${teamSize}-person delivery pod (UI/UX Designer, Full-Stack Developer, QA Reviewer).`,
    parallelWorkNotes:
      'Architecture (Phase 3) runs alongside UI Design (Phase 2), and Backend APIs (Phase 5) overlap with Frontend build (Phase 4) once contracts are locked.',
    riskFactorsAccounted: [
      'Client feedback & milestone sign-off latency',
      'Copywriting, photography, and brand asset delivery delays',
      'Third-party API credentials or sandbox provisioning delays',
      'Mid-sprint scope clarifications and post-QA revision cycles',
    ],
    phases,
    scenarios,
  }
}

function buildRisks(analysis: ProjectAnalysis): RiskItem[] {
  const hasUrgent = /\b(asap|2 weeks|quickly|next monday)\b/i.test(analysis.originalRequest)
  const hasMissingBudget = analysis.missingInformation.some((m) => m.category === 'Budget')

  return [
    {
      id: 'risk-1',
      category: 'Requirement Ambiguity',
      description: `${analysis.unclearRequirements.length} unclear statements and ${analysis.vagueLanguage.length} vague terms leave core workflows open to interpretation.`,
      likelihood: 'High',
      impact: 'High',
      riskLevel: 'Critical',
      preventionStrategy: 'Resolve all prioritized client questions in writing before sprint kickoff.',
      contingencyPlan: 'Pause affected modules and treat newly discovered rules via formal change request.',
    },
    {
      id: 'risk-2',
      category: 'Scope Creep',
      description: 'Informal requests ("simple", "modern", "later") frequently expand into unbudgeted features mid-build.',
      likelihood: 'High',
      impact: 'High',
      riskLevel: 'High',
      preventionStrategy: 'Separate Client-Confirmed scope from BriefReady Recommendations and Out-of-Scope items.',
      contingencyPlan: 'Log additions into a Phase 2 backlog with separate cost/timeline approval.',
    },
    {
      id: 'risk-3',
      category: 'Timeline & Client Approval Delays',
      description: hasUrgent
        ? 'Client requested urgent delivery without confirming content readiness or booking dependencies.'
        : 'Delayed stakeholder reviews or missing assets stall sequential build and QA phases.',
      likelihood: hasUrgent ? 'High' : 'Medium',
      impact: 'High',
      riskLevel: hasUrgent ? 'Critical' : 'High',
      preventionStrategy: 'Bind timeline milestones to client asset delivery dates and 48-hour review SLAs.',
      contingencyPlan: 'Shift launch date day-for-day when client inputs or approvals are delayed.',
    },
    {
      id: 'risk-4',
      category: 'Budget Overruns',
      description: hasMissingBudget
        ? 'No approved budget exists yet, increasing risk of architectural over- or under-scoping.'
        : 'Unforeseen integration complexity can consume fixed budgets rapidly.',
      likelihood: 'Medium',
      impact: 'High',
      riskLevel: 'High',
      preventionStrategy: 'Adopt tiered MVP/Recommended/Extended budget options with a 15% contingency buffer.',
      contingencyPlan: 'De-scope optional Phase 2 items to preserve core launch budget.',
    },
    {
      id: 'risk-5',
      category: 'Third-Party API & Integration Failure',
      description: 'External APIs (Maps, WhatsApp, Booking, Payments, SSO) may require paid plans, KYC, or rate-limit tuning.',
      likelihood: 'Medium',
      impact: 'Medium',
      riskLevel: 'Medium',
      preventionStrategy: 'Verify API credentials, pricing tiers, and sandbox behavior during Phase 1.',
      contingencyPlan: 'Implement graceful fallback UI (e.g., manual request form) if an external widget degrades.',
    },
    {
      id: 'risk-6',
      category: 'Security, Privacy & Data Loss',
      description: 'Unvalidated user inputs, misconfigured permissions, or absent backups expose user data.',
      likelihood: 'Low',
      impact: 'High',
      riskLevel: 'Medium',
      preventionStrategy: 'Enforce schema validation, HTTPS, RBAC checks, and automated daily database snapshots.',
      contingencyPlan: 'Restore from point-in-time backup and rotate affected access keys immediately.',
    },
  ]
}

function buildRecommendations(
  archetype: ProjectArchetype,
  hourlyRate: number
): BriefReadyRecommendation[] {
  const cost = (hours: number) => hours * hourlyRate

  return [
    {
      id: 'br-rec-1',
      tier: 'Must-have Improvements',
      recommendation: 'Paid Discovery & Scope-Freeze Mini-Sprint',
      whyValuable: 'Resolves missing budget, sitemap, content readiness, and integration choices before full coding begins.',
      expectedBenefit: 'Eliminates rework and turns provisional estimates into a fixed, predictable delivery plan.',
      complexity: 'Low',
      additionalHours: 6,
      additionalCost: cost(6),
      necessity: 'Essential',
    },
    {
      id: 'br-rec-2',
      tier: 'Must-have Improvements',
      recommendation: 'Staging Preview Environment & Acceptance Test Checklist',
      whyValuable: 'Gives the client a live private link to verify every workflow before public launch.',
      expectedBenefit: 'Prevents launch-day surprises and establishes clear milestone sign-off.',
      complexity: 'Low',
      additionalHours: 4,
      additionalCost: cost(4),
      necessity: 'Essential',
    },
    {
      id: 'br-rec-3',
      tier: 'High-value Enhancements',
      recommendation:
        archetype === 'clinic-booking'
          ? 'Automated Booking Confirmation Emails & Calendar Sync'
          : 'Admin Self-Service Content / Catalog Management Panel',
      whyValuable:
        archetype === 'clinic-booking'
          ? 'Manual booking follow-ups lead to missed appointments and staff overhead.'
          : 'Empowers non-technical staff to edit content, pricing, or records independently.',
      expectedBenefit: 'Reduces daily manual admin work and post-launch developer change requests.',
      complexity: 'Medium',
      additionalHours: 14,
      additionalCost: cost(14),
      necessity: 'Optional',
    },
    {
      id: 'br-rec-4',
      tier: 'Advanced Features',
      recommendation: 'Automated Error Monitoring, Uptime Alerts & Usage Analytics',
      whyValuable: 'Provides visibility into real user behavior, drop-off points, and production health.',
      expectedBenefit: 'Faster incident response and measurable ROI tracking after launch.',
      complexity: 'Low',
      additionalHours: 6,
      additionalCost: cost(6),
      necessity: 'Optional',
    },
    {
      id: 'br-rec-5',
      tier: 'Future Roadmap',
      recommendation: 'Phase 2 Automation (CRM Sync, Online Payments, or Multi-Role Portal)',
      whyValuable: 'Keeps initial release lean and fast while establishing a clean upgrade path once v1 proves value.',
      expectedBenefit: 'Faster time-to-market without sacrificing future extensibility.',
      complexity: 'High',
      additionalHours: 24,
      additionalCost: cost(24),
      necessity: 'Optional',
    },
  ]
}

export function generateFeasibilityReportData(
  analysis: ProjectAnalysis,
  options: ReportMetadataOptions = {}
): FeasibilityReportData {
  const currency = options.currency ?? 'USD'
  const hourlyRate = options.hourlyRate ?? 65
  const teamSize = options.teamSize ?? 2
  const archetype = detectArchetype(analysis)
  const clientName = extractClientName(analysis, options.clientName)
  const needsDb = detectNeedsDatabase(analysis.originalRequest, archetype)
  const needsAuth = detectNeedsAuth(analysis.originalRequest)
  const needsAi = detectNeedsAI(analysis.originalRequest)

  const categoryScores = buildCategoryScores(analysis)
  const budgetEstimation = buildBudgetEstimation(analysis, archetype, currency, hourlyRate, teamSize)
  const timelineEstimation = buildTimelineEstimation(archetype, teamSize)
  const feasibilityAnalysis = buildFeasibilityAnalysis(analysis, archetype)
  const scopeBreakdown = buildScopeBreakdown(analysis, archetype)
  const techStack = buildTechStack(analysis, archetype)
  const riskAssessment = buildRisks(analysis)
  const recommendations = buildRecommendations(archetype, hourlyRate)

  const minScenario = budgetEstimation.scenarios[0]
  const recScenario = budgetEstimation.scenarios[1]
  const optTime = timelineEstimation.scenarios[0]
  const maxTime = timelineEstimation.scenarios[2]
  const realTime = timelineEstimation.scenarios[1]

  const overallFeasibility: FeasibilityRating =
    analysis.completenessScore >= 80
      ? 'Feasible'
      : analysis.completenessScore >= 50
        ? 'Conditionally Feasible'
        : 'Requires Clarification'

  const projectComplexity: 'Low' | 'Moderate' | 'High' =
    archetype === 'clinic-booking' && !needsAuth ? 'Low' : needsDb && needsAuth ? 'Moderate' : 'Moderate'

  const sym = budgetEstimation.currencySymbol
  const fmtMoney = (v: number) => `${sym}${v.toLocaleString('en-US')}`

  const modules: ProposedSolutionModule[] = [
    {
      moduleName: 'Public / Client Presentation Layer',
      layer: 'Frontend',
      responsibility: 'Responsive UI pages, navigation, forms, and accessible mobile layouts.',
      origin: 'CLIENT CONFIRMED',
    },
    ...(needsAuth
      ? [
          {
            moduleName: 'Authentication & Role Access Module',
            layer: 'Backend' as const,
            responsibility: 'Secure sign-in, session management, and role-based permissions.',
            origin: 'CLIENT CONFIRMED' as const,
          },
        ]
      : []),
    {
      moduleName: 'Core Domain Workflow & APIs',
      layer: 'Backend',
      responsibility:
        archetype === 'clinic-booking'
          ? 'Process contact inquiries and connect confirmed appointment booking workflow.'
          : 'Handle business rules, tier/filter calculations, and document exports.',
      origin: 'CLIENT CONFIRMED',
    },
    ...(needsDb
      ? [
          {
            moduleName: 'Persistent Data Store',
            layer: 'Database' as const,
            responsibility: 'Store structured business entities with automated backups.',
            origin: 'AI ANALYSIS' as const,
          },
        ]
      : []),
    {
      moduleName: 'Third-Party Connectors',
      layer: 'Integration',
      responsibility:
        archetype === 'clinic-booking'
          ? 'Google Maps embed, WhatsApp click-to-chat, and booking provider embed/API.'
          : 'External webhook, payment, or import/export adapters as confirmed.',
      origin: 'CLIENT CONFIRMED',
    },
  ]

  const deliverablesRows: DeliverableAcceptanceRow[] = [
    {
      deliverable: 'Source Code Repository (Git)',
      includedInScope: 'Included',
      acceptanceCriteria: 'Clean TypeScript codebase with zero build errors and version history.',
      owner: 'Development Team',
    },
    {
      deliverable: 'Responsive Frontend Application',
      includedInScope: 'Included',
      acceptanceCriteria: 'All confirmed pages render cleanly at mobile (375px) and desktop (1280px+) without layout breaks.',
      owner: 'Development Team',
    },
    {
      deliverable: 'Backend Application & API Endpoints',
      includedInScope: needsDb || needsAuth ? 'Included' : 'If Required',
      acceptanceCriteria: 'All API endpoints validate input schemas and return documented status codes.',
      owner: 'Development Team',
    },
    {
      deliverable: 'Database Configuration & Backups',
      includedInScope: needsDb ? 'Included' : 'If Required',
      acceptanceCriteria: 'Schema migrations run cleanly and daily automated backups are verified.',
      owner: 'Development Team',
    },
    {
      deliverable: 'API Documentation',
      includedInScope: needsDb || needsAuth ? 'Included' : 'If Required',
      acceptanceCriteria: 'Endpoint payloads, auth headers, and environment setup documented in Markdown/OpenAPI.',
      owner: 'Development Team',
    },
    {
      deliverable: 'Admin Panel / CMS Controls',
      includedInScope: 'Pending Confirmation',
      acceptanceCriteria: 'Non-technical staff can update confirmed records without developer help (if approved).',
      owner: 'Client & Dev Team',
    },
    {
      deliverable: 'QA Testing Report',
      includedInScope: 'Included',
      acceptanceCriteria: 'Checklist covering critical user journeys, form validation, and cross-browser verification.',
      owner: 'Development Team',
    },
    {
      deliverable: 'Production Deployment & SSL',
      includedInScope: 'Included',
      acceptanceCriteria: 'Live HTTPS URL accessible with working environment variables and monitoring.',
      owner: 'Client & Dev Team',
    },
    {
      deliverable: 'Technical & User Documentation',
      includedInScope: 'Included',
      acceptanceCriteria: 'Step-by-step operator guide and developer deployment guide delivered.',
      owner: 'Development Team',
    },
    {
      deliverable: 'Final Handover & Credential Transfer',
      includedInScope: 'Included',
      acceptanceCriteria: 'Client confirms access to repository, hosting accounts, and walkthrough completion.',
      owner: 'Client & Dev Team',
    },
  ]

  const maintenanceExpenses: MaintenanceExpenseItem[] = [
    {
      category: 'Initial Build & Launch Stabilization',
      type: 'One-Time Setup',
      estimatedRange: `${fmtMoney(minScenario.totalEstimatedCost)} – ${fmtMoney(recScenario.totalEstimatedCost)}`,
      responsibility: 'Development Team (per contracted scope)',
      notes: 'Provisional engineering cost excluding recurring subscriptions.',
    },
    {
      category: 'Cloud Hosting & SSL (Frontend + API)',
      type: 'Recurring Monthly',
      estimatedRange: `${sym}0 – ${sym}45 / month`,
      responsibility: 'Client (direct billing)',
      notes: 'Depends on traffic tier and managed database usage.',
    },
    {
      category: 'Third-Party SaaS / API Subscriptions',
      type: 'Usage-Based',
      estimatedRange: 'Varies by selected provider (To Be Confirmed)',
      responsibility: 'Client (direct billing)',
      notes: 'Includes booking SaaS, SMS/email gateways, payment fees, or Google Maps beyond free credit.',
    },
    {
      category: 'Managed Database Backups & Monitoring',
      type: 'Recurring Monthly',
      estimatedRange: `${sym}0 – ${sym}25 / month`,
      responsibility: 'Client / Optional Retainer',
      notes: 'Automated snapshots and uptime/error alerts.',
    },
    {
      category: 'Ongoing Security Updates & Feature Retainer',
      type: 'Recurring Monthly',
      estimatedRange: 'Optional (Quoted separately upon request)',
      responsibility: 'Development Team (if retainer signed)',
      notes: 'Covers dependency patching, minor enhancements, and SLA support.',
    },
  ]

  return {
    cover: {
      brandName: 'BriefReady',
      documentTitle: 'Project Feasibility & Execution Proposal',
      projectName: analysis.title,
      clientName,
      preparedBy: options.preparedBy?.trim() || 'BriefReady Project Intelligence',
      generatedDate: formatDate(new Date().toISOString()),
      version: options.version?.trim() || 'v1.0 (Preliminary)',
      confidentialityNotice:
        'CONFIDENTIAL — Prepared exclusively for client evaluation and project scoping. Preliminary estimates only; not a binding fixed-price contract.',
    },
    executiveSummary: {
      clientObjective: analysis.projectBrief.projectObjectives || 'To Be Confirmed with client.',
      problemAddressed: `The client submitted an informal ${analysis.sourceChannel || 'Direct'} request containing ${analysis.confirmedRequirements.length} explicit requirement(s), ${analysis.unclearRequirements.length} ambiguous statement(s), and ${analysis.missingInformation.length} missing decision area(s).`,
      proposedSolution: analysis.projectBrief.projectOverview,
      keyDeliverables: analysis.deliverablesChecklist.map(
        (d) => `${d.title} [${d.confirmed ? 'CLIENT CONFIRMED' : 'TO BE CONFIRMED'}]`
      ),
      projectComplexity,
      overallFeasibility,
      estimatedBudgetRange: `${fmtMoney(minScenario.totalEstimatedCost)} – ${fmtMoney(recScenario.totalEstimatedCost)} (Provisional)`,
      estimatedTimelineRange: `${optTime.calendarWeeks} (Optimistic) to ${maxTime.calendarWeeks} (Max Planning)`,
      majorUnresolvedDecisions:
        analysis.clientQuestions.slice(0, 4).map((q) => q.question).length > 0
          ? analysis.clientQuestions.slice(0, 4).map((q) => q.question)
          : ['Confirm final acceptance criteria and milestone sign-off dates.'],
      executiveRecommendation:
        analysis.completenessScore >= 80
          ? 'Requirements are well-defined. Proceed to final technical sign-off and Phase 1 kickoff.'
          : 'Do NOT commit to a fixed price or hard launch date yet. Conduct a focused 2–3 day discovery alignment to resolve the highlighted questions first, then execute using the Recommended phased scope.',
    },
    analysisSource: analysis,
    completenessAssessment: {
      overallScore: analysis.completenessScore,
      isPreliminary: analysis.completenessScore < 80 || analysis.missingInformation.length > 0,
      methodologyExplanation:
        'BriefReady evaluates 12 specification dimensions against the client’s verbatim request. Points are awarded only for explicit, verifiable statements and deducted for subjective adjectives or missing commercial/technical constraints.',
      disclaimer:
        'Important: This score measures the completeness of the client’s written requirements—not technical feasibility, software quality, or ultimate business success. Because key details remain unresolved, this assessment is preliminary.',
      categoryScores,
    },
    scopeBreakdown,
    proposedSolution: {
      overview: analysis.projectBrief.projectOverview,
      howItWorks: [
        'Users access a clean, mobile-first web application hosted over HTTPS.',
        archetype === 'clinic-booking'
          ? 'Visitors browse clinic services and doctor profiles, locate the clinic on Google Maps, and initiate contact via WhatsApp or online appointment booking.'
          : 'Authenticated users interact with confirmed workflows, filters, and document exports backed by structured validation.',
        'Any optional CMS or administrative workflow is decoupled so non-technical staff can maintain records safely.',
      ],
      userJourneys:
        archetype === 'clinic-booking'
          ? [
              'Discovery Journey: Visitor lands on site -> reviews services & 3 doctor profiles -> clicks Book Appointment or WhatsApp chat.',
              'Location Journey: Visitor opens Contact page -> views embedded Google Maps -> calls or messages clinic directly.',
              'Staff Journey (Recommended): Clinic admin updates service details or views incoming booking requests.',
            ]
          : [
              'Primary User Journey: User authenticates -> navigates core workspace -> completes primary task/transaction -> downloads output.',
              'Administrative Journey: Authorized operator reviews submitted data, updates catalog/settings, and exports reports.',
            ],
      userRoles: [
        {
          role: archetype === 'clinic-booking' ? 'Patient / Visitor' : 'End User / Buyer',
          permissions: 'Browse public or authorized views and submit primary actions.',
          origin: 'CLIENT CONFIRMED',
        },
        {
          role: 'Administrator / Staff (Scope TBC)',
          permissions: 'Manage content, bookings, orders, or user access.',
          origin: needsAuth ? 'CLIENT CONFIRMED' : 'BRIEFREADY RECOMMENDATION',
        },
      ],
      modules,
      aiUsageDecision: needsAi
        ? 'AI integration is explicitly referenced in the request and included as a dedicated scoped module.'
        : 'AI/ML is intentionally NOT recommended for this project. Deterministic web architecture delivers higher reliability, faster load times, and zero recurring AI token costs.',
      workflowSteps: [
        { step: '1. Client Entry', actor: 'End User', detail: 'Opens responsive web frontend (Desktop / Mobile).' },
        { step: '2. Interaction', actor: 'Frontend UI', detail: 'Validates inputs & routes requests securely.' },
        { step: '3. Processing', actor: 'API / Integration', detail: 'Executes core logic or external embed/webhook.' },
        { step: '4. Persistence', actor: 'Database / SaaS', detail: 'Stores confirmed record & triggers confirmation.' },
      ],
    },
    technicalAssessment: {
      stackTable: techStack,
      minimumInfrastructure:
        'Managed HTTPS web hosting (CDN edge), version-controlled Git repository, and managed database instance only if custom persistence is confirmed.',
      browserDeviceCompatibility:
        'Modern evergreen browsers (Chrome, Safari, Firefox, Edge) across iOS, Android, tablet, and desktop viewports (375px to 1440px+).',
      performanceConsiderations:
        'Target Lighthouse Mobile Performance >= 90 via optimized images, code-splitting, and minimal third-party script bloat.',
      scalabilityRequirements:
        'Stateless frontend and modular API layer scale horizontally with traffic without re-architecting.',
      dataSecurityPrivacy:
        'Enforce TLS encryption in transit, strict input schema validation, least-privilege access, and minimal PII retention.',
      thirdPartyDependencies:
        'Dependent on client-supplied accounts and billing for external services (e.g., Google Maps API, WhatsApp Business, booking tools, or payment gateways).',
    },
    feasibilityAnalysis,
    budgetEstimation,
    timelineEstimation,
    riskAssessment,
    recommendations,
    deliverablesAndAcceptance: {
      items: deliverablesRows,
      excludedOrPending: [
        ...analysis.deliverablesChecklist
          .filter((d) => !d.confirmed)
          .map((d) => `${d.title} — Status: To Be Confirmed`),
        'Native mobile apps (iOS / Android) and uncontracted Phase 2 integrations — Excluded from v1.',
      ],
    },
    governance: {
      clientResponsibilities: [
        'Supply final copywriting, logo files, brand colors, and high-resolution media prior to Phase 4.',
        'Confirm business rules (booking provider, pricing/tax rules, and page list) during Phase 1.',
        'Provide third-party credentials (domain registrar, hosting, Maps/payment keys) when needed.',
        'Review staging milestones and provide consolidated feedback within 48 business hours.',
      ],
      devTeamResponsibilities: [
        'Deliver UI/UX designs, clean modular frontend/backend code, and responsive layout implementation.',
        'Execute QA testing across desktop and mobile viewports and fix confirmed defects.',
        'Configure staging and production deployments, SSL, and baseline security headers.',
        'Provide technical documentation, user handover guide, and walkthrough session.',
      ],
      communicationProcess:
        'Dedicated Slack/Email channel paired with a shared issue tracker and weekly written status summaries.',
      reviewFrequency:
        'Weekly milestone demo calls plus asynchronous staging preview reviews at the end of Phases 2, 4, and 7.',
      approvalCheckpoints: [
        'Checkpoint 1 (End of Phase 1): Final Scope, Page List & Clarification Sign-off',
        'Checkpoint 2 (End of Phase 2): UI/UX Visual Design Sign-off',
        'Checkpoint 3 (End of Phase 7): User Acceptance Testing (UAT) & Go-Live Approval',
      ],
      changeRequestProcedure:
        'Any feature or design change requested after Checkpoint 1 is documented with estimated hour/cost/schedule impact and executed only after written client approval.',
    },
    maintenanceAndSupport: {
      bugFixPeriodNote:
        'A post-launch stabilization window (typically 14–30 days, exact duration To Be Confirmed in contract) covers defects against signed-off acceptance criteria only—not new features.',
      maintenanceOptions: [
        'Option A — Handover Only: Client manages hosting and future updates internally using delivered documentation.',
        'Option B — Monthly Care Plan (Optional): Scheduled dependency updates, uptime monitoring, backups, and banked support hours.',
        'Option C — Phase 2 Retainer: Dedicated sprint capacity for roadmap enhancements.',
      ],
      supportLimitations:
        'Warranty/support commitments are not binding until specified in a Master Services Agreement; third-party SaaS outages remain governed by their respective vendors.',
      expensesTable: maintenanceExpenses,
    },
    finalApproval: {
      feasibilityVerdict: `${overallFeasibility} — Technical execution is straightforward, subject to resolving pending scope, budget, and content clarifications.`,
      recommendedApproach:
        'Begin with a focused Phase 1 Discovery Sign-off to lock ambiguous workflows, then proceed with the Recommended Complete Scope using parallel Frontend/Backend execution.',
      recommendedScopeSummary:
        'Deliver all CLIENT CONFIRMED requirements plus essential QA, deployment, and security hygiene; keep optional enhancements separated in Phase 2.',
      estimatedBudgetRange: `${fmtMoney(minScenario.totalEstimatedCost)} (MVP) to ${fmtMoney(recScenario.totalEstimatedCost)} (Recommended) — Provisional`,
      maxPlanningDuration: `${maxTime.calendarWeeks} (${maxTime.totalWorkingDays} working days max planning; ${realTime.calendarWeeks} realistic)`,
      criticalUnresolvedQuestions: analysis.clientQuestions.map((q) => `[${q.priority}] ${q.question}`),
      nextSteps: [
        '1. Client reviews Section 03 (Missing/Unclear items) and answers the critical clarification questions.',
        '2. Both parties confirm target budget tier (Minimum MVP vs. Recommended Scope) and delivery window.',
        '3. Client delivers branding assets/content or approves copywriting add-on.',
        '4. Execute formal Statement of Work (SOW) and initiate Phase 1 Discovery.',
      ],
      approvalChecklist: [
        'Project scope reviewed.',
        'Features approved.',
        'Budget discussed.',
        'Timeline discussed.',
        'Technical approach approved.',
        'Outstanding questions resolved.',
      ],
      disclaimer:
        'NOTICE: This Project Feasibility & Execution Proposal is a preliminary planning and intelligence document generated for decision-making purposes. Provisional cost and schedule ranges do not constitute a binding contract or final quotation until unresolved requirements are confirmed and a formal Statement of Work is executed.',
    },
  }
}
