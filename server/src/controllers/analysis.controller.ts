import mongoose from "mongoose";
import type { Request, Response } from "express";
import { Types } from "mongoose";

import Analysis from "../models/Analysis.js";
import { analyzeBriefSchema } from "../validators/analysis.validator.js";
import { analyzeBriefWithGemini } from "../services/gemini.service.js";
import { improveAnalysis } from "../services/improve-analysis.service.js";
import { improveAnalysisSchema } from "../validators/improve-analysis.validator.js";
import { generateAnalysisPdf } from "../services/pdf-report.service.js";
import { updateAnalysisSchema } from "../validators/analysis-update.validator.js";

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


export const getAnalysisById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId || !Types.ObjectId.isValid(req.userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const id = req.params.id;

if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
  res.status(400).json({
    success: false,
    message: "Invalid analysis ID.",
  });
  return;
}

    const analysis = await Analysis.findOne({
      _id: id,
      userId: new Types.ObjectId(req.userId),
    }).select("-__v");

    if (!analysis) {
      res.status(404).json({
        success: false,
        message: "Analysis not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error("Failed to retrieve analysis:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve analysis.",
    });
  }
};


export const deleteAnalysis = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId || !Types.ObjectId.isValid(req.userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const id = req.params.id;

    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid analysis ID.",
      });
      return;
    }

    const deletedAnalysis = await Analysis.findOneAndDelete({
      _id: id,
      userId: new Types.ObjectId(req.userId),
    });

    if (!deletedAnalysis) {
      res.status(404).json({
        success: false,
        message: "Analysis not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Analysis deleted successfully.",
    });
  } catch (error) {
    console.error("Failed to delete analysis:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete analysis.",
    });
  }
};



export const improveAnalysisById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Verify authenticated user.
    if (!req.userId || !Types.ObjectId.isValid(req.userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    // Validate analysis ID.
    const id = req.params.id;

    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid analysis ID.",
      });
      return;
    }

    // Validate improvement instructions.
    const validation = improveAnalysisSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid improvement instructions.",
        errors: validation.error.flatten(),
      });
      return;
    }

    // Find analysis belonging to authenticated user.
    const analysis = await Analysis.findOne({
      _id: id,
      userId: new Types.ObjectId(req.userId),
    });

    if (!analysis) {
      res.status(404).json({
        success: false,
        message: "Analysis not found.",
      });
      return;
    }

    // Prepare original analysis for Gemini.
    const originalAnalysis = {
      completenessScore: analysis.completenessScore,
      status: analysis.status,
      confirmedRequirements: analysis.confirmedRequirements,
      unclearRequirements: analysis.unclearRequirements,
      missingInformation: analysis.missingInformation,
      vagueLanguage: analysis.vagueLanguage,
      deliverablesChecklist: analysis.deliverablesChecklist,
      clientQuestions: analysis.clientQuestions,
      projectBrief: analysis.projectBrief,
      highlightedPhrases: analysis.highlightedPhrases,
    };

    // Ask Gemini to improve the analysis.
    const improvedAnalysis = await improveAnalysis(
      originalAnalysis,
      validation.data.instructions
    );

    // Create a new improvement version.
    const version = analysis.improvements.length + 1;

    analysis.improvements.push({
      version,
      instructions: validation.data.instructions,
      improvedBrief: improvedAnalysis.projectBrief,
      createdAt: new Date(),
    });

    // Save improvement history.
    await analysis.save();

    res.status(200).json({
      success: true,
      message: "Project brief improved successfully.",
      data: {
        analysisId: analysis._id,
        version,
        improvedBrief: improvedAnalysis.projectBrief,
      },
    });
  } catch (error) {
    console.error("Failed to improve analysis:", error);

    res.status(500).json({
      success: false,
      message: "Failed to improve project brief.",
    });
  }
};



export const getAllAnalyses = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId || !Types.ObjectId.isValid(req.userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    // Read pagination values from query parameters.
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const skip = (page - 1) * limit;

    // Only retrieve analyses belonging to the logged-in user.
    const filter = {
      userId: new Types.ObjectId(req.userId),
    };

    // Get total count and current page results.
    const [analyses, totalAnalyses] = await Promise.all([
      Analysis.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-__v"),

      Analysis.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalAnalyses / limit);

    res.status(200).json({
      success: true,
      pagination: {
        currentPage: page,
        limit,
        totalAnalyses,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
      count: analyses.length,
      data: analyses,
    });
  } catch (error) {
    console.error("Failed to retrieve analyses:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve your analyses.",
    });
  }
};


