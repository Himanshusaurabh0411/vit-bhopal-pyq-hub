import { Router } from "express";
import { z } from "zod";
import { discoveryProfiles, viewerProfile } from "@vibe/shared";
import { asyncRoute, ok } from "../lib/http.js";
import { detectConversationHealth, generateIcebreakers, improveMessage, moderateText } from "../services/ai.js";

const router = Router();

router.post(
  "/icebreakers",
  asyncRoute(async (req, res) => {
    const body = z.object({ profileId: z.string().optional() }).parse(req.body);
    const match = discoveryProfiles.find((profile) => profile.id === body.profileId) ?? discoveryProfiles[0];
    ok(res, await generateIcebreakers(viewerProfile, match));
  })
);

router.post(
  "/improve-message",
  asyncRoute(async (req, res) => {
    const body = z.object({ message: z.string().min(1), tone: z.string().optional() }).parse(req.body);
    ok(res, { original: body.message, improved: await improveMessage(body.message, body.tone) });
  })
);

router.post(
  "/conversation-health",
  asyncRoute(async (req, res) => {
    const body = z.object({ messages: z.array(z.string()).default([]) }).parse(req.body);
    ok(res, { analysis: await detectConversationHealth(body.messages) });
  })
);

router.post(
  "/moderate",
  asyncRoute(async (req, res) => {
    const body = z.object({ text: z.string().min(1) }).parse(req.body);
    ok(res, await moderateText(body.text));
  })
);

export default router;
