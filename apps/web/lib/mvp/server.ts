import type { User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { ChatMessage, Compatibility, DiscoveryProfile, MatchSummary, ProfileCard } from "@/lib/mvp/types";

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new HttpError(401, "Authentication required");
  }

  return user;
}

export function json<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, init);
}

export function handleRouteError(error: unknown) {
  if (error instanceof z.ZodError) {
    return NextResponse.json({ error: "Validation failed", details: error.flatten() }, { status: 422 });
  }

  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  console.error(error);
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}

export async function getProfileOrThrow(userId: string) {
  const admin = createAdminClient() as any;
  const { data, error } = await admin
    .from("profiles")
    .select("*, profile_photos(*), user_interests(interests(name))")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new HttpError(404, "Profile not found");

  return profileRowToCard(data);
}

function ageFromBirthdate(birthdate: string | null) {
  if (!birthdate) return null;
  const date = new Date(birthdate);
  const now = new Date();
  let age = now.getFullYear() - date.getFullYear();
  const monthDelta = now.getMonth() - date.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < date.getDate())) age -= 1;
  return age;
}

export function profileRowToCard(row: any): ProfileCard {
  const photos = (row.profile_photos ?? [])
    .slice()
    .sort((left: any, right: any) => Number(left.position ?? 0) - Number(right.position ?? 0))
    .map((photo: any) => String(photo.url));
  const primary = (row.profile_photos ?? []).find((photo: any) => photo.is_primary)?.url ?? photos[0] ?? null;

  return {
    id: row.id,
    displayName: row.display_name,
    username: row.username ?? null,
    age: ageFromBirthdate(row.birthdate ?? null),
    city: row.city ?? null,
    country: row.country ?? null,
    bio: row.bio ?? null,
    education: row.education ?? null,
    profession: row.profession ?? null,
    goals: row.goals ?? [],
    traits: row.traits ?? [],
    interests: (row.user_interests ?? []).map((item: any) => item.interests?.name).filter(Boolean),
    photos,
    primaryPhoto: primary,
    completion: row.completion ?? 0,
    verified: row.verification_status === "verified",
    onboardingCompleted: Boolean(row.onboarding_completed),
    lastActiveAt: row.last_active_at,
    socialLinks: row.social_links ?? {}
  };
}

function overlap(left: string[], right: string[]) {
  const rightSet = new Set(right.map((item) => item.toLowerCase()));
  return left.filter((item) => rightSet.has(item.toLowerCase()));
}

function scorePart(count: number, total: number, weight: number) {
  if (!total) return 0;
  return Math.min(weight, (count / total) * weight);
}

export function computeCompatibility(viewer: ProfileCard, candidate: ProfileCard): Compatibility {
  const sharedInterests = overlap(viewer.interests, candidate.interests);
  const sharedTraits = overlap(viewer.traits, candidate.traits);
  const sharedGoals = overlap(viewer.goals, candidate.goals);

  const score = Math.round(
    scorePart(sharedInterests.length, Math.max(viewer.interests.length, 3), 42) +
      scorePart(sharedTraits.length, Math.max(viewer.traits.length, 3), 22) +
      scorePart(sharedGoals.length, Math.max(viewer.goals.length, 2), 24) +
      ((viewer.completion + candidate.completion) / 200) * 12
  );

  const bounded = Math.max(28, Math.min(99, score));

  return {
    score: bounded,
    label: bounded >= 86 ? "Rare alignment" : bounded >= 74 ? "Strong spark" : bounded >= 62 ? "Promising vibe" : "Curious overlap",
    reasons: [
      sharedInterests.length ? `Both into ${sharedInterests.slice(0, 3).join(", ")}` : "Different interests with room for discovery",
      sharedTraits.length ? `Personality overlap around ${sharedTraits.slice(0, 2).join(" and ")}` : "Potentially complementary personalities",
      sharedGoals.length ? `Aligned on ${sharedGoals.join(", ")}` : "Connection goals should be clarified early",
      candidate.verified ? "Verified profile" : "Profile has enough context for a thoughtful opener"
    ],
    starters: [
      sharedInterests[0] ? `Ask about their latest ${sharedInterests[0].toLowerCase()} obsession.` : "Ask what they are currently curious about.",
      candidate.bio ? `React to one specific line in their bio: "${candidate.bio.slice(0, 54)}..."` : "Ask what kind of weekend recharges them.",
      candidate.profession ? `Ask what part of ${candidate.profession.toLowerCase()} still feels underrated.` : "Ask for a story, not a fact."
    ]
  };
}

