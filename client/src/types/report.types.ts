import type { ProjectAnalysis } from './analysis.types'

export type InformationOrigin = 'CLIENT CONFIRMED' | 'AI ANALYSIS' | 'BRIEFREADY RECOMMENDATION'

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low'

export type ScopeStatus = 'Client-confirmed' | 'Recommended' | 'To be confirmed'

export type FeasibilityRating = 'Feasible' | 'Conditionally Feasible' | 'Requires Clarification' | 'High Risk'

export interface ReportMetadataOptions {
  clientName?: string
  preparedBy?: string
  version?: string
  currency?: 'USD' | 'EUR' | 'GBP' | 'INR'
  hourlyRate?: number
  teamSize?: number
}

export interface CategoryReadinessScore {
  category: string
  score: number
  maxScore: number
  status: 'CONFIRMED' | 'UNCLEAR' | 'MISSING'
  notes: string
}

export interface ScopeFeatureRow {
  id: string
  group: 'Core Features' | 'Additional Recommended Features' | 'Optional Future Enhancements' | 'Out-of-Scope Features'
  name: string
  description: string
  businessValue: string
  priority: PriorityLevel
  status: ScopeStatus
  origin: InformationOrigin
}

export interface ProposedSolutionModule {
  moduleName: string
  layer: 'Frontend' | 'Backend' | 'Database' | 'Integration' | 'AI / Automation'
  responsibility: string
  origin: InformationOrigin
}

export interface TechStackRow {
  layer:
    | 'Frontend'
    | 'Backend'
    | 'Database'
    | 'AI/ML'
    | 'Authentication'
    | 'APIs'
    | 'Cloud Hosting'
    | 'Storage'
    | 'Security'
    | 'Monitoring'
    | 'Deployment'
    | 'Backup & Recovery'
  proposedTechnology: string
  purpose: string
  reasonForSelection: string
  costOrLicensing: string
  classification: 'Mandatory' | 'Recommended' | 'Optional'
}

export interface FeasibilityDimension {
  dimension:
    | 'Technical Feasibility'
    | 'Economic Feasibility'
    | 'Operational Feasibility'
    | 'Schedule Feasibility'
    | 'Security & Compliance Feasibility'
    | 'Maintenance Feasibility'
  rating: FeasibilityRating
  assessment: string
  supportingReasoning: string
  potentialLimitations: string
  mitigationStrategy: string
}

export interface BudgetComponentRow {
  component: string
  estimatedHours: number
  estimatedDays: number
  minimumCost: number
  recommendedCost: number
  extendedCost: number
  origin: InformationOrigin
  notes: string
}

export interface BudgetScenarioSummary {
  name: 'Minimum Budget (Essential MVP)' | 'Recommended Budget (Complete Proposed Scope)' | 'Extended Budget (Scalability & Enhancements)'
  totalHours: number
  laborCost: number
  contingencyPercent: number
  contingencyAmount: number
  thirdPartyAllowance: number
  totalEstimatedCost: number
  confidence: 'Low (Provisional)' | 'Moderate (Pending Clarifications)' | 'High'
  scopeSummary: string
}

export interface TimelinePhaseRow {
  phaseNumber: number
  phaseName: string
  activities: string
  deliverables: string
  optimisticDays: number
  realisticDays: number
  maxPlanningDays: number
  startDayRealistic: number
  dependencies: string
  approvalRequired: string
}

export interface TimelineScenario {
  name: 'Optimistic Timeline' | 'Realistic Timeline' | 'Maximum Planning Timeline'
  totalWorkingDays: number
  calendarWeeks: string
  assumptions: string
}

export interface RiskItem {
  id: string
  category: string
  description: string
  likelihood: 'Low' | 'Medium' | 'High'
  impact: 'Low' | 'Medium' | 'High'
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'
  preventionStrategy: string
  contingencyPlan: string
}

