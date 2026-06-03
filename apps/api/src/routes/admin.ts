import { Router } from "express";
import { communities, discoveryProfiles, events, feedPosts } from "@vibe/shared";
import { asyncRoute, ok } from "../lib/http.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requireRole("ADMIN", "MODERATOR"));

router.get(
  "/analytics",
  asyncRoute(async (_req, res) => {
    ok(res, {
      users: { total: 1284300, verified: 882114, weeklyGrowth: 14.8 },
      matching: { matchesToday: 482390, averageCompatibility: 78, superLikes: 31620 },
      safety: { openReports: 418, aiResolved: 12040, fakeProfileRisk: 0.7 },
      communities: { total: communities.length, eventsThisWeek: events.length, postsToday: feedPosts.length }
    });
  })
);

router.get(
  "/users",
  asyncRoute(async (_req, res) => {
    ok(res, discoveryProfiles.map((profile) => ({ ...profile, risk: profile.verified ? "low" : "review" })));
  })
);

router.get(
  "/reports",
  asyncRoute(async (_req, res) => {
    ok(res, [
      {
        id: "r-1",
        target: "u-noah",
        reason: "Photo authenticity review",
        priority: "medium",
        status: "OPEN",
        createdAt: new Date(Date.now() - 1000 * 60 * 31).toISOString()
      },
      {
        id: "r-2",
        target: "post-prompt-77",
        reason: "Comment harassment signal",
        priority: "high",
        status: "REVIEWING",
        createdAt: new Date(Date.now() - 1000 * 60 * 82).toISOString()
      }
    ]);
  })
);

export default router;
