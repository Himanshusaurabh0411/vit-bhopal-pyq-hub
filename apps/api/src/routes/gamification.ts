import { Router } from "express";
import { achievements, viewerProfile } from "@vibe/shared";
import { asyncRoute, ok } from "../lib/http.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";

const router = Router();

router.get(
  "/summary",
  optionalAuth,
  asyncRoute(async (_req, res) => {
    ok(res, {
      profileScore: viewerProfile.profileCompletion,
      matchStreak: 9,
      dailyReward: { points: 40, label: "Thoughtful opener bonus" },
      achievements
    });
  })
);

router.post(
  "/claim-daily",
  requireAuth,
  asyncRoute(async (_req, res) => {
    ok(res, { claimed: true, points: 40, streakDay: 9 });
  })
);

export default router;
