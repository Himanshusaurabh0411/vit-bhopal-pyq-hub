import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({
  showAge: z.boolean().optional(),
  showDistance: z.boolean().optional(),
  showOnlineStatus: z.boolean().optional(),
  incognito: z.boolean().optional(),
  screenshotAlerts: z.boolean().optional(),
  allowMessageImages: z.boolean().optional()
});

function toDto(row: any) {
  return {
    showAge: row.show_age,
    showDistance: row.show_distance,
    showOnlineStatus: row.show_online_status,
    incognito: row.incognito,
    screenshotAlerts: row.screenshot_alerts,
    allowMessageImages: row.allow_message_images
  };
}

export async function GET() {
  try {
    const user = await requireUser();
    const admin = createAdminClient() as any;
    const { data, error } = await admin.from("privacy_settings").select("*").eq("user_id", user.id).maybeSingle();
    if (error) throw error;
    return json(toDto(data));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());
    const admin = createAdminClient() as any;
    const { data, error } = await admin
      .from("privacy_settings")
      .upsert(
        {
          user_id: user.id,
          show_age: body.showAge,
          show_distance: body.showDistance,
          show_online_status: body.showOnlineStatus,
          incognito: body.incognito,
          screenshot_alerts: body.screenshotAlerts,
          allow_message_images: body.allowMessageImages
        },
        { onConflict: "user_id" }
      )
      .select("*")
      .single();
    if (error) throw error;
    return json(toDto(data));
  } catch (error) {
    return handleRouteError(error);
  }
}
