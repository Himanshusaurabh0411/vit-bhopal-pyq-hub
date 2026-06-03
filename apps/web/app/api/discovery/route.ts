import { getDiscoveryProfiles, handleRouteError, json, requireUser } from "@/lib/mvp/server";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const url = new URL(request.url);
    const profiles = await getDiscoveryProfiles(user, url.searchParams);
    return json(profiles);
  } catch (error) {
    return handleRouteError(error);
  }
}
