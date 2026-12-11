import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import {
  createSession,
  revokeSession,
  revokeAllUserSessions,
} from "../services/session.service.js";
import Session from "../models/Session.js";

import {
  generateRefreshToken,
  hashRefreshToken,
} from "../services/session.service.js";

const createToken = (userId: string, sessionId: string): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || "15m";

  const options: SignOptions = {
    subject: userId,
    jwtid: sessionId,
    expiresIn: expiresIn as NonNullable<SignOptions["expiresIn"]>,
  };

  return jwt.sign({}, secret, options);
};

const validatePassword = (password: string): string | null => {
  if (password.length < 8 || password.length > 128) {
    return "Password must be between 8 and 128 characters.";
  }

  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }

  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }

  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number.";
  }

  if (!/[^A-Za-z0-9\s]/.test(password)) {
    return "Password must contain at least one special character.";
  }

  return null;
};

// Register a new user
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, company, role } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
      return;
    }

    if (name.trim().length < 2 || name.trim().length > 100) {
      res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters.",
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    const passwordError = validatePassword(password);

    if (passwordError) {
      res.status(400).json({
        success: false,
        message: passwordError,
      });
      return;
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      company: typeof company === "string" ? company.trim() : "",
      role: typeof role === "string" ? role.trim() : "",
    });

    const { sessionId, refreshToken } = await createSession(
      user._id.toString(),
    );

    const token = createToken(user._id.toString(), sessionId);

    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        company: user.company,
        role: user.role,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
      return;
    }

    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create your account.",
    });
  }
};

// Log in an existing user
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
      return;
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

     const { sessionId, refreshToken } = await createSession(
  user._id.toString()
);

const token = createToken(user._id.toString(), sessionId);

    res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        company: user.company,
        role: user.role,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to log in.",
    });
  }
};

// Get the currently logged-in user's profile
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        company: user.company,
        role: user.role,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve your profile.",
    });
  }
};

// Update the currently logged-in user's profile
export const updateMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, company, role, preferences } = req.body;

    const updates: Record<string, unknown> = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 100
      ) {
        res.status(400).json({
          success: false,
          message: "Name must be between 2 and 100 characters.",
        });
        return;
      }

      updates.name = name.trim();
    }

    if (company !== undefined) {
      if (typeof company !== "string") {
        res.status(400).json({
          success: false,
          message: "Company must be text.",
        });
        return;
      }

      updates.company = company.trim();
    }

    if (role !== undefined) {
      if (typeof role !== "string") {
        res.status(400).json({
          success: false,
          message: "Role must be text.",
        });
        return;
      }

      updates.role = role.trim();
    }

    if (preferences !== undefined) {
      if (
        !preferences ||
        typeof preferences !== "object" ||
        Array.isArray(preferences)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid preferences.",
        });
        return;
      }

      const allowedKeys = [
        "emailNotifications",
        "weeklyDigest",
        "defaultScoreThreshold",
        "autoHighlightPhrases",
      ];

      for (const key of Object.keys(preferences)) {
        if (!allowedKeys.includes(key)) {
          res.status(400).json({
            success: false,
            message: `Unsupported preference: ${key}`,
          });
          return;
        }
      }

      const prefs = preferences as Record<string, unknown>;

      if (
        prefs.emailNotifications !== undefined &&
        typeof prefs.emailNotifications !== "boolean"
      ) {
        res.status(400).json({
          success: false,
          message: "emailNotifications must be true or false.",
        });
        return;
      }

      if (
        prefs.weeklyDigest !== undefined &&
        typeof prefs.weeklyDigest !== "boolean"
      ) {
        res.status(400).json({
          success: false,
          message: "weeklyDigest must be true or false.",
        });
        return;
      }

      if (
        prefs.autoHighlightPhrases !== undefined &&
        typeof prefs.autoHighlightPhrases !== "boolean"
      ) {
        res.status(400).json({
          success: false,
          message: "autoHighlightPhrases must be true or false.",
        });
        return;
      }

      if (prefs.defaultScoreThreshold !== undefined) {
        const threshold = prefs.defaultScoreThreshold;

        if (typeof threshold !== "number" || threshold < 0 || threshold > 100) {
          res.status(400).json({
            success: false,
            message: "defaultScoreThreshold must be between 0 and 100.",
          });
          return;
        }
      }

      for (const [key, value] of Object.entries(prefs)) {
        updates[`preferences.${key}`] = value;
      }
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        company: user.company,
        role: user.role,
        preferences: user.preferences,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update your profile.",
    });
  }
};

// Change the logged-in user's password
export const changePassword = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
      return;
    }

    const passwordError = validatePassword(newPassword);

    if (passwordError) {
      res.status(400).json({
        success: false,
        message: passwordError,
      });
      return;
    }
    const user = await User.findById(req.userId).select("+password");

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found.",
      });
      return;
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!passwordMatches) {
      res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
      return;
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    await revokeAllUserSessions(user._id.toString());

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to change your password.",
    });
  }
};



const REFRESH_TOKEN_EXPIRY_DAYS = 7;

// Refresh access and refresh tokens
export const refreshAccessToken = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { refreshToken: currentRefreshToken } = req.body;

    if (
      typeof currentRefreshToken !== "string" ||
      !currentRefreshToken
    ) {
      res.status(400).json({
        success: false,
        message: "Refresh token is required.",
      });
      return;
    }

    const currentHash = hashRefreshToken(currentRefreshToken);

    const newRefreshToken = generateRefreshToken();
    const newRefreshHash = hashRefreshToken(newRefreshToken);

    const newExpiry = new Date(
      Date.now() +
        REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000
    );

    // Atomically rotate the refresh token.
    const session = await Session.findOneAndUpdate(
      {
        refreshTokenHash: currentHash,
        revokedAt: null,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          refreshTokenHash: newRefreshHash,
          expiresAt: newExpiry,
        },
      },
      {
        new: true,
      }
    );

    if (!session) {
      res.status(401).json({
        success: false,
        message: "Refresh token is invalid or expired. Please log in again.",
      });
      return;
    }

    const token = createToken(
      session.userId.toString(),
      session._id.toString()
    );

    res.status(200).json({
      success: true,
      message: "Tokens refreshed successfully.",
      token,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error("Refresh token error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to refresh your session.",
    });
  }
};



export const logout = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId || !req.sessionId) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
      return;
    }

    await revokeSession(req.sessionId, req.userId);

    res.status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    console.error("Logout error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to log out.",
    });
  }
};
