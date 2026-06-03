import type { Request } from "express";

export type AccessTokenPayload = {
  sub: string;
  email: string;
  role: "USER" | "MODERATOR" | "ADMIN";
};

export interface AuthenticatedRequest extends Request {
  user?: AccessTokenPayload;
}

export type ApiResponse<T> = {
  data: T;
  meta?: Record<string, unknown>;
};
