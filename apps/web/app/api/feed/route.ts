import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({
  text: z.string().min(1).max(500),
  imageUrl: z.string().url().optional()
});

function toPost(row: any) {
  return {
    id: row.id,
    text: row.text,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    author: row.profiles
      ? {
          id: row.profiles.id,
          displayName: row.profiles.display_name,
          photo: row.profiles.profile_photos?.[0]?.url ?? null,
          verified: row.profiles.verification_status === "verified"
        }
      : null,
    likes: row.post_likes?.length ?? 0,
    comments: row.post_comments?.length ?? 0,
    saved: row.saved_posts?.length > 0
  };
}

export async function GET() {
  try {
    const user = await requireUser();
    const admin = createAdminClient() as any;
    const { data, error } = await admin
      .from("posts")
      .select("*, profiles(id,display_name,verification_status,profile_photos(url,is_primary)), post_likes(user_id), post_comments(id), saved_posts(user_id)")
      .order("created_at", { ascending: false })
      .limit(40);
    if (error) throw error;
    return json((data ?? []).map((row: any) => ({ ...toPost(row), saved: row.saved_posts?.some((save: any) => save.user_id === user.id) })));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());
    const admin = createAdminClient() as any;
    const { data, error } = await admin.from("posts").insert({ author_id: user.id, text: body.text, image_url: body.imageUrl ?? null }).select("*").single();
    if (error) throw error;
    return json(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
