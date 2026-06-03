import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, HttpError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({
  reportId: z.string().uuid(),
  status: z.enum(["open", "reviewing", "resolved", "dismissed"])
});

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const admin = createAdminClient() as any;
    const { data: profile, error: profileError } = await admin.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
    if (profileError) throw profileError;
    if (!profile?.is_admin) throw new HttpError(403, "Admin access required");
    const body = schema.parse(await request.json());
    const { data, error } = await admin
      .from("reports")
      .update({ status: body.status, resolved_at: ["resolved", "dismissed"].includes(body.status) ? new Date().toISOString() : null })
      .eq("id", body.reportId)
      .select("*")
      .single();
    if (error) throw error;
    return json(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
