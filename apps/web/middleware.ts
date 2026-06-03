import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const legacyPagePrefixes = [
  "/admin",
  "/auth",
  "/chat",
  "/communities",
  "/discover",
  "/events",
  "/feed",
  "/matches",
  "/onboarding",
  "/profile",
  "/rewards",
  "/safety"
];

const legacyApiPrefixes = [
  "/api/admin",
  "/api/blocks",
  "/api/communities",
  "/api/discovery",
  "/api/events",
  "/api/feed",
  "/api/matches",
  "/api/me",
  "/api/onboarding",
  "/api/privacy",
  "/api/profile",
  "/api/reports",
  "/api/rewards",
  "/api/swipes",
  "/api/uploads"
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (legacyPagePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (legacyApiPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return NextResponse.json({ error: "This endpoint is disabled for the VIT Bhopal Paper Hub." }, { status: 404 });
  }

  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};
