
import { Router } from "express";

import { createAnalysis } from "../controllers/analysis.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

// All analysis endpoints require authentication.
router.post("/", authMiddleware, createAnalysis);

export default router;
