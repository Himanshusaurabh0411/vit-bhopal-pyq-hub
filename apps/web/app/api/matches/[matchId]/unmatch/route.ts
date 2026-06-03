import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, HttpError, json, requireUser } from "@/lib/mvp/server";

export async function POST(_request: Request, { params }: { params: Promise<{ matchId: string }> }) {
  try {
    const user = await requireUser();
    const { matchId } = await params;
    const admin = createAdminClient() as any;
    const { data: match, error: matchError } = await admin.from("matches").select("*").eq("id", matchId).maybeSingle();
    if (matchError) throw matchError;
    if (!match || ![match.user_low_id, match.user_high_id].includes(user.id)) throw new HttpError(404, "Match not found");

    const { error } = await admin.from("matches").update({ status: "unmatched" }).eq("id", matchId);
    if (error) throw error;
    return json({ unmatched: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
