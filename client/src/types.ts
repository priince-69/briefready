export interface EvidenceItem {
  id: string;
  status: "CONFIRMED" | "UNCLEAR" | "MISSING";
  quote: string | null;
  topic: string;
  explanation: string;
  quoteVerified?: boolean;
}

export interface ClarificationQuestion {
  id: string;
  question: string;
  whyItMatters: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  clientAnswer?: string;
}

export interface PhaseEstimate {
  phaseName: string;
  duration: string;
  hoursRange: string;
  costRange: string;
  deliverables: string[];
}

export interface TeamRole {
  role: string;
  allocation: string;
  estimatedHours: number;
  responsibilities: string;
}

export interface BriefAnalysisResponse {
  projectTitle: string;
  readinessScore?: number;
  overview: {
    goal: string;
    targetAudience: string;
    primaryDeliverable: string;
    successMetric: string;
  };
  evidence: EvidenceItem[];
  clarificationQuestions: ClarificationQuestion[];
  scope: {
    confirmedDeliverables: string[];
    toBeConfirmed: string[];
    outOfScopeAssumptions: string[];
  };
  feasibility: {
    rating: "HIGH" | "MEDIUM" | "LOW";
    score: number;
    summary: string;
    risks: Array<{ risk: string; mitigation: string }>;
  };
  recommendations: {
    recommendedToDo: Array<{ title: string; reason: string }>;
    avoidOrDefer: Array<{ title: string; reason: string }>;
  };
  timelineAndBudget: {
    totalDuration: string;
    totalHoursRange: string;
    totalBudgetRange: string;
    hourlyRateAssumed: string;
    recurringInfraCost: string;
    paymentMilestones: string[];
    phases: PhaseEstimate[];
  };
  teamComposition: TeamRole[];
}