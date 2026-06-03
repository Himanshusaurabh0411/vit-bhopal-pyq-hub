import { Router } from "express";
import { discoveryProfiles, rankProfiles, viewerProfile } from "@vibe/shared";
import { asyncRoute, ok } from "../lib/http.js";
import { optionalAuth } from "../middleware/auth.js";
import { generateMatchExplanation } from "../services/ai.js";

const router = Router();

router.get(
  "/",
  optionalAuth,
  asyncRoute(async (_req, res) => {
    ok(res, rankProfiles(viewerProfile, discoveryProfiles).slice(0, 6));
  })
);

router.get(
  "/:profileId/explain",
  optionalAuth,
  asyncRoute(async (req, res) => {
    const match = discoveryProfiles.find((profile) => profile.id === req.params.profileId) ?? discoveryProfiles[0];
    const ranked = rankProfiles(viewerProfile, [match])[0];
    const explanation = await generateMatchExplanation(viewerProfile, match, ranked.compatibility);
    ok(res, { profile: match, compatibility: ranked.compatibility, explanation });
  })
);

export default router;
