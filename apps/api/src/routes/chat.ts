import { Router } from "express";
import { z } from "zod";
import { discoveryProfiles, viewerProfile } from "@vibe/shared";
import { asyncRoute, ok } from "../lib/http.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { moderateText } from "../services/ai.js";

const router = Router();

const demoMessages = [
  {
    id: "m-1",
    chatId: "chat-lena",
    senderId: "u-lena",
    body: "I saw supper clubs and jazz. Dangerous overlap.",
    type: "TEXT",
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    readBy: ["u-viewer"]
  },
  {
    id: "m-2",
    chatId: "chat-lena",
    senderId: "u-viewer",
    body: "Only dangerous if you have strong opinions about the first song.",
    type: "TEXT",
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    readBy: ["u-viewer", "u-lena"]
  }
];

router.get(
  "/threads",
  optionalAuth,
  asyncRoute(async (_req, res) => {
    ok(
      res,
      discoveryProfiles.slice(0, 3).map((profile, index) => ({
        id: `chat-${profile.name.toLowerCase()}`,
        match: profile,
        unread: index === 0 ? 2 : 0,
        lastMessage: index === 0 ? "Dangerous overlap." : "What are you curious about lately?",
        typing: index === 1
      }))
    );
  })
);

router.get(
  "/:chatId/messages",
  optionalAuth,
  asyncRoute(async (req, res) => {
    ok(res, demoMessages.map((message) => ({ ...message, chatId: req.params.chatId })));
  })
);

router.post(
  "/:chatId/messages",
  requireAuth,
  asyncRoute(async (req, res) => {
    const body = z.object({ body: z.string().min(1).max(2000), type: z.enum(["TEXT", "IMAGE", "VOICE"]).default("TEXT") }).parse(req.body);
    const moderation = await moderateText(body.body);
    ok(res, {
      id: crypto.randomUUID(),
      chatId: req.params.chatId,
      senderId: viewerProfile.id,
      body: body.body,
      type: body.type,
      moderation,
      createdAt: new Date().toISOString(),
      readBy: [viewerProfile.id]
    });
  })
);

router.post(
  "/:chatId/unmatch",
  requireAuth,
  asyncRoute(async (req, res) => {
    ok(res, { chatId: req.params.chatId, unmatched: true });
  })
);

export default router;
