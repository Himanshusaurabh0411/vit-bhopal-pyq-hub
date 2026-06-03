import { Router } from "express";
import { z } from "zod";
import { ApiError, asyncRoute, ok } from "../lib/http.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { hashSecret, randomOtp, randomToken, signAccessToken, verifySecret } from "../services/security.js";
import type { AuthenticatedRequest } from "../types.js";

const router = Router();

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).max(80)
});

router.post(
  "/signup",
  asyncRoute(async (req, res) => {
    const body = signupSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) throw new ApiError(409, "Email is already registered");

    const passwordHash = await hashSecret(body.password);
    const handle = body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const user = await prisma.user.create({
      data: {
        email: body.email,
        name: body.name,
        passwordHash,
        profile: {
          create: {
            handle: `${handle}-${Math.floor(Math.random() * 9999)}`,
            displayName: body.name,
            completion: 18
          }
        }
      }
    });

    const otp = randomOtp();
    await prisma.otpCode.create({
      data: {
        userId: user.id,
        codeHash: await hashSecret(otp),
        purpose: "email_verification",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      }
    });

    const token = signAccessToken({ sub: user.id, email: user.email, role: user.role });
    ok(res, {
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      devOtp: process.env.NODE_ENV === "production" ? undefined : otp
    });
  })
);

router.post(
  "/login",
  asyncRoute(async (req, res) => {
    const body = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user?.passwordHash) throw new ApiError(401, "Invalid credentials");

    const valid = await verifySecret(body.password, user.passwordHash);
    if (!valid) throw new ApiError(401, "Invalid credentials");

    const token = signAccessToken({ sub: user.id, email: user.email, role: user.role });
    ok(res, { token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  })
);

router.post(
  "/verify-otp",
  asyncRoute(async (req, res) => {
    const body = z
      .object({
        email: z.string().email(),
        code: z.string().length(6),
        purpose: z.string().default("email_verification")
      })
      .parse(req.body);

    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) throw new ApiError(404, "User not found");

    const codes = await prisma.otpCode.findMany({
      where: { userId: user.id, purpose: body.purpose, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" }
    });

    const code = await Promise.all(codes.map(async (candidate) => ((await verifySecret(body.code, candidate.codeHash)) ? candidate : null))).then(
      (items) => items.find(Boolean)
    );

    if (!code) throw new ApiError(400, "Invalid or expired OTP");

    await prisma.$transaction([
      prisma.otpCode.update({ where: { id: code.id }, data: { consumedAt: new Date() } }),
      prisma.user.update({ where: { id: user.id }, data: { emailVerified: new Date() } })
    ]);

    ok(res, { verified: true });
  })
);

router.post(
  "/forgot-password",
  asyncRoute(async (req, res) => {
    const body = z.object({ email: z.string().email() }).parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) {
      ok(res, { sent: true });
      return;
    }

    const resetToken = randomToken();
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: await hashSecret(resetToken),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000)
      }
    });

    ok(res, { sent: true, devResetToken: process.env.NODE_ENV === "production" ? undefined : resetToken });
  })
);

router.post(
  "/reset-password",
  asyncRoute(async (req, res) => {
    const body = z.object({ email: z.string().email(), token: z.string().min(20), password: z.string().min(8) }).parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: body.email }, include: { passwordResetTokens: true } });
    if (!user) throw new ApiError(400, "Invalid reset token");

    const token = await Promise.all(
      user.passwordResetTokens
        .filter((candidate) => !candidate.consumedAt && candidate.expiresAt > new Date())
        .map(async (candidate) => ((await verifySecret(body.token, candidate.tokenHash)) ? candidate : null))
    ).then((items) => items.find(Boolean));

    if (!token) throw new ApiError(400, "Invalid reset token");

    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashSecret(body.password) } }),
      prisma.passwordResetToken.update({ where: { id: token.id }, data: { consumedAt: new Date() } })
    ]);

    ok(res, { reset: true });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncRoute<AuthenticatedRequest>(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      include: {
        profile: { include: { photos: true, interests: { include: { interest: true } }, traits: { include: { trait: true } } } }
      }
    });
    if (!user) throw new ApiError(404, "User not found");

    ok(res, {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      emailVerified: user.emailVerified,
      profile: user.profile
    });
  })
);

export default router;
