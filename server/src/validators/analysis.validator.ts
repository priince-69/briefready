
import { z } from "zod";

export const analyzeBriefSchema = z.object({
  briefText: z
    .string()
    .trim()
    .min(30, "Brief must contain at least 30 characters.")
    .max(15000, "Brief cannot exceed 15000 characters."),
});

export type AnalyzeBriefInput = z.infer<
  typeof analyzeBriefSchema
>;
