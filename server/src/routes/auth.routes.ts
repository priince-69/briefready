
import { Router } from "express";

import {
  register,
  login,
  getMe,
  updateMe,
  changePassword,
} from "../controllers/auth.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

const router = Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.get("/me", authMiddleware, getMe);
router.put("/me", authMiddleware, updateMe);
router.put("/password", authMiddleware, changePassword);

export default router;
