import { z } from "zod";

export const EvidenceItemSchema = z.object({
  id: z.string(),
  status: z.enum(["CONFIRMED", "UNCLEAR", "MISSING"]),
  quote: z.string().nullable(),
  topic: z.string(),
  explanation: z.string(),
});

export const ClarificationQuestionSchema = z.object({
  id: z.string(),
  question: z.string(),
  whyItMatters: z.string(),
  priority: z.enum(["HIGH", "MEDIUM", "LOW"]),
  clientAnswer: z.string().optional().default(""),
});

export const PhaseEstimateSchema = z.object({
  phaseName: z.string(),
  duration: z.string(),
  hoursRange: z.string(),
  costRange: z.string(),
  deliverables: z.array(z.string()),
});

export const TeamRoleSchema = z.object({
  role: z.string(),
  allocation: z.string(),
  estimatedHours: z.number(),
  responsibilities: z.string(),
});

export const BriefAnalysisSchema = z.object({
  projectTitle: z.string(),
  overview: z.object({
    goal: z.string(),
    targetAudience: z.string(),
    primaryDeliverable: z.string(),
    successMetric: z.string(),
  }),
  evidence: z.array(EvidenceItemSchema),
  clarificationQuestions: z.array(ClarificationQuestionSchema),
  scope: z.object({
    confirmedDeliverables: z.array(z.string()),
    toBeConfirmed: z.array(z.string()),
    outOfScopeAssumptions: z.array(z.string()),
  }),
  feasibility: z.object({
    rating: z.enum(["HIGH", "MEDIUM", "LOW"]),
    score: z.number().min(0).max(100),
    summary: z.string(),
    risks: z.array(
      z.object({
        risk: z.string(),
        mitigation: z.string(),
      })
    ),
  }),
  recommendations: z.object({
    recommendedToDo: z.array(
      z.object({
        title: z.string(),
        reason: z.string(),
      })
    ),
    avoidOrDefer: z.array(
      z.object({
        title: z.string(),
        reason: z.string(),
      })
    ),
  }),
  timelineAndBudget: z.object({
    totalDuration: z.string(),
    totalHoursRange: z.string(),
    totalBudgetRange: z.string(),
    hourlyRateAssumed: z.string(),
    recurringInfraCost: z.string(),
    paymentMilestones: z.array(z.string()),
    phases: z.array(PhaseEstimateSchema),
  }),
  teamComposition: z.array(TeamRoleSchema),
});

export type BriefAnalysis = z.infer<typeof BriefAnalysisSchema> & {
  readinessScore?: number;
  evidence: Array<
    z.infer<typeof EvidenceItemSchema> & {
      quoteVerified?: boolean;
    }
  >;
};