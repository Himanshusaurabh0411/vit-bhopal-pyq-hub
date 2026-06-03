import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { createServer } from "http";
import morgan from "morgan";
import adminRoutes from "./routes/admin.js";
import aiRoutes from "./routes/ai.js";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chat.js";
import communityRoutes from "./routes/communities.js";
import discoveryRoutes from "./routes/discovery.js";
import eventRoutes from "./routes/events.js";
import feedRoutes from "./routes/feed.js";
import gamificationRoutes from "./routes/gamification.js";
import matchRoutes from "./routes/matches.js";
import safetyRoutes from "./routes/safety.js";
import uploadRoutes from "./routes/upload.js";
import { errorHandler } from "./middleware/error.js";
import { createRealtimeServer } from "./services/realtime.js";

const app = express();
const httpServer = createServer(app);
const port = Number(process.env.PORT ?? 4000);

createRealtimeServer(httpServer);

app.set("trust proxy", 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);
app.use(
  cors({
    origin: process.env.WEB_URL ?? "http://localhost:3000",
    credentials: true
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 180,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "vibe-api",
    timestamp: new Date().toISOString()
  });
});

app.use("/auth", authRoutes);
app.use("/discovery", discoveryRoutes);
app.use("/matches", matchRoutes);
app.use("/chat", chatRoutes);
app.use("/ai", aiRoutes);
app.use("/feed", feedRoutes);
app.use("/communities", communityRoutes);
app.use("/events", eventRoutes);
app.use("/safety", safetyRoutes);
app.use("/gamification", gamificationRoutes);
app.use("/admin", adminRoutes);
app.use("/upload", uploadRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});
app.use(errorHandler);

httpServer.listen(port, () => {
  console.log(`Vibe API listening on http://localhost:${port}`);
});
