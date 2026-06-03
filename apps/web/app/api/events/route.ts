import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({
  title: z.string().min(2).max(120),
  description: z.string().min(10).max(500),
  city: z.string().min(2).max(80),
  startsAt: z.string().datetime(),
  communityId: z.string().uuid().optional(),
  coverUrl: z.string().url().optional()
});

export async function GET() {
  try {
    await requireUser();
    const admin = createAdminClient() as any;
    const { data, error } = await admin
      .from("events")
      .select("*, communities(name), event_rsvps(user_id)")
      .gte("starts_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order("starts_at", { ascending: true });
    if (error) throw error;
    return json((data ?? []).map((row: any) => ({ ...row, attendees: row.event_rsvps?.length ?? 0, communityName: row.communities?.name ?? "Open Vibe" })));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());
    const admin = createAdminClient() as any;
    const { data, error } = await admin
      .from("events")
      .insert({
        host_id: user.id,
        community_id: body.communityId ?? null,
        title: body.title,
        description: body.description,
        city: body.city,
        starts_at: body.startsAt,
        cover_url: body.coverUrl ?? null
      })
      .select("*")
      .single();
    if (error) throw error;
    return json(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
