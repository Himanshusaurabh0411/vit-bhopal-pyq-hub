import { createAdminClient } from "@/lib/supabase/admin";
import { getProfileOrThrow, handleRouteError, json, requireUser } from "@/lib/mvp/server";

async function summary(userId: string) {
  const admin = createAdminClient() as any;
  const [profile, swipes, matches, rewards] = await Promise.all([
    getProfileOrThrow(userId),
    admin.from("swipes").select("id").eq("swiper_id", userId),
    admin.from("matches").select("id").or(`user_low_id.eq.${userId},user_high_id.eq.${userId}`),
    admin.from("engagement_rewards").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(20)
  ]);

  return {
    profileScore: profile.completion,
    matchStreak: matches.data?.length ?? 0,
    swipeCount: swipes.data?.length ?? 0,
    totalPoints: (rewards.data ?? []).reduce((sum: number, row: any) => sum + Number(row.points ?? 0), 0),
    rewards: rewards.data ?? [],
    achievements: [
      { id: "profile", title: "Signal Complete", description: "Reach 90% profile completion.", progress: profile.completion },
      { id: "swipes", title: "Discovery Starter", description: "Send 25 thoughtful signals.", progress: Math.min(100, ((swipes.data?.length ?? 0) / 25) * 100) },
      { id: "matches", title: "Conversation Ready", description: "Create 5 mutual matches.", progress: Math.min(100, ((matches.data?.length ?? 0) / 5) * 100) }
    ]
  };
}

export async function GET() {
  try {
    const user = await requireUser();
    return json(await summary(user.id));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST() {
  try {
    const user = await requireUser();
    const admin = createAdminClient() as any;
    const { error } = await admin.from("engagement_rewards").insert({ user_id: user.id, kind: "daily", points: 40, streak_day: 1 });
    if (error) throw error;
    return json(await summary(user.id));
  } catch (error) {
    return handleRouteError(error);
  }
}
