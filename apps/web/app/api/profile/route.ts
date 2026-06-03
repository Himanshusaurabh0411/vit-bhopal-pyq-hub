import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { getProfileOrThrow, handleRouteError, json, requireUser } from "@/lib/mvp/server";

const patchSchema = z.object({
  displayName: z.string().min(2).max(80).optional(),
  username: z.string().min(3).max(32).regex(/^[a-z0-9_.-]+$/).optional().or(z.literal("")),
  city: z.string().max(80).optional(),
  country: z.string().max(80).optional(),
  bio: z.string().max(500).optional(),
  education: z.string().max(120).optional(),
  profession: z.string().max(120).optional(),
  company: z.string().max(120).optional(),
  goals: z.array(z.string()).max(5).optional(),
  traits: z.array(z.string()).max(8).optional(),
  interests: z.array(z.string()).max(12).optional(),
  socialLinks: z.record(z.string(), z.string()).optional()
});

export async function GET() {
  try {
    const user = await requireUser();
    return json(await getProfileOrThrow(user.id));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = patchSchema.parse(await request.json());
    const admin = createAdminClient() as any;

    const update: Record<string, unknown> = {};
    if (body.displayName !== undefined) update.display_name = body.displayName;
    if (body.username !== undefined) update.username = body.username || null;
    if (body.city !== undefined) update.city = body.city;
    if (body.country !== undefined) update.country = body.country;
    if (body.bio !== undefined) update.bio = body.bio;
    if (body.education !== undefined) update.education = body.education;
    if (body.profession !== undefined) update.profession = body.profession;
    if (body.company !== undefined) update.company = body.company;
    if (body.goals !== undefined) update.goals = body.goals;
    if (body.traits !== undefined) update.traits = body.traits;
    if (body.socialLinks !== undefined) update.social_links = body.socialLinks;

    if (Object.keys(update).length) {
      const { error } = await admin.from("profiles").update(update).eq("id", user.id);
      if (error) throw error;
    }

    if (body.interests) {
      const interestIds = await Promise.all(
        body.interests.map(async (name) => {
          const { data, error } = await admin.from("interests").upsert({ name }, { onConflict: "name" }).select("id").single();
          if (error) throw error;
          return data.id;
        })
      );
      await admin.from("user_interests").delete().eq("user_id", user.id);
      if (interestIds.length) {
        const { error } = await admin.from("user_interests").insert(interestIds.map((interestId) => ({ user_id: user.id, interest_id: interestId })));
        if (error) throw error;
      }
    }

    return json(await getProfileOrThrow(user.id));
  } catch (error) {
    return handleRouteError(error);
  }
}
