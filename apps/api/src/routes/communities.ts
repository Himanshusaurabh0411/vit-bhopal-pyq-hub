import { Router } from "express";
import { z } from "zod";
import { communities } from "@vibe/shared";
import { asyncRoute, ok } from "../lib/http.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get(
  "/",
  asyncRoute(async (_req, res) => {
    ok(res, communities);
  })
);

router.post(
  "/",
  requireAuth,
  asyncRoute(async (req, res) => {
    const body = z.object({ name: z.string().min(2), category: z.string(), description: z.string().min(10) }).parse(req.body);
    ok(res, {
      id: crypto.randomUUID(),
      ...body,
      members: 1,
      liveChat: true,
      createdAt: new Date().toISOString()
    });
  })
);

router.post(
  "/:communityId/join",
  requireAuth,
  asyncRoute(async (req, res) => {
    ok(res, { communityId: req.params.communityId, joined: true });
  })
);

export default router;
