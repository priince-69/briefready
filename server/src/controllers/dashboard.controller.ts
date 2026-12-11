import type { Request, Response } from "express";
import mongoose from "mongoose";

import Analysis from "../models/Analysis.js";

export const getDashboardOverview = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [overview] = await Analysis.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
        },
      },
      {
        $group: {
          _id: null,
          totalAnalyses: { $sum: 1 },
          averageCompletenessScore: {
            $avg: "$completenessScore",
          },
          needsClarificationAnalyses: {
            $sum: {
              $cond: [{ $eq: ["$status", "Needs Clarification"] }, 1, 0],
            },
          },
        },
      },
    ]);

    const analysesThisMonth = await Analysis.countDocuments({
      userId: new mongoose.Types.ObjectId(userId),
      createdAt: { $gte: startOfMonth },
    });

    res.status(200).json({
      success: true,
      data: {
        totalAnalyses: overview?.totalAnalyses ?? 0,
        averageCompletenessScore: Math.round(
          overview?.averageCompletenessScore ?? 0,
        ),
        needsClarificationAnalyses: overview?.needsClarificationAnalyses ?? 0,
        analysesThisMonth,
      },
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard overview.",
    });
  }
};

export const getAnalysisStatusBreakdown = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const statusBreakdown = await Analysis.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    res.status(200).json({
      success: true,
      data: statusBreakdown.map((item) => ({
        status: item._id,
        count: item.count,
      })),
    });
  } catch (error) {
    console.error("Dashboard status breakdown error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve analysis status breakdown.",
    });
  }
};

export const getRecentAnalyses = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const recentAnalyses = await Analysis.find({ userId })
      .select("title completenessScore status sourceChannel createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    res.status(200).json({
      success: true,
      count: recentAnalyses.length,
      data: recentAnalyses,
    });
  } catch (error) {
    console.error("Recent analyses error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve recent analyses.",
    });
  }
};

export const getAnalysisTrends = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const daysParam = req.query.days;
    const days = daysParam === undefined ? 7 : Number(daysParam);

    if (
      typeof daysParam === "string" &&
      (!Number.isInteger(days) || days < 1 || days > 90)
    ) {
      res.status(400).json({
        success: false,
        message: "Days must be a number between 1 and 90.",
      });
      return;
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days + 1);
    startDate.setHours(0, 0, 0, 0);

    const trends = await Analysis.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    res.status(200).json({
      success: true,
      period: `${days} days`,
      data: trends.map((item) => ({
        date: item._id,
        count: item.count,
      })),
    });
  } catch (error) {
    console.error("Analysis trends error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve analysis trends.",
    });
  }
};
