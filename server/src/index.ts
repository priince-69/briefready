import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { BriefAnalysisSchema } from "./schema.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

function verifyAndEnrich(
  rawRequest: string,
  parsed: ReturnType<typeof BriefAnalysisSchema.parse>
) {
  const normalizedRequest = rawRequest.toLowerCase();

  const verifiedEvidence = parsed.evidence.map((item) => {
    if (!item.quote || item.quote.trim() === "") {
      return { ...item, quote: null, quoteVerified: false };
    }
    const exactMatch = normalizedRequest.includes(
      item.quote.trim().toLowerCase()
    );
    return {
      ...item,
      quote: exactMatch ? item.quote.trim() : null,
      quoteVerified: exactMatch,
    };
  });

  const confirmedCount = verifiedEvidence.filter(
    (e) => e.status === "CONFIRMED"
  ).length;
  const totalCount = Math.max(verifiedEvidence.length, 1);
  const readinessScore = Math.round((confirmedCount / totalCount) * 100);

  return {
    ...parsed,
    evidence: verifiedEvidence,
    readinessScore,
  };
}

app.post("/api/brief/analyze", async (req, res) => {
  try {
    const { projectRequest, resolvedAnswers, hourlyRate = 55 } = req.body;

    if (
      !projectRequest ||
      typeof projectRequest !== "string" ||
      projectRequest.trim().length < 10
    ) {
      return res
        .status(400)
        .json({ error: "Please enter at least 10 characters in the client request." });
    }

    const answersContext =
      Array.isArray(resolvedAnswers) && resolvedAnswers.length > 0
        ? `\n\nRESOLVED CLIENT ANSWERS:\n${resolvedAnswers
            .filter((a: { answer?: string }) => a.answer?.trim())
            .map(
              (a: { question: string; answer: string }) =>
                `- Q: ${a.question}\n  A: ${a.answer}`
            )
            .join("\n")}`
        : "";

    const prompt = `You are BriefReady, a Senior Technical Architect & Product Consultant.
Analyze the raw client request below and output a complete, realistic Project Specification, Feasibility, Recommendations, Timeline, Team, and Cost/Budget Blueprint.

RULES:
1. Do not turn assumptions into confirmed facts.
2. Classify signals into CONFIRMED, UNCLEAR, or MISSING.
3. "quote" must be an EXACT verbatim substring from ORIGINAL CLIENT REQUEST (or null if MISSING or not directly quoted).
4. Use ~$${hourlyRate}/hr blended rate for cost and phase budget estimates.
5. Include practical "recommendedToDo" and "avoidOrDefer" items.
6. Return ONLY valid JSON matching the exact schema keys.

ORIGINAL CLIENT REQUEST:
"""
${projectRequest.trim()}
"""${answersContext}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      return res.status(502).json({ error: "Empty response from Gemini." });
    }

    const parsedJson = JSON.parse(rawText);
    const validated = BriefAnalysisSchema.parse(parsedJson);
    const finalPayload = verifyAndEnrich(projectRequest, validated);

    return res.json(finalPayload);
  } catch (err: unknown) {
    console.error("Error in /api/brief/analyze:", err);
    return res.status(500).json({
      error: "Failed to analyze project request.",
      details: err instanceof Error ? err.message : "Unknown error",
    });
  }
});

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => {
  console.log(`BriefReady backend running on http://localhost:${PORT}`);
});



