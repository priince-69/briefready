
import { Router } from "express";

 import {
  createAnalysis,
  getAllAnalyses,
  getAnalysisById,
  deleteAnalysis,
  improveAnalysisById,
  getImprovementHistory,
  exportAnalysisPdf,
  updateAnalysisById,
  reanalyzeAnalysisById,
} from "../controllers/analysis.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

// All analysis endpoints require authentication.
router.post("/", authMiddleware, createAnalysis);
router.get("/", authMiddleware, getAllAnalyses);
router.get("/:id", authMiddleware, getAnalysisById);
router.delete("/:id", authMiddleware, deleteAnalysis);
router.post("/:id/improve", authMiddleware, improveAnalysisById);
router.get("/:id/improvements", authMiddleware, getImprovementHistory);
router.get("/:id/export/pdf", authMiddleware, exportAnalysisPdf);
router.put("/:id", authMiddleware, updateAnalysisById);
router.post("/:id/reanalyze", authMiddleware, reanalyzeAnalysisById);

export default router;
 