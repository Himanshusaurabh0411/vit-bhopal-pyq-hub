import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, json, requireUser } from "@/lib/mvp/server";

export async function POST(_request: Request, { params }: { params: Promise<{ postId: string }> }) {
  try {
    const user = await requireUser();
    const { postId } = await params;
    const admin = createAdminClient() as any;
    const { error } = await admin.from("saved_posts").upsert({ post_id: postId, user_id: user.id }, { onConflict: "post_id,user_id" });
    if (error) throw error;
    return json({ saved: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
