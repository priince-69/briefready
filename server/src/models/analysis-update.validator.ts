
import { z } from "zod";

const projectBriefSchema = z.object({
  projectOverview: z.string().max(15000),
  projectObjectives: z.string().max(15000),
  confirmedScope: z.string().max(15000),
  requiredPages: z.string().max(15000),
  features: z.string().max(15000),
  technicalRequirements: z.string().max(15000),
  timeline: z.string().max(15000),
  clientResponsibilities: z.string().max(15000),
  developerResponsibilities: z.string().max(15000),
  deliverables: z.string().max(15000),
  acceptanceCriteria: z.string().max(15000),
  pendingClarifications: z.string().max(15000),
}).strict();

const deliverableSchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().trim().min(1).max(500),
  completed: z.boolean(),
  confirmed: z.boolean(),
}).strict();

export const updateAnalysisSchema = z.object({
  deliverablesChecklist: z.array(deliverableSchema).max(200).optional(),
  projectBrief: projectBriefSchema.optional(),
}).strict().refine(
  (data) =>
    data.deliverablesChecklist !== undefined ||
    data.projectBrief !== undefined,
  {
    message: "Provide at least one field to update.",
  }
);

export type UpdateAnalysisInput = z.infer<
  typeof updateAnalysisSchema
>;
