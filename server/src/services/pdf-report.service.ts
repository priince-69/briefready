
import type PDFKit from "pdfkit";

import Analysis from "../models/Analysis.js";
import { createAnalysisPdf } from "../templates/pdf-report.template.js";

export const generateAnalysisPdf = async (
  analysisId: string,
  userId: string,
  improvedVersion?: number
): Promise<PDFKit.PDFDocument> => {
  // Find analysis belonging to the authenticated user.
  const analysis = await Analysis.findOne({
    _id: analysisId,
    userId,
  });

  if (!analysis) {
    throw new Error("ANALYSIS_NOT_FOUND");
  }

  // Generate the PDF using the existing template.
  const pdfDocument = createAnalysisPdf(
    analysis,
    improvedVersion
  );

  return pdfDocument;
};
