
import crypto from "node:crypto";
import mongoose from "mongoose";
import Session from "../models/Session.js";

const REFRESH_TOKEN_EXPIRY_DAYS = 7;

export const generateRefreshToken = (): string => {
  return crypto.randomBytes(64).toString("hex");
};

export const hashRefreshToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const createSession = async (
  userId: string
): Promise<{ sessionId: string; refreshToken: string }> => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new Error("Invalid user ID.");
  }

  const refreshToken = generateRefreshToken();
  const refreshTokenHash = hashRefreshToken(refreshToken);

  const expiresAt = new Date(
    Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000
  );

  const session = await Session.create({
    userId: new mongoose.Types.ObjectId(userId),
    refreshTokenHash,
    expiresAt,
  });

  return {
    sessionId: session._id.toString(),
    refreshToken,
  };
};

export const revokeSession = async (
  sessionId: string,
  userId: string
): Promise<void> => {
  await Session.updateOne(
    {
      _id: sessionId,
      userId,
      revokedAt: null,
    },
    {
      $set: { revokedAt: new Date() },
    }
  );
};

export const revokeAllUserSessions = async (
  userId: string
): Promise<void> => {
  await Session.updateMany(
    {
      userId,
      revokedAt: null,
    },
    {
      $set: { revokedAt: new Date() },
    }
  );
};
