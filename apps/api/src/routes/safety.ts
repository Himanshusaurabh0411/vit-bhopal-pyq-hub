import { Router } from "express";
import { z } from "zod";
import { asyncRoute, ok } from "../lib/http.js";
import { requireAuth } from "../middleware/auth.js";
import { moderateText } from "../services/ai.js";

const router = Router();

router.get(
  "/privacy",
  requireAuth,
  asyncRoute(async (_req, res) => {
    ok(res, {
      incognito: false,
      showDistance: true,
      showOnlineStatus: true,
      screenshotAlerts: true,
      blockedUsers: 0
    });
  })
);

router.post(
  "/report",
  requireAuth,
  asyncRoute(async (req, res) => {
    const body = z.object({ targetId: z.string(), reason: z.string(), details: z.string().optional() }).parse(req.body);
    ok(res, { id: crypto.randomUUID(), status: "OPEN", ...body, createdAt: new Date().toISOString() });
  })
);

router.post(
  "/block",
  requireAuth,
  asyncRoute(async (req, res) => {
    const body = z.object({ targetId: z.string() }).parse(req.body);
    ok(res, { targetId: body.targetId, blocked: true });
  })
);

router.post(
  "/screen-content",
  asyncRoute(async (req, res) => {
    const body = z.object({ text: z.string() }).parse(req.body);
    ok(res, await moderateText(body.text));
  })
);

export default router;
