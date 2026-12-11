
import { Router } from "express";

import {
  register,
  login,
  getMe,
  updateMe,
  changePassword,
  refreshAccessToken,
  logout,
} from "../controllers/auth.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";

import {
  loginLimiter,
  registerLimiter,
  refreshLimiter,
} from "../middleware/rate-limit.middleware.js";

const router = Router();

// Public routes with rate limiting
router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, login);
router.post("/refresh", refreshLimiter, refreshAccessToken);

// Protected routes
router.get("/me", authMiddleware, getMe);
router.put("/me", authMiddleware, updateMe);
router.put("/password", authMiddleware, changePassword);
router.post("/logout", authMiddleware, logout);

export default router;