export const getImprovementHistory = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId || !Types.ObjectId.isValid(req.userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const id = req.params.id;

    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid analysis ID.",
      });
      return;
    }

    const analysis = await Analysis.findOne({
      _id: id,
      userId: new Types.ObjectId(req.userId),
    }).select("improvements");

    if (!analysis) {
      res.status(404).json({
        success: false,
        message: "Analysis not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      count: analysis.improvements.length,
      data: analysis.improvements,
    });
  } catch (error) {
    console.error("Failed to retrieve improvement history:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve improvement history.",
    });
  }
};

export const exportAnalysisPdf = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const id = req.params.id;

     if (
  !userId ||
  typeof id !== "string" ||
  !mongoose.Types.ObjectId.isValid(id)
) {
      res.status(400).json({
        success: false,
        message: "Invalid analysis ID.",
      });
      return;
    }

    const versionParam = req.query.version;
    let improvedVersion: number | undefined;

    if (versionParam !== undefined) {
      const parsedVersion = Number(versionParam);

      if (
        !Number.isInteger(parsedVersion) ||
        parsedVersion < 1
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid improvement version.",
        });
        return;
      }

      improvedVersion = parsedVersion;
    }

   const pdfDocument = await generateAnalysisPdf(
  id,
  userId,
  improvedVersion
);

const analysis = await Analysis.findOne({
  _id: id,
  userId,
}).select("title");

const safeTitle = (analysis?.title || "BriefReady-Report")
  .replace(/[^a-zA-Z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "")
  .slice(0, 80);

const shortTitle = safeTitle
  .split("-")
  .slice(0, 5)
  .join("-");

const filename =
  improvedVersion === undefined
    ? `${shortTitle}.pdf`
    : `${shortTitle}-v${improvedVersion}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    pdfDocument.pipe(res);
    pdfDocument.end();
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "ANALYSIS_NOT_FOUND"
    ) {
      res.status(404).json({
        success: false,
        message: "Analysis not found.",
      });
      return;
    }

    console.error("PDF export error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate PDF report.",
    });
  }
};



export const updateAnalysisById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId || !Types.ObjectId.isValid(req.userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const id = req.params.id;

    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid analysis ID.",
      });
      return;
    }

    const validation = updateAnalysisSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid analysis update.",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    const analysis = await Analysis.findOne({
      _id: id,
      userId: new Types.ObjectId(req.userId),
    });

    if (!analysis) {
      res.status(404).json({
        success: false,
        message: "Analysis not found.",
      });
      return;
    }

    const updates = validation.data;

    if (updates.deliverablesChecklist !== undefined) {
      analysis.deliverablesChecklist = updates.deliverablesChecklist;
    }

    if (updates.projectBrief !== undefined) {
      analysis.projectBrief = updates.projectBrief;
    }

    await analysis.save();

    res.status(200).json({
      success: true,
      message: "Analysis updated successfully.",
      data: analysis,
    });
  } catch (error) {
    console.error("Failed to update analysis:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update analysis.",
    });
  }
};


export const reanalyzeAnalysisById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId || !Types.ObjectId.isValid(req.userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const id = req.params.id;

    if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid analysis ID.",
      });
      return;
    }

    const analysis = await Analysis.findOne({
      _id: id,
      userId: new Types.ObjectId(req.userId),
    });

    if (!analysis) {
      res.status(404).json({
        success: false,
        message: "Analysis not found.",
      });
      return;
    }

    const aiAnalysis = await analyzeBriefWithGemini(
      analysis.originalRequest
    );

    analysis.completenessScore = aiAnalysis.completenessScore;
    analysis.status = aiAnalysis.status;
    analysis.confirmedRequirements = aiAnalysis.confirmedRequirements;
    analysis.unclearRequirements = aiAnalysis.unclearRequirements;
    analysis.missingInformation = aiAnalysis.missingInformation;
    analysis.vagueLanguage = aiAnalysis.vagueLanguage;
    analysis.deliverablesChecklist = aiAnalysis.deliverablesChecklist;
    analysis.clientQuestions = aiAnalysis.clientQuestions;
    analysis.projectBrief = aiAnalysis.projectBrief;
    analysis.highlightedPhrases = aiAnalysis.highlightedPhrases;

    await analysis.save();

    res.status(200).json({
      success: true,
      message: "Project analysis refreshed successfully.",
      data: analysis,
    });
  } catch (error) {
    console.error("Failed to re-analyze project:", error);

    res.status(500).json({
      success: false,
      message: "Failed to re-analyze project.",
    });
  }
};
