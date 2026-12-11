
import { GoogleGenAI } from "@google/genai";

import {
  geminiAnalysisSchema,
  type GeminiAnalysisOutput,
} from "../validators/analysis-output.validator.js";

import type { IProjectBrief } from "../models/Analysis.js";


let ai: GoogleGenAI | null = null;

const getAIClient = (): GoogleGenAI => {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured.");
    }

    ai = new GoogleGenAI({ apiKey });
  }

  return ai;
};

export const improveAnalysis = async (
  originalAnalysis: GeminiAnalysisOutput,
  instructions: string
): Promise<GeminiAnalysisOutput> => {
  const client = getAIClient();

  const prompt = `
You are BriefReady, an expert project brief improvement assistant.

Your task is to improve the supplied project analysis.

IMPORTANT RULES:
1. Preserve all confirmed requirements and original client intentions.
2. Do not invent requirements, technologies, budgets, deadlines, or commitments.
3. Improve clarity, structure, professionalism, and readability.
4. Keep uncertain information in pendingClarifications.
5. Do not convert assumptions into confirmed requirements.
6. Preserve the original meaning of every requirement.
7. Return valid JSON matching the supplied analysis structure.
8. Keep the original analysis fields and array structures.

USER IMPROVEMENT INSTRUCTIONS:
${instructions || "Improve the project brief for clarity, completeness, and professionalism."}

ORIGINAL PROJECT ANALYSIS:
${JSON.stringify(originalAnalysis, null, 2)}
`;

  const response = await client.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  if (!response.text) {
    throw new Error("Gemini returned an empty improvement response.");
  }

  let parsedResponse: unknown;

  try {
    parsedResponse = JSON.parse(response.text);
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }

  return geminiAnalysisSchema.parse(parsedResponse);
};
