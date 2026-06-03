import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, json, requireUser } from "@/lib/mvp/server";

export async function POST(_request: Request, { params }: { params: Promise<{ communityId: string }> }) {
  try {
    const user = await requireUser();
    const { communityId } = await params;
    const admin = createAdminClient() as any;
    const { error } = await admin.from("community_members").upsert({ community_id: communityId, user_id: user.id }, { onConflict: "community_id,user_id" });
    if (error) throw error;
    return json({ joined: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
