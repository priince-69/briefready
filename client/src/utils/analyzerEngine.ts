import { deriveStatusFromScore } from './formatters'
import type {
  ClientQuestion,
  ConfirmedRequirement,
  CreateAnalysisPayload,
  DeliverableItem,
  HighlightedPhrase,
  MissingInformationItem,
  ProjectAnalysis,
  UnclearRequirement,
  VagueLanguageItem,
} from '@/types/analysis.types'

const VAGUE_LEXICON: Array<{
  pattern: RegExp
  word: string
  why: string
  followUp: string
}> = [
  {
    pattern: /\bmodern\b/i,
    word: 'Modern',
    why: 'Aesthetic expectations vary widely (minimalist, editorial, corporate, bold) without visual references.',
    followUp: 'Can you share 2–3 reference websites whose visual style aligns with your vision?',
  },
  {
    pattern: /\bsimple\b/i,
    word: 'Simple',
    why: '"Simple" often masks multi-step workflows, authentication, or admin requirements.',
    followUp: 'Which exact features are mandatory for version 1 versus optional for later?',
  },
  {
    pattern: /\buser[- ]friendly\b/i,
    word: 'User-friendly',
    why: 'Usability lacks measurable UX benchmarks or accessibility targets (e.g., WCAG AA).',
    followUp: 'Who is the primary user persona and what key task should they complete in under 60 seconds?',
  },
  {
    pattern: /\bfast\b/i,
    word: 'Fast',
    why: 'Performance needs concrete targets such as Core Web Vitals or page load thresholds.',
    followUp: 'Is a Lighthouse mobile performance score of 90+ an acceptable target?',
  },
  {
    pattern: /\bquickly\b/i,
    word: 'Quickly',
    why: 'Urgency without a calendar target prevents realistic sprint and milestone planning.',
    followUp: 'What exact go-live date are you aiming for?',
  },
  {
    pattern: /\basap\b/i,
    word: 'ASAP',
    why: '"ASAP" introduces timeline pressure without confirming content delivery or review turnaround.',
    followUp: 'Is there a fixed business event or launch date driving this timeline?',
  },
  {
    pattern: /\bprofessional\b/i,
    word: 'Professional',
    why: 'Depends on brand guidelines, tone of voice, and quality of supplied photography/copy.',
    followUp: 'Do you already have a brand style guide, logo files, and finalized copy?',
  },
  {
    pattern: /\battractive\b/i,
    word: 'Attractive',
    why: 'Subjective visual description without layout direction or brand references.',
    followUp: 'Which colors, typography, or competitor designs best reflect your brand?',
  },
  {
    pattern: /\bintuitive\b/i,
    word: 'Intuitive',
    why: 'Requires clarity on user flows, onboarding expectations, and device usage.',
    followUp: 'Will users need guided onboarding or self-serve navigation without training?',
  },
  {
    pattern: /\bsecure\b/i,
    word: 'Secure',
    why: 'Security spans HTTPS, RBAC, SSO, audit logs, and compliance standards like GDPR/HIPAA.',
    followUp: 'Are there specific authentication methods (SSO/2FA) or compliance rules required?',
  },
]

function extractSnippet(text: string, index: number, matchLength: number): string {
  const start = Math.max(0, index - 24)
  const end = Math.min(text.length, index + matchLength + 24)
  const prefix = start > 0 ? '...' : ''
  const suffix = end < text.length ? '...' : ''
  return `${prefix}${text.slice(start, end).trim()}${suffix}`
}