export async function getDiscoveryProfiles(user: User, searchParams?: URLSearchParams): Promise<DiscoveryProfile[]> {
  const admin = createAdminClient() as any;
  const viewer = await getProfileOrThrow(user.id);
  const minAge = Number(searchParams?.get("minAge") ?? 18);
  const maxAge = Number(searchParams?.get("maxAge") ?? 99);
  const interestFilters = searchParams?.get("interests")?.split(",").filter(Boolean) ?? [];
  const goalFilters = searchParams?.get("goals")?.split(",").filter(Boolean) ?? [];

  const { data: swipes, error: swipesError } = await admin.from("swipes").select("target_id").eq("swiper_id", user.id);
  if (swipesError) throw swipesError;
  const skippedIds = new Set([user.id, ...(swipes ?? []).map((item: { target_id: string }) => item.target_id)]);

  const { data, error } = await admin
    .from("profiles")
    .select("*, profile_photos(*), user_interests(interests(name)), privacy_settings(incognito)")
    .eq("onboarding_completed", true)
    .order("last_active_at", { ascending: false })
    .limit(80);

  if (error) throw error;

  const cards: ProfileCard[] = (data ?? [])
    .filter((row: any) => !skippedIds.has(row.id))
    .filter((row: any) => !row.privacy_settings?.[0]?.incognito)
    .map(profileRowToCard);

  return cards
    .filter((profile) => profile.age === null || (profile.age >= minAge && profile.age <= maxAge))
    .filter((profile) => !interestFilters.length || overlap(profile.interests, interestFilters).length > 0)
    .filter((profile) => !goalFilters.length || overlap(profile.goals, goalFilters).length > 0)
    .map((profile) => ({ profile, compatibility: computeCompatibility(viewer, profile) }))
    .sort((left, right) => right.compatibility.score - left.compatibility.score);
}

export function orderedPair(left: string, right: string) {
  return left < right ? { user_low_id: left, user_high_id: right } : { user_low_id: right, user_high_id: left };
}

export async function createMatchIfMutual(swiperId: string, targetId: string) {
  const admin = createAdminClient() as any;
  const { data: reverse, error: reverseError } = await admin
    .from("swipes")
    .select("*")
    .eq("swiper_id", targetId)
    .eq("target_id", swiperId)
    .in("action", ["like", "superlike"])
    .maybeSingle();

  if (reverseError) throw reverseError;
  if (!reverse) return null;

  const [viewer, candidate] = await Promise.all([getProfileOrThrow(swiperId), getProfileOrThrow(targetId)]);
  const compatibility = computeCompatibility(viewer, candidate);
  const pair = orderedPair(swiperId, targetId);

  const { data: match, error } = await admin
    .from("matches")
    .upsert(
      {
        ...pair,
        compatibility_score: compatibility.score,
        explanation: compatibility,
        status: "active"
      },
      { onConflict: "user_low_id,user_high_id" }
    )
    .select("*")
    .single();

  if (error) throw error;

  return { match, compatibility };
}

export async function listMatches(userId: string): Promise<MatchSummary[]> {
  const admin = createAdminClient() as any;
  const { data, error } = await admin
    .from("matches")
    .select("*, chat_messages(body,image_url,created_at,sender_id)")
    .or(`user_low_id.eq.${userId},user_high_id.eq.${userId}`)
    .eq("status", "active")
    .order("updated_at", { ascending: false });

  if (error) throw error;

  const matches = await Promise.all(
    (data ?? []).map(async (match: any) => {
      const otherId = match.user_low_id === userId ? match.user_high_id : match.user_low_id;
      const profile = await getProfileOrThrow(otherId);
      const lastMessage = (match.chat_messages ?? [])
        .slice()
        .sort((left: any, right: any) => new Date(right.created_at).getTime() - new Date(left.created_at).getTime())[0];

      return {
        id: match.id,
        profile,
        compatibilityScore: match.compatibility_score,
        status: match.status,
        createdAt: match.created_at,
        lastMessage: lastMessage
          ? {
              body: lastMessage.body,
              imageUrl: lastMessage.image_url,
              createdAt: lastMessage.created_at,
              senderId: lastMessage.sender_id
            }
          : undefined
      };
    })
  );

  return matches;
}

export function messageRowToDto(row: any): ChatMessage {
  return {
    id: row.id,
    matchId: row.match_id,
    senderId: row.sender_id,
    body: row.body,
    imageUrl: row.image_url,
    voiceUrl: row.voice_url,
    kind: row.kind,
    reactions: row.reactions ?? {},
    readAt: row.read_at,
    createdAt: row.created_at
  };
}
