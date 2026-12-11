
import { Router } from "express";

import authMiddleware from "../middleware/auth.middleware.js";
import { getAnalysisStatusBreakdown, getAnalysisTrends, getDashboardOverview, getRecentAnalyses } from "../controllers/dashboard.controller.js";

const router = Router();

// Get dashboard overview
router.get("/overview", authMiddleware, getDashboardOverview);
router.get("/status-breakdown", authMiddleware, getAnalysisStatusBreakdown);
router.get("/recent", authMiddleware, getRecentAnalyses);
router.get("/trends", authMiddleware, getAnalysisTrends);

export default router;
