import { handleRouteError, json, requireUser, getProfileOrThrow } from "@/lib/mvp/server";

export async function GET() {
  try {
    const user = await requireUser();
    const profile = await getProfileOrThrow(user.id);
    return json({ user: { id: user.id, email: user.email }, profile });
  } catch (error) {
    return handleRouteError(error);
  }
}
