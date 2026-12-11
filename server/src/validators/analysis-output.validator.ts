
import { z } from "zod";

const requirementCategories = [
  "Pages",
  "Features",
  "Content",
  "Budget",
  "Deadline",
  "Technology",
  "Integrations",
  "Responsibilities",
  "Acceptance Criteria",
  "General",
] as const;

const missingCategories = [
  "Pages",
  "Features",
  "Content",
  "Budget",
  "Deadline",
  "Technology",
  "Integrations",
  "Responsibilities",
  "Acceptance Criteria",
] as const;

export const geminiAnalysisSchema = z.object({
  completenessScore: z.number().min(0).max(100),

  status: z.enum([
    "Complete",
    "Needs Clarification",
    "Incomplete",
  ]),

  confirmedRequirements: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      quotedEvidence: z.string(),
      category: z.enum(requirementCategories),
    })
  ),

  unclearRequirements: z.array(
    z.object({
      id: z.string(),
      statement: z.string(),
      quotedPhrase: z.string(),
      reasonForClarification: z.string(),
      category: z.enum(requirementCategories),
    })
  ),

  missingInformation: z.array(
    z.object({
      id: z.string(),
      category: z.enum(missingCategories),
      item: z.string(),
      impact: z.string(),
    })
  ),

  vagueLanguage: z.array(
    z.object({
      id: z.string(),
      word: z.string(),
      contextQuote: z.string(),
      whyClarificationNeeded: z.string(),
      suggestedFollowUp: z.string(),
    })
  ),

  deliverablesChecklist: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      completed: z.boolean(),
      confirmed: z.boolean(),
    })
  ),

  clientQuestions: z.array(
    z.object({
      id: z.string(),
      priority: z.enum(["High", "Medium", "Low"]),
      category: z.enum(requirementCategories),
      question: z.string(),
      rationale: z.string(),
    })
  ),

  projectBrief: z.object({
    projectOverview: z.string(),
    projectObjectives: z.string(),
    confirmedScope: z.string(),
    requiredPages: z.string(),
    features: z.string(),
    technicalRequirements: z.string(),
    timeline: z.string(),
    clientResponsibilities: z.string(),
    developerResponsibilities: z.string(),
    deliverables: z.string(),
    acceptanceCriteria: z.string(),
    pendingClarifications: z.string(),
  }),

  highlightedPhrases: z.array(
    z.object({
      phrase: z.string(),
      type: z.enum(["confirmed", "unclear", "vague"]),
      note: z.string(),
    })
  ),
});

export type GeminiAnalysisOutput = z.infer<
  typeof geminiAnalysisSchema
>;
