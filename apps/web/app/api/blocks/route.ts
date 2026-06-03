import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({ targetId: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());
    const admin = createAdminClient() as any;
    const { error } = await admin.from("blocks").upsert({ blocker_id: user.id, blocked_id: body.targetId }, { onConflict: "blocker_id,blocked_id" });
    if (error) throw error;
    await admin.from("matches").update({ status: "unmatched" }).or(`and(user_low_id.eq.${user.id},user_high_id.eq.${body.targetId}),and(user_low_id.eq.${body.targetId},user_high_id.eq.${user.id})`);
    return json({ blocked: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
