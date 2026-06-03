import { Router } from "express";
import { z } from "zod";
import { events } from "@vibe/shared";
import { asyncRoute, ok } from "../lib/http.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get(
  "/",
  asyncRoute(async (_req, res) => {
    ok(res, events);
  })
);

router.post(
  "/",
  requireAuth,
  asyncRoute(async (req, res) => {
    const body = z
      .object({
        title: z.string().min(3),
        communityId: z.string().optional(),
        city: z.string(),
        startsAt: z.string().datetime(),
        description: z.string().min(10)
      })
      .parse(req.body);

    ok(res, { id: crypto.randomUUID(), ...body, attendees: 1, createdAt: new Date().toISOString() });
  })
);

router.post(
  "/:eventId/rsvp",
  requireAuth,
  asyncRoute(async (req, res) => {
    const body = z.object({ status: z.enum(["GOING", "MAYBE", "DECLINED"]) }).parse(req.body);
    ok(res, { eventId: req.params.eventId, status: body.status });
  })
);

export default router;
