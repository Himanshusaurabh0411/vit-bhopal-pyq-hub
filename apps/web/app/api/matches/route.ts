import { handleRouteError, json, listMatches, requireUser } from "@/lib/mvp/server";

export async function GET() {
  try {
    const user = await requireUser();
    const matches = await listMatches(user.id);
    return json(matches);
  } catch (error) {
    return handleRouteError(error);
  }
}
