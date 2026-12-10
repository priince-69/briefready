export type BlueprintClassification =
  | 'CLIENT CONFIRMED'
  | 'AI-INTERPRETED'
  | 'BRIEFREADY RECOMMENDATION'
  | 'PENDING CLIENT CONFIRMATION'

export type FeatureRequirementStatus = 'Confirmed' | 'Proposed' | 'Pending'

export interface BlueprintMetadataOptions {
  clientName?: string
  clientRepresentative?: string
  clientEmail?: string
  clientPhone?: string
  devTeamLead?: string
  projectManager?: string
  preparedBy?: string
  version?: string
  confidentiality?: string
}

export interface BlueprintRequirementItem {
  group: 'Functional' | 'Business' | 'Technical' | 'Design' | 'Operational'
  requirement: string
  sourceQuote: string
  classification: BlueprintClassification
}

export interface BlueprintRoleRow {
  role: string
  purpose: string
  permissions: string
  keyActions: string
  expectedUx: string
  classification: BlueprintClassification
}

export interface BlueprintFeatureSpec {
  moduleName: string
  featureName: string
  whatItDoes: string
  howItWorks: string
  targetUser: string
  expectedResult: string
  priority: 'Critical' | 'High' | 'Medium' | 'Low'
  status: FeatureRequirementStatus
  classification: BlueprintClassification
  sourceEvidence?: string
}

export interface BlueprintWorkflowNode {
  step: number
  title: string
  actor: string
  action: string
  systemResponse: string
  outcome: string
}

export interface BlueprintPageSpec {
  pageName: string
  purpose: string
  uiElements: string
  userActions: string
  relatedFeatures: string
  accessPermissions: string
  classification: BlueprintClassification
}

export interface BlueprintTechSpec {
  category:
    | 'Frontend'
    | 'Backend'
    | 'Database'
    | 'Authentication'
    | 'API Requirements'
    | 'AI Integrations'
    | 'Hosting & Deployment'
    | 'File Storage'
    | 'Security'
    | 'External Services'
  technology: string
  roleInOneSentence: string
  originType: 'Client-Mandated' | 'Developer Recommendation' | 'Not Required'
  classification: BlueprintClassification
}

export interface BlueprintUiExpectation {
  dimension: string
  direction: string
  classification: BlueprintClassification
}

export interface BlueprintDataFlow {
  collectedFromUsers: string[]
  generatedBySystem: string[]
  storedInDatabase: string[]
  fileUploads: string
  externalApis: Array<{ name: string; purpose: string; classification: BlueprintClassification }>
  notifications: string
  payments: string
  privacyAndAccess: string
}

export interface BlueprintPhaseRow {
  phaseNumber: number
  phaseName: string
  mainTasks: string
  deliverables: string
  dependencies: string
  estimatedDuration: string
  deadlineStatus: 'Estimated (Unconfirmed)' | 'Client Target (Unverified)'
}

export interface BlueprintPendingDecision {
  whatNeedsConfirmation: string
  whyItMatters: string
  ownerToConfirm: string
  blocksDevelopment: 'Yes — Blocker' | 'Partial' | 'No'
}

export interface KickoffBlueprintDeck {
  projectId: string
  slide01Cover: {
    brandName: string
    presentationTitle: string
    projectName: string
    clientName: string
    preparedBy: string
    version: string
    presentationDate: string
    confidentialityStatus: string
  }
  slide02Overview: {
    whatToBuild: string
    whyNeeded: string
    problemSolved: string
    proposedSolution: string
    expectedFinalProduct: string
    primaryObjective: string
  }
  slide03Requirements: {
    items: BlueprintRequirementItem[]
    unresolvedInterpretations: string[]
  }
  slide04Objectives: {
    businessObjectives: string[]
    userBenefits: string[]
    businessOutcomes: string[]
    successCriteria: Array<{ criterion: string; classification: BlueprintClassification }>
  }
  slide05UsersAndRoles: {
    roles: BlueprintRoleRow[]
  }
  slide06CoreFeatures: {
    features: BlueprintFeatureSpec[]
  }
  slide07Workflow: {
    primaryFlow: BlueprintWorkflowNode[]
    alternativeWorkflows: string[]
  }
  slide08PagesAndModules: {
    pages: BlueprintPageSpec[]
  }
  slide09TechnicalRequirements: {
    items: BlueprintTechSpec[]
    architectureLayers: Array<{ layer: string; detail: string }>
  }
  slide10DesignExpectations: {
    expectations: BlueprintUiExpectation[]
    clientReferences: string
  }
  slide11DataAndIntegrations: BlueprintDataFlow
  slide12ScopeAndDeliverables: {
    inScope: string[]
    outOfScope: string[]
    pendingApproval: string[]
    handoverItems: string[]
  }
  slide13PrioritiesAndTimeline: {
    mvpPriorityNote: string
    timelineNote: string
    phases: BlueprintPhaseRow[]
  }
  slide14RisksAndDecisions: {
    risks: Array<{ risk: string; impact: string; mitigation: string }>
    pendingDecisions: BlueprintPendingDecision[]
  }
  slide15SummaryAndApproval: {
    projectName: string
    agreedObjectives: string
    confirmedCoreFeatures: string[]
    scopeSummary: string
    keyTechnologies: string
    mainDeliverables: string[]
    timelineStatus: string
    pendingDecisionsCount: number
    approvalFields: {
      clientName: string
      clientRepresentative: string
      clientContactEmail: string
      clientContactNumber: string
      developmentTeamLead: string
      projectManager: string
      approvalStatus: string
      approvalDate: string
    }
    nextSteps: string[]
    baselineGovernanceNote: string
  }
}
