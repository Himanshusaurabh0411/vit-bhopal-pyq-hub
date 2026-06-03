import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, HttpError, json, messageRowToDto, requireUser } from "@/lib/mvp/server";

const sendSchema = z.object({
  body: z.string().trim().max(2000).optional(),
  imageUrl: z.string().url().optional(),
  voiceUrl: z.string().url().optional(),
  kind: z.enum(["text", "image", "voice"]).default("text")
});

const patchSchema = z.object({
  messageId: z.string().uuid(),
  reaction: z.string().min(1).max(32).optional(),
  read: z.boolean().optional()
});

async function assertCanAccess(matchId: string, userId: string) {
  const admin = createAdminClient() as any;
  const { data, error } = await admin.from("matches").select("*").eq("id", matchId).maybeSingle();
  if (error) throw error;
  if (!data || ![data.user_low_id, data.user_high_id].includes(userId)) throw new HttpError(404, "Match not found");
  if (data.status !== "active") throw new HttpError(409, "Match is not active");
  return data;
}

export async function GET(_request: Request, { params }: { params: Promise<{ matchId: string }> }) {
  try {
    const user = await requireUser();
    const { matchId } = await params;
    await assertCanAccess(matchId, user.id);
    const admin = createAdminClient() as any;
    const { data, error } = await admin.from("chat_messages").select("*").eq("match_id", matchId).order("created_at", { ascending: true }).limit(100);
    if (error) throw error;
    return json((data ?? []).map(messageRowToDto));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ matchId: string }> }) {
  try {
    const user = await requireUser();
    const { matchId } = await params;
    await assertCanAccess(matchId, user.id);
    const body = sendSchema.parse(await request.json());
    if (!body.body && !body.imageUrl && !body.voiceUrl) throw new HttpError(422, "Message content required");

    const admin = createAdminClient() as any;
    const { data, error } = await admin
      .from("chat_messages")
      .insert({
        match_id: matchId,
        sender_id: user.id,
        body: body.body || null,
        image_url: body.imageUrl || null,
        voice_url: body.voiceUrl || null,
        kind: body.kind
      })
      .select("*")
      .single();
    if (error) throw error;
    return json(messageRowToDto(data));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ matchId: string }> }) {
  try {
    const user = await requireUser();
    const { matchId } = await params;
    await assertCanAccess(matchId, user.id);
    const body = patchSchema.parse(await request.json());
    const admin = createAdminClient() as any;
    const update: Record<string, unknown> = {};
    if (body.reaction) update.reactions = { [body.reaction]: user.id };
    if (body.read) update.read_at = new Date().toISOString();
    const { data, error } = await admin.from("chat_messages").update(update).eq("id", body.messageId).eq("match_id", matchId).select("*").single();
    if (error) throw error;
    return json(messageRowToDto(data));
  } catch (error) {
    return handleRouteError(error);
  }
}
