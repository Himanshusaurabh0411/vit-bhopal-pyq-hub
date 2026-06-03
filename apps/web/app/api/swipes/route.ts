import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createMatchIfMutual, handleRouteError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({
  targetId: z.string().uuid(),
  action: z.enum(["like", "pass", "superlike"])
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());
    const admin = createAdminClient() as any;

    const { error } = await admin.from("swipes").upsert(
      {
        swiper_id: user.id,
        target_id: body.targetId,
        action: body.action
      },
      { onConflict: "swiper_id,target_id" }
    );
    if (error) throw error;

    const match = body.action === "pass" ? null : await createMatchIfMutual(user.id, body.targetId);
    return json({ saved: true, matched: Boolean(match), match });
  } catch (error) {
    return handleRouteError(error);
  }
}
