
import { z } from "zod";

export const improveAnalysisSchema = z.object({
  instructions: z
    .string()
    .trim()
    .max(2000, "Improvement instructions cannot exceed 2000 characters.")
    .default(""),
});

export type ImproveAnalysisInput = z.infer<
  typeof improveAnalysisSchema
>;
