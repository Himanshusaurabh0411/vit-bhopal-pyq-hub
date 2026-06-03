import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({ status: z.enum(["going", "maybe", "declined"]).default("going") });

export async function POST(request: Request, { params }: { params: Promise<{ eventId: string }> }) {
  try {
    const user = await requireUser();
    const { eventId } = await params;
    const body = schema.parse(await request.json().catch(() => ({})));
    const admin = createAdminClient() as any;
    const { error } = await admin.from("event_rsvps").upsert({ event_id: eventId, user_id: user.id, status: body.status }, { onConflict: "event_id,user_id" });
    if (error) throw error;
    return json({ rsvp: body.status });
  } catch (error) {
    return handleRouteError(error);
  }
}
