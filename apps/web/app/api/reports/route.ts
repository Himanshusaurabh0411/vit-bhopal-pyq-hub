import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({
  targetId: z.string().uuid(),
  reason: z.string().min(2).max(120),
  details: z.string().max(1000).optional()
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());
    const admin = createAdminClient() as any;
    const { data, error } = await admin
      .from("reports")
      .insert({ reporter_id: user.id, target_id: body.targetId, reason: body.reason, details: body.details ?? null })
      .select("*")
      .single();
    if (error) throw error;
    return json(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
