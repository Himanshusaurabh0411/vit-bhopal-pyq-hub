import type { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "../lib/http.js";
import type { AccessTokenPayload, AuthenticatedRequest } from "../types.js";

const jwtSecret = process.env.JWT_SECRET ?? "development-only-secret-change-me";

export function requireAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const rawHeader = req.headers.authorization;
  const token = rawHeader?.startsWith("Bearer ") ? rawHeader.slice("Bearer ".length) : undefined;

  if (!token) {
    next(new ApiError(401, "Authentication required"));
    return;
  }

  try {
    req.user = jwt.verify(token, jwtSecret) as AccessTokenPayload;
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired session"));
  }
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const rawHeader = req.headers.authorization;
  const token = rawHeader?.startsWith("Bearer ") ? rawHeader.slice("Bearer ".length) : undefined;

  if (!token) {
    next();
    return;
  }

  try {
    req.user = jwt.verify(token, jwtSecret) as AccessTokenPayload;
  } catch {
    req.user = undefined;
  }

  next();
}

export function requireRole(...roles: AccessTokenPayload["role"][]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new ApiError(401, "Authentication required"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new ApiError(403, "Insufficient permissions"));
      return;
    }

    next();
  };
}
