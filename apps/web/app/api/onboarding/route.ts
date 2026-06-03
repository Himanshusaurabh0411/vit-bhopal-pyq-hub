import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({
  displayName: z.string().min(2).max(80),
  username: z.string().min(3).max(32).regex(/^[a-z0-9_.-]+$/).optional().or(z.literal("")),
  birthdate: z.string().date().optional().or(z.literal("")),
  gender: z.string().max(40).optional().or(z.literal("")),
  city: z.string().min(2).max(80),
  country: z.string().max(80).optional().or(z.literal("")),
  bio: z.string().min(20).max(500),
  education: z.string().max(120).optional().or(z.literal("")),
  profession: z.string().max(120).optional().or(z.literal("")),
  company: z.string().max(120).optional().or(z.literal("")),
  goals: z.array(z.string()).min(1).max(5),
  traits: z.array(z.string()).min(1).max(8),
  interests: z.array(z.string()).min(3).max(12),
  minAge: z.number().int().min(18).max(99).default(21),
  maxAge: z.number().int().min(18).max(99).default(45)
});

function completionFrom(body: z.infer<typeof schema>) {
  const checks = [
    body.displayName,
    body.birthdate,
    body.city,
    body.bio,
    body.education,
    body.profession,
    body.goals.length,
    body.traits.length,
    body.interests.length >= 3
  ];
  return Math.min(100, Math.round((checks.filter(Boolean).length / checks.length) * 100));
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());
    const admin = createAdminClient() as any;

    const interestIds = await Promise.all(
      body.interests.map(async (name) => {
        const { data, error } = await admin.from("interests").upsert({ name }, { onConflict: "name" }).select("id").single();
        if (error) throw error;
        return data.id;
      })
    );

    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: user.id,
        display_name: body.displayName,
        username: body.username || null,
        birthdate: body.birthdate || null,
        gender: body.gender || null,
        city: body.city,
        country: body.country || null,
        bio: body.bio,
        education: body.education || null,
        profession: body.profession || null,
        company: body.company || null,
        goals: body.goals,
        traits: body.traits,
        completion: completionFrom(body),
        onboarding_completed: true,
        last_active_at: new Date().toISOString()
      },
      { onConflict: "id" }
    );
    if (profileError) throw profileError;

    await admin.from("user_interests").delete().eq("user_id", user.id);
    const { error: interestsError } = await admin
      .from("user_interests")
      .insert(interestIds.map((interestId) => ({ user_id: user.id, interest_id: interestId })));
    if (interestsError) throw interestsError;

    const { error: preferencesError } = await admin
      .from("preferences")
      .upsert({ user_id: user.id, min_age: body.minAge, max_age: body.maxAge, goals: body.goals, interest_filters: [] }, { onConflict: "user_id" });
    if (preferencesError) throw preferencesError;

    const { error: privacyError } = await admin.from("privacy_settings").upsert({ user_id: user.id }, { onConflict: "user_id" });
    if (privacyError) throw privacyError;

    return json({ saved: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
