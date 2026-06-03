"use client";

import { FormEvent, useEffect, useState } from "react";
import { CalendarPlus, Loader2, MessageCircle, Radio, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCompactNumber, formatEventTime } from "@/lib/utils";

type Community = { id: string; name: string; category: string; description: string; image_url: string | null; members: number };
type Event = { id: string; title: string; description: string; city: string; starts_at: string; cover_url: string | null; attendees: number; communityName: string };

export function EventsBoard() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [communityName, setCommunityName] = useState("");

  async function load() {
    setLoading(true);
    const [communityResponse, eventResponse] = await Promise.all([fetch("/api/communities"), fetch("/api/events")]);
    const [communityPayload, eventPayload] = await Promise.all([communityResponse.json(), eventResponse.json()]);
    if (communityResponse.ok) setCommunities(communityPayload.data);
    if (eventResponse.ok) setEvents(eventPayload.data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function createCommunity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/communities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: communityName, category: "Interest", description: `${communityName} community on Vibe.` })
    });
    const payload = await response.json();
    response.ok ? toast.success("Community created") : toast.error(payload.error ?? "Community failed");
    setCommunityName("");
    await load();
  }

  async function join(communityId: string) {
    const response = await fetch(`/api/communities/${communityId}/join`, { method: "POST" });
    const payload = await response.json();
    response.ok ? toast.success("Joined community") : toast.error(payload.error ?? "Join failed");
    await load();
  }

  async function rsvp(eventId: string) {
    const response = await fetch(`/api/events/${eventId}/rsvp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "going" })
    });
    const payload = await response.json();
    response.ok ? toast.success("RSVP saved") : toast.error(payload.error ?? "RSVP failed");
    await load();
  }

  if (loading) {
    return (
      <div className="grid min-h-80 place-items-center rounded-[8px] border border-white/12 bg-white/[0.04]">
        <Loader2 className="h-8 w-8 animate-spin text-mint" />
      </div>
    );
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
      <section className="grid gap-4 md:grid-cols-2">
        {events.map((event) => (
          <article key={event.id} className="overflow-hidden rounded-[8px] border border-white/12 bg-white/[0.05]">
            {event.cover_url ? <img className="h-64 w-full object-cover" src={event.cover_url} alt="" /> : <div className="h-64 bg-white/8" />}
            <div className="p-4">
              <Badge className="border-mint/30 bg-mint/10 text-mint">{event.attendees} going</Badge>
              <h2 className="mt-3 text-2xl font-black">{event.title}</h2>
              <p className="mt-2 text-sm text-white/55">{event.communityName} · {event.city}</p>
              <p className="mt-1 text-sm text-white/72">{formatEventTime(event.starts_at)}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-white/48">{event.attendees} attendees</span>
                <Button variant="vibe" onClick={() => rsvp(event.id)}>
                  RSVP
                  <CalendarPlus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </article>
        ))}
        {!events.length ? <div className="rounded-[8px] border border-white/12 bg-white/[0.05] p-8 text-white/58">No events yet. Create events through `/api/events` or Supabase.</div> : null}
      </section>
      <aside className="glass rounded-[8px] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="font-black">Community graph</div>
            <div className="text-xs text-white/45">Database-backed communities</div>
          </div>
          <UsersRound className="h-5 w-5 text-mint" />
        </div>
        <form className="mb-4 flex gap-2" onSubmit={createCommunity}>
          <Input required placeholder="Create community" value={communityName} onChange={(event) => setCommunityName(event.target.value)} />
          <Button variant="vibe" size="icon">
            <CalendarPlus className="h-4 w-4" />
          </Button>
        </form>
        <div className="space-y-3">
          {communities.map((community) => (
            <div key={community.id} className="rounded-[8px] border border-white/10 bg-white/[0.04] p-3">
              <div className="flex gap-3">
                {community.image_url ? <img className="h-16 w-16 rounded-[8px] object-cover" src={community.image_url} alt="" /> : <div className="h-16 w-16 rounded-[8px] bg-white/10" />}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{community.name}</div>
                  <div className="mt-1 text-xs text-white/45">{formatCompactNumber(community.members)} members</div>
                  <div className="mt-2 flex gap-2">
                    <Badge>{community.category}</Badge>
                    <Badge className="border-mint/30 bg-mint/10 text-mint">
                      <Radio className="mr-1 h-3 w-3" />
                      live
                    </Badge>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-white/58">{community.description}</p>
              <Button className="mt-3 w-full" variant="glass" onClick={() => join(community.id)}>
                <MessageCircle className="h-4 w-4" />
                Join circle
              </Button>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
