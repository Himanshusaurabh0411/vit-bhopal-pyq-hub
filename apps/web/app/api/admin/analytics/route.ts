import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, HttpError, json, requireUser } from "@/lib/mvp/server";

async function assertAdmin(userId: string) {
  const admin = createAdminClient() as any;
  const { data, error } = await admin.from("profiles").select("is_admin").eq("id", userId).maybeSingle();
  if (error) throw error;
  if (!data?.is_admin) throw new HttpError(403, "Admin access required");
}

export async function GET() {
  try {
    const user = await requireUser();
    await assertAdmin(user.id);
    const admin = createAdminClient() as any;
    const [{ data: analytics, error: analyticsError }, { data: reports, error: reportsError }, { data: users, error: usersError }] = await Promise.all([
      admin.from("admin_platform_analytics").select("*").single(),
      admin.from("reports").select("*, reporter:profiles!reports_reporter_id_fkey(display_name), target:profiles!reports_target_id_fkey(display_name)").order("created_at", { ascending: false }).limit(20),
      admin.from("profiles").select("id,display_name,city,completion,verification_status,onboarding_completed,created_at,last_active_at").order("created_at", { ascending: false }).limit(20)
    ]);
    if (analyticsError) throw analyticsError;
    if (reportsError) throw reportsError;
    if (usersError) throw usersError;

    return json({ analytics, reports, users });
  } catch (error) {
    return handleRouteError(error);
  }
}
