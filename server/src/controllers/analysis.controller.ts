
import type { Request, Response } from "express";
import { Types } from "mongoose";

import Analysis from "../models/Analysis.js";
import { analyzeBriefSchema } from "../validators/analysis.validator.js";
import { analyzeBriefWithGemini } from "../services/gemini.service.js";

export const createAnalysis = async (
  req: Request,
  res: Response
): Promise<void> => {
  // 1. Confirm that the user is authenticated.
  if (!req.userId || !Types.ObjectId.isValid(req.userId)) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
    return;
  }

  // 2. Validate the submitted project request.
  const validation = analyzeBriefSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Please provide a valid project brief.",
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const { briefText } = validation.data;

  // Generate a title from the first line of the request.
  const title =
    briefText.split(/\r?\n/)[0]?.trim().slice(0, 200) ||
    "Untitled Project";

  // 3. Send the project request to Gemini.
  let aiAnalysis;

  try {
    aiAnalysis = await analyzeBriefWithGemini(briefText);
  } catch (error) {
    console.error("Gemini analysis failed:", error);

    res.status(502).json({
      success: false,
      message: "The AI analysis service could not process your request. Please try again.",
    });
    return;
  }

  // 4. Save the validated analysis to MongoDB.
  try {
    const savedAnalysis = await Analysis.create({
      userId: new Types.ObjectId(req.userId),
      title,
      originalRequest: briefText,
      sourceChannel: "Direct",
      ...aiAnalysis,
    });

    res.status(201).json({
      success: true,
      message: "Project brief analyzed successfully.",
      data: savedAnalysis,
    });
  } catch (error) {
    console.error("Failed to save analysis:", error);

    res.status(500).json({
      success: false,
      message: "Analysis was generated but could not be saved. Please try again.",
    });
  }
};
