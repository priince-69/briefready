export type RequirementCategory =
  | 'Pages'
  | 'Features'
  | 'Content'
  | 'Budget'
  | 'Deadline'
  | 'Technology'
  | 'Integrations'
  | 'Responsibilities'
  | 'Acceptance Criteria'
  | 'General'

export type MissingCategory =
  | 'Pages'
  | 'Features'
  | 'Content'
  | 'Budget'
  | 'Deadline'
  | 'Technology'
  | 'Integrations'
  | 'Responsibilities'
  | 'Acceptance Criteria'

export type ProjectStatus = 'Complete' | 'Needs Clarification' | 'Incomplete'

export interface ConfirmedRequirement {
  id: string
  title: string
  description: string
  quotedEvidence: string
  category: RequirementCategory
}

export interface UnclearRequirement {
  id: string
  statement: string
  quotedPhrase: string
  reasonForClarification: string
  category: RequirementCategory
}

export interface MissingInformationItem {
  id: string
  category: MissingCategory
  item: string
  impact: string
}

export interface VagueLanguageItem {
  id: string
  word: string
  contextQuote: string
  whyClarificationNeeded: string
  suggestedFollowUp: string
}

export interface DeliverableItem {
  id: string
  title: string
  completed: boolean
  confirmed: boolean
}

export interface ClientQuestion {
  id: string
  priority: 'High' | 'Medium' | 'Low'
  category: RequirementCategory
  question: string
  rationale: string
}

export interface EditableProjectBrief {
  projectOverview: string
  projectObjectives: string
  confirmedScope: string
  requiredPages: string
  features: string
  technicalRequirements: string
  timeline: string
  clientResponsibilities: string
  developerResponsibilities: string
  deliverables: string
  acceptanceCriteria: string
  pendingClarifications: string
}

export interface HighlightedPhrase {
  phrase: string
  type: 'confirmed' | 'unclear' | 'vague'
  note: string
}

export interface ProjectAnalysis {
  _id: string
  title: string
  originalRequest: string
  sourceChannel?: 'WhatsApp' | 'Email' | 'Slack' | 'Direct'
  completenessScore: number
  status: ProjectStatus
  confirmedRequirements: ConfirmedRequirement[]
  unclearRequirements: UnclearRequirement[]
  missingInformation: MissingInformationItem[]
  vagueLanguage: VagueLanguageItem[]
  deliverablesChecklist: DeliverableItem[]
  clientQuestions: ClientQuestion[]
  projectBrief: EditableProjectBrief
  highlightedPhrases: HighlightedPhrase[]
  createdAt: string
  updatedAt: string
}

export interface CreateAnalysisPayload {
  title?: string
  originalRequest: string
  sourceChannel?: 'WhatsApp' | 'Email' | 'Slack' | 'Direct'
}

export interface UpdateAnalysisPayload {
  title?: string
  deliverablesChecklist?: DeliverableItem[]
  projectBrief?: EditableProjectBrief
  completenessScore?: number
  status?: ProjectStatus
}

export interface PresentationSlide {
  slideNumber: number
  title: string
  subtitle: string
  bullets: string[]
  callout?: string
}

export interface PresentationPayload {
  projectId: string
  projectTitle: string
  completenessScore: number
  status: ProjectStatus
  generatedAt: string
  slides: PresentationSlide[]
  rawReport: ProjectAnalysis
}
