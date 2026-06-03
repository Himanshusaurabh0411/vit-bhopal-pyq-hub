import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, HttpError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({
  userId: z.string().uuid(),
  verificationStatus: z.enum(["unverified", "pending", "verified", "rejected"]).optional(),
  isAdmin: z.boolean().optional()
});

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const admin = createAdminClient() as any;
    const { data: actor, error: actorError } = await admin.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
    if (actorError) throw actorError;
    if (!actor?.is_admin) throw new HttpError(403, "Admin access required");
    const body = schema.parse(await request.json());
    const { data, error } = await admin
      .from("profiles")
      .update({ verification_status: body.verificationStatus, is_admin: body.isAdmin })
      .eq("id", body.userId)
      .select("*")
      .single();
    if (error) throw error;
    return json(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
