import { Router } from "express";
import multer from "multer";
import { ApiError, asyncRoute, ok } from "../lib/http.js";
import { requireAuth } from "../middleware/auth.js";
import { uploadBuffer } from "../services/storage.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }
});

const router = Router();

router.post(
  "/image",
  requireAuth,
  upload.single("file"),
  asyncRoute(async (req, res) => {
    if (!req.file) throw new ApiError(400, "No file uploaded");
    const result = await uploadBuffer(req.file.buffer, "vibe/images");
    ok(res, result);
  })
);

router.post(
  "/voice-note",
  requireAuth,
  upload.single("file"),
  asyncRoute(async (req, res) => {
    if (!req.file) throw new ApiError(400, "No file uploaded");
    const result = await uploadBuffer(req.file.buffer, "vibe/voice-notes");
    ok(res, result);
  })
);

export default router;
