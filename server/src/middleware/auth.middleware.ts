
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import Session from "../models/Session.js";

// Make userId and sessionId available on Express requests
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      sessionId?: string;
    }
  }
}

interface JwtPayload extends jwt.JwtPayload {
  sub?: string;
  jti?: string;
}

const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Authentication required. Please log in.",
    });
    return;
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({
      success: false,
      message: "Invalid authentication token.",
    });
    return;
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500).json({
      success: false,
      message: "Authentication configuration error.",
    });
    return;
  }

  let decoded: string | jwt.JwtPayload;

  try {
    decoded = jwt.verify(token, secret);
  } catch {
    res.status(401).json({
      success: false,
      message: "Your session is invalid or has expired. Please log in again.",
    });
    return;
  }

  if (typeof decoded === "string") {
    res.status(401).json({
      success: false,
      message: "Invalid authentication token.",
    });
    return;
  }

  const payload = decoded as JwtPayload;

  if (!payload.sub || !payload.jti) {
    res.status(401).json({
      success: false,
      message: "Invalid authentication token.",
    });
    return;
  }

  try {
    const session = await Session.findOne({
      _id: payload.jti,
      userId: payload.sub,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      res.status(401).json({
        success: false,
        message: "Your session is invalid or has expired. Please log in again.",
      });
      return;
    }

    req.userId = payload.sub;
    req.sessionId = payload.jti;

    next();
  } catch {
    res.status(500).json({
      success: false,
      message: "Unable to verify your session. Please try again.",
    });
  }
};

export default authMiddleware;
