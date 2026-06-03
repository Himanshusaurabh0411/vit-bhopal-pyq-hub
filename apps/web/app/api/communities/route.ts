import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { handleRouteError, json, requireUser } from "@/lib/mvp/server";

const schema = z.object({
  name: z.string().min(2).max(80),
  category: z.string().min(2).max(60),
  description: z.string().min(10).max(500),
  imageUrl: z.string().url().optional()
});

export async function GET() {
  try {
    await requireUser();
    const admin = createAdminClient() as any;
    const { data, error } = await admin.from("communities").select("*, community_members(user_id)").order("created_at", { ascending: false });
    if (error) throw error;
    return json((data ?? []).map((row: any) => ({ ...row, members: row.community_members?.length ?? 0 })));
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = schema.parse(await request.json());
    const admin = createAdminClient() as any;
    const { data, error } = await admin
      .from("communities")
      .insert({ owner_id: user.id, name: body.name, category: body.category, description: body.description, image_url: body.imageUrl ?? null })
      .select("*")
      .single();
    if (error) throw error;
    await admin.from("community_members").insert({ community_id: data.id, user_id: user.id, role: "owner" });
    return json(data);
  } catch (error) {
    return handleRouteError(error);
  }
}