export interface BriefReadyRecommendation {
  id: string
  tier: 'Must-have Improvements' | 'High-value Enhancements' | 'Advanced Features' | 'Future Roadmap'
  recommendation: string
  whyValuable: string
  expectedBenefit: string
  complexity: 'Low' | 'Medium' | 'High'
  additionalHours: number
  additionalCost: number
  necessity: 'Essential' | 'Optional'
}

export interface DeliverableAcceptanceRow {
  deliverable: string
  includedInScope: 'Included' | 'If Required' | 'Pending Confirmation' | 'Excluded'
  acceptanceCriteria: string
  owner: 'Development Team' | 'Client & Dev Team'
}

export interface MaintenanceExpenseItem {
  category: string
  type: 'One-Time Setup' | 'Recurring Monthly' | 'Usage-Based'
  estimatedRange: string
  responsibility: string
  notes: string
}

export interface FeasibilityReportData {
  cover: {
    brandName: string
    documentTitle: string
    projectName: string
    clientName: string
    preparedBy: string
    generatedDate: string
    version: string
    confidentialityNotice: string
  }
  executiveSummary: {
    clientObjective: string
    problemAddressed: string
    proposedSolution: string
    keyDeliverables: string[]
    projectComplexity: 'Low' | 'Moderate' | 'High'
    overallFeasibility: FeasibilityRating
    estimatedBudgetRange: string
    estimatedTimelineRange: string
    majorUnresolvedDecisions: string[]
    executiveRecommendation: string
  }
  analysisSource: ProjectAnalysis
  completenessAssessment: {
    overallScore: number
    isPreliminary: boolean
    methodologyExplanation: string
    disclaimer: string
    categoryScores: CategoryReadinessScore[]
  }
  scopeBreakdown: ScopeFeatureRow[]
  proposedSolution: {
    overview: string
    howItWorks: string[]
    userJourneys: string[]
    userRoles: Array<{ role: string; permissions: string; origin: InformationOrigin }>
    modules: ProposedSolutionModule[]
    aiUsageDecision: string
    workflowSteps: Array<{ step: string; actor: string; detail: string }>
  }
  technicalAssessment: {
    stackTable: TechStackRow[]
    minimumInfrastructure: string
    browserDeviceCompatibility: string
    performanceConsiderations: string
    scalabilityRequirements: string
    dataSecurityPrivacy: string
    thirdPartyDependencies: string
  }
  feasibilityAnalysis: FeasibilityDimension[]
  budgetEstimation: {
    currency: string
    currencySymbol: string
    hourlyRate: number
    teamSize: number
    isProvisional: boolean
    taxNote: string
    rateAssumptions: string
    excludedExpenses: string[]
    components: BudgetComponentRow[]
    scenarios: BudgetScenarioSummary[]
  }
  timelineEstimation: {
    teamAssumptions: string
    parallelWorkNotes: string
    riskFactorsAccounted: string[]
    phases: TimelinePhaseRow[]
    scenarios: TimelineScenario[]
  }
  riskAssessment: RiskItem[]
  recommendations: BriefReadyRecommendation[]
  deliverablesAndAcceptance: {
    items: DeliverableAcceptanceRow[]
    excludedOrPending: string[]
  }
  governance: {
    clientResponsibilities: string[]
    devTeamResponsibilities: string[]
    communicationProcess: string
    reviewFrequency: string
    approvalCheckpoints: string[]
    changeRequestProcedure: string
  }
  maintenanceAndSupport: {
    bugFixPeriodNote: string
    maintenanceOptions: string[]
    supportLimitations: string
    expensesTable: MaintenanceExpenseItem[]
  }
  finalApproval: {
    feasibilityVerdict: string
    recommendedApproach: string
    recommendedScopeSummary: string
    estimatedBudgetRange: string
    maxPlanningDuration: string
    criticalUnresolvedQuestions: string[]
    nextSteps: string[]
    approvalChecklist: string[]
    disclaimer: string
  }
}