export function runClientFallbackAnalysis(payload: CreateAnalysisPayload): ProjectAnalysis {
  const text = payload.originalRequest.trim()
  const lower = text.toLowerCase()
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4)

  const now = new Date().toISOString()
  const id = `anl_${Date.now().toString(36)}`

  const confirmedRequirements: ConfirmedRequirement[] = []
  const unclearRequirements: UnclearRequirement[] = []
  const missingInformation: MissingInformationItem[] = []
  const vagueLanguage: VagueLanguageItem[] = []
  const deliverablesChecklist: DeliverableItem[] = []
  const clientQuestions: ClientQuestion[] = []
  const highlightedPhrases: HighlightedPhrase[] = []

  // Detect vague terms directly from the input
  VAGUE_LEXICON.forEach((entry, idx) => {
    const match = entry.pattern.exec(text)
    if (match) {
      vagueLanguage.push({
        id: `vl-${idx + 1}`,
        word: entry.word,
        contextQuote: extractSnippet(text, match.index, match[0].length),
        whyClarificationNeeded: entry.why,
        suggestedFollowUp: entry.followUp,
      })
      highlightedPhrases.push({
        phrase: match[0],
        type: 'vague',
        note: entry.why,
      })
    }
  })

  // Extract explicit feature / requirement statements from sentences without inventing facts
  const featureKeywords = [
    { regex: /\b(login|sign in|auth|sso|role-based|rbac)\b/i, title: 'User Authentication & Access', category: 'Features' as const },
    { regex: /\b(book|booking|appointment|schedule|calendar)\b/i, title: 'Appointment / Scheduling Flow', category: 'Features' as const },
    { regex: /\b(payment|stripe|razorpay|checkout|invoice|cart|pricing)\b/i, title: 'Commerce / Billing Capability', category: 'Features' as const },
    { regex: /\b(contact|google maps|whatsapp|email form|chat)\b/i, title: 'Contact & Communication Integration', category: 'Integrations' as const },
    { regex: /\b(dashboard|chart|analytics|report|csv|export|filter)\b/i, title: 'Reporting & Analytics Capabilities', category: 'Features' as const },
    { regex: /\b(page|pages|services|doctors|about|home|portfolio|blog)\b/i, title: 'Explicitly Mentioned Pages/Sections', category: 'Pages' as const },
    { regex: /\b(mobile|responsive|react|typescript|next|node|wordpress|postgres)\b/i, title: 'Stated Platform / Technical Preference', category: 'Technology' as const },
  ]

  sentences.forEach((sentence, idx) => {
    const matchedFeature = featureKeywords.find((fk) => fk.regex.test(sentence))
    if (matchedFeature) {
      confirmedRequirements.push({
        id: `cr-${idx + 1}`,
        title: matchedFeature.title,
        description: `Explicitly referenced by client: "${sentence}"`,
        quotedEvidence: sentence,
        category: matchedFeature.category,
      })
      deliverablesChecklist.push({
        id: `del-${idx + 1}`,
        title: `${matchedFeature.title} (per client statement)`,
        completed: false,
        confirmed: true,
      })
      highlightedPhrases.push({
        phrase: sentence.length > 68 ? sentence.slice(0, 68) : sentence,
        type: 'confirmed',
        note: `Explicitly stated (${matchedFeature.category})`,
      })
    }
  })

  if (confirmedRequirements.length === 0 && sentences.length > 0) {
    confirmedRequirements.push({
      id: 'cr-1',
      title: 'Core Project Intent',
      description: `Client stated initial intent: "${sentences[0]}"`,
      quotedEvidence: sentences[0],
      category: 'General',
    })
  }

  // Detect ambiguous/conditional phrases
  const ambiguityPatterns = [
    { regex: /\b(might|maybe|later|possibly|eventually|etc\.?|and more)\b/i, reason: 'Open-ended or conditional scope creates ambiguity around v1 vs. future phase boundaries.', cat: 'Features' as const },
    { regex: /\b(asap|within \d+ (days?|weeks?)|next monday|soon)\b/i, reason: 'Timeline mentioned without confirming dependencies, content readiness, or review milestones.', cat: 'Deadline' as const },
    { regex: /\b(sync|integrate|spreadsheet|api|existing)\b/i, reason: 'Integration method, data format, and existing system access are not specified.', cat: 'Integrations' as const },
  ]

  sentences.forEach((sentence, idx) => {
    ambiguityPatterns.forEach((pat, pIdx) => {
      const m = pat.regex.exec(sentence)
      if (m) {
        unclearRequirements.push({
          id: `ur-${idx}-${pIdx}`,
          statement: `Clarify scope around "${m[0]}"`,
          quotedPhrase: sentence,
          reasonForClarification: pat.reason,
          category: pat.cat,
        })
        highlightedPhrases.push({
          phrase: m[0],
          type: 'unclear',
          note: pat.reason,
        })
      }
    })
  })

  // Check missing information categories objectively
  const hasBudget = /(\$|usd|eur|inr|budget|cost|fixed price|\d{3,})/i.test(lower)
  const hasDeadline = /(\b\d{1,2}\s+(weeks?|days?|months?)\b|january|february|march|april|may|june|july|august|september|october|november|december|\d{4}-\d{2}-\d{2})/i.test(lower)
  const hasContent = /\b(copy|content|photos|logo|brand guidelines|figma|wireframes|assets ready)\b/i.test(lower)
  const hasTech = /\b(react|next|vue|node|wordpress|shopify|webflow|postgres|mongodb|aws|vercel|hosting|domain)\b/i.test(lower)
  const hasAcceptance = /\b(acceptance|lighthouse|wcag|browser|testing|sign-off|sla)\b/i.test(lower)
  const hasResponsibilities = /\b(client will|we will provide|maintenance|support|ownership)\b/i.test(lower)

  if (!hasBudget) {
    missingInformation.push({
      id: 'mi-budget',
      category: 'Budget',
      item: 'Approved budget range or engagement model',
      impact: 'Prevents recommending the right architecture or scoping v1 trade-offs.',
    })
    clientQuestions.push({
      id: 'cq-budget',
      priority: 'High',
      category: 'Budget',
      question: 'What is your approved budget range or target investment for this project?',
      rationale: 'Aligns technical scope and timeline expectations before proposal drafting.',
    })
  }

  if (!hasDeadline) {
    missingInformation.push({
      id: 'mi-deadline',
      category: 'Deadline',
      item: 'Confirmed target launch date and review milestones',
      impact: 'Cannot establish sprint schedules or resource availability.',
    })
    clientQuestions.push({
      id: 'cq-deadline',
      priority: 'High',
      category: 'Deadline',
      question: 'What is your expected launch date, and are there hard external deadlines?',
      rationale: 'Defines delivery schedule and milestone checkpoints.',
    })
  }

  if (!hasContent) {
    missingInformation.push({
      id: 'mi-content',
      category: 'Content',
      item: 'Brand assets, copywriting, imagery, or Figma designs',
      impact: 'Content delays are the most common blocker to launch timelines.',
    })
    clientQuestions.push({
      id: 'cq-content',
      priority: 'High',
      category: 'Content',
      question: 'Do you have logo files, brand guidelines, written copy, and media assets ready for kickoff?',
      rationale: 'Confirms whether copywriting or UI design must be added to scope.',
    })
  }

  if (!hasTech) {
    missingInformation.push({
      id: 'mi-tech',
      category: 'Technology',
      item: 'Preferred tech stack, CMS needs, domain, and hosting setup',
      impact: 'Determines ongoing maintenance effort and hosting costs.',
    })
    clientQuestions.push({
      id: 'cq-tech',
      priority: 'Medium',
      category: 'Technology',
      question: 'Do you have an existing domain/hosting provider or a preference for CMS/self-editing?',
      rationale: 'Clarifies infrastructure ownership and admin panel requirements.',
    })
  }

  if (!hasResponsibilities) {
    missingInformation.push({
      id: 'mi-resp',
      category: 'Responsibilities',
      item: 'Client vs. developer responsibilities and post-launch support',
      impact: 'Leaves content entry, third-party billing, and QA ownership undefined.',
    })
  }

  if (!hasAcceptance) {
    missingInformation.push({
      id: 'mi-ac',
      category: 'Acceptance Criteria',
      item: 'Measurable sign-off criteria and supported devices/browsers',
      impact: 'Project completion cannot be objectively verified without agreed criteria.',
    })
  }

  if (deliverablesChecklist.length === 0) {
    deliverablesChecklist.push({
      id: 'del-tbc-1',
      title: 'Discovery workshop to confirm core deliverables',
      completed: false,
      confirmed: false,
    })
  } else {
    deliverablesChecklist.push({
      id: 'del-tbc-final',
      title: 'Production deployment & hosting configuration',
      completed: false,
      confirmed: false,
    })
  }

  if (clientQuestions.length < 3) {
    clientQuestions.push({
      id: 'cq-pages',
      priority: 'Medium',
      category: 'Pages',
      question: 'Can you confirm the complete list of pages or screens required for version 1?',
      rationale: 'Prevents unbudgeted page additions mid-development.',
    })
  }

  // Deterministic completeness score bounded [25, 92]
  const rawScore =
    35 +
    Math.min(confirmedRequirements.length * 8, 32) +
    (hasBudget ? 10 : 0) +
    (hasDeadline ? 8 : 0) +
    (hasContent ? 8 : 0) +
    (hasTech ? 5 : 0) -
    Math.min(vagueLanguage.length * 4, 16) -
    Math.min(missingInformation.length * 3, 15)

  const completenessScore = Math.max(22, Math.min(92, Math.round(rawScore)))
  const status = deriveStatusFromScore(completenessScore)

  const autoTitle =
    payload.title?.trim() ||
    (sentences[0] ? sentences[0].slice(0, 56).replace(/[.,!?]+$/, '') : 'Untitled Client Request')

  const confirmedSummaryLines = confirmedRequirements.map((r) => `• ${r.title}: "${r.quotedEvidence}"`).join('\n')
  const pendingLines = [
    ...missingInformation.map((m) => `• [${m.category}] ${m.item}`),
    ...unclearRequirements.map((u) => `• [Clarify] ${u.statement}`),
  ].join('\n')

  return {
    _id: id,
    title: autoTitle,
    originalRequest: text,
    sourceChannel: payload.sourceChannel || 'Direct',
    completenessScore,
    status,
    confirmedRequirements,
    unclearRequirements,
    missingInformation,
    vagueLanguage,
    deliverablesChecklist,
    clientQuestions,
    highlightedPhrases,
    createdAt: now,
    updatedAt: now,
    projectBrief: {
      projectOverview: `Initial brief generated from client request (${payload.sourceChannel || 'Direct'}). Confirmed items reflect only explicit client statements; unresolved areas remain marked To Be Confirmed.`,
      projectObjectives: confirmedRequirements[0]
        ? `Deliver the explicitly requested scope beginning with: ${confirmedRequirements[0].quotedEvidence}`
        : 'To Be Confirmed with client during discovery call.',
      confirmedScope: confirmedSummaryLines || 'To Be Confirmed — no explicit deliverable scope identified yet.',
      requiredPages:
        confirmedRequirements.filter((c) => c.category === 'Pages').map((c) => c.quotedEvidence).join('; ') ||
        'To Be Confirmed — full sitemap not yet specified by client.',
      features:
        confirmedRequirements.filter((c) => c.category === 'Features' || c.category === 'Integrations').map((c) => c.title).join(', ') ||
        'To Be Confirmed.',
      technicalRequirements: hasTech
        ? confirmedRequirements.filter((c) => c.category === 'Technology').map((c) => c.quotedEvidence).join('; ') || 'Refer to client statement.'
        : 'To Be Confirmed (tech stack, hosting, CMS, and third-party APIs not specified).',
      timeline: hasDeadline ? 'Client provided initial timeline reference; milestone schedule To Be Confirmed.' : 'To Be Confirmed.',
      clientResponsibilities: hasContent
        ? 'Provide referenced brand/design assets and timely milestone feedback.'
        : 'To Be Confirmed (brand assets, copy, credentials, and domain/hosting access).',
      developerResponsibilities: 'Execute confirmed requirements after pending clarifications are resolved and signed off.',
      deliverables: deliverablesChecklist
        .map((d) => `• ${d.title}${d.confirmed ? '' : ' (To Be Confirmed)'}`)
        .join('\n'),
      acceptanceCriteria: hasAcceptance ? 'Per client criteria (finalize test matrix prior to kickoff).' : 'To Be Confirmed.',
      pendingClarifications: pendingLines || 'None identified.',
    },
  }
}
