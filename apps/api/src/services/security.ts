import { compare, hash } from "bcryptjs";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import type { AccessTokenPayload } from "../types.js";

const jwtSecret: Secret = process.env.JWT_SECRET ?? "development-only-secret-change-me";
const jwtExpiresIn = (process.env.JWT_EXPIRES_IN ?? "7d") as SignOptions["expiresIn"];

export function randomOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function randomToken() {
  return crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
}

export function hashSecret(value: string) {
  return hash(value, 12);
}

export function verifySecret(value: string, hashed: string) {
  return compare(value, hashed);
}

export function signAccessToken(payload: AccessTokenPayload) {
  return jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn });
}
