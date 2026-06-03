import { Router } from "express";
import { z } from "zod";
import { feedPosts } from "@vibe/shared";
import { asyncRoute, ok } from "../lib/http.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get(
  "/",
  asyncRoute(async (req, res) => {
    const interest = typeof req.query.interest === "string" ? req.query.interest : undefined;
    ok(res, interest ? feedPosts.filter((post) => post.interests.includes(interest)) : feedPosts);
  })
);

router.post(
  "/",
  requireAuth,
  asyncRoute(async (req, res) => {
    const body = z.object({ text: z.string().min(1).max(500), interests: z.array(z.string()).default([]), image: z.string().url().optional() }).parse(req.body);
    ok(res, { id: crypto.randomUUID(), ...body, createdAt: new Date().toISOString(), likes: 0, comments: 0 });
  })
);

router.post(
  "/:postId/like",
  requireAuth,
  asyncRoute(async (req, res) => {
    ok(res, { postId: req.params.postId, liked: true });
  })
);

router.post(
  "/:postId/save",
  requireAuth,
  asyncRoute(async (req, res) => {
    ok(res, { postId: req.params.postId, saved: true });
  })
);

export default router;
