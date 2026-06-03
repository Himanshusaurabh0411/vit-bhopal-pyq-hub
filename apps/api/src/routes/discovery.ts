import { Router } from "express";
import { z } from "zod";
import { computeCompatibility, discoveryProfiles, rankProfiles, viewerProfile } from "@vibe/shared";
import { asyncRoute, ok } from "../lib/http.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import type { AuthenticatedRequest } from "../types.js";

const router = Router();

router.get(
  "/",
  optionalAuth,
  asyncRoute(async (req, res) => {
    const interests = typeof req.query.interests === "string" ? req.query.interests.split(",").filter(Boolean) : undefined;
    const goals = typeof req.query.goals === "string" ? (req.query.goals.split(",").filter(Boolean) as never) : undefined;
    const ageRange =
      typeof req.query.minAge === "string" && typeof req.query.maxAge === "string"
        ? ([Number(req.query.minAge), Number(req.query.maxAge)] as [number, number])
        : undefined;

    const ranked = rankProfiles(viewerProfile, discoveryProfiles, { interests, goals, ageRange });
    ok(res, ranked, {
      algorithm: "interest_trait_goal_activity_v1",
      authenticated: Boolean((req as AuthenticatedRequest).user)
    });
  })
);

router.post(
  "/swipe",
  requireAuth,
  asyncRoute<AuthenticatedRequest>(async (req, res) => {
    const body = z
      .object({
        receiverId: z.string(),
        action: z.enum(["LIKE", "PASS", "SUPER_LIKE"])
      })
      .parse(req.body);

    const isMatch = body.action !== "PASS" && Math.random() > 0.35;
    ok(res, {
      action: body.action,
      receiverId: body.receiverId,
      matched: isMatch,
      matchId: isMatch ? crypto.randomUUID() : null
    });
  })
);

router.post(
  "/rewind",
  requireAuth,
  asyncRoute(async (_req, res) => {
    ok(res, { restored: true, profile: discoveryProfiles[0] });
  })
);

router.get(
  "/ideal",
  optionalAuth,
  asyncRoute(async (_req, res) => {
    const [top] = rankProfiles(viewerProfile, discoveryProfiles);
    ok(res, {
      profile: top.profile,
      compatibility: top.compatibility,
      explanation: computeCompatibility(viewerProfile, top.profile).reasons
    });
  })
);

export default router;
